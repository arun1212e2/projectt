# SecureAccessX - Deployment Guide

Complete guide to deploy SecureAccessX to production.

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                       Frontend (Vercel)                      │
│                    React.js + Tailwind CSS                   │
└────────────────────────┬────────────────────────────────────┘
                         │ HTTPS
         ┌───────────────┴────────────────┐
         │                                 │
    ┌────▼────────────────┐    ┌──────────▼─────────────┐
    │  Backend (Heroku)   │    │  Chrome Extension      │
    │  Node.js + Express  │    │  (Local/Store)         │
    └────┬────────────────┘    └────────────────────────┘
         │
    ┌────▼────────────────────────────────┐
    │  MongoDB Atlas (Cloud Database)      │
    │  Encrypted File Storage (AWS S3)     │
    └─────────────────────────────────────┘
```

## 🔐 Security Checklist

Before deploying to production:

- [ ] Generate new `JWT_SECRET` (32+ characters)
- [ ] Generate new `ENCRYPTION_KEY` (32 characters)
- [ ] Enable HTTPS/TLS on all endpoints
- [ ] Setup CORS properly (whitelist domains)
- [ ] Configure rate limiting
- [ ] Enable CSRF protection
- [ ] Setup MongoDB authentication
- [ ] Configure MongoDB backup/restore
- [ ] Setup logging and monitoring
- [ ] Enable 2FA for admin accounts
- [ ] Setup security headers (HSTS, CSP, X-Frame-Options)
- [ ] Configure firewalls and security groups
- [ ] Regular security audits
- [ ] Penetration testing

## 1️⃣ Deploy Backend to Heroku

### Prerequisites
- Heroku account
- Heroku CLI installed
- Git repository initialized

### Steps

1. **Login to Heroku**:
   ```bash
   heroku login
   ```

2. **Create Heroku app**:
   ```bash
   heroku create secureccessx-backend
   ```

3. **Add MongoDB Atlas add-on** (or use existing MongoDB):
   ```bash
   heroku addons:create mongolab:sandbox
   ```

4. **Set environment variables**:
   ```bash
   heroku config:set JWT_SECRET="your_jwt_secret_key_32+_chars"
   heroku config:set ENCRYPTION_KEY="your_encryption_key_32_chars"
   heroku config:set NODE_ENV="production"
   heroku config:set FRONTEND_URL="https://yourdomain.com"
   ```

5. **Deploy**:
   ```bash
   git push heroku main
   ```

6. **Check logs**:
   ```bash
   heroku logs --tail
   ```

### Backend Production URL
```
https://secureccessx-backend.herokuapp.com
```

## 2️⃣ Deploy Frontend to Vercel

### Prerequisites
- Vercel account
- Vercel CLI or GitHub integration

### Steps (via GitHub)

1. **Push to GitHub**:
   ```bash
   git add .
   git commit -m "Ready for production"
   git push origin main
   ```

2. **Import on Vercel**:
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Select your GitHub repository
   - Framework: "Create React App"

3. **Set environment variables**:
   ```
   REACT_APP_API_URL=https://secureccessx-backend.herokuapp.com/api
   REACT_APP_SOCKET_URL=https://secureccessx-backend.herokuapp.com
   ```

4. **Deploy**:
   - Click "Deploy"
   - Vercel automatically builds and deploys

### Frontend Production URL
```
https://yourdomain.vercel.app
```

## 3️⃣ Chrome Extension Distribution

### Option A: Chrome Web Store

1. **Create dev account**: https://chrome.google.com/webstore/devconsole/

2. **Prepare extension**:
   ```bash
   cd extension
   zip -r securecessx-extension.zip . -x "*.git*"
   ```

3. **Upload to Web Store**:
   - Go to Chrome Web Store Developer Console
   - Create new item
   - Upload zip file
   - Fill in details and screenshots
   - Submit for review (takes 1-3 days)

4. **Share extension URL**:
   ```
   https://chrome.google.com/webstore/detail/secureccessx/[EXTENSION_ID]
   ```

### Option B: Direct Distribution

1. **Create signed extension** (requires `.pem` file):
   ```bash
   cd extension
   zip -r securecessx-extension.zip . -x "*.git*"
   # Sign with Chrome, get .crx file
   ```

2. **Host on your website**:
   - Upload `.crx` file to your server
   - Users can drag-and-drop to install
   - Or link directly to extension file

## 4️⃣ Database Setup (MongoDB Atlas)

### Steps

1. **Create free MongoDB Atlas cluster**:
   - Go to https://www.mongodb.com/cloud/atlas
   - Create account
   - Create free cluster (M0)

2. **Create database user**:
   - Go to "Database Access"
   - Add new user
   - Save username and password

3. **Whitelist IP**:
   - Go to "Network Access"
   - Add IP address (or 0.0.0.0/0 for anywhere)

4. **Get connection string**:
   - Go to "Clusters"
   - Click "Connect"
   - Get connection string
   - Replace `<username>` and `<password>`

5. **Set in production**:
   ```bash
   heroku config:set MONGODB_URI="mongodb+srv://user:pass@cluster.mongodb.net/secureccessx"
   ```

## 5️⃣ Custom Domain Setup

### Frontend (Vercel)

1. **Add domain**:
   - Vercel Dashboard → Settings → Domains
   - Add custom domain
   - Vercel provides DNS records

2. **Update DNS**:
   - Go to your domain registrar
   - Add Vercel's DNS records
   - Wait for propagation (24 hours)

### Backend (Heroku)

1. **Add domain**:
   ```bash
   heroku domains:add api.yourdomain.com
   ```

2. **Update DNS**:
   - Add CNAME record pointing to Heroku's domain
   - Update frontend's `REACT_APP_API_URL`

## 6️⃣ SSL/TLS Certificates

### Heroku
- Automatically provides SSL (*.herokuapp.com)
- Custom domain SSL included in paid plans

### Vercel
- Automatically provides free SSL
- Works perfectly with custom domains

### Self-hosted
- Use Let's Encrypt (free)
- Update NGINX/Apache config
- Auto-renew with certbot

## 7️⃣ Performance Optimization

### Backend
```javascript
// Add caching headers
app.use((req, res, next) => {
  res.set('Cache-Control', 'public, max-age=3600');
  next();
});

