# SecureAccessX API Documentation

Complete API reference for SecureAccessX backend.

## Base URL
```
http://localhost:5000/api
```

## Authentication

All protected endpoints require JWT token in header:
```
Authorization: Bearer <token>
```

---

## Auth Endpoints

### Register User
Create a new user account with dual passwords.

```http
POST /auth/register
Content-Type: application/json

{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "password123",
  "ownerPassword": "SecretOwner123"
}
```

**Response** (201):
```json
{
  "success": true,
  "message": "User registered successfully",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "username": "john_doe",
    "email": "john@example.com",
    "role": "user"
  }
}
```

**Errors**:
- `400` - Username/email already exists
- `400` - Validation errors

---

### Login
Authenticate with dual-mode support.

```http
POST /auth/login
Content-Type: application/json

{
  "username": "john_doe",
  "password": "password123",
  "mode": "owner"
}
```

**Parameters**:
- `username` (string, required) - User's username
- `password` (string, required) - User's password
- `mode` (string, required) - "normal" or "owner"

**Response** (200):
```json
{
  "success": true,
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "username": "john_doe",
    "email": "john@example.com",
    "role": "user",
    "mode": "owner"
  }
}
```

**Errors**:
- `400` - Missing required fields
- `401` - Invalid credentials
- `423` - Account locked (5+ failed attempts)

---

### Get Profile
Get current user's profile information.

```http
GET /auth/profile
Authorization: Bearer <token>
```

**Response** (200):
```json
{
  "success": true,
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "username": "john_doe",
    "email": "john@example.com",
    "role": "user",
    "failedLoginAttempts": 0,
    "isLocked": false,
    "createdAt": "2024-01-15T10:30:00Z",
    "updatedAt": "2024-01-15T10:30:00Z"
  }
}
```

---

### Logout
End user session and log activity.

```http
POST /auth/logout
Authorization: Bearer <token>
```

**Response** (200):
```json
{
  "success": true,
  "message": "Logout successful"
}
```

---

## File Endpoints

### Upload File
Upload and encrypt a file.

```http
POST /files/upload
Authorization: Bearer <token>
Content-Type: multipart/form-data

file: <binary>
sensitivity: "Confidential"
tags: "[]"
```

**Form Fields**:
- `file` (file, required) - File to upload (max 50MB)
- `sensitivity` (string) - "Public", "Confidential", "Highly Sensitive"
- `tags` (string) - JSON array of tags

**Response** (200):
```json
{
  "success": true,
  "message": "File uploaded and encrypted successfully",
  "file": {
    "id": "507f1f77bcf86cd799439012",
    "name": "report.pdf",
    "sensitivity": "Confidential",
    "isHidden": false,
    "uploadedAt": "2024-01-15T10:30:00Z"
  }
}
```

**Errors**:
- `400` - No file uploaded
- `413` - File too large
- `415` - File type not allowed

---

### Get Files
List user's files (mode-dependent).

```http
GET /files
Authorization: Bearer <token>
```

**Response** (200):
```json
{
  "success": true,
  "files": [
    {
      "id": "507f1f77bcf86cd799439012",
      "name": "report.pdf",
      "size": 1024000,
      "sensitivity": "Confidential",
      "uploadedAt": "2024-01-15T10:30:00Z",
      "isHidden": false,
      "tags": ["finance", "quarterly"]
    }
  ],
  "mode": "owner"
}
```

**Notes**:
- **Normal Mode**: Shows decoy files only
- **Owner Mode**: Shows real files with full details

---

### Download File
Download and decrypt file (owner mode only).

```http
GET /files/:fileId/download
Authorization: Bearer <token>
```

**Parameters**:
- `fileId` (string, required) - File ID from /files endpoint

**Response** (200):
- Binary file content
- File automatically decrypted
- Access is logged

**Errors**:
- `404` - File not found
- `403` - Access denied

---

### Hide File
Move file to secure vault, show decoy in normal mode.

```http
PUT /files/:fileId/hide
Authorization: Bearer <token>
```

**Response** (200):
```json
{
  "success": true,
  "message": "File hidden successfully",
  "file": {
    "id": "507f1f77bcf86cd799439012",
    "name": "report.pdf",
    "isHidden": true
  }
}
```

