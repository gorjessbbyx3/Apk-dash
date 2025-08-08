
const { drizzle } = require('drizzle-orm/postgres-js');
const postgres = require('postgres');
const { users } = require('./shared/schema');

// Database configuration
const connectionString = process.env.DATABASE_URL || "postgresql://user:password@localhost:5432/bondtracker";

async function initializeAdmin() {
  try {
    const client = postgres(connectionString);
    const db = drizzle(client);

    // Check if admin user already exists
    const existingAdmin = await db.select().from(users).where(users.username.eq('admin')).limit(1);
    
    if (existingAdmin.length === 0) {
      // Create admin user
      const adminUser = {
        username: 'admin',
        password: 'admin123', // In production, this should be hashed
        fullName: 'System Administrator',
        email: 'admin@bondtracker.com',
        role: 'admin',
        bondId: 'ADMIN001',
        phoneNumber: '+1-555-0000'
      };

      await db.insert(users).values(adminUser);
      console.log('✅ Admin user created successfully');
      console.log('Username: admin');
      console.log('Password: admin123');
      console.log('⚠️  Please change the default password after first login');
    } else {
      console.log('ℹ️  Admin user already exists');
    }

    await client.end();
  } catch (error) {
    console.error('❌ Error initializing admin user:', error);
  }
}

// Run if called directly
if (require.main === module) {
  initializeAdmin();
}

module.exports = { initializeAdmin };
