# SecureAccessX Dual-Mode Redesign Plan

## 🎯 Project Overview
Transform SecureAccessX into a **Dual-Mode Secure File Access System** with:
- System-level login protection (password required on app startup)
- Owner Mode (full control, file hiding configuration, user management)
- Normal Mode (limited access to visible files only)
- Encrypted file storage in secure-vault
- Activity logging and access control

---

## 📋 Architecture Design

### 1. **Authentication System**
```
App Start
  ↓
Login Page (Always)
  ├→ Normal Password → Normal Mode Dashboard
  ├→ Owner Password → Owner Mode Dashboard
  └→ Invalid → Retry
```

**Database Schema:**
- `AdminUser` - Owner credentials (bcrypt hashed)
- `NormalUsers` - Multiple normal mode users
- `FileVisibility` - Tracks which files hidden from normal mode
- `ActivityLog` - User actions, access attempts
- `PasswordReset` - Owner password recovery

### 2. **Normal Mode Features**
```
┌─ Normal User Dashboard
├─ View only visible files
├─ Upload/manage visible files
├─ Access logs (own activity)
├─ Personal vault
└─ Cannot access hidden files
```

### 3. **Owner Mode Features**
```
┌─ Owner Dashboard
├─ View ALL files (normal + hidden)
├─ File Management
│  ├─ Hide/show specific files
│  ├─ Bulk operations
│  └─ Archive files
├─ User Management
│  ├─ Create/delete normal users
│  ├─ Reset user passwords
│  └─ View activity logs per user
├─ System Settings
│  ├─ Configure encryption
│  ├─ Manage passwords
│  └─ System logs
└─ Activity Monitoring
   └─ All user access logs
```

### 4. **File Storage Structure**
```
SecureAccessX/
├─ secure-vault/
│  ├─ visible/          (Normal mode accessible - not encrypted initially)
│  ├─ hidden/           (Owner mode only - encrypted)
│  ├─ owner-personal/   (Owner files - encrypted)
│  └─ config/
│     ├─ file_visibility.json
│     └─ encryption_keys/
├─ backend/
│  ├─ models/
│  │  ├─ User.js (updated)
│  │  ├─ AdminUser.js (NEW)
│  │  ├─ FileVisibility.js (NEW)
│  │  └─ ActivityLog.js (updated)
│  ├─ controllers/
│  │  ├─ authController.js (updated - dual mode)
│  │  ├─ ownerController.js (NEW)
│  │  ├─ fileController.js (updated)
│  │  └─ userManagementController.js (NEW)
│  ├─ routes/
│  │  ├─ authRoutes.js (updated)
│  │  ├─ ownerRoutes.js (NEW)
│  │  └─ fileRoutes.js (updated)
│  └─ middleware/
│     ├─ auth.js (updated - distinguish normal/owner)
│     └─ ownerAuth.js (NEW)
└─ frontend/
   ├─ src/pages/
   │  ├─ LoginPage.js (redesigned - dual mode)
   │  ├─ NormalModeDashboard.js (NEW)
   │  ├─ OwnerModeDashboard.js (NEW)
   │  ├─ FileManager.js (updated - mode-aware)
   │  ├─ UserManagement.js (NEW - owner only)
   │  └─ ActivityLogs.js (updated - mode-aware)
   └─ src/components/
      ├─ LoginForm.js (NEW)
      └─ ModeIndicator.js (NEW)
```

---

## 🔐 Security Features

### Password Storage
- **Owner Password**: Encrypted in MongoDB using bcryptjs + ENCRYPTION_KEY
- **Normal User Passwords**: Same encryption method
- **Reset Tokens**: Temporary encrypted tokens for password recovery

### File Encryption
- Visible files in normal mode: Accessible
- Hidden files: Encrypted using AES-256
- Owner can toggle encryption per file

### Access Control
- JWT tokens differentiate between `OWNER_MODE` and `NORMAL_MODE`
- Different API endpoints for different modes
- Middleware validates user type before file access

---

## 📊 Database Schema Updates

### AdminUser (Owner)
```javascript
{
  _id: ObjectId,
  email: String (unique),
  password: String (encrypted),
  masterPassword: String (for recovery),
  createdAt: Date,
  lastLogin: Date,
  settings: {
    twoFactorEnabled: Boolean,
    allowPasswordReset: Boolean
  }
}
```

### NormalUser
```javascript
{
  _id: ObjectId,
  email: String (unique),
  password: String (encrypted),
  createdBy: ObjectId (admin _id),
  restrictions: [String], // hidden file IDs
  createdAt: Date,
  lastLogin: Date,
  isActive: Boolean
}
```