---

### Unhide File
Restore file from secure vault.

```http
PUT /files/:fileId/unhide
Authorization: Bearer <token>
```

**Response** (200):
```json
{
  "success": true,
  "message": "File unhidden successfully",
  "file": {
    "id": "507f1f77bcf86cd799439012",
    "name": "report.pdf",
    "isHidden": false
  }
}
```

---

### Delete File
Permanently delete file.

```http
DELETE /files/:fileId
Authorization: Bearer <token>
```

**Response** (200):
```json
{
  "success": true,
  "message": "File deleted successfully"
}
```

---

## Log Endpoints

### Get User Logs
Get activity logs for current user.

```http
GET /logs/user?limit=50&page=1&action=&status=
Authorization: Bearer <token>
```

**Query Parameters**:
- `limit` (number) - Items per page (default: 50)
- `page` (number) - Page number (default: 1)
- `action` (string) - Filter by action type
- `status` (string) - Filter by status (success/failed/warning)

**Response** (200):
```json
{
  "success": true,
  "logs": [
    {
      "_id": "507f1f77bcf86cd799439013",
      "user": "507f1f77bcf86cd799439011",
      "action": "FILE_UPLOAD",
      "details": "File uploaded with Confidential sensitivity",
      "status": "success",
      "timestamp": "2024-01-15T10:30:00Z"
    }
  ],
  "pagination": {
    "total": 150,
    "page": 1,
    "limit": 50,
    "pages": 3
  }
}
```

**Actions**:
- `LOGIN_NORMAL` - Normal mode login
- `LOGIN_OWNER` - Owner mode login
- `LOGIN_FAILED` - Failed login attempt
- `FILE_UPLOAD` - File uploaded
- `FILE_ACCESS` - File accessed/downloaded
- `FILE_HIDE` - File hidden
- `FILE_UNHIDE` - File restored
- `FAILED_ATTEMPT_ALERT` - Account locked alert

---

### Get All Logs (Admin)
Get all activity logs across the system.

```http
GET /logs/all?limit=100&page=1&username=&action=&status=
Authorization: Bearer <token>
X-User-Role: admin
```

**Response**: Same format as user logs

---

### Get Activity Stats
Get activity breakdown statistics.

```http
GET /logs/stats
Authorization: Bearer <token>
```

**Response** (200):
```json
{
  "success": true,
  "stats": {
    "actionBreakdown": [
      {
        "_id": "FILE_UPLOAD",
        "count": 42
      },
      {
        "_id": "LOGIN_OWNER",
        "count": 38
      },
      {
        "_id": "LOGIN_NORMAL",
        "count": 35
      }
    ],
    "failedLogins": 5,
    "alerts": 1,
    "todayLogins": 12
  }
}
```

---

### Clear Old Logs (Admin)
Delete logs older than specified days.

```http
DELETE /logs/clear
Authorization: Bearer <token>
X-User-Role: admin
Content-Type: application/json

{
  "days": 30
}
```

**Response** (200):
```json
{
  "success": true,
  "message": "Deleted 245 logs older than 30 days"
}
```

---

## Admin Endpoints

### Get All Users (Admin)
List all users in the system.

```http
GET /admin/users?limit=20&page=1
Authorization: Bearer <token>
X-User-Role: admin
```

**Response** (200):
```json
{
  "success": true,
  "users": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "username": "john_doe",
      "email": "john@example.com",
      "role": "user",
      "isLocked": false,
      "failedLoginAttempts": 0,
      "createdAt": "2024-01-15T10:30:00Z"
    }
  ],
  "pagination": {
    "total": 45,
    "page": 1,
    "limit": 20,
    "pages": 3
  }
}
```

---

### Get User Details (Admin)
Get detailed information about a specific user.

```http
GET /admin/users/:userId
Authorization: Bearer <token>
X-User-Role: admin
```

