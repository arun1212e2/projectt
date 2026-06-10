const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/secureccessx', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(async () => {
  console.log('Connected to MongoDB');
  
  try {
    // Define AdminUser schema inline
    const adminUserSchema = new mongoose.Schema({
      email: String,
      password: String,
      displayName: String,
      recoveryEmail: String,
      createdAt: Date,
      lastLogin: Date,
      passwordChangedAt: Date,
      passwordHistory: Array,
      twoFactorEnabled: Boolean,
      accountLockedUntil: Date,
      failedLoginAttempts: Number,
      loginHistory: Array,
    });

    const AdminUser = mongoose.model('AdminUser', adminUserSchema);

    // Clear existing admin users
    await AdminUser.deleteMany({});
    console.log('Cleared existing admin users');

    // Create new owner account
    const ownerEmail = 'owner@gmail.com';
    const ownerPassword = 'SecureAccessX@2024!';
    
    const hashedPassword = await bcrypt.hash(ownerPassword, 10);
    
    const newOwner = new AdminUser({
      email: ownerEmail,
      password: hashedPassword,
      displayName: 'System Owner',
      recoveryEmail: ownerEmail,
      createdAt: new Date(),
      passwordChangedAt: new Date(),
      passwordHistory: [],
      twoFactorEnabled: false,
      accountLockedUntil: null,
      failedLoginAttempts: 0,
      loginHistory: [],
    });

    await newOwner.save();
    console.log('✓ Owner account created successfully');
    console.log(`Email: ${ownerEmail}`);
    console.log(`Password: ${ownerPassword}`);
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
})
.catch((error) => {
  console.error('MongoDB connection error:', error.message);
  process.exit(1);
});
