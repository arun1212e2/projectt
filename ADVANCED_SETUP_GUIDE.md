# ⚡ Advanced Features - Installation & Setup Guide

## Quick Start: Install All Advanced Features

This guide will help you install and configure all the new advanced cybersecurity features in your SecureAccessX system.

---

## 📋 Prerequisites

- Node.js 16+ installed
- MongoDB running
- Redis installed locally (for caching)
- npm or yarn package manager

---

## 🔧 Installation Steps

### Step 1: Install Backend Dependencies

```bash
cd backend

# Install all new packages
npm install speakeasy qrcode geoip-lite ua-parser-js json2csv archiver redis express-rate-limit express-slow-down compression helmet morgan pino pino-http pino-pretty fs-extra nodemailer

# Or install from updated package.json
npm install
```

### Step 2: Start Redis Server

```bash
# On macOS/Linux
redis-server

# On Windows (if installed via WSL)
wsl redis-server

# Or use Docker
docker run -d -p 6379:6379 redis:latest
```

### Step 3: Configure Environment Variables

Create/update `.env` file in the backend folder:

```env
# === Existing Configuration ===
MONGODB_URI=mongodb://localhost:27017/secureccessx
JWT_SECRET=your_jwt_secret_key_min_32_chars
ENCRYPTION_KEY=your_encryption_key_32_chars
NODE_ENV=development
PORT=5000

# === New: Redis Configuration ===
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
REDIS_DB=0

# === New: Performance Settings ===
MONGO_POOL_SIZE=10
MONGO_MAX_POOL_SIZE=50
QUERY_TIMEOUT=30000

# === New: Key Rotation Settings ===
KEY_ROTATION_FREQUENCY=QUARTERLY
AUTO_ROTATION_ENABLED=true

# === New: GDPR Settings ===
DATA_RETENTION_DAYS=90
GDPR_ENABLED=true

# === Frontend Configuration ===
FRONTEND_URL=http://localhost:3000
```

### Step 4: Verify Backend Models Are Loaded

The following models should now exist in `/backend/src/models/`:

```
✓ User.js
✓ File.js
✓ ActivityLog.js
✓ TwoFactorAuth.js                (NEW)
✓ AnomalyDetection.js             (NEW)
✓ GeolocationLog.js               (NEW)
✓ EncryptionKeyRotation.js         (NEW)
✓ GDPRCompliance.js               (NEW)
```

### Step 5: Verify Backend Controllers Are Loaded

The following controllers should now exist in `/backend/src/controllers/`:

```
✓ authController.js
✓ fileController.js
✓ logController.js
✓ adminController.js
✓ twoFactorAuthController.js      (NEW)
✓ anomalyDetectionController.js   (NEW)
✓ geolocationController.js        (NEW)
✓ encryptionKeyRotationController.js  (NEW)
✓ gdprComplianceController.js     (NEW)
```

### Step 6: Verify Routes Are Configured

Check that server.js imports the new routes:

```javascript
// In /backend/src/server.js
const advancedSecurityRoutes = require('./routes/advancedSecurityRoutes');
const performanceOptimization = require('./utils/performanceOptimization');

// Mount routes
app.use('/api/security', advancedSecurityRoutes);
```

### Step 7: Install Frontend Components

The following React components should now exist:

```
✓ pages/LoginPage.js
✓ pages/DashboardPage.js
✓ pages/FileManagerPage.js
✓ pages/LogsPage.js
✓ pages/AdminPage.js
✓ pages/RegisterPage.js
✓ pages/TwoFactorSetup.js          (NEW)
✓ pages/AnomalyDetection.js        (NEW)
✓ pages/GeolocationTracking.js     (NEW)
✓ pages/SecuritySettings.js        (NEW)
```

### Step 8: Update Frontend App.js Router

Add these routes to your `frontend/src/App.js`:

```javascript
import TwoFactorSetup from './pages/TwoFactorSetup';
import AnomalyDetection from './pages/AnomalyDetection';
import GeolocationTracking from './pages/GeolocationTracking';
import SecuritySettings from './pages/SecuritySettings';

// Inside your Routes component:
<Route path="/security/2fa" element={<ProtectedRoute component={TwoFactorSetup} />} />
<Route path="/security/anomalies" element={<ProtectedRoute component={AnomalyDetection} />} />
<Route path="/security/locations" element={<ProtectedRoute component={GeolocationTracking} />} />
<Route path="/security/settings" element={<ProtectedRoute component={SecuritySettings} />} />
```

### Step 9: Start the System

```bash
# Terminal 1: Start MongoDB
mongod

# Terminal 2: Start Redis
redis-server

# Terminal 3: Start Backend
cd backend
npm run dev

# Terminal 4: Start Frontend
cd frontend
npm start
```

---

## ✅ Verification Checklist

### Backend Verification

```bash
# Check if Redis is connected
curl http://localhost:5000/health

# Test 2FA endpoint
curl -X POST http://localhost:5000/api/security/2fa/generate-secret

# Check API docs
curl http://localhost:5000/api/security  # Should list all endpoints
```

### Frontend Verification

1. Navigate to http://localhost:3000
2. Login with test account
3. Check if new security pages appear in menu
4. Test each component:
   - [ ] 2FA Setup page loads
   - [ ] Anomaly Detection shows no anomalies initially
   - [ ] Geolocation Tracking shows login history
   - [ ] Security Settings loads without errors

---

## 🚀 Key Endpoints Available

### 2FA Endpoints
```
POST   /api/security/2fa/generate-secret
POST   /api/security/2fa/verify-setup
POST   /api/security/2fa/verify-login
POST   /api/security/2fa/backup-code
DELETE /api/security/2fa/disable
GET    /api/security/2fa/status
```

