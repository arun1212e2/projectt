# 🔐 SecureAccessX Dual-Mode System - Phase 1 Implementation

## Overview
Transform SecureAccessX into a **system-level dual-mode vault** where:
- **Owner Mode**: Password-protected access to all files, encryption controls
- **Normal Mode**: Encrypted files locked and invisible to normal users

---

## 📋 Phase 1 Roadmap

### Sprint 1: Core Infrastructure (Week 1)
- [ ] Enhanced file encryption module (AES-256)
- [ ] Hidden file storage in AppData
- [ ] Windows Registry startup integration
- [ ] Owner/Normal mode detection system

### Sprint 2: UI & UX (Week 2)
- [ ] Dual-mode login screen
- [ ] File hide/show functionality
- [ ] Owner dashboard enhancements
- [ ] Session management

### Sprint 3: System Integration (Week 3)
- [ ] Windows Service wrapper (optional)
- [ ] NTFS permission locking
- [ ] Auto-lock on system lock
- [ ] Activity logging enhancements

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────┐
│         Windows Startup (Registry Hook)              │
├─────────────────────────────────────────────────────┤
│                                                      │
│  ┌──────────────────────────────────────────────┐  │
│  │   SecureAccessX Electron App                 │  │
│  │   (Auto-launches at boot)                    │  │
│  ├──────────────────────────────────────────────┤  │
│  │                                              │  │
│  │  ┌─────────────────────────────────────┐   │  │
│  │  │  Login Screen                       │   │  │
│  │  │  - Owner Password                   │   │  │
│  │  │  - Normal User (auto-detect)        │   │  │
│  │  └─────────────────────────────────────┘   │  │
│  │              ↓                              │  │
│  │  ┌─────────────────────────────────────┐   │  │
│  │  │  Mode Selector                      │   │  │
│  │  │  ✓ Owner Mode (with password)       │   │  │
│  │  │  ○ Normal Mode (hidden vault)       │   │  │
│  │  └─────────────────────────────────────┘   │  │
│  │              ↓ ↓                           │  │
│  │    ┌──────────┴──────────┐               │  │
│  │    │                     │               │  │
│  │ ┌──▼──────────┐   ┌──────▼──────┐      │  │
│  │ │ OWNER MODE  │   │ NORMAL MODE │      │  │
│  │ │ • All files │   │ • Locked    │      │  │
│  │ │ • Encrypt   │   │ • Invisible │      │  │
│  │ │ • Hide      │   │ • System OK │      │  │
│  │ │ • Manage    │   │             │      │  │
│  │ └─────────────┘   └─────────────┘      │  │
│  │                                         │  │
│  └─────────────────────────────────────────┘  │
│                                                │
│  ┌─────────────────────────────────────────┐  │
│  │   Encrypted Storage                     │  │
│  │   ├─ AppData\SecureAccessX\vault\      │  │
│  │   │  ├─ encrypted_files.db             │  │
│  │   │  └─ keys.vault (encrypted)         │  │
│  │   └─ Hidden Attributes (NTFS)          │  │
│  └─────────────────────────────────────────┘  │
│                                                │
└─────────────────────────────────────────────────┘
```

---

## 🛠️ Implementation Tasks

### Task 1: Enhanced File Encryption Module
**File**: `backend/src/utils/advancedFileEncryption.js`

Features:
- AES-256-GCM encryption/decryption
- Key derivation (PBKDF2)
- File metadata encryption
- Integrity checking (HMAC)
- Batch encryption support

```javascript
// Usage example
const crypto = require('crypto');
const fs = require('fs');

class AdvancedFileEncryption {
  constructor(ownerPassword) {
    this.ownerPassword = ownerPassword;
    this.algorithm = 'aes-256-gcm';
  }

  // Derive encryption key from owner password
  deriveKey(salt = null) {
    if (!salt) salt = crypto.randomBytes(16);
    const key = crypto.pbkdf2Sync(
      this.ownerPassword,
      salt,
      100000,
      32, // 256 bits
      'sha256'
    );
    return { key, salt };
  }

  // Encrypt file
  encryptFile(inputPath, outputPath, password) {
    const { key, salt } = this.deriveKey();
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(this.algorithm, key, iv);
    
    const input = fs.createReadStream(inputPath);
    const output = fs.createWriteStream(outputPath);
    
    // Write salt and IV first
    output.write(salt);
    output.write(iv);
    
    input.pipe(cipher).pipe(output);
    
    return { salt, iv };
  }

