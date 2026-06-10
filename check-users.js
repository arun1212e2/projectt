const mongoose = require('mongoose');

// Connect to MongoDB
mongoose.connect('mongodb://localhost/secureaccessx', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('\n✓ Connected to MongoDB\n');
  
  // Check AdminUser collection
  const adminUserSchema = new mongoose.Schema({}, { strict: false });
  const AdminUser = mongoose.model('AdminUser', adminUserSchema);
  
  // Check NormalUser collection  
  const normalUserSchema = new mongoose.Schema({}, { strict: false });
  const NormalUser = mongoose.model('NormalUser', normalUserSchema);
  
  return Promise.all([
    AdminUser.countDocuments(),
    NormalUser.countDocuments(),
    AdminUser.find({}, { username: 1, email: 1, _id: 1 }).lean(),
    NormalUser.find({}, { email: 1, _id: 1 }).lean()
  ]);
})
.then(([adminCount, normalCount, adminUsers, normalUsers]) => {
  console.log('=== User Accounts Found ===\n');
  
  console.log(`📊 AdminUser Count: ${adminCount}`);
  if (adminUsers && adminUsers.length > 0) {
    console.log('AdminUsers:');
    adminUsers.forEach(u => {
      console.log(`  - Username: ${u.username || 'N/A'}, Email: ${u.email || 'N/A'}`);
    });
  }
  
  console.log(`\n📊 NormalUser Count: ${normalCount}`);
  if (normalUsers && normalUsers.length > 0) {
    console.log('NormalUsers:');
    normalUsers.forEach(u => {
      console.log(`  - Email: ${u.email || 'N/A'}`);
    });
  }
  
  console.log('\n✓ Checking complete');
  process.exit(0);
})
.catch(err => {
  console.error('❌ Error:', err.message);
  process.exit(1);
});
