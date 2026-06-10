# 🎯 Dual-Mode System API Reference

Complete API documentation for Phase 1 dual-mode login and file operations.

---

## 📡 Authentication Endpoints

### 1. Initialize System
**Endpoint:** `POST /api/dual-auth/initialize`

**Purpose:** Set up the system with owner and normal user passwords (run once)

**Request:**
```json
{
  "ownerPassword": "SecureOwnerPass123!",
  "normalPassword": "NormalUserPass456!"
}
```

**Response (Success):**
```json
{
  "success": true,
  "message": "✅ System initialized successfully",
  "accounts": {
    "owner": {
      "username": "Owner",
      "email": "owner@secureaccessx.local"
    },
    "normal": {
      "username": "User",
      "email": "user@secureaccessx.local"
    }
  }
}
```

**Response (Already Initialized):**
```json
{
  "success": false,
  "error": "System already initialized"
}
```

---

### 2. Check Initialization Status
**Endpoint:** `GET /api/dual-auth/initialized`

**Purpose:** Check if system is already initialized

**Response:**
```json
{
  "success": true,
  "initialized": true,
  "hasOwner": true,
  "hasNormalUser": true
}
```

---

### 3. Unified Login
**Endpoint:** `POST /api/dual-auth/login`

**Purpose:** Login with password - auto-detects Owner or Normal mode

**Request:**
```json
{
  "password": "SecureOwnerPass123!"
}
```

**Response (Owner Login):**
```json
{
  "success": true,
  "mode": "owner",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "username": "Owner",
    "role": "admin"
  },
  "message": "🔓 Owner mode activated - All access granted"
}
```

**Response (Normal User Login):**
```json
{
  "success": true,
  "mode": "normal",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439012",
    "username": "User",
    "role": "user"
  },
  "message": "👤 Normal mode activated - Limited access"
}
```

**Response (Failed):**
```json
{
  "success": false,
  "error": "Invalid credentials"
}
```

---

### 4. Get Session Info
**Endpoint:** `GET /api/dual-auth/session`

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "session": {
    "userId": "507f1f77bcf86cd799439011",
    "mode": "owner",
    "role": "admin",
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "username": "Owner",
      "email": "owner@secureaccessx.local"
    }
  }
}
```

---

### 5. Get Mode Information
**Endpoint:** `GET /api/dual-auth/mode-info`

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "currentMode": "owner",
  "info": {
    "name": "🔓 Owner Mode",
    "access": "Full access to all files and settings",
    "fileVisibility": "All files visible",
    "canHideFiles": true,
    "canEncrypt": true,
    "canManageUsers": true,
    "sessionTimeout": "8 hours",
    "permissions": [
      "View all files",
      "Hide/unhide files",
      "Encrypt/decrypt files",
      "Manage access control",
      "View activity logs",
      "Manage users",
      "System settings"
    ]
  },
  "allModes": {
    "owner": { ... },
    "normal": { ... }
  }
}
```

---

### 6. Switch Mode (Owner Only)
**Endpoint:** `POST /api/dual-auth/switch-mode`

**Headers:**
```
Authorization: Bearer <owner-token>
```

**Request:**
```json
{
  "targetMode": "normal"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Switched to normal mode",
  "mode": "normal",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

### 7. Verify Token
**Endpoint:** `GET /api/dual-auth/verify`

**Headers:**
```
Authorization: Bearer <token>
```

**Response (Valid):**
```json
{
  "success": true,
  "valid": true,
  "user": {
    "userId": "507f1f77bcf86cd799439011",
    "mode": "owner",
    "role": "admin"
  }
}
```

**Response (Invalid):**
```json
{
  "success": false,
  "valid": false,
  "error": "Invalid token"
}
```

---

### 8. Refresh Token
**Endpoint:** `POST /api/dual-auth/refresh`

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "message": "Token refreshed"
}
```

---

### 9. Logout
**Endpoint:** `POST /api/dual-auth/logout`

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