// Enable compression
const compression = require('compression');
app.use(compression());

// Enable CORS with whitelist
const cors = require('cors');
app.use(cors({
  origin: process.env.FRONTEND_URL,
  credentials: true
}));
```

### Frontend
- Enable code splitting
- Optimize images
- Lazy load components
- Use production build

### Database
- Add indexes on frequently queried fields
- Archive old logs monthly
- Use connection pooling

## 8️⃣ Monitoring & Logging

### Services to integrate

1. **Error Tracking** (Sentry):
   ```bash
   npm install @sentry/node
   ```

2. **Monitoring** (New Relic):
   - Sign up at newrelic.com
   - Add monitoring agent
   - Get real-time insights

3. **Logging** (LogRocket):
   - Frontend error tracking
   - User session replay
   - Performance monitoring

4. **Database Monitoring**:
   - MongoDB Atlas built-in monitoring
   - Set up alerts for high CPU/memory

## 9️⃣ Backup Strategy

### MongoDB
```bash
# Daily backup
mongodump --uri "mongodb+srv://..." --out ./backups/$(date +%Y%m%d)

# Weekly restore
mongorestore --uri "mongodb+srv://..." ./backups/20240115
```

### Files
- AWS S3 automatic versioning
- Weekly snapshots
- Disaster recovery plan

## 🔟 Post-Deployment

### Testing
1. **Health checks**:
   ```bash
   curl https://yourdomain.com/health
   curl https://api.yourdomain.com/health
   ```

2. **Full workflow test**:
   - Register account
   - Login (both modes)
   - Upload file
   - Hide/unhide
   - View logs
   - Test admin panel

3. **Security test**:
   - Test CORS headers
   - Verify HTTPS enforced
   - Check sensitive data in logs
   - Test failed login limits

### Documentation
- [ ] Update API documentation
- [ ] Create deployment runbook
- [ ] Document incident procedures
- [ ] Update README with production URLs

### Monitoring Setup
- [ ] Database alerts
- [ ] Uptime monitoring
- [ ] Error tracking
- [ ] Performance alerts

## ⚠️ Scaling Considerations

As users grow:

1. **Separate read/write databases**:
   - Write to primary MongoDB
   - Read from replicas

2. **Implement caching**:
   - Redis for sessions
   - Redis for file listings

3. **Load balancing**:
   - Heroku auto-scales
   - Setup API gateway

4. **CDN for static files**:
   - Cloudflare for frontend
   - S3 + CloudFront for files

5. **Queue processing**:
   - Bull queues for heavy operations
   - Background workers for encryption

## 🚨 Incident Response

### Server Down
1. Check Heroku status page
2. Review error logs in Sentry
3. Restart dyno if needed
4. Contact support if infrastructure issue

### Database Down
1. Check MongoDB Atlas status
2. Verify connection string
3. Failover to backup database
4. Restore from backup if corrupted

### Security Breach
1. Rotate credentials immediately
2. Force all users to re-login
3. Review access logs
4. Alert users if data exposed
5. Implement additional protections

---

## 📊 Cost Estimation

| Service | Tier | Cost/Month |
|---------|------|-----------|
| Heroku | Hobby | $7-25 |
| Vercel | Pro | $20 |
| MongoDB Atlas | M0 | Free |
| Domain | - | $10-15 |
| **Total** | - | **$37-60** |

Costs scale with usage. For enterprise:
- Heroku Standard (2 dynos): $50
- MongoDB Atlas M10: $57
- Vercel Pro Team: $150
- **Enterprise Total**: ~$260+

---

## ✅ Deployment Checklist

- [ ] All environment variables set
- [ ] Database backups configured
- [ ] SSL certificates valid
- [ ] CORS properly configured
- [ ] Rate limiting enabled
- [ ] Monitoring setup
- [ ] Logging configured
- [ ] Security headers set
- [ ] HTTPS enforced
- [ ] Admin account created
- [ ] Email notifications working
- [ ] Incident response plan ready
- [ ] Disaster recovery tested
- [ ] Team trained on deployment
- [ ] Documentation complete

---

## 🆘 Troubleshooting

### Heroku Dyno keeps restarting
```bash
heroku logs --tail
# Check for infinite loops or memory leaks
```

### MongoDB connection timeout
```bash
# Verify whitelist IP
# Check connection string
# Test locally first
```

### CORS errors in production
```
# Update FRONTEND_URL in backend
# Check origin header in requests
# Verify CORS middleware configuration
```

### Files not uploading
```
# Check S3 credentials
# Verify bucket permissions
# Check file size limits
```

---

**Deployment Version**: 1.0.0  
**Last Updated**: May 2026  
**Status**: Production Ready