**Response** (200):
```json
{
  "success": true,
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "username": "john_doe",
    "email": "john@example.com",
    "role": "user",
    "isLocked": false,
    "failedLoginAttempts": 0,
    "createdAt": "2024-01-15T10:30:00Z"
  },
  "filesCount": 12,
  "files": [
    {
      "_id": "507f1f77bcf86cd799439012",
      "originalName": "report.pdf",
      "sensitivity": "Confidential",
      "uploadedAt": "2024-01-15T10:30:00Z"
    }
  ],
  "recentActivities": [
    {
      "_id": "507f1f77bcf86cd799439013",
      "action": "FILE_UPLOAD",
      "status": "success",
      "timestamp": "2024-01-15T10:30:00Z"
    }
  ]
}
```

---

### Lock User (Admin)
Lock a user account to prevent login.

```http
POST /admin/users/:userId/lock
Authorization: Bearer <token>
X-User-Role: admin
```

**Response** (200):
```json
{
  "success": true,
  "message": "User account locked",
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "username": "john_doe",
    "isLocked": true
  }
}
```

---

### Unlock User (Admin)
Unlock a user account.

```http
POST /admin/users/:userId/unlock
Authorization: Bearer <token>
X-User-Role: admin
```

**Response** (200):
```json
{
  "success": true,
  "message": "User account unlocked",
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "username": "john_doe",
    "isLocked": false,
    "failedLoginAttempts": 0
  }
}
```

---

### Get System Stats (Admin)
Get comprehensive system statistics.

```http
GET /admin/stats
Authorization: Bearer <token>
X-User-Role: admin
```

**Response** (200):
```json
{
  "success": true,
  "stats": {
    "totalUsers": 45,
    "totalFiles": 234,
    "totalLogs": 5643,
    "lockedUsers": 2,
    "loginStats": [
      {
        "_id": "LOGIN_OWNER",
        "count": 892
      },
      {
        "_id": "LOGIN_NORMAL",
        "count": 756
      }
    ],
    "recentAlerts": [
      {
        "_id": "507f1f77bcf86cd799439014",
        "username": "john_doe",
        "action": "FAILED_ATTEMPT_ALERT",
        "details": "Account locked due to 5 failed attempts",
        "timestamp": "2024-01-15T10:30:00Z"
      }
    ]
  }
}
```

---

## Error Response Format

All errors follow this format:

```json
{
  "success": false,
  "message": "Error description",
  "error": "Additional error details (optional)"
}
```

**Common Error Codes**:
- `400` - Bad Request (validation error)
- `401` - Unauthorized (missing/invalid token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found (resource doesn't exist)
- `413` - Payload Too Large (file size)
- `423` - Locked (account locked)
- `500` - Internal Server Error

---

## Status Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 413 | Payload Too Large |
| 423 | Locked |
| 500 | Server Error |

---

## Rate Limiting

Currently no rate limiting implemented. For production, add:
- 100 requests per minute per IP
- 30 requests per minute per user (login)
- 10 requests per minute per endpoint (admin)

---

## WebSocket Events

Real-time communication via Socket.io on same base URL.

### Client → Server
```javascript
socket.emit('join-room', userId);
socket.emit('join-admin');
socket.emit('log-activity', { userId, action, details });
```

### Server → Client
```javascript
socket.on('new-activity', (activity) => {});
socket.on('file-notification', (data) => {});
socket.on('security-alert', (alert) => {});
socket.on('system-alert', (alert) => {}); // Admin only
```

---

## Examples

### Complete Upload Flow
```javascript
// 1. Login
const loginRes = await fetch('/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    username: 'john_doe',
    password: 'password123',
    mode: 'owner'
  })
});
const { token } = await loginRes.json();

// 2. Upload file
const formData = new FormData();
formData.append('file', fileInput.files[0]);
formData.append('sensitivity', 'Confidential');

const uploadRes = await fetch('/api/files/upload', {
  method: 'POST',
  headers: { 'Authorization': `Bearer ${token}` },
  body: formData
});
const { file } = await uploadRes.json();

// 3. Download file
const downloadRes = await fetch(`/api/files/${file.id}/download`, {
  headers: { 'Authorization': `Bearer ${token}` }
});
```

---

## Testing with cURL

```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "test123",
    "ownerPassword": "owner123"
  }'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "password": "test123",
    "mode": "owner"
  }'

# Get profile
curl -X GET http://localhost:5000/api/auth/profile \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

**API Version**: 1.0.0  
**Last Updated**: May 2026  
**Status**: Stable
