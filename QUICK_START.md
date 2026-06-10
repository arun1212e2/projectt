# 🚀 SecureAccessX Dual-Mode - Quick Start Guide

## Start Servers in 2 Minutes ⚡

### Terminal 1 - Backend
```bash
cd backend
npm install  # First time only
npm run dev
```

**Wait for:**
```
✓ MongoDB: Connected
...
http://localhost:5001
```

### Terminal 2 - Frontend  
```bash
cd frontend
npm install  # First time only
npm start
```

**Wait for:**
```
Compiled with warnings in XX seconds
→ Local: http://localhost:3000
```

---

## First Time Users 👤

### 1. Browser opens → http://localhost:3000
You'll see the **Setup Wizard** (first time only)

### 2. Create Owner Account
```
Email: owner@example.com
Password: SecurePass@12345
(Must be 12+ chars with uppercase, lowercase, number, special char)
```

### 3. Setup Completes
System redirects to login page automatically

### 4. Login as Owner
```
Email: owner@example.com
Password: SecurePass@12345
```

**You see:** Owner Mode Dashboard (full control)

---

## Two Different Interfaces 👁️

### Owner Mode 👑
- Full control over everything
- Create/delete/reset users
- Hide/show files
- View all activity logs
- System settings

### Normal Mode 👤
- Limited, safe interface
- See only visible files
- Upload/download files
- View own activity
- Cannot access system controls

---

## Test Walkthrough 🧪

### 1. Login as Owner
- See Owner Dashboard
- Notice: Users, Files, Activity tabs

### 2. Create Normal User
- User Management → Create New User
- Email: user@example.com
- Password: TempPass123!

### 3. Logout (Top Right Button)
- Click Red Logout Button

### 4. Login as Normal User
- Email: user@example.com
- Password: TempPass123!
- See Normal Dashboard
- Limited interface

### 5. Back to Owner
- Logout again
- Login with owner credentials
- Manage files & users

---

## Key Features Ready Now ✅

✅ **Password Strength Meter** - Real-time feedback (0-100%)
✅ **Account Locking** - After 5 failed attempts
✅ **Password Reset** - Secure recovery
✅ **Activity Logging** - All actions tracked
✅ **Dual-Mode Detection** - Auto-redirects to right dashboard
✅ **File Visibility Control** - Owner hides files from users
✅ **User Management** - Create, delete, reset users

---

## Passwords That Work ✔️

**Owner (12+ chars needed):**
- `SecurePass@12345` ✅
- `MySecure#Pass123` ✅
- `Admin@Password2024` ✅

**Normal User (8+ chars needed):**
- `TempPass123!` ✅
- `User@Pass2024` ✅
- `Welcome#123` ✅

**Won't Work:**
- `password` ❌ (too simple, no uppercase/numbers)
- `12345678` ❌ (numbers only)
- `SecurePass` ❌ (no numbers/special chars)

---

## Troubleshooting 🔧

### "MongoDB connection failed"
```bash
# Start MongoDB first
mongod --dbpath "%LOCALAPPDATA%\MongoDB\data"
```

### "Module not found"
```bash
npm install password-validator
```

### "Port 3000 already in use"
```bash
# Use different port
set PORT=3001 && npm start
```

### "Want to start fresh?"
```bash
# Clear storage in browser DevTools
localStorage.clear()
# Then refresh app
```

---

## Cool Things to Try 🎯

1. **Try Weak Password** - See strength meter turn red
2. **Fail Login 5 Times** - See account lock message
3. **Hide Files** - Owner hides file, user can't see it
4. **Check Activity Logs** - See all your actions logged
5. **Reset Password** - Use forgot password feature

---

## Architecture in Simple Terms 📊

```
Login Page
    ↓
Detect: Owner or Normal User?
    ↓
    ├→ Owner → Owner Dashboard (🔴 Full Control)
    └→ Normal → Normal Dashboard (🔵 Limited Access)
```

---

## API Endpoints (For Developers) 📡

```
POST /api/dual-auth/login           Login with auto-detection
GET /api/dual-auth/status           Check initialization
POST /api/dual-auth/setup/owner     Create owner account
POST /api/dual-auth/change-password Change your password
POST /api/dual-auth/reset-password/request   Request reset
POST /api/dual-auth/reset-password/confirm   Confirm reset
```

---

## Keyboard Shortcuts ⌨️

- **Tab** - Navigate between fields
- **Enter** - Submit form
- **Escape** - Close dropdown (if implemented)

---

## Browser Requirements 🌐

- Chrome/Edge/Firefox (latest)
- JavaScript enabled
- Cookies enabled (for auth)
- 1920x1080+ recommended (responsive though)

---

## File Locations 📁

```
backend/
  src/server.js          ← Main server
  src/models/            ← Database schemas
  src/controllers/       ← Business logic
  src/routes/           ← API endpoints

frontend/
  src/App.js            ← Main routes
  src/pages/            ← Page components
  src/components/       ← Reusable parts
```

---

## Support 💬

**Issue:** Something doesn't work
**Solution:** 
1. Check console for errors (F12)
2. Check server terminal for errors
3. Try `localStorage.clear()` and refresh
4. Restart both servers
5. Check MongoDB is running

---

## What's Next? 🗺️

**Already Done:**
- ✅ Authentication system
- ✅ Dual-mode interface
- ✅ Password security
- ✅ User management UI

**Coming Soon:**
- 📋 Email notifications
- 📋 File encryption
- 📋 2FA (2-factor authentication)
- 📋 Advanced user roles
- 📋 Backup & restore

---

**Happy Securing! 🔐**

*Questions? Check the COMPLETE_SYSTEM_DOCUMENTATION.md for detailed info*
