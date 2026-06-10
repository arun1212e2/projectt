# SecureAccessX - Endpoint Data Protection System

A comprehensive full-stack cybersecurity application featuring dual-mode authentication, AES-256-GCM file encryption, and real-time security monitoring.

## 🎯 Features

### Core Security Features
- **Dual-Mode Authentication**: Normal Mode (decoy environment) & Owner Mode (real secure access)
- **AES-256-GCM Encryption**: Military-grade file encryption with authentication tags
- **File Sensitivity Tagging**: Public, Confidential, Highly Sensitive classifications
- **Hide/Unhide System**: Move files to secure vault with decoy replacement
- **Activity Logging**: Comprehensive audit trail of all user activities
- **Failed Login Protection**: Account lockout after 5 failed attempts
- **Real-Time Alerts**: WebSocket-based security notifications

### Admin Features
- **User Management**: Monitor, lock, and unlock user accounts
- **System Statistics**: Comprehensive dashboard with security metrics
- **Activity Monitoring**: View all user activities across the system
- **Log Management**: Search, filter, and clear old activity logs

### Browser Extension
- **File Upload Detection**: Scan filenames for sensitive keywords
- **Pre-Upload Warning**: Alert before uploading potentially sensitive files
- **Metadata Tracking**: Log all suspicious file uploads

## 📁 Project Structure

```
SecureAccessX/
├── backend/
│   ├── src/
│   │   ├── models/           # MongoDB schemas
│   │   ├── controllers/      # Business logic
│   │   ├── routes/           # API endpoints
│   │   ├── middleware/       # Auth & validation
│   │   ├── utils/            # Encryption & validation
│   │   ├── config/           # Database & encryption config
│   │   └── server.js         # Express server
│   ├── uploads/              # Temporary uploads
│   ├── secure-vault/         # Encrypted files storage
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── pages/            # React pages
│   │   ├── components/       # Reusable components
│   │   ├── utils/            # API & Socket services
│   │   └── App.js
│   ├── public/               # Static files
│   ├── package.json
│   └── tailwind.config.js
└── extension/
    ├── manifest.json         # Chrome extension manifest
    ├── content.js           # Content script
    ├── background.js        # Service worker
    ├── popup.html           # Popup UI
    └── popup.js             # Popup logic
```

## 🚀 Getting Started

### Prerequisites
- Node.js 16+ and npm
- MongoDB 4.0+
- Chrome/Chromium browser
- Git

### Backend Setup

1. **Clone repository and navigate to backend**:
   ```bash
   cd backend
   npm install
   ```

2. **Configure environment variables**:
   ```bash
   cp .env.example .env
   ```
   Edit `.env` with your settings:
   ```env
   MONGODB_URI=mongodb://localhost:27017/secureccessx
   PORT=5000
   JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
   ENCRYPTION_KEY=your_32_character_encryption_key_here
   FRONTEND_URL=http://localhost:3000
   ```

3. **Create uploads directories**:
   ```bash
   mkdir -p uploads secure-vault
   ```

4. **Start MongoDB** (if running locally):
   ```bash
   mongod
   ```

5. **Start the backend server**:
   ```bash
   npm run dev
   ```
   Server will run on `http://localhost:5000`

### Frontend Setup

1. **Navigate to frontend directory**:
   ```bash
   cd frontend
   npm install
   ```

2. **Create .env file**:
   ```bash
   echo "REACT_APP_API_URL=http://localhost:5000/api" > .env
   echo "REACT_APP_SOCKET_URL=http://localhost:5000" >> .env
   ```

3. **Start development server**:
   ```bash
   npm start
   ```
   Frontend will run on `http://localhost:3000`

### Chrome Extension Setup

1. **Navigate to extension folder**:
   ```bash
   cd extension
   ```

2. **Load extension in Chrome**:
   - Open Chrome and go to `chrome://extensions/`
   - Enable "Developer mode" (toggle in top right)
   - Click "Load unpacked"
   - Select the `extension` folder
   - Extension is now installed!

