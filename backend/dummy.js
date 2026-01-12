// seedAdmin.js
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    // Remove any existing admin to avoid duplicate error
    await User.deleteMany({ email: 'admin@example.com' });

    await User.create({
      name: 'Super Admin',
      email: 'admin@example.com',
      password: 'admin123',  // Will be hashed automatically
      role: 'admin'
    });

    console.log('✅ Admin user created: admin@example.com / admin123');
    process.exit();
  })
  .catch(err => {
    console.error(err);
    process.exit(1);
  });