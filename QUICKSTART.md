# SecureAccessX - Quick Start Guide

Get SecureAccessX running in 10 minutes!

## 📋 Prerequisites

- Node.js 16+ ([Download](https://nodejs.org))
- MongoDB ([Download](https://www.mongodb.com/try/download/community) or use [MongoDB Atlas](https://www.mongodb.com/cloud/atlas))
- Git
- Chrome/Chromium browser

## ⚡ Quick Start (3 Steps)

### Step 1: Clone & Install Backend

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env`:
```env
MONGODB_URI=mongodb://localhost:27017/secureccessx
JWT_SECRET=my-secret-key-12345678901234567890
ENCRYPTION_KEY=my-32-char-encryption-key-1234567890
```

Start backend:
```bash
npm run dev
```

**Output**:
```
✓ MongoDB Connected: localhost
╔════════════════════════════════════════╗
║     SecureAccessX Backend Server       ║
║             Running on                 ║
║      http://localhost:5000             ║
╚════════════════════════════════════════╝
```

### Step 2: Install & Run Frontend

In a new terminal:
```bash
cd frontend
npm install
npm start
```

**Automatically opens**: `http://localhost:3000`

### Step 3: Install Chrome Extension

1. Open `chrome://extensions/`
2. Enable "Developer mode" (top right toggle)
3. Click "Load unpacked"
4. Select the `extension` folder
5. ✓ Extension installed!

---

## 🧑‍💻 Create Your First Account

1. Click **"Register here"** on login page
2. Fill in the form:
   - **Username**: john_doe
   - **Email**: john@example.com
   - **Normal Password**: password123
   - **Owner Password**: SecretOwner123
3. Click **"Create Account"**
4. You're redirected to login
5. Login with either mode:
   - **Normal Mode**: See decoy environment
   - **Owner Mode**: See real secure files

---

## 📁 Upload Your First File

1. Click **"File Manager"** on dashboard
2. Choose a file
3. Set sensitivity (Confidential)
4. Click **"Upload & Encrypt"**
5. File is encrypted with AES-256-GCM!

---

## 🔒 Test the Dual-Mode System

### Normal Mode:
1. Login with Normal Mode password
2. See only decoy/fake files
3. Upload files show as hidden

### Owner Mode:
1. Login with Owner Mode password
2. See real encrypted files
3. Can download, hide, unhide files

---

## 👁️ Chrome Extension Demo

1. Go to any website
2. Try uploading a file named:
   - `confidential_report.pdf` ← ⚠️ Warning!
   - `secret_data.xlsx` ← ⚠️ Warning!
   - `normal_file.txt` ← ✓ No warning
3. Extension detects sensitive filenames!

---

## 📊 Admin Features

### Create Admin Account

In MongoDB:
```javascript
db.users.updateOne(
  { username: "your_username" },
  { $set: { role: "admin" } }
)
```

### Admin Panel Features:
- View all users
- Lock/unlock accounts
- See security alerts
- View system statistics
- Monitor all activities

---

## 🐛 Quick Troubleshooting

| Problem | Solution |
|---------|----------|
| MongoDB connection error | Run `mongod` in another terminal |
| Port 5000 in use | `lsof -ti:5000 \| xargs kill -9` |
| Port 3000 in use | `lsof -ti:3000 \| xargs kill -9` |
| Extension not loading | Clear cache at `chrome://extensions/` |
| ENCRYPTION_KEY error | Must be 32+ characters in `.env` |

---

## 📂 Project Files Structure

```
backend/
├── .env                    # Configuration
├── uploads/                # Temporary uploads
├── secure-vault/           # Encrypted files
└── src/
    ├── server.js          # Main server
    ├── models/            # MongoDB models
    ├── controllers/       # Business logic
    ├── routes/            # API routes
    └── utils/             # Encryption

frontend/
├── public/
├── src/
│   ├── pages/             # React pages
│   ├── components/        # UI components
│   ├── utils/             # API helpers
│   └── App.js
└── package.json

extension/
├── manifest.json
├── content.js
├── background.js
├── popup.html
└── popup.js
```

---

## 🔑 Important Security Tips

1. **Change JWT_SECRET**: Use a long random string
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

2. **Change ENCRYPTION_KEY**: Use 32+ characters
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

3. **Never commit .env**: Keep it private!
   ```bash
   echo ".env" >> .gitignore
   ```

4. **Use HTTPS in production**
5. **Setup MongoDB authentication**
6. **Enable 2FA for admin accounts**

---

## 📚 Next Steps

1. **Explore Features**:
   - Upload various files
   - Test hide/unhide
   - View activity logs
   - Try admin panel

2. **Read Full Documentation**:
   - `README.md` - Complete guide
   - `API_DOCS.md` - API reference
   - Source code comments

3. **Customize**:
   - Modify sensitive keywords in `extension/content.js`
   - Add more features in controllers
   - Customize UI in React components

4. **Deploy**:
   - Create `.env` for production
   - Setup MongoDB Atlas
   - Deploy backend (Heroku, AWS, Azure)
   - Deploy frontend (Vercel, Netlify)

---

## 🆘 Get Help

1. Check error messages in console (F12)
2. Check backend logs in terminal
3. Read inline code comments
4. Review README.md thoroughly
5. Check API_DOCS.md for endpoints

---

## 🎉 Congratulations!

You now have a fully functional cybersecurity application with:

✅ Dual-mode authentication  
✅ AES-256-GCM encryption  
✅ Activity logging  
✅ Real-time updates  
✅ Chrome extension  
✅ Admin panel  
✅ File protection  

Happy secure computing! 🛡️

---

**Ready to explore more?** Open the full README.md for detailed documentation!