  // Decrypt file
  decryptFile(inputPath, outputPath, password, salt, iv) {
    const { key } = this.deriveKey(salt);
    const decipher = crypto.createDecipheriv(this.algorithm, key, iv);
    
    const input = fs.createReadStream(inputPath);
    const output = fs.createWriteStream(outputPath);
    
    input.pipe(decipher).pipe(output);
  }
}

module.exports = AdvancedFileEncryption;
```

### Task 2: Hidden File Storage System
**File**: `backend/src/utils/hiddenFileStorage.js`

Features:
- Store files in `%APPDATA%\SecureAccessX\vault\`
- Map original paths to encrypted filenames
- NTFS hidden/system attributes
- File metadata tracking

```javascript
const path = require('path');
const os = require('os');
const fs = require('fs');
const { execSync } = require('child_process');

class HiddenFileStorage {
  constructor() {
    this.appDataPath = path.join(os.homedir(), 'AppData', 'Roaming', 'SecureAccessX', 'vault');
  }

  // Initialize hidden vault directory
  initializeVault() {
    if (!fs.existsSync(this.appDataPath)) {
      fs.mkdirSync(this.appDataPath, { recursive: true });
    }
    
    // Hide directory in Windows
    try {
      execSync(`attrib +h "${this.appDataPath}"`);
      execSync(`attrib +s "${this.appDataPath}"`);
    } catch (err) {
      console.log('Could not set hidden attributes');
    }
  }

  // Get hidden vault path
  getVaultPath(fileName) {
    return path.join(this.appDataPath, fileName);
  }

  // Hide individual file
  hideFile(filePath) {
    try {
      execSync(`attrib +h "${filePath}"`);
    } catch (err) {
      console.error('Failed to hide file:', err);
    }
  }

  // Show file (remove hidden attribute)
  showFile(filePath) {
    try {
      execSync(`attrib -h "${filePath}"`);
    } catch (err) {
      console.error('Failed to show file:', err);
    }
  }

  // Store file metadata
  storeMetadata(originalPath, hashedName, metadata) {
    const metadataPath = path.join(this.appDataPath, '.metadata.json');
    let data = {};
    
    if (fs.existsSync(metadataPath)) {
      data = JSON.parse(fs.readFileSync(metadataPath, 'utf8'));
    }
    
    data[hashedName] = {
      original: originalPath,
      encrypted: true,
      timestamp: new Date(),
      ...metadata
    };
    
    fs.writeFileSync(metadataPath, JSON.stringify(data, null, 2));
    this.hideFile(metadataPath);
  }
}

module.exports = HiddenFileStorage;
```

### Task 3: Windows Startup Integration
**File**: `backend/src/utils/windowsStartupManager.js`

Features:
- Add/remove registry entries
- Auto-start on Windows boot
- Run minimized/hidden
- Launch as current user (not admin)

```javascript
const path = require('path');
const { execSync } = require('child_process');
const os = require('os');

class WindowsStartupManager {
  static getRegistryPath() {
    return 'HKEY_CURRENT_USER\\Software\\Microsoft\\Windows\\CurrentVersion\\Run';
  }

  static getAppPath() {
    return path.join(process.resourcesPath || __dirname, 'SecureAccessX.exe');
  }

  // Register app to start at boot
  static enableAutoStart() {
    try {
      const registryPath = this.getRegistryPath();
      const appPath = this.getAppPath();
      const command = `reg add "${registryPath}" /v "SecureAccessX" /t REG_SZ /d "${appPath}" /f`;
      
      execSync(command, { windowsHide: true });
      console.log('✅ Auto-start enabled');
      return true;
    } catch (err) {
      console.error('❌ Failed to enable auto-start:', err);
      return false;
    }
  }

  // Remove app from startup
  static disableAutoStart() {
    try {
      const registryPath = this.getRegistryPath();
      const command = `reg delete "${registryPath}" /v "SecureAccessX" /f`;
      
      execSync(command, { windowsHide: true });
      console.log('✅ Auto-start disabled');
      return true;
    } catch (err) {
      console.error('❌ Failed to disable auto-start:', err);
      return false;
    }
  }