## 🔐 File Operations Endpoints

### 1. Hide File (Owner Only)
**Endpoint:** `POST /api/files/hide/:fileId`

**Headers:**
```
Authorization: Bearer <owner-token>
```

**Response:**
```json
{
  "success": true,
  "message": "✅ File hidden and encrypted: document.pdf",
  "file": {
    "id": "507f1f77bcf86cd799439013",
    "name": "document.pdf",
    "isHidden": true,
    "visibility": "owner_only"
  }
}
```

**Error (Not Owner):**
```json
{
  "success": false,
  "error": "Only owner can hide files"
}
```

---

### 2. Unhide File (Owner Only)
**Endpoint:** `POST /api/files/unhide/:fileId`

**Headers:**
```
Authorization: Bearer <owner-token>
```

**Response:**
```json
{
  "success": true,
  "message": "✅ File unhidden and decrypted: document.pdf",
  "file": {
    "id": "507f1f77bcf86cd799439013",
    "name": "document.pdf",
    "isHidden": false,
    "visibility": "private"
  }
}
```

---

### 3. List Hidden Files (Owner Only)
**Endpoint:** `GET /api/files/hidden`

**Headers:**
```
Authorization: Bearer <owner-token>
```

**Response:**
```json
{
  "success": true,
  "count": 5,
  "files": [
    {
      "_id": "507f1f77bcf86cd799439013",
      "name": "document.pdf",
      "size": 1048576,
      "mimeType": "application/pdf",
      "isHidden": true,
      "visibility": "owner_only",
      "hiddenAt": "2024-05-05T10:30:00.000Z",
      "uploadedAt": "2024-05-01T08:00:00.000Z"
    },
    {
      "_id": "507f1f77bcf86cd799439014",
      "name": "private-photos.zip",
      "size": 5242880,
      "mimeType": "application/zip",
      "isHidden": true,
      "visibility": "owner_only",
      "hiddenAt": "2024-05-04T15:45:00.000Z",
      "uploadedAt": "2024-05-02T09:00:00.000Z"
    }
  ]
}
```

---

### 4. Secure Delete File (Owner Only)
**Endpoint:** `DELETE /api/files/secure-delete/:fileId`

**Headers:**
```
Authorization: Bearer <owner-token>
```

**Response:**
```json
{
  "success": true,
  "message": "✅ File securely deleted: document.pdf"
}
```

---

### 5. Get Vault Information (Owner Only)
**Endpoint:** `GET /api/files/vault-info`

**Headers:**
```
Authorization: Bearer <owner-token>
```

**Response:**
```json
{
  "success": true,
  "vault": {
    "vaultPath": "C:\\Users\\Username\\AppData\\Roaming\\SecureAccessX\\vault",
    "fileCount": 12,
    "fileSize": 52428800,
    "backupCount": 3,
    "backupSize": 10485760,
    "totalSize": 62914560,
    "hiddenFileCount": 12,
    "isAccessible": true
  }
}
```

---

### 6. Batch Hide Files (Owner Only)
**Endpoint:** `POST /api/files/batch-hide`

**Headers:**
```
Authorization: Bearer <owner-token>
```

**Request:**
```json
{
  "fileIds": [
    "507f1f77bcf86cd799439013",
    "507f1f77bcf86cd799439014",
    "507f1f77bcf86cd799439015"
  ]
}
```

**Response:**
```json
{
  "success": true,
  "results": {
    "success": [
      { "fileId": "507f1f77bcf86cd799439013", "name": "document.pdf" },
      { "fileId": "507f1f77bcf86cd799439014", "name": "photo.jpg" }
    ],
    "failed": [
      { "fileId": "507f1f77bcf86cd799439015", "error": "File not found" }
    ]
  },
  "message": "2 files hidden, 1 failed"
}
```

---

## 🖥️ Electron IPC Handlers

These are called from the frontend using `window.electron.invoke()`

