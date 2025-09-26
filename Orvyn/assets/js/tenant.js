// Tenant-specific JavaScript functionality

// Apply tenant branding dynamically
function applyTenantBranding() {
    if (typeof window.TENANT_DATA === 'undefined') {
        console.warn('Tenant data not available');
        return;
    }

    const tenantData = window.TENANT_DATA;
    
    // Apply primary and secondary colors
    if (tenantData.branding.primaryColor) {
        document.documentElement.style.setProperty('--primary-color', tenantData.branding.primaryColor);
    }
    
    if (tenantData.branding.secondaryColor) {
        document.documentElement.style.setProperty('--secondary-color', tenantData.branding.secondaryColor);
    }
    
    // Update logo if available
    if (tenantData.branding.logo) {
        const logoElements = document.querySelectorAll('.nav-logo h2');
        logoElements.forEach(el => {
            el.innerHTML = `<img src="${tenantData.branding.logo}" alt="${tenantData.companyName}" style="max-height: 40px;">`;
        });
    }
    
    // Update services dynamically
    updateServices(tenantData.services);
    
    // Update social media links
    updateSocialMedia(tenantData.socialMedia);
    
    // Update address if available
    updateAddress(tenantData.contactInfo.address);
}

// Update services section with tenant-specific services
function updateServices(services) {
    const servicesGrid = document.querySelector('.services-grid');
    if (!servicesGrid || !services) return;
    
    servicesGrid.innerHTML = '';
    
    services.forEach(service => {
        if (!service.active) return;
        
        const serviceCard = document.createElement('div');
        serviceCard.className = 'service-card';
        serviceCard.innerHTML = `
            <div class="service-icon">
                <i class="icon-${service.icon}"></i>
            </div>
            <h3>${service.name}</h3>
            <p>${service.description}</p>
        `;
        servicesGrid.appendChild(serviceCard);
    });
}

// Update social media links in footer
function updateSocialMedia(socialMedia) {
    if (!socialMedia) return;
    
    const footerSection = document.querySelector('.footer-content');
    if (!footerSection) return;
    
    // Check if we have any social media links
    const hasLinks = Object.values(socialMedia).some(link => link && link.trim());
    if (!hasLinks) return;
    
    // Create social media section
    const socialSection = document.createElement('div');
    socialSection.className = 'footer-section';
    socialSection.innerHTML = '<h4>Follow Us</h4><ul id="social-links"></ul>';
    
    const socialList = socialSection.querySelector('#social-links');
    
    // Add links for each platform
    Object.entries(socialMedia).forEach(([platform, url]) => {
        if (url && url.trim()) {
            const li = document.createElement('li');
            li.innerHTML = `<a href="${url}" target="_blank" rel="noopener">${platform.charAt(0).toUpperCase() + platform.slice(1)}</a>`;
            socialList.appendChild(li);
        }
    });
    
    footerSection.appendChild(socialSection);
}

// Update address information
function updateAddress(address) {
    if (!address) return;
    
    const addressElement = document.querySelector('.contact-item:nth-child(3) p');
    if (!addressElement) return;
    
    let addressText = '';
    if (address.street) addressText += address.street + '<br>';
    if (address.city && address.state) {
        addressText += `${address.city}, ${address.state}`;
        if (address.zipCode) addressText += ` ${address.zipCode}`;
    }
    
    if (addressText) {
        addressElement.innerHTML = addressText;
    }
}

// Load tenant configuration from API
async function loadTenantConfig() {
    try {
        const response = await fetch('/api/tenant/config');
        if (response.ok) {
            const result = await response.json();
            window.TENANT_DATA = result.data;
            applyTenantBranding();
        } else {
            console.warn('Failed to load tenant configuration');
        }
    } catch (error) {
        console.error('Error loading tenant configuration:', error);
    }
}

// Initialize tenant-specific functionality
document.addEventListener('DOMContentLoaded', function() {
    // Apply branding if data is already available
    if (typeof window.TENANT_DATA !== 'undefined') {
        applyTenantBranding();
    } else {
        // Load configuration from API
        loadTenantConfig();
    }
    
    // Track page view for analytics
    if (window.TENANT_ID && typeof gtag !== 'undefined') {
        gtag('event', 'page_view', {
            'tenant_id': window.TENANT_ID,
            'page_title': document.title,
            'page_location': window.location.href
        });
    }
});

// Utility function to get tenant information
window.getTenantInfo = function() {
    return {
        id: window.TENANT_ID || null,
        data: window.TENANT_DATA || null,
        isLoaded: typeof window.TENANT_DATA !== 'undefined'
    };
};

// Utility function to check if feature is enabled
window.isTenantFeatureEnabled = function(featureName) {
    if (!window.TENANT_DATA || !window.TENANT_DATA.features) {
        return false;
    }
    return window.TENANT_DATA.features[featureName] || false;
};