### FileVisibility
```javascript
{
  _id: ObjectId,
  fileName: String,
  filePath: String,
  isHidden: Boolean,
  hiddenFromUsers: [ObjectId], // user IDs who can't see this
  hiddenFromAll: Boolean, // if true, only owner sees it
  encryptionKey: String (if encrypted),
  createdAt: Date,
  updatedAt: Date,
  updatedBy: ObjectId (admin who made change)
}
```

### ActivityLog (Enhanced)
```javascript
{
  _id: ObjectId,
  userId: ObjectId,
  action: String, // login, upload, download, file_hidden, user_created, etc.
  fileId: ObjectId,
  mode: String, // NORMAL or OWNER
  ipAddress: String,
  timestamp: Date,
  details: Object
}
```

---

## 🚀 Implementation Phases

### Phase 1: Authentication Overhaul (Week 1)
- [ ] Create AdminUser model
- [ ] Create NormalUser model
- [ ] Redesign LoginPage with dual mode selection
- [ ] Implement owner/normal mode JWT tokens
- [ ] Update auth middleware

### Phase 2: File Management System (Week 1-2)
- [ ] Create FileVisibility model
- [ ] Create file hiding/showing logic
- [ ] Implement secure-vault organization
- [ ] Update fileController for mode-aware access
- [ ] Add file encryption for hidden files

### Phase 3: Owner Mode Dashboard (Week 2)
- [ ] Build OwnerModeDashboard component
- [ ] Implement file management UI (hide/show)
- [ ] Create UserManagement component
- [ ] Build activity logs viewer
- [ ] Add password reset functionality

### Phase 4: Normal Mode Dashboard (Week 2)
- [ ] Build NormalModeDashboard component
- [ ] Filter files based on visibility
- [ ] Create upload/download with restrictions
- [ ] Add personal activity logs
- [ ] Restrict access to owner-only features

### Phase 5: Testing & Deployment (Week 3)
- [ ] Security testing
- [ ] File encryption/decryption testing
- [ ] User access control testing
- [ ] Activity logging verification
- [ ] Deployment to Azure

---

## 🎨 UI/UX Flow

### Login Flow
```
┌─────────────────────┐
│   SecureAccessX     │
│   Login Screen      │
├─────────────────────┤
│ Email: [_____]      │
│ Password: [_____]   │
│ [ Login ]           │
├─────────────────────┤
│ Attempting login... │
│ (checking password) │
├─────────────────────┤
│ SUCCESS             │
└──────────┬──────────┘
           │
    ┌──────┴──────┐
    ↓             ↓
NORMAL MODE  OWNER MODE
Dashboard    Dashboard
```

### Normal Mode UI
- Clean, limited dashboard
- File browser (visible files only)
- Upload area
- Personal activity logs
- Settings (password change only)

### Owner Mode UI
- Advanced dashboard with stats
- File manager (all files visible/hidden status)
- User management panel
- System activity logs
- Configuration panel
- Password reset tool

---

## 🔧 API Endpoints

### Authentication
```
POST /api/auth/login           (dual mode)
POST /api/auth/logout
POST /api/auth/verify-token
POST /api/auth/reset-password  (owner only)
```

### File Management
```
GET /api/files                 (mode-aware filtering)
POST /api/files/upload
GET /api/files/:id/download
DELETE /api/files/:id

// Owner only
PATCH /api/files/:id/hide      (owner mode)
PATCH /api/files/:id/show      (owner mode)
GET /api/admin/all-files       (owner mode)
```

### User Management (Owner Only)
```
GET /api/admin/users
POST /api/admin/users
DELETE /api/admin/users/:id
PATCH /api/admin/users/:id/restrictions
POST /api/admin/users/:id/reset-password
```

### Activity Logs
```
GET /api/logs/my-activity      (own logs)
GET /api/admin/activity-logs   (owner - all logs)
GET /api/admin/user-logs/:userId (owner - specific user)
```

---

## 💾 Database & Storage
- **MongoDB**: User data, file metadata, activity logs
- **File Storage**: `secure-vault/visible/` and `secure-vault/hidden/`
- **Encryption**: Using existing encryption utilities
- **Backup**: Owner can export all data

---

## ⚡ Key Technologies
- Backend: Node.js + Express (existing)
- Frontend: React (existing)
- Database: MongoDB (existing)
- Encryption: bcryptjs + crypto (existing, enhanced)
- Authentication: JWT with role differentiation

---

## 📈 Success Metrics
✅ Login required on every app start
✅ Normal users can only see visible files
✅ Owner can manage file visibility
✅ Activity logs track all actions
✅ Files properly encrypted in secure-vault
✅ Different UI for each mode
✅ User management working
✅ Password reset functional

---

## 🎯 Final Result
A **professional-grade dual-mode file access system** that:
- Protects sensitive files with encryption
- Allows owners to manage visibility
- Maintains activity audit trails
- Provides different experiences for different user levels
- Uses existing SecureAccessX infrastructure

---

**Ready to proceed? Confirm, and I'll start Phase 1! 🚀**
