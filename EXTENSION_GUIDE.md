# 🔧 How to Extend SecureAccessX

Complete guide to adding new features to your existing system without breaking anything.

---

## Architecture Overview

```
Current System Structure:
├── Models (Database Schemas)
├── Controllers (Business Logic)
├── Routes (API Endpoints)
├── Middleware (Auth, Validation)
├── Utils (Helpers)
└── Frontend Pages (React Components)

Extension Pattern:
New Feature = New Model + New Controller + New Route + New Page
```

---

## How to Add a New Feature: Step-by-Step Example

Let's add **Two-Factor Authentication (2FA)** as an example:

### Step 1: Create the Model

Create `backend/src/models/TwoFactorSecret.js`:

```javascript
const mongoose = require('mongoose');

/**
 * Two-Factor Authentication Secret Schema
 * Stores TOTP secrets for each user
 */
const twoFactorSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  secret: {
    type: String,
    required: true // Base32 encoded secret
  },
  backupCodes: [String], // Recovery codes if user loses authenticator
  isEnabled: {
    type: Boolean,
    default: false
  },
  enabledAt: Date,
  lastUsedCode: String,
  lastUsedAt: Date,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('TwoFactorSecret', twoFactorSchema);
```

### Step 2: Create the Controller

Create `backend/src/controllers/twoFactorController.js`:

```javascript
const speakeasy = require('speakeasy');
const qrcode = require('qrcode');
const TwoFactorSecret = require('../models/TwoFactorSecret');
const User = require('../models/User');
const ActivityLog = require('../models/ActivityLog');

/**
 * Generate 2FA setup (QR code)
 */
exports.generateTwoFactorSetup = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Generate secret
    const secret = speakeasy.generateSecret({
      name: `SecureAccessX (${req.user.username})`,
      issuer: 'SecureAccessX',
      length: 32
    });

    // Generate QR code
    const qrCode = await qrcode.toDataURL(secret.otpauth_url);

    // Generate backup codes
    const backupCodes = Array.from({ length: 10 }, () => 
      Math.random().toString(36).substring(2, 10).toUpperCase()
    );

    // Save temporarily (not yet verified)
    const tempSecret = await TwoFactorSecret.findOneAndUpdate(
      { user: userId },
      {
        user: userId,
        secret: secret.base32,
        backupCodes: backupCodes.map(code => 
          // Hash backup codes before storing
          require('crypto').createHash('sha256').update(code).digest('hex')
        ),
        isEnabled: false
      },
      { upsert: true, new: true }
    );

    res.json({
      success: true,
      qrCode: qrCode,
      secret: secret.base32,
      backupCodes: backupCodes // Show to user once
    });

  } catch (error) {
    console.error('2FA Setup Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate 2FA setup'
    });
  }
};

/**
 * Verify 2FA and enable it
 */
exports.verifyAndEnable2FA = async (req, res) => {
  try {
    const { token } = req.body;
    const userId = req.user.id;

    // Get user's temporary secret
    const twoFactor = await TwoFactorSecret.findOne({ user: userId });
    if (!twoFactor) {
      return res.status(400).json({
        success: false,
        message: 'No pending 2FA setup'
      });
    }

    // Verify the token
    const verified = speakeasy.totp.verify({
      secret: twoFactor.secret,
      encoding: 'base32',
      token: token,
      window: 2 // Allow 2 time windows for clock skew
    });

    if (!verified) {
      return res.status(401).json({
        success: false,
        message: 'Invalid verification code'
      });
    }

    // Enable 2FA
    twoFactor.isEnabled = true;
    twoFactor.enabledAt = new Date();
    await twoFactor.save();

    // Log activity
    await ActivityLog.create({
      user: userId,
      username: req.user.username,
      action: 'TWO_FACTOR_ENABLED',
      status: 'success',
      ipAddress: req.ip,
      userAgent: req.get('user-agent')
    });

    res.json({
      success: true,
      message: '2FA enabled successfully'
    });

  } catch (error) {
    console.error('2FA Verification Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to verify 2FA'
    });
  }
};

/**
 * Verify token during login
 */
exports.verify2FAToken = async (req, res) => {
  try {
    const { token } = req.body;
    const userId = req.user.id;

    const twoFactor = await TwoFactorSecret.findOne({ user: userId });
    if (!twoFactor || !twoFactor.isEnabled) {
      return res.status(400).json({
        success: false,
        message: '2FA not enabled'
      });
    }

    // Verify the token
    const verified = speakeasy.totp.verify({
      secret: twoFactor.secret,
      encoding: 'base32',
      token: token,
      window: 2
    });

    if (!verified) {
      // Log failed 2FA attempt
      await ActivityLog.create({
        user: userId,
        username: req.user.username,
        action: 'TWO_FACTOR_FAILED',
        status: 'failed',
        details: 'Invalid 2FA token',
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      });

      return res.status(401).json({
        success: false,
        message: 'Invalid 2FA token'
      });
    }

    // Update last used
    twoFactor.lastUsedCode = token;
    twoFactor.lastUsedAt = new Date();
    await twoFactor.save();

    // Log successful verification
    await ActivityLog.create({
      user: userId,
      username: req.user.username,
      action: 'TWO_FACTOR_SUCCESS',
      status: 'success',
      ipAddress: req.ip,
      userAgent: req.get('user-agent')
    });

    res.json({
      success: true,
      message: '2FA verification successful'
    });

  } catch (error) {
    console.error('2FA Token Verification Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to verify 2FA token'
    });
  }
};

/**
 * Disable 2FA
 */
exports.disable2FA = async (req, res) => {
  try {
    const { password } = req.body;
    const userId = req.user.id;

    // Verify password before disabling
    const user = await User.findById(userId);
    const isValidPassword = await user.matchPassword(password);
    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        message: 'Invalid password'
      });
    }

    // Disable 2FA
    await TwoFactorSecret.updateOne(
      { user: userId },
      { isEnabled: false }
    );

    // Log activity
    await ActivityLog.create({
      user: userId,
      username: req.user.username,
      action: 'TWO_FACTOR_DISABLED',
      status: 'success',
      ipAddress: req.ip,
      userAgent: req.get('user-agent')
    });

    res.json({
      success: true,
      message: '2FA disabled'
    });

  } catch (error) {
    console.error('2FA Disable Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to disable 2FA'
    });
  }
};
```

