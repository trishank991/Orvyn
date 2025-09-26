const Tenant = require('../models/Tenant');

/**
 * Tenant identification middleware
 * Identifies tenant based on domain, subdomain, or custom domain
 */
const tenantMiddleware = async (req, res, next) => {
    try {
        let tenantIdentifier = null;
        const host = req.get('host') || req.get('x-forwarded-host');
        
        if (!host) {
            return res.status(400).json({ error: 'Host header is required' });
        }
        
        // Remove port if present
        const domain = host.split(':')[0];
        
        // Check for different tenant identification strategies
        if (process.env.TENANT_MODE === 'subdomain') {
            // Subdomain-based tenancy (tenant.orvyn.com)
            const subdomain = domain.split('.')[0];
            if (subdomain && subdomain !== 'www' && subdomain !== domain) {
                tenantIdentifier = subdomain;
            }
        } else if (process.env.TENANT_MODE === 'domain') {
            // Custom domain-based tenancy
            tenantIdentifier = domain;
        } else {
            // Default: check both subdomain and custom domain
            if (domain.includes('.')) {
                const subdomain = domain.split('.')[0];
                if (subdomain && subdomain !== 'www') {
                    tenantIdentifier = subdomain;
                } else {
                    tenantIdentifier = domain;
                }
            } else {
                tenantIdentifier = domain;
            }
        }
        
        // If no tenant identifier found, use default
        if (!tenantIdentifier) {
            tenantIdentifier = process.env.DEFAULT_TENANT || 'orvyn';
        }
        
        // Find tenant in database
        const tenant = await Tenant.findByDomain(tenantIdentifier);
        
        if (!tenant) {
            // If tenant not found, check if it's the main domain
            if (tenantIdentifier === process.env.MAIN_DOMAIN || 
                tenantIdentifier === 'localhost' || 
                tenantIdentifier === '127.0.0.1') {
                // Serve main landing page or tenant selection
                req.tenant = null;
                req.isMainDomain = true;
                return next();
            }
            
            return res.status(404).json({ 
                error: 'Tenant not found',
                tenantIdentifier,
                suggestion: 'Please check the domain or contact support'
            });
        }
        
        // Check if tenant is active
        if (!tenant.isActive) {
            return res.status(403).json({ 
                error: 'Tenant is suspended',
                message: 'This service is temporarily unavailable'
            });
        }
        
        // Check subscription status
        if (tenant.subscription.status !== 'active') {
            return res.status(403).json({ 
                error: 'Subscription inactive',
                message: 'Please contact your administrator to reactivate your subscription'
            });
        }
        
        // Check if subscription has expired
        if (tenant.subscription.expiresAt && tenant.subscription.expiresAt < new Date()) {
            return res.status(403).json({ 
                error: 'Subscription expired',
                message: 'Your subscription has expired. Please renew to continue using the service'
            });
        }
        
        // Attach tenant information to request
        req.tenant = tenant;
        req.tenantId = tenant.tenantId;
        req.tenantData = tenant.getPublicData();
        
        // Set tenant context headers
        res.setHeader('X-Tenant-ID', tenant.tenantId);
        res.setHeader('X-Tenant-Name', tenant.companyName);
        
        next();
    } catch (error) {
        console.error('Tenant middleware error:', error);
        res.status(500).json({ 
            error: 'Internal server error',
            message: 'Unable to identify tenant'
        });
    }
};

/**
 * Middleware to ensure tenant is loaded
 */
const requireTenant = (req, res, next) => {
    if (!req.tenant) {
        return res.status(400).json({ 
            error: 'No tenant context',
            message: 'This endpoint requires a valid tenant context'
        });
    }
    next();
};

/**
 * Middleware to check tenant features
 */
const checkTenantFeature = (featureName) => {
    return (req, res, next) => {
        if (!req.tenant) {
            return res.status(400).json({ error: 'No tenant context' });
        }
        
        if (!req.tenant.features[featureName]) {
            return res.status(403).json({ 
                error: 'Feature not available',
                feature: featureName,
                message: 'This feature is not enabled for your subscription plan'
            });
        }
        
        next();
    };
};

/**
 * Middleware to check subscription limits
 */
const checkSubscriptionLimit = (limitType) => {
    return (req, res, next) => {
        if (!req.tenant) {
            return res.status(400).json({ error: 'No tenant context' });
        }
        
        const limit = req.tenant.subscription.limits[limitType];
        if (limit !== undefined && limit <= 0) {
            return res.status(403).json({ 
                error: 'Limit exceeded',
                limit: limitType,
                message: `You have reached the ${limitType} limit for your subscription plan`
            });
        }
        
        next();
    };
};

module.exports = {
    tenantMiddleware,
    requireTenant,
    checkTenantFeature,
    checkSubscriptionLimit
};