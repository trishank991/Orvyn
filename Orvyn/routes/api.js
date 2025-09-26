const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const Tenant = require('../models/Tenant');
const { requireTenant, checkTenantFeature } = require('../middleware/tenant');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: {
        fileSize: parseInt(process.env.UPLOAD_MAX_SIZE) || 10485760 // 10MB
    },
    fileFilter: (req, file, cb) => {
        const allowedTypes = (process.env.UPLOAD_ALLOWED_TYPES || 'image/jpeg,image/png,image/gif').split(',');
        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Invalid file type'));
        }
    }
});

/**
 * Create a new tenant (registration endpoint)
 */
router.post('/tenants', async (req, res) => {
    try {
        const {
            tenantId,
            companyName,
            domain,
            contactInfo,
            adminUser
        } = req.body;

        // Validation
        if (!tenantId || !companyName || !domain || !contactInfo?.email || !adminUser?.password) {
            return res.status(400).json({
                error: 'Missing required fields',
                required: ['tenantId', 'companyName', 'domain', 'contactInfo.email', 'adminUser.password']
            });
        }

        // Check if tenant already exists
        const existingTenant = await Tenant.findOne({
            $or: [
                { tenantId },
                { domain },
                { 'contactInfo.email': contactInfo.email }
            ]
        });

        if (existingTenant) {
            return res.status(409).json({
                error: 'Tenant already exists',
                field: existingTenant.tenantId === tenantId ? 'tenantId' : 
                       existingTenant.domain === domain ? 'domain' : 'email'
            });
        }

        // Hash admin password
        const hashedPassword = await bcrypt.hash(adminUser.password, parseInt(process.env.BCRYPT_ROUNDS) || 12);

        // Create default services
        const defaultServices = [
            {
                name: 'Cloud Solutions',
                description: 'Migrate to the cloud with confidence. We provide secure, scalable cloud infrastructure and migration services.',
                icon: 'cloud',
                active: true
            },
            {
                name: 'Cybersecurity',
                description: 'Protect your business with comprehensive security solutions, monitoring, and incident response services.',
                icon: 'security',
                active: true
            },
            {
                name: 'IT Support',
                description: '24/7 technical support and maintenance to keep your systems running smoothly and efficiently.',
                icon: 'support',
                active: true
            },
            {
                name: 'IT Consulting',
                description: 'Strategic technology planning and consulting to optimize your IT infrastructure and operations.',
                icon: 'consulting',
                active: true
            }
        ];

        // Create new tenant
        const tenant = new Tenant({
            tenantId,
            companyName,
            domain,
            contactInfo,
            services: defaultServices,
            adminUser: {
                name: adminUser.name || companyName,
                email: contactInfo.email,
                password: hashedPassword
            },
            seo: {
                title: `${companyName} - Professional IT Services`,
                description: `${companyName} provides professional IT services including cloud solutions, cybersecurity, and technical support.`,
                keywords: ['IT services', 'cloud computing', 'cybersecurity', 'technical support']
            }
        });

        await tenant.save();

        res.status(201).json({
            success: true,
            message: 'Tenant created successfully',
            data: {
                tenantId: tenant.tenantId,
                domain: tenant.domain,
                companyName: tenant.companyName
            }
        });
    } catch (error) {
        console.error('Tenant creation error:', error);
        res.status(500).json({
            error: 'Failed to create tenant',
            message: error.message
        });
    }
});

/**
 * Get all tenants (admin endpoint)
 */
router.get('/tenants', async (req, res) => {
    try {
        // This should be protected with admin authentication in production
        const tenants = await Tenant.find({}, {
            tenantId: 1,
            companyName: 1,
            domain: 1,
            isActive: 1,
            'subscription.status': 1,
            createdAt: 1
        }).sort({ createdAt: -1 });

        res.json({
            success: true,
            data: tenants,
            count: tenants.length
        });
    } catch (error) {
        console.error('Get tenants error:', error);
        res.status(500).json({
            error: 'Failed to retrieve tenants'
        });
    }
});

/**
 * Update tenant configuration
 */
router.put('/tenant', requireTenant, async (req, res) => {
    try {
        const updates = req.body;
        const allowedUpdates = [
            'companyName',
            'contactInfo',
            'branding',
            'services',
            'socialMedia',
            'seo'
        ];

        // Filter allowed updates
        const filteredUpdates = {};
        Object.keys(updates).forEach(key => {
            if (allowedUpdates.includes(key)) {
                filteredUpdates[key] = updates[key];
            }
        });

        const tenant = await Tenant.findByIdAndUpdate(
            req.tenant._id,
            filteredUpdates,
            { new: true, runValidators: true }
        );

        res.json({
            success: true,
            message: 'Tenant updated successfully',
            data: tenant.getPublicData()
        });
    } catch (error) {
        console.error('Tenant update error:', error);
        res.status(500).json({
            error: 'Failed to update tenant',
            message: error.message
        });
    }
});

/**
 * Upload tenant logo
 */
router.post('/tenant/logo', requireTenant, checkTenantFeature('customBranding'), upload.single('logo'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                error: 'No file uploaded'
            });
        }

        // Update tenant with logo path
        const logoPath = `/uploads/${req.file.filename}`;
        await Tenant.findByIdAndUpdate(req.tenant._id, {
            'branding.logo': logoPath
        });

        res.json({
            success: true,
            message: 'Logo uploaded successfully',
            logoPath
        });
    } catch (error) {
        console.error('Logo upload error:', error);
        res.status(500).json({
            error: 'Failed to upload logo',
            message: error.message
        });
    }
});

/**
 * Analytics endpoint
 */
router.get('/analytics', requireTenant, checkTenantFeature('analytics'), (req, res) => {
    // This would typically fetch analytics data from your analytics service
    res.json({
        success: true,
        data: {
            pageViews: 1250,
            uniqueVisitors: 847,
            contactForms: 23,
            period: 'last_30_days'
        }
    });
});

/**
 * Tenant status endpoint
 */
router.get('/tenant/status', requireTenant, (req, res) => {
    const tenant = req.tenant;
    const now = new Date();
    
    res.json({
        success: true,
        data: {
            tenantId: tenant.tenantId,
            status: tenant.isActive ? 'active' : 'suspended',
            subscription: {
                plan: tenant.subscription.plan,
                status: tenant.subscription.status,
                expiresAt: tenant.subscription.expiresAt,
                daysRemaining: tenant.subscription.expiresAt ? 
                    Math.ceil((tenant.subscription.expiresAt - now) / (1000 * 60 * 60 * 24)) : null
            },
            limits: tenant.subscription.limits,
            features: tenant.features
        }
    });
});

module.exports = router;