## 📖 Usage Guide

### Creating an Account

1. Go to `http://localhost:3000/register`
2. Fill in your details:
   - **Username**: Unique identifier (min 3 characters)
   - **Email**: Valid email address
   - **Normal Mode Password**: Daily access password (min 6 characters)
   - **Owner Mode Password**: Secret password for secure access (min 6 characters)
3. Click "Create Account"

### Logging In

1. Go to `http://localhost:3000/login`
2. **Select Mode**:
   - **Normal Mode**: Login with decoy environment
   - **Owner Mode**: Login with real secure access
3. Enter username and password
4. Click "Login"

### Uploading Files

1. Go to Dashboard → File Manager
2. Click "Upload File"
3. Select file to upload
4. Choose sensitivity level (Public/Confidential/Highly Sensitive)
5. Click "Upload & Encrypt"
6. File is encrypted with AES-256-GCM and stored securely

### Hiding/Unhiding Files

1. In File Manager (Owner Mode)
2. Click eye icon to hide file
3. File moved to secure vault, decoy shown in Normal Mode
4. Click eye icon again to unhide and restore

### Viewing Activity Logs

1. Go to Dashboard → Logs
2. Filter by action type or status
3. View all your account activities
4. See timestamps and details

### Admin Functions

1. As admin, go to Dashboard → Admin Panel
2. **Users Tab**:
   - View all system users
   - Lock/unlock accounts
   - See user details
3. **Security Alerts Tab**:
   - View recent security alerts
   - Monitor failed login attempts

## 🔐 Security Features

### Encryption
- **Algorithm**: AES-256-GCM (Advanced Encryption Standard)
- **Key Size**: 256-bit
- **Authentication**: GCM authentication tag prevents tampering
- **IV**: 128-bit random initialization vector per file

### Password Security
- **Hashing**: bcryptjs with salt rounds
- **Storage**: Never stored in plain text
- **Dual Passwords**: Normal mode + Owner mode

### Session Management
- **JWT Tokens**: JSON Web Tokens with expiration
- **Default Expiry**: 7 days
- **Per-Request Validation**: Every API call validates token

### Account Protection
- **Failed Login Limit**: 5 attempts before lockout
- **Account Locking**: Automatic after failed attempts
- **Admin Override**: Admins can manually lock/unlock

### File Protection
- **Secure Storage**: Encrypted files in `secure-vault/`
- **Metadata Storage**: Encrypted file info in MongoDB
- **Access Logging**: Every file access is logged
- **Sensitivity Levels**: Different rules for sensitive data

## 🌐 API Endpoints

### Authentication
```
POST   /api/auth/register          - Create new account
POST   /api/auth/login             - Login (dual mode)
GET    /api/auth/profile           - Get user profile
POST   /api/auth/logout            - Logout
```

### Files
```
POST   /api/files/upload           - Upload & encrypt file
GET    /api/files                  - List user files
GET    /api/files/:id/download     - Download & decrypt
PUT    /api/files/:id/hide         - Hide file
PUT    /api/files/:id/unhide       - Unhide file
DELETE /api/files/:id              - Delete file
```

### Logs
```
GET    /api/logs/user              - User activity logs
GET    /api/logs/all               - All logs (admin only)
GET    /api/logs/stats             - Activity statistics
DELETE /api/logs/clear             - Clear old logs (admin)
```

### Admin
```
GET    /api/admin/users            - List all users
GET    /api/admin/users/:id        - User details
POST   /api/admin/users/:id/lock   - Lock account
POST   /api/admin/users/:id/unlock - Unlock account
GET    /api/admin/stats            - System statistics
```

## 🔌 WebSocket Events

Real-time updates via Socket.io:

```javascript
// User joins activity room
socket.emit('join-room', userId);

// Listen for new activities
socket.on('new-activity', (activity) => {...});

// Listen for file notifications
socket.on('file-notification', (data) => {...});

// Listen for security alerts
socket.on('security-alert', (alert) => {...});

// Admin room
socket.emit('join-admin');
socket.on('system-alert', (alert) => {...});
```