  // Check if auto-start is enabled
  static isAutoStartEnabled() {
    try {
      const registryPath = this.getRegistryPath();
      const command = `reg query "${registryPath}" /v "SecureAccessX"`;
      
      execSync(command, { windowsHide: true });
      return true;
    } catch (err) {
      return false;
    }
  }
}

module.exports = WindowsStartupManager;
```

### Task 4: Dual-Mode Login System
**File**: `backend/src/controllers/dualModeLoginController.js`

Features:
- Detect owner vs normal login
- Password validation
- Session tracking
- Mode switching

```javascript
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const AdminUser = require('../models/AdminUser');
const NormalUser = require('../models/NormalUser');

class DualModeLoginController {
  // Login handler - auto-detect mode
  static async login(req, res) {
    const { password } = req.body;

    try {
      // Try owner login first
      const owner = await AdminUser.findOne();
      
      if (owner && await bcrypt.compare(password, owner.password)) {
        // Owner login successful
        const token = jwt.sign(
          { userId: owner._id, mode: 'owner', role: 'admin' },
          process.env.JWT_SECRET,
          { expiresIn: '8h' }
        );

        res.json({
          mode: 'owner',
          token,
          message: 'Owner mode activated'
        });
        return;
      }

      // Try normal user login
      const normalUser = await NormalUser.findOne();
      
      if (normalUser && await bcrypt.compare(password, normalUser.password)) {
        // Normal mode login
        const token = jwt.sign(
          { userId: normalUser._id, mode: 'normal', role: 'user' },
          process.env.JWT_SECRET,
          { expiresIn: '1h' }
        );

        res.json({
          mode: 'normal',
          token,
          message: 'Normal mode activated'
        });
        return;
      }

      // No matching user
      res.status(401).json({ error: 'Invalid credentials' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }

  // Logout handler
  static async logout(req, res) {
    try {
      // Clear session
      req.session?.destroy();
      
      res.json({ message: 'Logged out successfully' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }

  // Switch mode (Owner only)
  static async switchMode(req, res) {
    const { newPassword, targetMode } = req.body;
    const { mode } = req.user;

    if (mode !== 'owner') {
      return res.status(403).json({ error: 'Only owner can switch modes' });
    }

    try {
      if (targetMode === 'normal') {
        // Switch to normal mode
        const normalUser = await NormalUser.findOne();
        
        const token = jwt.sign(
          { userId: normalUser._id, mode: 'normal', role: 'user' },
          process.env.JWT_SECRET,
          { expiresIn: '1h' }
        );

        res.json({
          message: 'Switched to normal mode',
          token
        });
      }
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
}

module.exports = DualModeLoginController;
```

### Task 5: Enhanced File Hide/Show Routes
**File**: `backend/src/routes/fileHideRoutes.js`

```javascript
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const File = require('../models/File');
const AdvancedFileEncryption = require('../utils/advancedFileEncryption');
const HiddenFileStorage = require('../utils/hiddenFileStorage');

const storage = new HiddenFileStorage();

// Hide file (Owner only)
router.post('/hide/:fileId', auth, async (req, res) => {
  try {
    if (req.user.mode !== 'owner') {
      return res.status(403).json({ error: 'Only owner can hide files' });
    }

    const file = await File.findById(req.params.fileId);
    if (!file) return res.status(404).json({ error: 'File not found' });

    // Encrypt and move to hidden storage
    const encryption = new AdvancedFileEncryption(req.user.ownerPassword);
    const hashedName = require('crypto')
      .createHash('sha256')
      .update(file._id.toString())
      .digest('hex');

    const vaultPath = storage.getVaultPath(hashedName);
    encryption.encryptFile(file.path, vaultPath, req.user.ownerPassword);

    // Update file record
    file.isHidden = true;
    file.encryptedPath = vaultPath;
    file.visibility = 'owner_only';
    await file.save();

    // Hide file in OS
    storage.hideFile(vaultPath);

    res.json({
      message: 'File hidden successfully',
      file
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Unhide file (Owner only)
router.post('/unhide/:fileId', auth, async (req, res) => {
  try {
    if (req.user.mode !== 'owner') {
      return res.status(403).json({ error: 'Only owner can unhide files' });
    }

    const file = await File.findById(req.params.fileId);
    if (!file) return res.status(404).json({ error: 'File not found' });

    // Decrypt from hidden storage
    const encryption = new AdvancedFileEncryption(req.user.ownerPassword);
    const hashedName = require('crypto')
      .createHash('sha256')
      .update(file._id.toString())
      .digest('hex');

    const vaultPath = storage.getVaultPath(hashedName);
    encryption.decryptFile(vaultPath, file.path, req.user.ownerPassword);

    // Update file record
    file.isHidden = false;
    file.visibility = 'private';
    await file.save();

    // Show file in OS
    storage.showFile(file.path);

    res.json({
      message: 'File unhidden successfully',
      file
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
```

### Task 6: Electron Enhanced Auto-Launch
**File**: `electron-main.js` (Enhanced)

```javascript
const electron = require('electron');
const AutoLaunch = require('auto-launch');
const path = require('path');

const { app, BrowserWindow, ipcMain } = electron;

// Initialize auto-launcher
const autoLaunch = new AutoLaunch({
  name: 'SecureAccessX',
  path: app.getPath('exe'),
  isHidden: false // Set to true for silent startup
});

// Enable auto-launch at startup
app.on('ready', () => {
  autoLaunch.isEnabled().then(isEnabled => {
    if (!isEnabled) {
      autoLaunch.enable();
    }
  });

  createWindow();
});

// IPC: Enable/disable auto-start
ipcMain.handle('toggle-autostart', async (event, enable) => {
  try {
    if (enable) {
      await autoLaunch.enable();
      return { success: true, message: 'Auto-start enabled' };
    } else {
      await autoLaunch.disable();
      return { success: true, message: 'Auto-start disabled' };
    }
  } catch (err) {
    return { success: false, error: err.message };
  }
});

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'electron-preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  const isDev = require('electron-is-dev');
  const startUrl = isDev
    ? 'http://localhost:3000'
    : `file://${path.join(__dirname, '../build/index.html')}`;

  mainWindow.loadURL(startUrl);
}

module.exports = { autoLaunch };
```

---

## 📊 Database Schema Updates

### Update File Model
```javascript
// backend/src/models/File.js - Add fields

const fileSchema = new Schema({
  // ... existing fields ...
  
  isHidden: { type: Boolean, default: false },
  encryptedPath: { type: String }, // Path in hidden vault
  visibility: {
    type: String,
    enum: ['public', 'private', 'owner_only'],
    default: 'private'
  },
  encryptionKey: { type: String }, // Encrypted with owner password
  hiddenAt: { type: Date },
  hiddenBy: { type: Schema.Types.ObjectId, ref: 'User' }
});
```

---

## 🔒 Security Checklist

- [ ] AES-256 encryption for all hidden files
- [ ] PBKDF2 key derivation (100,000 iterations)
- [ ] NTFS hidden attributes on vault directory
- [ ] File integrity checking (HMAC-SHA256)
- [ ] Session tokens with 8-hour expiry for owner, 1-hour for normal
- [ ] Audit log for all hide/unhide operations
- [ ] Failed login attempt tracking
- [ ] Auto-lock after 30 minutes of inactivity
- [ ] No plaintext password storage

---

## 🧪 Testing Checklist

### Phase 1 Testing
- [ ] Owner login and file encryption
- [ ] Normal user mode file invisibility
- [ ] Windows auto-start functionality
- [ ] File hide/unhide operations
- [ ] Vault directory permissions
- [ ] Logout and session clearing
- [ ] Multi-user system compatibility
- [ ] Encrypted file recovery

---

## 📦 Dependencies to Add

```json
{
  "auto-launch": "^5.0.5",
  "crypto": "builtin",
  "child_process": "builtin",
  "windows-registry": "^1.0.0"
}
```

---

## 🚀 Phase 1 Success Criteria

✅ **Users can:**
- Login with owner password
- Auto-detect normal mode
- Hide sensitive files
- Access normal Windows without seeing encrypted files
- Have SecureAccessX auto-start at boot
- Switch between owner and normal mode

✅ **System ensures:**
- Hidden files are encrypted (AES-256)
- Hidden files are invisible to OS
- Registry entry for auto-start
- Session management
- Audit logging

---

## Next Steps

1. **Review this document** ✓
2. **Implement Task 1-6** (estimated: 3-4 days)
3. **Test thoroughly** (estimated: 2 days)
4. **Move to Phase 2** (virtual drive, auto-lock, service)

---

*Ready to start implementing? Let me know which task to begin with!* 🚀
