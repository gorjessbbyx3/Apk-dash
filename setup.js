
const { initializeAdmin } = require('./init-admin.js');
const { initializeSampleData } = require('./init-sample-data.js');

async function setup() {
  console.log('🚀 Setting up Bond Tracker system...\n');
  
  try {
    await initializeAdmin();
    console.log('');
    await initializeSampleData();
    console.log('');
    console.log('🎉 Setup complete!');
    console.log('');
    console.log('📱 Admin Access:');
    console.log('   URL: http://localhost:5000/admin');
    console.log('   Username: admin');
    console.log('   Password: admin123');
    console.log('');
    console.log('📱 Sample Clients:');
    console.log('   • john.doe / client123');
    console.log('   • jane.smith / client456');
    console.log('   • mike.johnson / client789');
    console.log('');
    console.log('⚠️  Remember to change default passwords in production!');
    
  } catch (error) {
    console.error('❌ Setup failed:', error);
    process.exit(1);
  }
}

setup();
