const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Tenant = require('../models/Tenant');
require('dotenv').config();

/**
 * Database migration script for setting up initial tenant data
 */

async function createDefaultTenant() {
    try {
        // Check if default tenant already exists
        const existingTenant = await Tenant.findOne({ tenantId: 'orvyn' });
        if (existingTenant) {
            console.log('Default tenant already exists');
            return;
        }

        console.log('Creating default tenant...');

        // Hash default admin password
        const defaultPassword = process.env.DEFAULT_ADMIN_PASSWORD || 'admin123';
        const hashedPassword = await bcrypt.hash(defaultPassword, 12);

        const defaultTenant = new Tenant({
            tenantId: 'orvyn',
            companyName: 'Orvyn IT Services',
            domain: process.env.MAIN_DOMAIN || 'localhost',
            contactInfo: {
                email: process.env.DEFAULT_ADMIN_EMAIL || 'admin@orvyn.com',
                phone: '+1 (555) 123-4567',
                address: {
                    street: '123 Business Ave',
                    city: 'Tech City',
                    state: 'TC',
                    zipCode: '12345',
                    country: 'US'
                }
            },
            branding: {
                primaryColor: '#2563eb',
                secondaryColor: '#64748b'
            },
            services: [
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
                },
                {
                    name: 'Network Management',
                    description: 'Design, implement, and manage robust network infrastructure for optimal performance.',
                    icon: 'network',
                    active: true
                },
                {
                    name: 'Data Backup',
                    description: 'Automated backup solutions and disaster recovery planning to protect your critical data.',
                    icon: 'backup',
                    active: true
                }
            ],
            seo: {
                title: 'Orvyn - Professional IT Services & Solutions',
                description: 'Empowering businesses with cutting-edge technology solutions, reliable support, and strategic IT consulting.',
                keywords: ['IT services', 'cloud computing', 'cybersecurity', 'technical support', 'IT consulting']
            },
            adminUser: {
                name: 'Admin',
                email: process.env.DEFAULT_ADMIN_EMAIL || 'admin@orvyn.com',
                password: hashedPassword
            },
            subscription: {
                plan: 'enterprise',
                status: 'active',
                limits: {
                    maxUsers: 100,
                    maxStorage: 10000,
                    customDomain: true
                }
            },
            features: {
                customBranding: true,
                analytics: true,
                contactForm: true,
                blog: false
            }
        });

        await defaultTenant.save();
        console.log('✅ Default tenant created successfully');
        console.log(`   - Tenant ID: ${defaultTenant.tenantId}`);
        console.log(`   - Domain: ${defaultTenant.domain}`);
        console.log(`   - Admin Email: ${defaultTenant.contactInfo.email}`);
        console.log(`   - Admin Password: ${defaultPassword} (change this in production!)`);

    } catch (error) {
        console.error('❌ Error creating default tenant:', error);
    }
}

async function createSampleTenants() {
    try {
        console.log('Creating sample tenants...');

        const sampleTenants = [
            {
                tenantId: 'techcorp',
                companyName: 'TechCorp Solutions',
                domain: 'techcorp.example.com',
                email: 'admin@techcorp.com',
                primaryColor: '#059669',
                secondaryColor: '#047857'
            },
            {
                tenantId: 'innovate',
                companyName: 'Innovate IT',
                domain: 'innovate.example.com',
                email: 'admin@innovate.com',
                primaryColor: '#dc2626',
                secondaryColor: '#b91c1c'
            },
            {
                tenantId: 'nextgen',
                companyName: 'NextGen Services',
                domain: 'nextgen.example.com',
                email: 'admin@nextgen.com',
                primaryColor: '#7c3aed',
                secondaryColor: '#6d28d9'
            }
        ];

        for (const sample of sampleTenants) {
            const existing = await Tenant.findOne({ tenantId: sample.tenantId });
            if (existing) {
                console.log(`   - ${sample.tenantId} already exists, skipping`);
                continue;
            }

            const hashedPassword = await bcrypt.hash('demo123', 12);

            const tenant = new Tenant({
                tenantId: sample.tenantId,
                companyName: sample.companyName,
                domain: sample.domain,
                contactInfo: {
                    email: sample.email,
                    phone: '+1 (555) 987-6543',
                    address: {
                        street: '456 Demo Street',
                        city: 'Sample City',
                        state: 'SC',
                        zipCode: '54321',
                        country: 'US'
                    }
                },
                branding: {
                    primaryColor: sample.primaryColor,
                    secondaryColor: sample.secondaryColor
                },
                services: [
                    {
                        name: 'Cloud Solutions',
                        description: 'Enterprise cloud migration and management services.',
                        icon: 'cloud',
                        active: true
                    },
                    {
                        name: 'Cybersecurity',
                        description: 'Advanced security solutions for modern businesses.',
                        icon: 'security',
                        active: true
                    },
                    {
                        name: 'IT Support',
                        description: 'Round-the-clock technical support and maintenance.',
                        icon: 'support',
                        active: true
                    }
                ],
                seo: {
                    title: `${sample.companyName} - IT Services & Solutions`,
                    description: `${sample.companyName} provides professional IT services and technology solutions.`,
                    keywords: ['IT services', 'technology', 'support']
                },
                adminUser: {
                    name: 'Demo Admin',
                    email: sample.email,
                    password: hashedPassword
                }
            });

            await tenant.save();
            console.log(`   ✅ ${sample.tenantId} created successfully`);
        }

    } catch (error) {
        console.error('❌ Error creating sample tenants:', error);
    }
}

async function migrate() {
    try {
        console.log('🚀 Starting database migration...');
        
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/orvyn-multitenancy');
        console.log('📊 Connected to MongoDB');

        // Create default tenant
        await createDefaultTenant();

        // Create sample tenants (only in development)
        if (process.env.NODE_ENV !== 'production') {
            await createSampleTenants();
        }

        console.log('✅ Migration completed successfully!');
        
        // Display access information
        console.log('\n📋 Access Information:');
        console.log('   Main site: http://localhost:3000');
        console.log('   Default tenant: http://orvyn.localhost:3000');
        if (process.env.NODE_ENV !== 'production') {
            console.log('   Sample tenants:');
            console.log('     - http://techcorp.localhost:3000');
            console.log('     - http://innovate.localhost:3000');
            console.log('     - http://nextgen.localhost:3000');
        }

    } catch (error) {
        console.error('❌ Migration failed:', error);
        process.exit(1);
    } finally {
        await mongoose.disconnect();
        console.log('📊 Disconnected from MongoDB');
    }
}

// Run migration if called directly
if (require.main === module) {
    migrate();
}

module.exports = { migrate, createDefaultTenant, createSampleTenants };