### Step 3: Create the Routes

Create `backend/src/routes/twoFactorRoutes.js`:

```javascript
const express = require('express');
const router = express.Router();
const twoFactorController = require('../controllers/twoFactorController');
const authMiddleware = require('../middleware/auth');

/**
 * 2FA Routes
 * All routes require authentication
 */

// Generate 2FA setup (QR code + secret)
router.post(
  '/setup',
  authMiddleware,
  twoFactorController.generateTwoFactorSetup
);

// Verify and enable 2FA
router.post(
  '/verify',
  authMiddleware,
  twoFactorController.verifyAndEnable2FA
);

// Verify 2FA token during login
router.post(
  '/validate',
  authMiddleware,
  twoFactorController.verify2FAToken
);

// Disable 2FA
router.post(
  '/disable',
  authMiddleware,
  twoFactorController.disable2FA
);

module.exports = router;
```

### Step 4: Mount Routes in Server

Edit `backend/src/server.js`:

```javascript
// Add to the routes section:
const twoFactorRoutes = require('./routes/twoFactorRoutes');

// Mount 2FA routes
app.use('/api/2fa', twoFactorRoutes);
```

### Step 5: Create Frontend UI Component

Create `frontend/src/pages/TwoFactorSetup.js`:

```javascript
import React, { useState } from 'react';
import api from '../utils/api';

/**
 * Two-Factor Authentication Setup Page
 */
function TwoFactorSetup() {
  const [step, setStep] = useState('start'); // start, scan, verify, success
  const [qrCode, setQrCode] = useState(null);
  const [secret, setSecret] = useState(null);
  const [backupCodes, setBackupCodes] = useState([]);
  const [verificationCode, setVerificationCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Step 1: Generate setup
  const handleGenerateSetup = async () => {
    setLoading(true);
    try {
      const res = await api.post('/2fa/setup');
      setQrCode(res.data.qrCode);
      setSecret(res.data.secret);
      setBackupCodes(res.data.backupCodes);
      setStep('scan');
      setError('');
    } catch (err) {
      setError('Failed to generate 2FA setup');
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify token
  const handleVerifyToken = async () => {
    if (!verificationCode) {
      setError('Enter verification code');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/2fa/verify', {
        token: verificationCode
      });
      setStep('success');
      setError('');
    } catch (err) {
      setError('Invalid verification code. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow">
      <h1 className="text-2xl font-bold mb-6">Two-Factor Authentication</h1>

      {step === 'start' && (
        <div>
          <p className="text-gray-600 mb-6">
            Secure your account with Two-Factor Authentication
          </p>
          <button
            onClick={handleGenerateSetup}
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700"
          >
            {loading ? 'Generating...' : 'Start Setup'}
          </button>
        </div>
      )}

      {step === 'scan' && (
        <div>
          <p className="text-gray-600 mb-4">
            Scan this QR code with your authenticator app:
          </p>
          {qrCode && <img src={qrCode} alt="QR Code" className="mb-4" />}
          <p className="text-sm text-gray-500 mb-4">
            Or enter manually: <code className="bg-gray-100 p-1">{secret}</code>
          </p>
          <input
            type="text"
            placeholder="6-digit code from app"
            value={verificationCode}
            onChange={(e) => setVerificationCode(e.target.value)}
            className="w-full border p-2 rounded-lg mb-4"
            maxLength="6"
          />
          {error && <p className="text-red-600 text-sm mb-4">{error}</p>}
          <button
            onClick={handleVerifyToken}
            disabled={loading}
            className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700"
          >
            {loading ? 'Verifying...' : 'Verify'}
          </button>
        </div>
      )}

      {step === 'success' && (
        <div>
          <p className="text-green-600 font-bold mb-4">✓ 2FA Enabled!</p>
          <p className="text-gray-600 mb-4">
            Save these backup codes in a safe place:
          </p>
          <div className="bg-gray-100 p-4 rounded-lg mb-4">
            {backupCodes.map((code, i) => (
              <p key={i} className="font-mono text-sm">{code}</p>
            ))}
          </div>
          <button
            onClick={() => window.location.href = '/dashboard'}
            className="w-full bg-blue-600 text-white py-2 rounded-lg"
          >
            Done
          </button>
        </div>
      )}
    </div>
  );
}

export default TwoFactorSetup;
```