### Anomaly Detection Endpoints
```
GET    /api/security/anomalies
GET    /api/security/anomalies/stats
PATCH  /api/security/anomalies/:id/resolve
GET    /api/security/anomalies/admin/all
```

### Geolocation Endpoints
```
GET    /api/security/geolocation/history
POST   /api/security/geolocation/:id/trust
GET    /api/security/geolocation/stats
GET    /api/security/geolocation/admin/suspicious
```

### Encryption Key Rotation Endpoints
```
POST   /api/security/encryption/keys/create-version
POST   /api/security/encryption/keys/start-reencryption
GET    /api/security/encryption/keys/:id/progress
GET    /api/security/encryption/keys/active
POST   /api/security/encryption/keys/:v/deprecate
POST   /api/security/encryption/keys/:v/retire
GET    /api/security/encryption/keys/history
```

### GDPR Endpoints
```
GET    /api/security/gdpr/status
POST   /api/security/gdpr/consent
POST   /api/security/gdpr/request-data
GET    /api/security/gdpr/export-data
POST   /api/security/gdpr/request-erasure
PATCH  /api/security/gdpr/privacy-settings
GET    /api/security/gdpr/admin/pending-requests
POST   /api/security/gdpr/admin/process-request
```

---

## 🧪 Test Scenarios

### Test 2FA Setup
```
1. Go to Security Settings
2. Click "Enable 2FA"
3. Scan QR code with Google Authenticator
4. Enter 6-digit code
5. Save backup codes
6. Logout and login again
7. Verify 2FA token is required
```

### Test Anomaly Detection
```
1. Create admin account
2. Login from multiple countries (simulate in code)
3. Attempt rapid file access
4. Check anomalies dashboard
5. Resolve detected anomalies
```

### Test Geolocation Tracking
```
1. Login from different IP
2. Check login history page
3. Verify location, device, time shown
4. Mark location as trusted
5. Check if trusted flag persists
```

### Test GDPR Features
```
1. Go to Security Settings
2. Update privacy preferences
3. Request data export
4. Download and verify ZIP file
5. Request account deletion
6. Check admin panel for pending requests
```

---

## 📊 Database Indexes

The system automatically creates these indexes for performance:

```
users:
  - username (unique)
  - email (unique)
  - isLocked
  - createdAt

files:
  - owner, uploadedAt
  - sensitivity
  - isHidden
  - encryptedName (unique)

activitylogs:
  - user, timestamp
  - action, status
  - ipAddress

geolocationlogs:
  - user, loginAt
  - isSuspicious, user

anomalydetections:
  - user, detectedAt
  - severity, status

twofactorauths:
  - user (unique)
  - isEnabled
```

---

## 🔒 Security Notes

### 2FA Best Practices
- Always backup recovery codes
- Store backup codes offline
- Don't share QR code or secret
- Update backup codes if compromised

### Anomaly Detection
- Initial learning period (7-14 days)
- Adjust thresholds based on your usage
- Review false positives weekly
- Archive resolved anomalies

### GDPR Compliance
- Log all data access
- Maintain audit trail
- Honor data deletion requests within 30 days
- Respect user privacy preferences

### Key Rotation
- Rotate keys every 3 months
- Verify re-encryption completes
- Keep old keys for 6 months
- Monitor re-encryption progress

---

## 🆘 Troubleshooting

### Redis Connection Failed
```
Error: ECONNREFUSED at localhost:6379

Solution:
1. Check Redis is running: redis-cli ping
2. Check REDIS_HOST in .env
3. Check port 6379 is not blocked
```

### 2FA QR Code Not Showing
```
Error: QR code blank/not loading

Solution:
1. Verify qrcode package installed: npm ls qrcode
2. Check browser console for errors
3. Verify /api/security/2fa/generate-secret returns qrCode
```

### Geolocation Data Missing
```
Error: Location shows as Unknown

Solution:
1. Check IP is public (not 127.0.0.1)
2. Verify geoip-lite package installed
3. Check internet connection for geo-lookup
```

### Rate Limiting Too Strict
```
Error: Too many requests error

Solution:
1. Adjust limits in performanceOptimization.js
2. Increase max attempts: max: 5 → max: 10
3. Increase time window: windowMs: 15 * 60 * 1000
```

### Database Index Errors
```
Error: Duplicate key value violates unique constraint

Solution:
1. Clear existing data: db.collection.deleteMany({})
2. Create fresh indexes: npm run seed
3. Restart MongoDB
```

---

## 📈 Performance Optimization

### Enable Caching
```javascript
// In controllers
app.get('/api/endpoint',
  performanceOptimization.cacheMiddleware(3600),
  controllerFunction
);
```

### Monitor Performance
```javascript
// Enable performance monitoring
app.use(performanceOptimization.performanceMonitor);

// Check slow queries
// Look for console warnings: "SLOW QUERY: GET /api/..."
```

### Check Cache Stats
```bash
# In your code
const stats = await performanceOptimization.getCacheStats();
console.log(stats);
```

---

## 📚 Next Steps

1. **Review the Advanced Features Guide**: Read `ADVANCED_FEATURES_GUIDE.md`
2. **Test Each Feature**: Go through test scenarios above
3. **Configure Custom Settings**: Adjust thresholds and preferences
4. **Deploy to Production**: Follow deployment guide
5. **Monitor System**: Watch for anomalies and performance
6. **Plan Enhancements**: Add additional features as needed

---

## 📞 Support

For issues or questions:

1. Check troubleshooting section above
2. Review `ADVANCED_FEATURES_GUIDE.md`
3. Check console logs for errors
4. Verify all environment variables set
5. Check database connection status

---

**Congratulations! Your SecureAccessX system now has enterprise-grade advanced security features!** 🎉

---

*Installation Guide v2.0*  
*Last Updated: May 2, 2026*
