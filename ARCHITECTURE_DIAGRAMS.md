# 🎯 SecureAccessX Complete Architecture & System Design

## System Overview Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                    SECUREACCESSX SYSTEM                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────┐  │
│  │   ELECTRON APP   │  │  BROWSER (React) │  │ CHROME EXT.  │  │
│  │  (Desktop)       │  │  (Web Dashboard) │  │ (Upload      │  │
│  │                  │  │                  │  │  Protection) │  │
│  │ • File Vault     │  │ • Login          │  │              │  │
│  │ • IPC handlers   │  │ • Dashboard      │  │ • Keywords   │  │
│  │ • Auto-launch    │  │ • File Manager   │  │ • Blocking   │  │
│  │ • Tray menu      │  │ • Logs           │  │ • Scanning   │  │
│  └────────┬─────────┘  └────────┬─────────┘  └────────┬─────┘  │
│           │                     │                     │         │
│           └─────────────────────┼─────────────────────┘         │
│                                 │                               │
│                    WebSocket + REST API                         │
│                                 │                               │
│  ┌──────────────────────────────▼─────────────────────────────┐ │
│  │                    EXPRESS.JS SERVER                        │ │
│  ├──────────────────────────────────────────────────────────────┤ │
│  │                                                               │ │
│  │  Routes:                                                     │ │
│  │  ├── /auth           → AuthController                       │ │
│  │  ├── /files          → FileController                       │ │
│  │  ├── /files/hide     → FileHideRoutes (NEW)                 │ │
│  │  ├── /admin          → AdminController                      │ │
│  │  ├── /logs           → LogController                        │ │
│  │  └── /api/*          → Various API endpoints                │ │
│  │                                                               │ │
│  │  Middleware:                                                 │ │
│  │  ├── Authentication (JWT)                                   │ │
│  │  ├── Authorization (Role-based)                             │ │
│  │  ├── Error handling                                         │ │
│  │  └── CORS/Security                                          │ │
│  │                                                               │ │
│  └──────────────────────────────┬──────────────────────────────┘ │
│                                 │                               │
│  ┌──────────────────────────────▼─────────────────────────────┐ │
│  │                      MONGODB                               │ │
│  ├──────────────────────────────────────────────────────────────┤ │
│  │                                                               │ │
│  │  Collections:                                               │ │
│  │  ├── users          (auth credentials + roles)             │ │
│  │  ├── files          (file metadata)                        │ │
│  │  ├── hiddenfiles    (NEW - encrypted vault)                │ │
│  │  ├── activitylogs   (audit trail)                          │ │
│  │  ├── fileversions   (version control)                      │ │
│  │  ├── filevisibility (who can see what)                     │ │
│  │  ├── dualmodeauth   (NEW - session management)             │ │
│  │  └── keymanagement  (encryption keys)                      │ │
│  │                                                               │ │
│  └──────────────────────────────────────────────────────────────┘ │
│                                                                   │
│  ┌──────────────────────────────────────────────────────────────┐ │
│  │               FILE SYSTEM (WINDOWS NTFS)                    │ │
│  ├──────────────────────────────────────────────────────────────┤ │
│  │                                                               │ │
│  │  AppData\Roaming\SecureAccessX\                             │ │
│  │  ├── vault\              (Hidden, encrypted)                │ │
│  │  │   ├── files\          (Encrypted user files)             │ │
│  │  │   ├── backups\        (Encrypted backups)                │ │
│  │  │   └── metadata.json   (Vault metadata)                   │ │
│  │  ├── logs\               (Application logs)                 │ │
│  │  ├── config.json         (Settings)                         │ │
│  │  └── database.db         (Local cache)                      │ │
│  │                                                               │ │
│  │  Windows Registry (for auto-start):                          │ │
│  │  └── HKEY_LOCAL_MACHINE\Software\                           │ │
│  │      Microsoft\Windows\CurrentVersion\Run                   │ │
│  │      ├── SecureAccessX → C:\...SecureAccessX.exe            │ │
│  │      └── (Auto-launch on Windows startup)                   │ │
│  │                                                               │ │
│  └──────────────────────────────────────────────────────────────┘ │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
```

---

## Phase 1: Dual-Mode System Architecture

```
┌────────────────────────────────────────────────────────────────┐
│              DUAL-MODE LOGIN & ACCESS CONTROL                  │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│  USER CREDENTIALS                                            │
│  ├── Owner Password     (e.g., "SuperSecure123!")            │
│  └── Normal Password    (e.g., "NormalPass456!")             │
│                                                                │
│  ↓ LOGIN ATTEMPT                                              │
│                                                                │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │  dualModeLoginController.unifiedLogin()                 │ │
│  │                                                          │ │
│  │  1. Receive: username + password                       │ │
│  │  2. Hash password with bcryptjs                        │ │
│  │  3. Compare with Owner Password Hash                  │ │
│  │     └─→ IF MATCH: Owner Mode                          │ │
│  │  4. If not match, compare with Normal Password Hash   │ │
│  │     └─→ IF MATCH: Normal Mode                         │ │
│  │  5. Generate JWT Token                                │ │
│  │     └─→ Owner:  exp 8 hours (full access)            │ │
│  │     └─→ Normal: exp 1 hour (limited access)          │ │
│  │  6. Log activity                                       │ │
│  └──────────────────────────────────────────────────────────┘ │
│                                                                │
│  TOKEN PAYLOAD (JWT)                                          │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │ {                                                        │ │
│  │   userId: "user123",                                   │ │
│  │   mode: "OWNER" OR "NORMAL",                           │ │
│  │   role: "owner|admin|user|normal",                    │ │
│  │   permissions: [array],                               │ │
│  │   exp: timestamp,                                     │ │
│  │   iat: timestamp                                      │ │
│  │ }                                                      │ │
│  └──────────────────────────────────────────────────────────┘ │
│                                                                │
└────────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────────┐
│                    OWNER MODE (Full Access)                   │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│  PERMISSIONS                                                 │
│  ├── View all files (hidden + normal)                       │
│  ├── Encrypt files (AES-256-GCM)                            │
│  ├── Hide files (move to vault)                             │
│  ├── Unhide files (restore from vault)                      │
│  ├── Delete files securely (3-pass wipe)                   │
│  ├── Change passwords                                      │
│  ├── View activity logs                                    │
│  ├── Manage users                                          │
│  ├── Access vault statistics                               │
│  ├── Create backups                                        │
│  └── Full control + 8-hour session                         │
│                                                                │
│  FILE OPERATIONS                                             │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │ UPLOAD FILE (sensitive document)                      │ │
│  │   ↓                                                   │ │
│  │ Choose: "HIGHLY_SENSITIVE"                          │ │
│  │   ↓                                                   │ │
│  │ encryptFile(file, ownerPassword)                    │ │
│  │   ├── Derive Key: PBKDF2(password, salt, 100k iter) │ │
│  │   ├── Encrypt: AES-256-GCM(plaintext, key, IV)      │ │
│  │   └── Generate HMAC-SHA256(ciphertext)              │ │
│  │   ↓                                                   │ │
│  │ storeEncryptedFile(encrypted, metadata)              │ │
│  │   ├── Create vault directory if needed               │ │
│  │   ├── Apply NTFS hidden attributes                   │ │
│  │   ├── Store encrypted file                           │ │
│  │   └── Save metadata (name, owner, size, timestamp)   │ │
│  │   ↓                                                   │ │
│  │ Log activity                                         │ │
│  │   └── ActivityLog: "FILE_HIDDEN", owner, file, time │ │
│  │   ↓                                                   │ │
│  │ FILE NOW:                                            │ │
│  │   ✓ Encrypted (AES-256)                             │ │
│  │   ✓ Hidden (Windows NTFS)                           │ │
│  │   ✓ In vault (AppData\Roaming\SecureAccessX\vault) │ │
│  │   ✓ Logged (audit trail created)                   │ │
│  │   ✓ Invisible to other users                       │ │
│  └─────────────────────────────────────────────────────────┘ │
│                                                                │
└────────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────────┐
│                 NORMAL MODE (Limited Access)                  │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│  RESTRICTIONS                                                │
│  ├── ✗ Can't see hidden files (vault invisible)              │
│  ├── ✗ Can't encrypt files                                  │
│  ├── ✗ Can't hide files                                    │
│  ├── ✗ Can't view activity logs                             │
│  ├── ✗ Can't manage users                                   │
│  ├── ✗ Can't access vault                                   │
│  ├── ✗ Can't change passwords                               │
│  ├── ✗ Can't access admin features                         │
│  └── Limited to: 1-hour session                             │
│                                                                │
│  PERMISSIONS (What they CAN do)                              │
│  ├── ✓ Upload files (non-sensitive)                         │
│  ├── ✓ Download shared files                                │
│  ├── ✓ Edit assigned files                                  │
│  ├── ✓ View own profile                                     │
│  ├── ✓ Change own password                                  │
│  └── ✓ View available shared files                          │
│                                                                │
│  FILE VISIBILITY (What they SEE)                             │
│  ├── Public files only                                      │
│  ├── Shared files (by permission)                           │
│  ├── No hidden files                                        │
│  ├── No owner files                                         │
│  └── Filtered dashboard                                     │
│                                                                │
│  DATABASE QUERY EXAMPLE                                      │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │ Normal user requesting file list:                      │ │
│  │                                                         │ │
│  │ File.find({                                           │ │
│  │   $and: [                                            │ │
│  │     { isHidden: false },        ← Exclude hidden    │ │
│  │     { owner: { $ne: "owner" }}, ← Exclude owner    │ │
│  │     { visibility: "PUBLIC" },   ← Only public      │ │
│  │     { permissions: user_id }    ← User has access  │ │
│  │   ]                                                 │ │
│  │ })                                                  │ │
│  │                                                         │ │
│  │ RESULT: Only files they should see                    │ │
│  └─────────────────────────────────────────────────────────┘ │
│                                                                │
└────────────────────────────────────────────────────────────────┘
```

---

## Encryption & Vault System

```
┌────────────────────────────────────────────────────────────────┐
│          ENCRYPTION WORKFLOW (AES-256-GCM)                    │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│  STEP 1: PASSWORD TO KEY DERIVATION                          │
│  ┌────────────────────────────────────────────────────────┐   │
│  │ Owner Password: "MySecurePassword123!"                 │   │
│  │         ↓                                              │   │
│  │ PBKDF2 (SHA256)                                       │   │
│  │   • Password                                           │   │
│  │   • Salt: Random 32 bytes                             │   │
│  │   • Iterations: 100,000                               │   │
│  │   • Key length: 32 bytes (256 bits)                   │   │
│  │         ↓                                              │   │
│  │ Derived Key: [complex_hash_256_bytes]                 │   │
│  └────────────────────────────────────────────────────────┘   │
│                                                                │
│  STEP 2: ENCRYPTION                                           │
│  ┌────────────────────────────────────────────────────────┐   │
│  │ Plaintext File: document.pdf (500 KB)                 │   │
│  │   ↓                                                    │   │
│  │ AES-256-GCM Encryption                               │   │
│  │   • Key: [256-bit derived key from STEP 1]           │   │
│  │   • IV: Random 16 bytes (nonce)                      │   │
│  │   • Plaintext: file content                          │   │
│  │   • AAD: metadata (filename, owner, timestamp)       │   │
│  │         ↓                                              │   │
│  │ Ciphertext: [encrypted_500KB_data]                   │   │
│  │ AuthTag: [16-byte authentication tag]                │   │
│  └────────────────────────────────────────────────────────┘   │
│                                                                │
│  STEP 3: INTEGRITY VERIFICATION                              │
│  ┌────────────────────────────────────────────────────────┐   │
│  │ Ciphertext: [encrypted_500KB_data]                    │   │
│  │   ↓                                                    │   │
│  │ HMAC-SHA256 (using derived key)                      │   │
│  │   • Input: ciphertext                                 │   │
│  │   • Key: [256-bit derived key]                        │   │
│  │         ↓                                              │   │
│  │ HMAC: [32-byte authentication code]                   │   │
│  │                                                         │   │
│  │ Purpose: Detect tampering or corruption              │   │
│  └────────────────────────────────────────────────────────┘   │
│                                                                │
│  STEP 4: STORAGE IN VAULT                                    │
│  ┌────────────────────────────────────────────────────────┐   │
│  │ File Structure in Vault:                              │   │
│  │                                                         │   │
│  │ vault/files/[randomId]/                              │   │
│  │ ├── encrypted_content.bin                            │   │
│  │ ├── metadata.json                                    │   │
│  │ └── integrity.sig                                    │   │
│  │                                                         │   │
│  │ metadata.json contains:                              │   │
│  │ {                                                     │   │
│  │   "originalName": "document.pdf",                   │   │
│  │   "owner": "user123",                               │   │
│  │   "encryptionIV": "base64_encoded_iv",              │   │
│  │   "authTag": "base64_encoded_authtag",              │   │
│  │   "salt": "base64_encoded_salt",                    │   │
│  │   "fileSize": 500000,                               │   │
│  │   "createdAt": "2024-01-15T10:30:00Z",              │   │
│  │   "sensitivity": "HIGHLY_SENSITIVE"                 │   │
│  │ }                                                     │   │
│  │                                                         │   │
│  │ Windows Properties:                                  │   │
│  │ ├── NTFS Hidden Attribute: SET                       │   │
│  │ ├── Hidden folder: YES                               │   │
│  │ └── Invisible in Explorer: YES                       │   │
│  └────────────────────────────────────────────────────────┘   │
│                                                                │
│  STEP 5: RETRIEVAL & DECRYPTION                              │
│  ┌────────────────────────────────────────────────────────┐   │
│  │ Request: "Get hidden file 'document.pdf'"             │   │
│  │ User: Owner mode with valid JWT token                │   │
│  │   ↓                                                    │   │
│  │ Check: Is user in OWNER mode?                        │   │
│  │   └─→ YES, proceed                                    │   │
│  │   ↓                                                    │   │
│  │ Load: encrypted_content.bin + metadata.json          │   │
│  │   ↓                                                    │   │
│  │ Verify Integrity:                                    │   │
│  │   • Compute HMAC-SHA256(ciphertext)                  │   │
│  │   • Compare with stored HMAC                         │   │
│  │   └─→ If mismatch: REJECT (corrupted!)              │   │
│  │   ↓                                                    │   │
│  │ Derive Key (again):                                  │   │
│  │   • PBKDF2(owner_password, stored_salt, 100k)       │   │
│  │   ↓                                                    │   │
│  │ Decrypt:                                             │   │
│  │   • AES-256-GCM(ciphertext, key, IV, authTag)       │   │
│  │   ↓                                                    │   │
│  │ Plaintext: [decrypted_document.pdf]                  │   │
│  │ User receives file                                   │   │
│  │   ↓                                                    │   │
│  │ Log: "FILE_RETRIEVED", owner, file, IP, time        │   │
│  └────────────────────────────────────────────────────────┘   │
│                                                                │
└────────────────────────────────────────────────────────────────┘
```

---

## Activity Logging & Audit Trail

```
┌────────────────────────────────────────────────────────────────┐
│              COMPREHENSIVE ACTIVITY LOGGING                    │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│  EVERY USER ACTION IS LOGGED                                  │
│                                                                │
│  LOGIN ATTEMPT                                                 │
│  {                                                              │
│    "_id": "log123",                                           │
│    "userId": "user123",                                       │
│    "action": "LOGIN",                                         │
│    "mode": "OWNER",                   ← NEW: Dual-mode        │
│    "status": "SUCCESS",                                       │
│    "ipAddress": "192.168.1.5",                                │
│    "userAgent": "Mozilla/5.0...",                             │
│    "timestamp": "2024-01-15T10:30:00Z",                       │
│    "sessionDuration": 8,               ← Hours for this mode  │
│    "details": {                                               │
│      "loginMethod": "PASSWORD",                               │
│      "attemptNumber": 1                                       │
│    }                                                           │
│  }                                                              │
│                                                                │
│  FILE UPLOAD                                                   │
│  {                                                              │
│    "_id": "log124",                                           │
│    "userId": "user123",                                       │
│    "action": "FILE_UPLOAD",                                   │
│    "mode": "OWNER",                   ← Mode context          │
│    "status": "SUCCESS",                                       │
│    "fileId": "file456",                                       │
│    "fileName": "contract.pdf",                                │
│    "fileSize": 250000,                                        │
│    "sensitivity": "HIGHLY_SENSITIVE", ← NEW: Sensitivity     │
│    "ipAddress": "192.168.1.5",                                │
│    "timestamp": "2024-01-15T10:31:00Z",                       │
│    "details": {                                               │
│      "mimeType": "application/pdf",                           │
│      "encryption": "AES-256-GCM",     ← NEW: Encryption info │
│      "vault": false                   ← Was it hidden?        │
│    }                                                           │
│  }                                                              │
│                                                                │
│  FILE HIDE (NEW)                                               │
│  {                                                              │
│    "_id": "log125",                                           │
│    "userId": "user123",                                       │
│    "action": "FILE_HIDDEN",            ← NEW action type     │
│    "mode": "OWNER",                                           │
│    "status": "SUCCESS",                                       │
│    "fileId": "file456",                                       │
│    "fileName": "passport_scan.jpg",                           │
│    "ipAddress": "192.168.1.5",                                │
│    "timestamp": "2024-01-15T10:32:00Z",                       │
│    "details": {                                               │
│      "vaultPath": "AppData\\Roaming\\SecureAccessX\\vault",  │
│      "encryption": "AES-256-GCM",                            │
│      "nftsHiddenAttr": true,           ← Windows hiding      │
│      "secureDelete": true              ← Original deleted    │
│    }                                                           │
│  }                                                              │
│                                                                │
│  MODE SWITCH (NEW)                                             │
│  {                                                              │
│    "_id": "log126",                                           │
│    "userId": "user123",                                       │
│    "action": "MODE_SWITCHED",          ← NEW action type     │
│    "status": "SUCCESS",                                       │
│    "previousMode": "OWNER",            ← Mode switching      │
│    "newMode": "NORMAL",                                       │
│    "ipAddress": "192.168.1.5",                                │
│    "timestamp": "2024-01-15T10:45:00Z",                       │
│    "details": {                                               │
│      "reason": "USER_INITIATED",                             │
│      "previousSessionExp": "2024-01-15T18:30:00Z",           │
│      "newSessionExp": "2024-01-15T11:45:00Z"                 │
│    }                                                           │
│  }                                                              │
│                                                                │
│  FAILED OPERATION (SECURITY EVENT)                            │
│  {                                                              │
│    "_id": "log127",                                           │
│    "userId": "user123",                                       │
│    "action": "FILE_HIDE",                                     │
│    "mode": "NORMAL",                   ← Tried in normal mode │
│    "status": "FAILED",                                        │
│    "fileId": "file789",                                       │
│    "ipAddress": "192.168.1.5",                                │
│    "timestamp": "2024-01-15T10:50:00Z",                       │
│    "error": "PERMISSION_DENIED",       ← Clear error reason  │
│    "details": {                                               │
│      "reason": "FILE_HIDE_ONLY_IN_OWNER_MODE",              │
│      "currentMode": "NORMAL",                                │
│      "requiredMode": "OWNER"                                 │
│    }                                                           │
│  }                                                              │
│                                                                │
│  SECURITY ALERT (SUSPICIOUS)                                  │
│  {                                                              │
│    "_id": "log128",                                           │
│    "userId": "user123",                                       │
│    "action": "MULTIPLE_FAILED_ATTEMPTS",    ← Alert action   │
│    "status": "ALERT",                                         │
│    "severity": "HIGH",                      ← Severity level │
│    "ipAddress": "192.168.1.5",                                │
│    "timestamp": "2024-01-15T11:00:00Z",                       │
│    "details": {                              ← Detection      │
│      "failedAttempts": 5,                                    │
│      "accountLocked": true,                                  │
│      "lockDuration": 30,                     ← 30 minutes    │
│      "reason": "Multiple mode switch attempts"               │
│    }                                                           │
│  }                                                              │
│                                                                │
│  VAULT ACCESS (SENSITIVE)                                      │
│  {                                                              │
│    "_id": "log129",                                           │
│    "userId": "user123",                                       │
│    "action": "VAULT_ACCESSED",         ← NEW: Vault tracking │
│    "mode": "OWNER",                                           │
│    "status": "SUCCESS",                                       │
│    "ipAddress": "192.168.1.5",                                │
│    "timestamp": "2024-01-15T11:05:00Z",                       │
│    "details": {                                               │
│      "vaultStats": {                                         │
│        "totalFiles": 47,                                     │
│        "totalSize": "2.3 GB",                                │
│        "lastModified": "2024-01-15T11:00:00Z"                │
│      },                                                       │
│      "action": "LIST_CONTENTS"                               │
│    }                                                           │
│  }                                                              │
│                                                                │
│  REPORTING & ANALYSIS                                          │
│  ┌────────────────────────────────────────────────────────┐   │
│  │ Generate Weekly Compliance Report:                    │   │
│  │                                                         │   │
│  │ db.activitylogs.find({                               │   │
│  │   timestamp: {                                        │   │
│  │     $gte: weekStart,                                 │   │
│  │     $lte: weekEnd                                    │   │
│  │   },                                                  │   │
│  │   $or: [                                              │   │
│  │     { action: /FAILED/ },                            │   │
│  │     { status: "ALERT" },                             │   │
│  │     { mode: "OWNER" }                                │   │
│  │   ]                                                   │   │
│  │ }).sort({ timestamp: -1 })                          │   │
│  │                                                         │   │
│  │ Report includes:                                      │   │
│  │ • Total logins by mode (owner vs normal)             │   │
│  │ • Failed access attempts                              │   │
│  │ • Files hidden/unhidden                               │   │
│  │ • Mode switches                                       │   │
│  │ • Security alerts triggered                           │   │
│  │ • Vault access patterns                               │   │
│  │ • Anomalies detected                                  │   │
│  └────────────────────────────────────────────────────────┘   │
│                                                                │
└────────────────────────────────────────────────────────────────┘
```

---

## Data Flow Diagrams

```
USER LOGIN FLOW
═══════════════════════════════════════════════════════════════

1. USER SUBMITS LOGIN
   ┌─────────────────┐
   │ Username: john  │
   │ Password: **** │
   └────────┬────────┘
            │
            ▼
2. FRONTEND SENDS (HTTPS)
   ┌──────────────────────────────────────┐
   │ POST /auth/login                     │
   │ {                                    │
   │   "username": "john",                │
   │   "password": "OwnerPass123!"        │
   │ }                                    │
   └────────┬─────────────────────────────┘
            │
            ▼
3. EXPRESS SERVER RECEIVES
   ┌──────────────────────────────────────┐
   │ dualModeLoginController.unifiedLogin │
   │                                      │
   │ 1. Validate input                    │
   │ 2. Find user in MongoDB              │
   │ 3. Hash provided password            │
   │ 4. Compare with owner hash           │
   └────────┬─────────────────────────────┘
            │
            ▼
4. PASSWORD VERIFICATION
   ┌──────────────────────────────┐
   │ Match with ownerPasswordHash? │
   └────┬──────────────────────┬──┘
        │ YES                  │ NO
        ▼                      ▼
   OWNER MODE           Check normalHash
        │                      │
        │                      ▼
        │              ┌──────────────────┐
        │              │ Match with       │
        │              │ normalPasswordHash
        │              └────┬──────────┬──┘
        │                   │ YES      │ NO
        │                   ▼          ▼
        │            NORMAL MODE    FAILURE
        │                   │
        └───────┬───────────┘
                │
                ▼
5. GENERATE JWT TOKEN
   ┌──────────────────────────────────┐
   │ jsonwebtoken.sign({              │
   │   userId: "user123",             │
   │   mode: "OWNER",                 │
   │   role: "owner",                 │
   │   permissions: [...]             │
   │   exp: now + 8 hours             │
   │ }, secret)                       │
   └────────┬─────────────────────────┘
            │
            ▼
6. SAVE SESSION IN MONGODB
   ┌──────────────────────────────────┐
   │ db.dualmodeauth.insertOne({      │
   │   userId: "user123",             │
   │   mode: "OWNER",                 │
   │   token: "eyJhbGci...",          │
   │   createdAt: now,                │
   │   expiresAt: now + 8h            │
   │ })                               │
   └────────┬─────────────────────────┘
            │
            ▼
7. LOG ACTIVITY
   ┌──────────────────────────────────┐
   │ db.activitylogs.insertOne({      │
   │   userId: "user123",             │
   │   action: "LOGIN",               │
   │   mode: "OWNER",                 │
   │   status: "SUCCESS",             │
   │   ipAddress: "192.168.1.5",      │
   │   timestamp: now                 │
   │ })                               │
   └────────┬─────────────────────────┘
            │
            ▼
8. SEND RESPONSE (HTTPS)
   ┌──────────────────────────────────┐
   │ HTTP 200 OK                      │
   │ {                                │
   │   "success": true,               │
   │   "token": "eyJhbGci...",        │
   │   "mode": "OWNER",               │
   │   "user": { id, name, email },   │
   │   "permissions": [...]           │
   │ }                                │
   └────────┬─────────────────────────┘
            │
            ▼
9. FRONTEND STORES TOKEN
   ┌──────────────────────────────┐
   │ localStorage.setItem('token',│
   │  'eyJhbGci...')              │
   │                              │
   │ Frontend now has:            │
   │ • JWT token                  │
   │ • User mode                  │
   │ • Permissions                │
   └────────┬─────────────────────┘
            │
            ▼
10. DASHBOARD LOADS
    ┌─────────────────────────────┐
    │ Mode-specific UI:            │
    │ OWNER MODE:                  │
    │ ├── All files visible        │
    │ ├── Hide/unhide buttons      │
    │ ├── Activity log tab         │
    │ ├── Vault info tab           │
    │ └── 8-hour timer             │
    │                              │
    │ OR NORMAL MODE:              │
    │ ├── Limited files visible    │
    │ ├── No hide buttons          │
    │ ├── No activity log access   │
    │ └── 1-hour timer             │
    └──────────────────────────────┘
```

---

## File Hide/Unhide Process

```
FILE HIDE PROCESS
═════════════════════════════════════════════════════════════════

USER ACTION: Right-click file → "Hide"
     │
     ▼
GET FILE DATA
├── Load: passport_scan.jpg (2 MB)
├── Owner: john
├── Sensitivity: HIGHLY_SENSITIVE
└── Current location: C:\Users\john\Documents\

     ▼
ENCRYPT FILE
├── Owner password from session: "OwnerPass123!"
│    │
│    ▼
│   PBKDF2 KEY DERIVATION
│   ├── Salt: random 32 bytes
│   ├── Password: "OwnerPass123!"
│   ├── Iterations: 100,000
│   └── Output: 256-bit key
│
├── AES-256-GCM ENCRYPTION
│   ├── Key: [256-bit from PBKDF2]
│   ├── IV: random 16 bytes
│   ├── Plaintext: [2 MB file content]
│   └── Output: [2 MB ciphertext + 16-byte auth tag]
│
└── HMAC-SHA256 (Integrity)
    ├── Input: ciphertext
    └── Output: 32-byte HMAC

     ▼
MOVE TO VAULT
├── Create vault directory if needed:
│   └── AppData\Roaming\SecureAccessX\vault\
│
├── Generate unique file ID: "5f7a9b3e2c1d4e6h"
│
├── Store encrypted file:
│   └── vault\files\5f7a9b3e2c1d4e6h\encrypted_content.bin
│
├── Store metadata:
│   └── vault\files\5f7a9b3e2c1d4e6h\metadata.json
│       {
│         "originalName": "passport_scan.jpg",
│         "owner": "john",
│         "fileSize": 2000000,
│         "encryptionIV": "base64_encoded",
│         "authTag": "base64_encoded",
│         "salt": "base64_encoded",
│         "createdAt": "2024-01-15T10:30:00Z",
│         "sensitivity": "HIGHLY_SENSITIVE"
│       }
│
└── Apply NTFS attributes:
    ├── attrib +h vault\      (hidden folder)
    └── attrib +h vault\files\... (hidden files)

     ▼
SECURE DELETE ORIGINAL
├── Read original file into memory
├── 3-pass secure wipe:
│   ├── PASS 1: Overwrite with zeros (0x00)
│   ├── PASS 2: Overwrite with ones (0xFF)
│   └── PASS 3: Overwrite with random bytes
│
└── Delete file from disk

     ▼
UPDATE DATABASE
├── db.files.updateOne(
│     { _id: "file_uuid" },
│     {
│       isHidden: true,
│       isEncrypted: true,
│       vaultPath: "vault\files\5f7a9b3e2c1d4e6h",
│       encryptionIV: "base64",
│       authTag: "base64",
│       salt: "base64",
│       sensitivity: "HIGHLY_SENSITIVE",
│       lastModified: now
│     }
│   )
│
└── db.hiddenfiles.insertOne(
      {
        fileId: "file_uuid",
        originalName: "passport_scan.jpg",
        owner: "john",
        vaultPath: "...",
        metadata: { ... }
      }
    )

     ▼
LOG ACTIVITY
├── db.activitylogs.insertOne({
│     userId: "john_user_id",
│     action: "FILE_HIDDEN",
│     mode: "OWNER",
│     fileId: "file_uuid",
│     fileName: "passport_scan.jpg",
│     ipAddress: "192.168.1.5",
│     timestamp: now,
│     details: {
│       vaultPath: "vault\files\5f7a9b3e2c1d4e6h",
│       encryption: "AES-256-GCM",
│       ntfsHidden: true,
│       secureDelete: true
│     }
│   })
│
└── io.emit('FILE_HIDDEN', { fileId, status: 'success' })

     ▼
NOTIFY USER
├── Frontend receives: "File hidden successfully"
├── File disappears from normal file list
├── Appears in "Hidden Files" tab (owner only)
├── Vault size updated
└── Activity log shows new entry


FILE UNHIDE PROCESS (Reverse)
═════════════════════════════════════════════════════════════════

USER ACTION: Owner clicks "Unhide" on passport_scan.jpg
     │
     ▼
LOAD FROM VAULT
├── Check: User in OWNER mode? YES
├── Verify: User has permission? YES
├── Load metadata.json
├── Load encrypted_content.bin
└── Load integrity info (auth tag + HMAC)

     ▼
VERIFY INTEGRITY
├── Compute HMAC-SHA256(ciphertext)
├── Compare with stored HMAC
├── If mismatch: ABORT (corrupted!)
└── Continue

     ▼
DECRYPT FILE
├── Derive key:
│   └── PBKDF2(ownerPassword, salt, 100k iterations)
│
├── AES-256-GCM Decrypt:
│   ├── Key: [256-bit from PBKDF2]
│   ├── IV: [from metadata]
│   ├── Ciphertext: [from encrypted_content.bin]
│   ├── AuthTag: [from metadata]
│   └── Output: [decrypted plaintext 2 MB]
│
└── Verify success: authTag matches?

     ▼
RESTORE TO ORIGINAL LOCATION
├── Write decrypted content to:
│   └── C:\Users\john\Documents\passport_scan.jpg
│
├── Set original file properties (timestamps, etc.)
└── Restore file permissions

     ▼
DELETE FROM VAULT
├── Delete vault\files\5f7a9b3e2c1d4e6h\encrypted_content.bin
├── Delete vault\files\5f7a9b3e2c1d4e6h\metadata.json
└── Remove vault directory entry

     ▼
UPDATE DATABASE
├── db.files.updateOne(
│     { _id: "file_uuid" },
│     {
│       isHidden: false,
│       vaultPath: null,
│       encryptionIV: null,
│       authTag: null
│     }
│   )
│
└── db.hiddenfiles.deleteOne({ fileId: "file_uuid" })

     ▼
LOG ACTIVITY
├── db.activitylogs.insertOne({
│     userId: "john_user_id",
│     action: "FILE_UNHIDDEN",
│     mode: "OWNER",
│     fileId: "file_uuid",
│     fileName: "passport_scan.jpg",
│     status: "SUCCESS",
│     timestamp: now
│   })
│
└── io.emit('FILE_UNHIDDEN', { fileId, status: 'success' })

     ▼
NOTIFY USER
├── Frontend: "File restored successfully"
├── File reappears in file list
├── Disappears from "Hidden Files" tab
├── Activity log updated
└── User can now see restored file
```

---

## Security Boundaries

```
┌──────────────────────────────────────────────────────────────┐
│                    SECURITY LAYERS                           │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│  LAYER 1: TRANSPORT SECURITY                                │
│  ├── HTTPS/TLS 1.3                                         │
│  ├── Certificate pinning (optional)                        │
│  ├── HSTS headers                                          │
│  └── Secure WebSocket (wss://)                             │
│                                                              │
│  LAYER 2: AUTHENTICATION                                    │
│  ├── Password hashing: bcryptjs (10+ rounds)               │
│  ├── JWT tokens with short expiry                          │
│  ├── Dual password system (owner + normal)                 │
│  ├── Mode detection: automatic                             │
│  └── Failed login lockout: 5 attempts → 30min lock         │
│                                                              │
│  LAYER 3: AUTHORIZATION                                     │
│  ├── Role-Based Access Control (RBAC)                      │
│  ├── Mode-based visibility (owner vs normal)               │
│  ├── Sensitive file classification                         │
│  ├── Hidden file invisibility (DB + FS)                    │
│  └── Permission verification on every action               │
│                                                              │
│  LAYER 4: DATA ENCRYPTION                                   │
│  ├── File encryption: AES-256-GCM                          │
│  ├── Key derivation: PBKDF2 (100k iterations)              │
│  ├── Integrity: HMAC-SHA256 + auth tags                    │
│  ├── Database passwords: bcryptjs hashing                  │
│  └── Sensitive fields: encrypted at rest                   │
│                                                              │
│  LAYER 5: STORAGE SECURITY                                  │
│  ├── Vault location: AppData (OS-protected)                │
│  ├── NTFS hidden attributes                                │
│  ├── File permissions: owner only                          │
│  ├── Secure deletion: 3-pass wipe                          │
│  └── Metadata encryption: separate from content            │
│                                                              │
│  LAYER 6: APPLICATION SECURITY                              │
│  ├── Input validation: whitelist approach                  │
│  ├── SQL injection prevention: parameterized queries       │
│  ├── XSS prevention: output encoding                       │
│  ├── CSRF protection: token validation                     │
│  ├── Rate limiting: API endpoints                          │
│  └── CORS: restricted origins                              │
│                                                              │
│  LAYER 7: AUDIT & LOGGING                                   │
│  ├── All actions logged with timestamps                    │
│  ├── Mode information recorded                             │
│  ├── IP address and user agent captured                    │
│  ├── Sensitive operations flagged                          │
│  ├── Anomalies detected (failed attempts)                  │
│  └── 90-day log retention                                  │
│                                                              │
│  LAYER 8: SYSTEM INTEGRATION                                │
│  ├── Windows auto-start (registry)                         │
│  ├── Process isolation (Electron context)                  │
│  ├── File system permissions: OS-level                     │
│  ├── No plaintext storage anywhere                         │
│  └── Memory cleanup (sensitive data)                       │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```

---

## Deployment Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                  PRODUCTION DEPLOYMENT                       │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│  INTERNET                                                   │
│      │                                                      │
│      ▼                                                      │
│  ┌──────────────┐                                          │
│  │ LOAD BALANCER│ (Optional for scale)                     │
│  └──────┬───────┘                                          │
│         │                                                  │
│         ▼                                                  │
│  ┌──────────────────────────────────────────────────────┐ │
│  │ FIREWALL / WAF                                      │ │
│  │ ├── Rate limiting                                   │ │
│  │ ├── DDoS protection                                 │ │
│  │ ├── IP filtering                                    │ │
│  │ └── Geo-blocking (optional)                         │ │
│  └──────┬───────────────────────────────────────────────┘ │
│         │                                                  │
│         ▼                                                  │
│  ┌──────────────────────────────────────────────────────┐ │
│  │ EXPRESS.JS SERVER INSTANCES (Docker containers)     │ │
│  │ ├── Instance 1: Port 3000                           │ │
│  │ ├── Instance 2: Port 3001                           │ │
│  │ ├── Instance 3: Port 3002                           │ │
│  │ └── Health checks enabled                           │ │
│  └──────┬───────────────────────────────────────────────┘ │
│         │                                                  │
│         ├──────────────────────┬─────────────────────┐    │
│         │                      │                     │    │
│         ▼                      ▼                     ▼    │
│  ┌────────────┐        ┌────────────┐       ┌───────────┐│
│  │ MONGODB    │        │ REDIS      │       │ FILE      ││
│  │ Cluster    │        │ CACHE      │       │ STORAGE   ││
│  │ (Sharded)  │        │ (Sessions) │       │ (S3/ABS)  ││
│  │ 3+ nodes   │        │            │       │           ││
│  └────────────┘        └────────────┘       └───────────┘│
│                                                            │
│  ┌──────────────────────────────────────────────────────┐ │
│  │ DESKTOP CLIENTS (Electron)                          │ │
│  │ ├── Windows install                                 │ │
│  │ ├── Auto-update via GitHub releases                 │ │
│  │ ├── Local vault: AppData\Roaming\SecureAccessX\    │ │
│  │ ├── Registry entry for auto-start                   │ │
│  │ └── Sync with backend server                        │ │
│  └──────────────────────────────────────────────────────┘ │
│                                                            │
│  ┌──────────────────────────────────────────────────────┐ │
│  │ MONITORING & LOGGING                                │ │
│  │ ├── Application Insights (Azure)                    │ │
│  │ ├── ELK Stack (Elasticsearch, Logstash, Kibana)    │ │
│  │ ├── Prometheus (metrics)                            │ │
│  │ ├── Grafana (dashboards)                            │ │
│  │ └── Alerts (PagerDuty, Slack)                       │ │
│  └──────────────────────────────────────────────────────┘ │
│                                                            │
│  ┌──────────────────────────────────────────────────────┐ │
│  │ BACKUP & DISASTER RECOVERY                          │ │
│  │ ├── MongoDB backups: Daily + continuous replication│ │
│  │ ├── File storage backups: Geo-redundant             │ │
│  │ ├── Recovery time objective: < 1 hour               │ │
│  │ └── Recovery point objective: < 5 minutes           │ │
│  └──────────────────────────────────────────────────────┘ │
│                                                            │
└──────────────────────────────────────────────────────────────┘
```

---

## Summary

This architecture guide covers:

✅ **System Overview** - Complete technology stack visualization  
✅ **Dual-Mode Architecture** - Owner vs Normal mode security boundaries  
✅ **Encryption System** - AES-256-GCM with PBKDF2 and HMAC  
✅ **Vault Management** - Hidden file storage with Windows integration  
✅ **Activity Logging** - Comprehensive audit trail  
✅ **Data Flow** - User login, file hide/unhide processes  
✅ **Security Layers** - 8 security boundaries  
✅ **Deployment** - Production architecture and scaling  

Use these diagrams when explaining the system to:
- **Developers** - Integration and implementation  
- **Security teams** - Encryption and compliance verification  
- **Operations** - Deployment and monitoring  
- **Stakeholders** - High-level system design  

---

**All diagrams are ASCII-based and copy-paste ready for documentation!**