## 📊 Data Models

### User
```javascript
{
  username: String,
  email: String,
  password: String (hashed),
  ownerPassword: String (hashed),
  role: 'user' | 'admin',
  failedLoginAttempts: Number,
  isLocked: Boolean,
  createdAt: Date
}
```

### File
```javascript
{
  originalName: String,
  encryptedName: String,
  owner: ObjectId (User),
  fileSize: Number,
  sensitivity: 'Public' | 'Confidential' | 'Highly Sensitive',
  isHidden: Boolean,
  storagePath: String,
  encryptionIV: String,
  encryptionAuthTag: String,
  uploadedAt: Date,
  lastAccessedAt: Date
}
```

### ActivityLog
```javascript
{
  user: ObjectId (User),
  action: String (LOGIN_NORMAL, FILE_UPLOAD, etc),
  status: 'success' | 'failed' | 'warning',
  details: String,
  ipAddress: String,
  timestamp: Date
}
```

## 🧪 Testing

### Test Account
```
Username: testuser
Email: test@example.com
Normal Mode Password: password123
Owner Mode Password: ownerpassword123
```

### Test Sensitive Files
Upload files with names containing these keywords to trigger warnings:
- confidential
- private
- secret
- password
- api_key
- ssn
- medical

## 🐛 Troubleshooting

### MongoDB Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```
**Solution**: Make sure MongoDB is running: `mongod`

### File Upload Size Error
- Check `MAX_FILE_SIZE` in `.env` (default 50MB)
- Increase if needed: `MAX_FILE_SIZE=104857600` (100MB)

### Encryption Key Error
```
ENCRYPTION_KEY must be at least 32 characters
```
**Solution**: Generate a 32-character key:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Extension Not Loading
- Clear Chrome cache: `chrome://settings/clearBrowserData`
- Reload extension: Click refresh icon on `chrome://extensions/`
- Check manifest.json syntax

### Token Expired Error
- Clear localStorage: Press F12 → Application → Storage → Clear All
- Log out and log back in
- Token expiry is 7 days by default (change `JWT_EXPIRE` in .env)

## 📱 Browser Compatibility

- **Backend**: Node.js 16+
- **Frontend**: Chrome 90+, Firefox 88+, Safari 14+, Edge 90+
- **Extension**: Chrome 90+, Edge 90+, Opera 76+

## 🚀 Deployment

### Production Checklist
- [ ] Change `JWT_SECRET` in `.env`
- [ ] Generate strong `ENCRYPTION_KEY`
- [ ] Set `NODE_ENV=production`
- [ ] Enable HTTPS on frontend
- [ ] Configure MongoDB Atlas or managed database
- [ ] Set up proper logging/monitoring
- [ ] Enable rate limiting on API
- [ ] Setup automated backups
- [ ] Configure CORS properly
- [ ] Use environment variables from CI/CD

### Docker Deployment
Create `docker-compose.yml`:
```yaml
version: '3'
services:
  mongodb:
    image: mongo:5.0
    ports:
      - "27017:27017"
  backend:
    build: ./backend
    ports:
      - "5000:5000"
    environment:
      MONGODB_URI: mongodb://mongodb:27017/secureccessx
  frontend:
    build: ./frontend
    ports:
      - "3000:3000"
```

Run: `docker-compose up`

## 📄 License

MIT License - See LICENSE file for details

## 🤝 Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open Pull Request

## 📞 Support

For issues, questions, or suggestions:
1. Check existing GitHub issues
2. Create new issue with detailed description
3. Include logs and error messages
4. Provide steps to reproduce

## ⚠️ Security Notice

This application is provided as-is for educational and development purposes. For production use:

- Implement additional security measures
- Conduct security audit
- Use HTTPS/TLS everywhere
- Implement rate limiting
- Add CSRF protection
- Use secure session management
- Implement 2FA
- Regular security updates

---

**Version**: 1.0.0  
**Last Updated**: May 2026  
**Status**: Production Ready
