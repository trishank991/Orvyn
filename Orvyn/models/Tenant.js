const mongoose = require('mongoose');

const tenantSchema = new mongoose.Schema({
    // Tenant identification
    tenantId: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        match: /^[a-z0-9-]+$/
    },
    
    // Company information
    companyName: {
        type: String,
        required: true,
        trim: true
    },
    
    domain: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    
    // Branding configuration
    branding: {
        primaryColor: {
            type: String,
            default: '#2563eb'
        },
        secondaryColor: {
            type: String,
            default: '#64748b'
        },
        logo: {
            type: String,
            default: null
        },
        favicon: {
            type: String,
            default: null
        },
        customCSS: {
            type: String,
            default: ''
        }
    },
    
    // Contact information
    contactInfo: {
        email: {
            type: String,
            required: true,
            lowercase: true,
            trim: true
        },
        phone: {
            type: String,
            trim: true
        },
        address: {
            street: String,
            city: String,
            state: String,
            zipCode: String,
            country: {
                type: String,
                default: 'US'
            }
        }
    },
    
    // Services offered
    services: [{
        name: {
            type: String,
            required: true
        },
        description: String,
        icon: String,
        active: {
            type: Boolean,
            default: true
        }
    }],
    
    // Social media links
    socialMedia: {
        linkedin: String,
        twitter: String,
        facebook: String,
        instagram: String,
        youtube: String
    },
    
    // SEO settings
    seo: {
        title: String,
        description: String,
        keywords: [String],
        ogImage: String
    },
    
    // Subscription and limits
    subscription: {
        plan: {
            type: String,
            enum: ['basic', 'professional', 'enterprise'],
            default: 'basic'
        },
        status: {
            type: String,
            enum: ['active', 'suspended', 'canceled'],
            default: 'active'
        },
        expiresAt: Date,
        limits: {
            maxUsers: {
                type: Number,
                default: 5
            },
            maxStorage: {
                type: Number,
                default: 1000 // MB
            },
            customDomain: {
                type: Boolean,
                default: false
            }
        }
    },
    
    // Configuration flags
    features: {
        customBranding: {
            type: Boolean,
            default: true
        },
        analytics: {
            type: Boolean,
            default: false
        },
        contactForm: {
            type: Boolean,
            default: true
        },
        blog: {
            type: Boolean,
            default: false
        }
    },
    
    // Database configuration for tenant data isolation
    database: {
        connectionString: String,
        dbName: String
    },
    
    // Admin user
    adminUser: {
        name: String,
        email: String,
        password: String, // Will be hashed
        role: {
            type: String,
            default: 'admin'
        }
    },
    
    // Status and metadata
    isActive: {
        type: Boolean,
        default: true
    },
    
    createdAt: {
        type: Date,
        default: Date.now
    },
    
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

// Middleware to update updatedAt on save
tenantSchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    next();
});

// Static method to find tenant by domain or subdomain
tenantSchema.statics.findByDomain = function(domain) {
    return this.findOne({
        $or: [
            { domain: domain },
            { tenantId: domain.split('.')[0] }
        ]
    });
};

// Instance method to get public tenant data
tenantSchema.methods.getPublicData = function() {
    return {
        tenantId: this.tenantId,
        companyName: this.companyName,
        domain: this.domain,
        branding: this.branding,
        contactInfo: {
            email: this.contactInfo.email,
            phone: this.contactInfo.phone,
            address: this.contactInfo.address
        },
        services: this.services.filter(service => service.active),
        socialMedia: this.socialMedia,
        seo: this.seo,
        features: this.features
    };
};

module.exports = mongoose.model('Tenant', tenantSchema);