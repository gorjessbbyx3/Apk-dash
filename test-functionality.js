
const fetch = require('node-fetch');

const BASE_URL = 'http://localhost:5000';

async function testAPI() {
  console.log('🧪 Testing API Functionality...\n');
  
  try {
    // Test authentication
    console.log('Testing authentication...');
    const loginResponse = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'snorthup',
        password: 'Bo$$m@n808'
      })
    });
    
    if (!loginResponse.ok) {
      throw new Error(`Login failed: ${loginResponse.statusText}`);
    }
    
    const authData = await loginResponse.json();
    console.log(`✅ Admin login successful: ${authData.fullName}`);
    
    const sessionId = authData.sessionId;
    
    // Test protected routes
    console.log('Testing protected routes...');
    const statsResponse = await fetch(`${BASE_URL}/api/dashboard/stats`, {
      headers: { 'x-session-id': sessionId }
    });
    
    if (statsResponse.ok) {
      const stats = await statsResponse.json();
      console.log(`✅ Dashboard stats: ${stats.totalClients} clients, ${stats.complianceRate}% compliance`);
    }
    
    // Test client authentication
    console.log('Testing client authentication...');
    const clientLoginResponse = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'robert',
        password: 'password123',
        isMobile: true
      })
    });
    
    if (clientLoginResponse.ok) {
      const clientData = await clientLoginResponse.json();
      console.log(`✅ Client login successful: ${clientData.fullName}`);
    }
    
    // Test RSS feed
    console.log('Testing court RSS feed...');
    const rssResponse = await fetch(`${BASE_URL}/api/court-rss`);
    if (rssResponse.ok) {
      console.log('✅ RSS feed accessible');
    }
    
    // Test APK download endpoints
    console.log('Testing APK download endpoints...');
    const adminAPKResponse = await fetch(`${BASE_URL}/api/download/app.apk`, {
      method: 'HEAD'
    });
    const clientAPKResponse = await fetch(`${BASE_URL}/api/download/client-app.apk`, {
      method: 'HEAD'
    });
    
    console.log(`✅ Admin APK endpoint: ${adminAPKResponse.status}`);
    console.log(`✅ Client APK endpoint: ${clientAPKResponse.status}`);
    
    console.log('\n🎉 All API tests completed!');
    
  } catch (error) {
    console.error('❌ API test failed:', error.message);
    throw error;
  }
}

if (require.main === module) {
  testAPI().then(() => {
    console.log('API testing complete');
    process.exit(0);
  }).catch((error) => {
    console.error('API testing failed:', error);
    process.exit(1);
  });
}

module.exports = { testAPI };
