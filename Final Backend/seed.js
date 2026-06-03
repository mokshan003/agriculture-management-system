const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const path = require('path');

// Load environment variables from .env file
require('dotenv').config({ path: path.join(__dirname, '.env') });

// Import Admin model
const Admin = require('./models/Admin');

const seedDatabase = async () => {
  try {
    const mongoUri = process.env.MONGO_URI;
    
    if (!mongoUri) {
      throw new Error('MONGO_URI environment variable is not set. Check your .env file.');
    }

    console.log('🔌 Connecting to MongoDB...');
    
    // Connect to MongoDB
    await mongoose.connect(mongoUri);

    console.log('✅ Connected to MongoDB');

    // Check if admin already exists
    const existingAdmin = await Admin.findOne({ email: 'admin@example.com' });
    
    if (existingAdmin) {
      console.log('✅ Admin already exists with email: admin@example.com');
      return;
    }

    // Create new admin
    const newAdmin = new Admin({
      firstName: 'System',
      lastName: 'Administrator',
      email: 'admin@example.com',
      password: 'admin123',
      phone: '1234567890',
      address: '123 Admin Street',
      role: 'super_admin',
      permissions: [
        'manage_users',
        'manage_sellers',
        'manage_products',
        'manage_orders',
        'view_analytics',
        'manage_settings',
        'manage_content'
      ],
      isActive: true
    });

    // The password will be hashed by the Admin model's pre-save middleware
    await newAdmin.save();

    console.log('✅ Default admin account created successfully!');
    console.log('📧 Email: admin@example.com');
    console.log('🔑 Password: admin123');
    console.log('\n⚠️  Please change this password after first login!');

  } catch (error) {
    console.error('❌ Error seeding database:', error.message);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
    console.log('\nDatabase connection closed');
    process.exit(0);
  }
};

seedDatabase();
