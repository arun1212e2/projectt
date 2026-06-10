# 🚀 Quick Reference Card - Dual-Mode Phase 1

## 📍 Core Files Created (7 files)

```
backend/src/utils/advancedFileEncryption.js      ← AES-256 encryption
backend/src/utils/hiddenFileStorage.js           ← Vault management
backend/src/utils/windowsStartupManager.js       ← Windows Registry
backend/src/controllers/dualModeLoginController.js ← Login logic
backend/src/routes/fileHideRoutes.js             ← File operations
backend/src/routes/fileHideAuthRoutes.js         ← Auth endpoints
electron-main.js (enhanced)                      ← System integration
```

---

## 🔄 4-Step Integration

### Step 1: Backend Server (backend/src/server.js)
```javascript
const fileHideRoutes = require('./routes/fileHideRoutes');
const dualModeAuthRoutes = require('./routes/fileHideAuthRoutes');
const HiddenFileStorage = require('./utils/hiddenFileStorage');

const storage = new HiddenFileStorage();
storage.initializeVault();

app.use('/api/files', fileHideRoutes);
app.use('/api/dual-auth', dualModeAuthRoutes);
```

### Step 2: File Model (backend/src/models/File.js)
```javascript
// Add to schema:
isHidden: { type: Boolean, default: false },
encryptedPath: String,
visibility: { type: String, enum: ['public', 'private', 'owner_only'] },
hiddenAt: Date,
hiddenBy: { type: Schema.Types.ObjectId, ref: 'User' }
```

### Step 3: Auth Middleware (backend/src/middleware/auth.js)
```javascript
// After token verification:
if (req.user.mode === 'normal') {
  req.filterHiddenFiles = true;
}
```

### Step 4: Environment Variables (.env)
```
OWNER_PASSWORD=YourSecureKey123!
ENABLE_DUAL_MODE=true
JWT_SECRET=your-jwt-secret-min-32-chars
```

---

## 📱 API Quick Reference

### Login Endpoint
```bash
# Initialize (first run)
POST /api/dual-auth/initialize
{ "ownerPassword": "...", "normalPassword": "..." }

# Login (auto-detects mode)
POST /api/dual-auth/login
{ "password": "..." }
```

### File Operations
```bash
# Hide file (owner only)
POST /api/files/hide/:fileId

# Unhide file (owner only)
POST /api/files/unhide/:fileId

# List hidden files
GET /api/files/hidden

# Get vault stats
GET /api/files/vault-info
```

### Electron IPC
```javascript
// Frontend
const result = await window.electron.invoke('enable-system-autostart');
const stats = await window.electron.invoke('get-vault-stats');
```

---

## 🧪 Quick Testing

```bash
# Test API
curl -X POST http://localhost:5000/api/dual-auth/login \
  -H "Content-Type: application/json" \
  -d '{"password": "TestPassword123!"}'

# Check system
node -e "
const WSM = require('./backend/src/utils/windowsStartupManager');
console.log(WSM.setupAutoStart());
"
```

---

## 🔐 Security Chain

```
Password Input
    ↓
PBKDF2 (100,000 iterations) → 256-bit Key
    ↓
AES-256-GCM Encryption → Ciphertext + Auth Tag
    ↓
Store in Hidden Vault (AppData) with NTFS hidden attributes
    ↓
Metadata encrypted separately
```

---

## ✅ Testing Checklist

### Backend
- [ ] Server starts, no errors
- [ ] All 9 auth endpoints respond
- [ ] All 6 file endpoints respond
- [ ] Vault directory created
- [ ] Registry entry (Windows)

### Frontend
- [ ] Login works (owner)
- [ ] Login works (normal)
- [ ] Owner sees all files
- [ ] Normal user sees filtered files
- [ ] Hide/unhide buttons work

### System
- [ ] Auto-start enabled (Windows)
- [ ] Vault folder hidden
- [ ] Files encrypted (not readable)
- [ ] Session timeout works
- [ ] Activity logging works

---

## 📊 Token Info

```javascript
// Owner Token (8 hours)
{
  userId: "...",
  mode: "owner",
  role: "admin",
  iat: timestamp,
  exp: timestamp + 8h
}

// Normal Token (1 hour)
{
  userId: "...",
  mode: "normal",
  role: "user",
  iat: timestamp,
  exp: timestamp + 1h
}
```

---

## 🔑 Key Functions

```javascript
// Encryption
const enc = new AdvancedFileEncryption(password);
const metadata = await enc.encryptFile(input, output);
await enc.decryptFile(input, output, metadata);

// Vault
const storage = new HiddenFileStorage();
storage.initializeVault();
storage.listHiddenFiles();
storage.getVaultStats();

// Windows
WindowsStartupManager.setupAutoStart();
WindowsStartupManager.isAutoStartEnabled();
WindowsStartupManager.disableAutoStart();

// Login
DualModeLoginController.login(req, res);
DualModeLoginController.logout(req, res);
DualModeLoginController.switchMode(req, res);
```

---

## 🚨 Common Issues

| Issue | Solution |
|-------|----------|
| Module not found | Run `npm install` in correct directory |
| DB connection failed | Check MongoDB running & .env |
| Vault not created | Run as Admin, check permissions |
| Registry fails | Run as Admin (Windows UAC) |
| API returns 403 | Check mode='owner' not 'normal' |

---

## 📈 Performance Targets

- Encryption (100MB): ~2000ms ✓
- Decryption (100MB): ~2000ms ✓
- Login: ~50ms ✓
- Key derivation: ~200ms ✓
- List files: <10ms ✓

---

## 🎯 Success = ✅ All Tests Pass

```
✅ Owner can hide files
✅ Hidden files encrypted (AES-256)
✅ Normal user can't see hidden files
✅ Auto-start registry entry created
✅ Vault folder hidden (Windows)
✅ All API endpoints working
✅ Session tokens expire correctly
```

---

## 📚 Documentation Files

| File | Purpose |
|------|---------|
| DUAL_MODE_SYSTEM_PHASE1.md | Full specs (2000+ lines) |
| PHASE1_INTEGRATION_GUIDE.md | How to integrate |
| DUAL_MODE_API_REFERENCE.md | API examples |
| PHASE1_ACTION_CHECKLIST.md | Step-by-step tasks |
| DUAL_MODE_PHASE1_SUMMARY.md | Overview |

---

## ⏱️ Estimated Time

| Task | Time |
|------|------|
| Backend integration | 2-3 hrs |
| Frontend updates | 2-3 hrs |
| Testing | 1-2 hrs |
| Deployment | 1 hr |
| **TOTAL** | **6-9 hrs** |

---

## 🎓 Key Concepts

- **AES-256-GCM**: Military-grade encryption
- **PBKDF2**: Password-based key derivation
- **JWT**: Stateless session tokens
- **NTFS Hidden**: OS-level file invisibility
- **Vault**: Encrypted file storage in AppData
- **Dual-Mode**: Owner (full access) vs Normal (limited)

---

## 🚀 Start Here

1. **Read**: PHASE1_INTEGRATION_GUIDE.md
2. **Follow**: PHASE1_ACTION_CHECKLIST.md (Priority 1)
3. **Test**: Use curl examples from DUAL_MODE_API_REFERENCE.md
4. **Deploy**: npm run electron-build

---

**Print this card and keep it handy during implementation!** 📄

**Version 1.0** | Created: May 5, 2026 | Status: ✅ Ready
