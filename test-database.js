
const { dbStorage } = require('./server/database.js');

async function testDatabase() {
  console.log('🧪 Testing Database Integration...\n');
  
  try {
    // Test user creation and retrieval
    console.log('Testing user operations...');
    const users = await dbStorage.getUsers();
    console.log(`✅ Found ${users.length} users in database`);
    
    // Test check-ins
    console.log('Testing check-in operations...');
    const checkIns = await dbStorage.getRecentCheckIns(5);
    console.log(`✅ Found ${checkIns.length} recent check-ins`);
    
    // Test alerts
    console.log('Testing alert operations...');
    const alerts = await dbStorage.getRecentAlerts(5);
    console.log(`✅ Found ${alerts.length} recent alerts`);
    
    // Test payments
    console.log('Testing payment operations...');
    if (users.length > 1) {
      const userPayments = await dbStorage.getPaymentsByUserId(users[1].id);
      console.log(`✅ Found ${userPayments.length} payments for user ${users[1].fullName}`);
    }
    
    // Test court dates
    console.log('Testing court date operations...');
    const courtDates = await dbStorage.getUpcomingCourtDates(30);
    console.log(`✅ Found ${courtDates.length} upcoming court dates`);
    
    console.log('\n🎉 All database tests passed!');
    
  } catch (error) {
    console.error('❌ Database test failed:', error);
    throw error;
  }
}

if (require.main === module) {
  testDatabase().then(() => {
    console.log('Database testing complete');
    process.exit(0);
  }).catch((error) => {
    console.error('Database testing failed:', error);
    process.exit(1);
  });
}

module.exports = { testDatabase };
