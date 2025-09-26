# Orvyn Multi-Tenant IT Services Platform

A scalable, multi-tenant IT services website platform built with Node.js and Express. Each tenant gets their own customized website with unique branding, services, and configuration.

## 🏗️ Architecture

- **Multi-Tenancy**: Subdomain-based tenant identification (tenant.yourdomain.com)
- **Custom Branding**: Each tenant can customize colors, logo, and content
- **Scalable**: Built for deployment on Render with MongoDB Atlas
- **Secure**: JWT authentication, rate limiting, input validation
- **Responsive**: Mobile-first design with modern UI

## 🚀 Quick Start

### Local Development

1. **Clone and Install**
   ```bash
   git clone <your-repo>
   cd Orvyn
   npm install
   ```

2. **Set up Environment**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. **Start MongoDB** (if running locally)
   ```bash
   mongod
   ```

4. **Run Migration** (creates default tenant)
   ```bash
   npm run migrate
   ```

5. **Start Development Server**
   ```bash
   npm run dev
   ```

6. **Access the Application**
   - Main site: http://localhost:3000
   - Default tenant: http://orvyn.localhost:3000
   - Sample tenants: http://techcorp.localhost:3000

### Production Deployment on Render

1. **Set up MongoDB Atlas**
   - Create account at [MongoDB Atlas](https://cloud.mongodb.com)
   - Create a cluster and get connection string

2. **Deploy to Render**
   - Connect your GitHub repository to Render
   - Render will automatically use `render.yaml` for configuration
   - Add `MONGODB_URI` as a secret environment variable

3. **Configure DNS** (for custom domains)
   - Set up wildcard DNS: `*.yourdomain.com` → Render app
   - Configure custom domain in Render dashboard

## 🏢 Multi-Tenancy Features

### Tenant Identification
- **Subdomain**: `tenant.yourdomain.com`
- **Custom Domain**: `customdomain.com`
- **Mixed Mode**: Support both subdomain and custom domains

### Tenant Customization
- Company name and contact information
- Custom color scheme (primary/secondary colors)
- Logo upload and favicon
- Custom CSS injection
- Service offerings configuration
- SEO settings (title, description, keywords)

### Subscription Management
- Multiple plans: basic, professional, enterprise
- Feature flags per tenant
- Usage limits (users, storage, etc.)
- Subscription status tracking

## 🛠️ API Endpoints

### Public Endpoints
- `GET /` - Tenant homepage (with branding injection)
- `POST /api/contact` - Contact form submission
- `GET /api/tenant/config` - Tenant public configuration
- `GET /health` - Health check

### Management Endpoints
- `POST /api/tenants` - Create new tenant
- `GET /api/tenants` - List all tenants (admin)
- `PUT /api/tenant` - Update tenant configuration
- `POST /api/tenant/logo` - Upload tenant logo
- `GET /api/tenant/status` - Tenant subscription status

## 🎨 Frontend Customization

The frontend automatically adapts to each tenant's branding:

- **Colors**: CSS variables updated with tenant colors
- **Logo**: Replaced in navigation if provided
- **Content**: Company name, contact info, services
- **Services**: Dynamic service cards based on tenant configuration

## 📊 Environment Variables

### Required for Production
```bash
MONGODB_URI=mongodb+srv://...
JWT_SECRET=your-secret-key
MAIN_DOMAIN=yourdomain.com
```

### Optional Configuration
```bash
TENANT_MODE=subdomain          # subdomain, domain, or mixed
DEFAULT_TENANT=orvyn           # fallback tenant
SMTP_HOST=smtp.gmail.com       # for email notifications
ENABLE_ANALYTICS=true          # enable analytics features
```

## 🗄️ Database Schema

### Tenant Model
```javascript
{
  tenantId: String,           // unique identifier
  companyName: String,        // display name
  domain: String,             // primary domain
  branding: {
    primaryColor: String,
    secondaryColor: String,
    logo: String,
    favicon: String,
    customCSS: String
  },
  contactInfo: { ... },
  services: [ ... ],
  subscription: { ... },
  features: { ... }
}
```

## 🔒 Security Features

- Helmet.js for security headers
- Rate limiting (100 requests per 15 minutes)
- Input validation and sanitization
- JWT authentication for admin functions
- CORS configuration
- File upload restrictions

## 📈 Monitoring & Analytics

- Health check endpoint for uptime monitoring
- Request logging with Morgan
- Tenant-specific analytics tracking
- Error handling and logging

## 🚀 Deployment Options

### Render (Recommended)
- Uses `render.yaml` for automatic configuration
- Environment variables managed in dashboard
- Auto-deploy from GitHub
- Built-in SSL and CDN

### Docker
```bash
docker build -t orvyn-multitenancy .
docker run -p 3000:3000 orvyn-multitenancy
```

### Manual Deployment
```bash
npm install --production
npm start
```

## 🔧 Development

### Adding New Features
1. Update tenant model if needed
2. Add API endpoints in `/routes`
3. Update frontend templates
4. Test with multiple tenants

### Creating New Tenants
```javascript
POST /api/tenants
{
  "tenantId": "newcompany",
  "companyName": "New Company",
  "domain": "newcompany.yourdomain.com",
  "contactInfo": {
    "email": "admin@newcompany.com"
  },
  "adminUser": {
    "password": "securepassword"
  }
}
```

## 📚 Technology Stack

- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose ODM
- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Security**: Helmet, bcrypt, JWT
- **Deployment**: Render, Docker support
- **Monitoring**: Morgan logging, health checks

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 🆘 Support

For support or questions:
- Check the documentation
- Review environment configuration
- Check logs for error messages
- Verify database connectivity