### Step 6: Install Dependencies

```bash
cd backend
npm install speakeasy qrcode
```

---

## How to Extend Existing Endpoints

### Example: Add New Field to File Model

**Before**:
```javascript
// File.js
const fileSchema = new mongoose.Schema({
  originalName: String,
  sensitivity: String,
  // ... other fields
});
```

**After**:
```javascript
// Add new field
const fileSchema = new mongoose.Schema({
  originalName: String,
  sensitivity: String,
  watermarked: Boolean,  // ← NEW FIELD
  watermarkText: String, // ← NEW FIELD
  tags: [String]
});
```

Then update controller:
```javascript
// In fileController.js uploadFile()
exports.uploadFile = async (req, res) => {
  try {
    const { sensitivity, tags, watermarkText } = req.body;
    
    // ... existing code ...
    
    const newFile = new File({
      originalName: originalFilename,
      sensitivity,
      tags,
      watermarkText,  // ← ADD THIS
      watermarked: !!watermarkText  // ← ADD THIS
    });
    
    await newFile.save();
    // ... rest of code
  } catch (error) {
    // ... error handling
  }
};
```

---

## How to Add New Socket.io Events

### In `backend/src/server.js`:

```javascript
// Add to Socket.io connection handler
io.on('connection', (socket) => {
  socket.on('join-room', (userId) => {
    // ... existing code ...
  });

  // ← ADD NEW EVENT
  socket.on('request-file-download', (fileId) => {
    console.log(`File download requested: ${fileId}`);
    
    // Broadcast to admins
    io.to('admin-room').emit('file-download-alert', {
      fileId,
      userId: socket.userId,
      timestamp: new Date()
    });
  });

  // ← ADD ANOTHER EVENT
  socket.on('enable-notifications', (preferences) => {
    socket.preferences = preferences;
    socket.emit('notification-preferences-saved', {
      success: true
    });
  });
});
```

### In `frontend/src/utils/socket.js`:

```javascript
// Add listeners
export const onFileDownloadAlert = (callback) => {
  socket?.on('file-download-alert', callback);
};

export const emitRequestFileDownload = (fileId) => {
  socket?.emit('request-file-download', fileId);
};
```

---

## How to Add New React Pages

### Create New Page: `frontend/src/pages/SettingsPage.js`