### 1. Enable System Auto-Start
```javascript
// Frontend code
const result = await window.electron.invoke('enable-system-autostart');
// Returns: { success, message }
```

### 2. Check System Auto-Start Status
```javascript
const result = await window.electron.invoke('check-system-autostart');
// Returns: { success, enabled, valid, message }
```

### 3. Initialize Hidden Vault
```javascript
const result = await window.electron.invoke('initialize-hidden-vault');
// Returns: { success, vaultPath, stats }
```

### 4. Get Vault Statistics
```javascript
const result = await window.electron.invoke('get-vault-stats');
// Returns: { success, stats: { fileCount, fileSize, totalSize, ... } }
```

### 5. List Hidden Files
```javascript
const result = await window.electron.invoke('list-hidden-files');
// Returns: { success, files: [...], count }
```

---

## 🔄 Request/Response Examples

### Complete Owner Login Flow

**1. Initialize System (First Time)**
```bash
curl -X POST http://localhost:5000/api/dual-auth/initialize \
  -H "Content-Type: application/json" \
  -d '{
    "ownerPassword": "MyOwnerPass123!",
    "normalPassword": "NormalUserPass456!"
  }'
```

**2. Owner Login**
```bash
curl -X POST http://localhost:5000/api/dual-auth/login \
  -H "Content-Type: application/json" \
  -d '{"password": "MyOwnerPass123!"}'
```

**3. Hide a File**
```bash
curl -X POST http://localhost:5000/api/files/hide/507f1f77bcf86cd799439013 \
  -H "Authorization: Bearer eyJhbGci..."
```

**4. List Hidden Files**
```bash
curl -X GET http://localhost:5000/api/files/hidden \
  -H "Authorization: Bearer eyJhbGci..."
```

### Normal User Flow

**1. Normal User Login**
```bash
curl -X POST http://localhost:5000/api/dual-auth/login \
  -H "Content-Type: application/json" \
  -d '{"password": "NormalUserPass456!"}'
```

**2. Get Normal Mode Info**
```bash
curl -X GET http://localhost:5000/api/dual-auth/mode-info \
  -H "Authorization: Bearer eyJhbGci..."
```

**3. Try to Hide File (Will Fail)**
```bash
curl -X POST http://localhost:5000/api/files/hide/507f1f77bcf86cd799439013 \
  -H "Authorization: Bearer eyJhbGci..."
# Response: "Only owner can hide files"
```

---

## 📝 Status Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 400 | Bad request (missing fields, invalid input) |
| 401 | Unauthorized (invalid credentials, expired token) |
| 403 | Forbidden (insufficient permissions, not owner mode) |
| 404 | Not found (file, user, resource) |
| 409 | Conflict (system already initialized) |
| 500 | Server error |

---

## 🔐 Token Format

JWT tokens contain:
```json
{
  "userId": "507f1f77bcf86cd799439011",
  "mode": "owner",
  "role": "admin",
  "username": "Owner",
  "iat": 1714900200,
  "exp": 1714929000
}
```

**Token Expiry:**
- Owner mode: 8 hours
- Normal mode: 1 hour

---

## ⚠️ Security Notes

1. **Always use HTTPS** in production
2. **Passwords** must be 8+ characters, with uppercase and numbers
3. **Tokens** should be stored securely (httpOnly cookies recommended)
4. **File encryption** uses AES-256-GCM with 100,000 iterations PBKDF2
5. **Hidden files** are invisible in normal mode (both OS-level and app-level)
6. **Logging** tracks all sensitive operations

---

## 📊 Example Response Times

| Operation | Time |
|-----------|------|
| Login | ~50ms |
| Hide file (100MB) | ~2000ms |
| Unhide file (100MB) | ~2000ms |
| Get hidden files | <10ms |
| Vault stats | <5ms |
| Token refresh | ~30ms |

---

*For more details, see PHASE1_INTEGRATION_GUIDE.md*
