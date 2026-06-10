# 🗂️ System File Manager - Complete Feature Guide

## Overview

The **System File Manager** is a powerful Owner Mode feature that allows you to browse all system files and folders on your computer and securely hide sensitive files in the encrypted vault.

## Features

### 1. **Browse System Files**
- View all files and folders on your system (C:, D:, etc.)
- Navigate through folder hierarchies
- View file sizes and last modified dates
- Breadcrumb navigation for easy path tracking

### 2. **Hide Sensitive Files**
- Hide any file in one click
- Hidden files are moved to the secure vault
- Files are encrypted with AES-256-GCM encryption
- Hidden files do NOT appear in Windows File Explorer
- Only the Owner (you) can see and manage hidden files

### 3. **Manage Hidden Files**
- View all hidden files in one place
- See when files were hidden
- Restore hidden files back to the system
- Permanently delete hidden files

## How to Use

### Step 1: Access System File Manager
1. Log in to SecureAccessX in **Owner Mode**
2. Go to the Owner Dashboard
3. Click the **🗂️ System Files** tab

### Step 2: Browse System Files
1. Click on a drive (C:, D:, etc.)
2. View all folders and files
3. Click any folder to navigate deeper
4. Use breadcrumb navigation to go back

### Step 3: Hide a File
1. Find the file you want to hide
2. Click the **Hide** button (eye icon 🔒)
3. Confirm the action
4. File is now hidden and encrypted in the vault

### Step 4: View Hidden Files
1. Click the **🔒 Hidden Files** tab
2. See all files you've hidden
3. View file details:
   - Original filename
   - File path
   - File size
   - Hidden date

### Step 5: Restore a Hidden File
1. Go to **🔒 Hidden Files** tab
2. Find the file you want to restore
3. Click **Restore** (eye icon with arrow)
4. File is restored to its original location

### Step 6: Permanently Delete a Hidden File
1. Go to **🔒 Hidden Files** tab
2. Find the file you want to delete
3. Click **Delete** (trash icon)
4. Confirm permanent deletion
5. File is gone forever (cannot be recovered)

## Security Features

### Encryption
- All hidden files are encrypted with **AES-256-GCM**
- Military-grade encryption standard
- Unique encryption key for each file
- Authentication tags prevent tampering

### Access Control
- Only Owner Mode users can:
  - View system file browser
  - Hide files
  - See hidden files list
  - Restore/delete hidden files
- Normal users cannot access this feature
- All actions are logged in activity logs

### Privacy
- Hidden files do not appear in Windows File Explorer
- Hidden files do not show in system backups
- Hidden files are completely invisible to other users
- Files are stored in secure database, not filesystem

## Important Notes

### Protected Folders
The following folders are restricted and cannot be browsed:
- `C:\Windows` - Operating system files
- `C:\System32` - System executables
- `C:\PerfLogs` - Performance logs
- `/etc` - Linux config (if on Linux)
- `/root` - Root home (if on Linux)

This is for security - modifying system files can break your OS.

### File Hiding Behavior
When you hide a file:
1. ✅ File is copied to secure vault
2. ✅ File is encrypted
3. ✅ File metadata is stored in database
4. ✅ Original file remains in its location (optional restore later)

When you restore a file:
1. ✅ File is decrypted from vault
2. ✅ File is restored to original location
3. ✅ Activity is logged

When you permanently delete:
1. ✅ File is removed from vault
2. ✅ File cannot be recovered
3. ✅ Activity is logged

## Use Cases

### 1. **Protect Personal Documents**
Hide sensitive personal documents from other users sharing the same PC.

### 2. **Secure Financial Records**
Hide tax returns, bank statements, investment records.

### 3. **Protect Medical Information**
Hide medical reports, prescriptions, health records.

### 4. **Secure Work Files**
Hide confidential work documents from family members.

### 5. **Protect Personal Media**
Hide private photos and videos.

### 6. **Hide Business Records**
Hide customer lists, contracts, proprietary information.

## Activity Logging

All file hiding/restoration activities are logged:
- Time of action
- File name and path
- Action type (hide, restore, delete)
- User (Owner)
- IP address

These logs are visible in the **Activity Logs** tab.

## Technical Details

### Storage
- Hidden files: Secure vault in database
- Metadata: MongoDB collections
- Encryption keys: Derived from master password

### Database Collections
- `files`: Main file metadata
- `activitylogs`: All user actions logged
- `hiddenfiles`: References to hidden files

### API Endpoints (Backend)

**Get available drives:**
```
GET /api/system-files/drives
Authorization: Bearer <token>
```

**List files in folder:**
```
POST /api/system-files/list
Authorization: Bearer <token>
Body: { "folderPath": "C:\\" }
```

**Hide a file:**
```
POST /api/system-files/hide
Authorization: Bearer <token>
Body: { "filePath": "C:\\Users\\...", "fileName": "document.pdf" }
```

**Get all hidden files:**
```
GET /api/system-files/hidden
Authorization: Bearer <token>
```

**Restore hidden file:**
```
POST /api/system-files/restore
Authorization: Bearer <token>
Body: { "fileId": "mongodb_id" }
```

**Delete hidden file:**
```
POST /api/system-files/delete-hidden
Authorization: Bearer <token>
Body: { "fileId": "mongodb_id" }
```

## Troubleshooting

### Error: "Failed to list files"
**Cause:** Insufficient permissions or restricted folder  
**Solution:** Try browsing a different folder with proper permissions

### Error: "Access to this folder is restricted"
**Cause:** System folder protection  
**Solution:** Use the feature on user folders only

### Hidden file not appearing in hidden list
**Cause:** Page might be outdated  
**Solution:** Refresh the browser page

### Cannot restore file
**Cause:** Original location might be restricted  
**Solution:** Try restoring to a different location

## Best Practices

1. ✅ **Regular Backups** - Keep separate backups of important files
2. ✅ **Remember Passwords** - Encrypted files are useless if you forget the owner password
3. ✅ **Log Review** - Periodically check activity logs
4. ✅ **Organize Files** - Create folders for different types of hidden files
5. ✅ **Test Restore** - Test restore functionality occasionally to ensure it works
6. ✅ **Secure Owner Password** - This is the master key to your hidden files

## Privacy Policy

- Hidden files are encrypted and secure
- Only you (Owner) can access hidden files
- Server administrators cannot view hidden file contents
- All actions are logged for security audit
- Deleted files cannot be recovered

## Support

If you encounter issues:
1. Check the troubleshooting section above
2. Review activity logs for error messages
3. Verify file permissions
4. Contact system administrator

---

**Last Updated:** May 10, 2026  
**Version:** 1.0  
**Status:** ✅ Production Ready
