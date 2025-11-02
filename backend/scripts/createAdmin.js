/**
 * Script to create an admin user
 * Usage: node scripts/createAdmin.js
 * Make sure MongoDB is running and MONGODB_URI is set
 */

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../src/models/User');

async function createAdmin() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/sweet-shop', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    const email = process.argv[2] || 'admin@example.com';
    const username = process.argv[3] || 'admin';
    const password = process.argv[4] || 'admin123';

    // Check if admin already exists
    const existingAdmin = await User.findOne({ email });
    if (existingAdmin) {
      if (existingAdmin.role === 'admin') {
        console.log('Admin user already exists with this email.');
        process.exit(0);
      } else {
        // Update existing user to admin
        existingAdmin.role = 'admin';
        await existingAdmin.save();
        console.log('User updated to admin role.');
        process.exit(0);
      }
    }

    // Create new admin user
    const admin = new User({
      username,
      email,
      password,
      role: 'admin'
    });

    await admin.save();
    console.log(`Admin user created successfully!`);
    console.log(`Email: ${email}`);
    console.log(`Username: ${username}`);
    console.log(`Password: ${password}`);
    console.log('\nPlease change the password after first login!');

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Error creating admin user:', error);
    process.exit(1);
  }
}

createAdmin();

