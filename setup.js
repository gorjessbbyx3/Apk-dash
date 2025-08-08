
const { initializeDatabase } = require('./server/database.js');
const { testDatabase } = require('./test-database.js');

async function setup() {
  console.log('🚀 Setting up Bond Tracker Production System...\n');
  
  try {
    // Initialize database
    console.log('📊 Initializing database...');
    await initializeDatabase();
    console.log('✅ Database initialized successfully');
    
    // Test database connectivity
    console.log('🔍 Testing database connectivity...');
    await testDatabase();
    console.log('✅ Database connectivity verified');
    
    // Display system information
    console.log('\n📋 System Configuration:');
    console.log(`   Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`   Database: ${process.env.DATABASE_URL ? 'Connected' : 'Local/Mock'}`);
    console.log(`   Port: 5000`);
    
    console.log('\n🎯 Access Points:');
    console.log('   🌐 Landing Page: http://localhost:5000/');
    console.log('   👔 Admin Portal: http://localhost:5000/admin/login');
    console.log('   📱 Client Demo: http://localhost:5000/mobile/home');
    
    console.log('\n🔐 Default Login Credentials:');
    console.log('   Admin Username: snorthup');
    console.log('   Admin Password: Bo$$m@n808');
    console.log('   Client Username: robert');
    console.log('   Client Password: password123');
    
    console.log('\n📦 Available Downloads:');
    console.log('   🤖 Admin APK: http://localhost:5000/api/download/app.apk');
    console.log('   📱 Client APK: http://localhost:5000/api/download/client-app.apk');
    
    console.log('\n🔧 Features Available:');
    console.log('   ✅ GPS Check-ins with zone verification');
    console.log('   ✅ Payment submission with receipt upload');
    console.log('   ✅ Court date tracking and notifications');
    console.log('   ✅ Real-time messaging system');
    console.log('   ✅ Admin dashboard with analytics');
    console.log('   ✅ Court RSS feed integration');
    console.log('   ✅ Mobile-responsive design');
    console.log('   ✅ Android APK generation');
    console.log('   ✅ PostgreSQL database integration');
    console.log('   ✅ Session-based authentication');
    
    console.log('\n⚠️  Production Security Notes:');
    console.log('   🔒 Change all default passwords before deployment');
    console.log('   🔒 Configure HTTPS for production');
    console.log('   🔒 Set up proper environment variables');
    console.log('   🔒 Enable database SSL in production');
    console.log('   🔒 Configure proper CORS policies');
    
    console.log('\n📚 Documentation:');
    console.log('   📄 Production Checklist: ./PRODUCTION-CHECKLIST.md');
    console.log('   🧪 Run Tests: node test-functionality.js');
    
    console.log('\n🎉 Bond Tracker System Setup Complete!');
    console.log('   Ready for development and production deployment.');
    
  } catch (error) {
    console.error('❌ Setup failed:', error);
    console.log('\n🔍 Troubleshooting:');
    console.log('   1. Check database connection string');
    console.log('   2. Verify PostgreSQL is running');
    console.log('   3. Check network connectivity');
    console.log('   4. Review server logs for details');
    process.exit(1);
  }
}

// Auto-run setup when script is executed directly
if (require.main === module) {
  setup().then(() => {
    console.log('\n✨ You can now start the server with: npm run dev');
  });
}

module.exports = { setup };