```javascript
import React, { useState } from 'react';
import api from '../utils/api';

function SettingsPage() {
  const [settings, setSettings] = useState({
    notificationsEnabled: true,
    emailAlerts: true
  });
  const [message, setMessage] = useState('');

  const handleSave = async () => {
    try {
      await api.post('/user/settings', settings);
      setMessage('Settings saved successfully');
    } catch (error) {
      setMessage('Failed to save settings');
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Settings</h1>
      
      <div className="bg-white p-6 rounded-lg shadow">
        <label className="block mb-4">
          <input
            type="checkbox"
            checked={settings.notificationsEnabled}
            onChange={(e) => setSettings({
              ...settings,
              notificationsEnabled: e.target.checked
            })}
          />
          Enable Notifications
        </label>

        <label className="block mb-6">
          <input
            type="checkbox"
            checked={settings.emailAlerts}
            onChange={(e) => setSettings({
              ...settings,
              emailAlerts: e.target.checked
            })}
          />
          Email Alerts
        </label>

        <button
          onClick={handleSave}
          className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
        >
          Save Settings
        </button>

        {message && (
          <p className="mt-4 text-green-600">{message}</p>
        )}
      </div>
    </div>
  );
}

export default SettingsPage;
```

### Add Route in `frontend/src/App.js`:

```javascript
import SettingsPage from './pages/SettingsPage';

// In your routes:
<Route element={<ProtectedRoute />}>
  <Route path="/dashboard" element={<DashboardPage />} />
  <Route path="/files" element={<FileManagerPage />} />
  <Route path="/logs" element={<LogsPage />} />
  <Route path="/settings" element={<SettingsPage />} />  {/* ← ADD THIS */}
  <Route element={<AdminRoute />}>
    <Route path="/admin" element={<AdminPage />} />
  </Route>
</Route>
```

---

## Extension Checklist

When adding a new feature, ensure:

- [ ] **Model created** - New MongoDB schema in `models/`
- [ ] **Controller created** - Business logic in `controllers/`
- [ ] **Routes created** - API endpoints in `routes/`
- [ ] **Routes mounted** - Added to `server.js`
- [ ] **Middleware added** - Auth checks if needed
- [ ] **Validation added** - Input validation in routes
- [ ] **Error handling** - Try-catch blocks
- [ ] **Activity logging** - Create ActivityLog entries
- [ ] **Frontend page** - React component (if user-facing)
- [ ] **Frontend route** - Added to `App.js`
- [ ] **Frontend utils** - API calls in `utils/api.js`
- [ ] **Socket.io events** - If real-time needed
- [ ] **Documentation** - Comments in code
- [ ] **Testing** - Manual test the feature
- [ ] **Dependencies** - Updated `package.json`

---

## Common Extension Patterns

### Pattern 1: Add Admin-Only Endpoint

```javascript
router.post('/admin/action', authMiddleware, isAdmin, async (req, res) => {
  // Only admins can access
});
```

### Pattern 2: Add User-Owned Resource Check

```javascript
router.get('/:id', authMiddleware, async (req, res) => {
  const item = await Model.findById(req.params.id);
  
  // Check ownership
  if (item.owner.toString() !== req.user.id) {
    return res.status(403).json({ message: 'Access denied' });
  }
  
  res.json(item);
});
```

### Pattern 3: Add Validation Middleware

```javascript
const { body, validationResult } = require('express-validator');

router.post('/create', [
  body('name').notEmpty().trim(),
  body('email').isEmail(),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    next();
  }
], authMiddleware, controller.create);
```

---

## Testing Your Extension

```javascript
// Test 2FA with curl:
curl -X POST http://localhost:5000/api/2fa/setup \
  -H "Authorization: Bearer YOUR_TOKEN"

// Expected response:
{
  "success": true,
  "qrCode": "data:image/png;base64,...",
  "secret": "JBSWY3DPEBLW64TMMQ....",
  "backupCodes": ["ABC123DE", "XYZ789WU", ...]
}
```

---

## Performance Tips

1. **Add indexes** for frequently queried fields
2. **Use pagination** for large datasets
3. **Cache responses** with Redis if needed
4. **Validate early** to prevent unnecessary processing
5. **Log strategically** - Don't log every single request

---

**You now have the pattern to extend SecureAccessX indefinitely!** 🚀

