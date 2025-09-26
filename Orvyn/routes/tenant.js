const express = require('express');
const path = require('path');
const { requireTenant } = require('../middleware/tenant');
const Tenant = require('../models/Tenant');

const router = express.Router();

/**
 * Serve tenant-specific homepage with injected branding data
 */
router.get('/', async (req, res) => {
    try {
        if (req.isMainDomain) {
            // Serve main landing page with tenant selection
            return res.sendFile(path.join(__dirname, '..', 'public', 'landing.html'));
        }

        if (!req.tenant) {
            return res.status(404).json({ error: 'Tenant not found' });
        }

        // Read the main HTML file
        const fs = require('fs').promises;
        const htmlPath = path.join(__dirname, '..', 'public', 'index.html');
        let html = await fs.readFile(htmlPath, 'utf8');

        // Inject tenant-specific data
        const tenantData = req.tenantData;
        
        // Replace placeholders with tenant data
        html = html.replace(/{{TENANT_NAME}}/g, tenantData.companyName);
        html = html.replace(/{{TENANT_EMAIL}}/g, tenantData.contactInfo.email);
        html = html.replace(/{{TENANT_PHONE}}/g, tenantData.contactInfo.phone || '+1 (555) 123-4567');
        html = html.replace(/{{PRIMARY_COLOR}}/g, tenantData.branding.primaryColor);
        html = html.replace(/{{SECONDARY_COLOR}}/g, tenantData.branding.secondaryColor);

        // Inject SEO data
        if (tenantData.seo.title) {
            html = html.replace(/<title>.*?<\/title>/, `<title>${tenantData.seo.title}</title>`);
        }
        if (tenantData.seo.description) {
            const metaTag = `<meta name="description" content="${tenantData.seo.description}">`;
            html = html.replace(/<meta name="description".*?>/, metaTag);
        }

        // Inject custom CSS if available
        if (tenantData.branding.customCSS) {
            const customStyleTag = `<style>${tenantData.branding.customCSS}</style>`;
            html = html.replace('</head>', `${customStyleTag}\n</head>`);
        }

        // Inject tenant data as JavaScript variable
        const tenantScript = `
            <script>
                window.TENANT_DATA = ${JSON.stringify(tenantData)};
                window.TENANT_ID = '${req.tenantId}';
            </script>
        `;
        html = html.replace('</head>', `${tenantScript}\n</head>`);

        res.send(html);
    } catch (error) {
        console.error('Error serving tenant page:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

/**
 * Get tenant public configuration
 */
router.get('/api/tenant/config', requireTenant, (req, res) => {
    res.json({
        success: true,
        data: req.tenantData
    });
});

/**
 * Submit contact form for tenant
 */
router.post('/api/contact', requireTenant, async (req, res) => {
    try {
        const { name, email, message } = req.body;

        // Basic validation
        if (!name || !email || !message) {
            return res.status(400).json({
                error: 'Missing required fields',
                required: ['name', 'email', 'message']
            });
        }

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({
                error: 'Invalid email format'
            });
        }

        // Store contact submission (you might want to save to database)
        const contactSubmission = {
            tenantId: req.tenantId,
            name,
            email,
            message,
            submittedAt: new Date(),
            ip: req.ip,
            userAgent: req.get('User-Agent')
        };

        // Here you would typically:
        // 1. Save to database
        // 2. Send email notification to tenant
        // 3. Send auto-reply to user
        
        console.log('Contact form submission:', contactSubmission);

        res.json({
            success: true,
            message: 'Thank you for your message! We will get back to you soon.'
        });
    } catch (error) {
        console.error('Contact form error:', error);
        res.status(500).json({
            error: 'Failed to submit contact form'
        });
    }
});

/**
 * Get tenant services
 */
router.get('/api/services', requireTenant, (req, res) => {
    const services = req.tenant.services.filter(service => service.active);
    res.json({
        success: true,
        data: services
    });
});

/**
 * Health check endpoint
 */
router.get('/health', (req, res) => {
    res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        tenant: req.tenantId || 'none'
    });
});

module.exports = router;