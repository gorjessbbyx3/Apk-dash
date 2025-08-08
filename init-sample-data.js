
const { drizzle } = require('drizzle-orm/postgres-js');
const postgres = require('postgres');
const { users, checkIns, payments, courtDates, alerts } = require('./shared/schema');

// Database configuration
const connectionString = process.env.DATABASE_URL || "postgresql://user:password@localhost:5432/bondtracker";

async function initializeSampleData() {
  try {
    const client = postgres(connectionString);
    const db = drizzle(client);

    console.log('🔄 Initializing sample data...');

    // Create sample clients
    const sampleClients = [
      {
        username: 'john.doe',
        password: 'client123',
        fullName: 'John Doe',
        email: 'john.doe@email.com',
        role: 'client',
        bondId: 'B001234',
        phoneNumber: '+1-555-1234'
      },
      {
        username: 'jane.smith',
        password: 'client456',
        fullName: 'Jane Smith',
        email: 'jane.smith@email.com',
        role: 'client',
        bondId: 'B005678',
        phoneNumber: '+1-555-5678'
      },
      {
        username: 'mike.johnson',
        password: 'client789',
        fullName: 'Mike Johnson',
        email: 'mike.johnson@email.com',
        role: 'client',
        bondId: 'B009012',
        phoneNumber: '+1-555-9012'
      }
    ];

    // Insert sample clients
    for (const client of sampleClients) {
      const existingUser = await db.select().from(users).where(users.username.eq(client.username)).limit(1);
      if (existingUser.length === 0) {
        await db.insert(users).values(client);
        console.log(`✅ Created client: ${client.fullName}`);
      }
    }

    // Get all client IDs for creating related data
    const clientUsers = await db.select().from(users).where(users.role.eq('client'));

    // Create sample check-ins
    const now = new Date();
    const sampleCheckIns = [];
    
    for (let i = 0; i < 20; i++) {
      const randomClient = clientUsers[Math.floor(Math.random() * clientUsers.length)];
      const checkInDate = new Date(now.getTime() - (Math.random() * 7 * 24 * 60 * 60 * 1000)); // Last 7 days
      
      sampleCheckIns.push({
        userId: randomClient.id,
        timestamp: checkInDate,
        latitude: 21.3099 + (Math.random() - 0.5) * 0.1, // Around Honolulu
        longitude: -157.8581 + (Math.random() - 0.5) * 0.1,
        locationAddress: `${Math.floor(Math.random() * 9999)} ${['Ala Moana Blvd', 'King St', 'Kapiolani Blvd', 'University Ave'][Math.floor(Math.random() * 4)]}, Honolulu, HI`,
        isWithinZone: Math.random() > 0.2, // 80% compliance
        verificationMethod: ['face', 'fingerprint', 'gps'][Math.floor(Math.random() * 3)],
        verified: Math.random() > 0.3 // 70% verified
      });
    }

    await db.insert(checkIns).values(sampleCheckIns);
    console.log('✅ Created sample check-ins');

    // Create sample payments
    const samplePayments = [];
    for (let i = 0; i < 10; i++) {
      const randomClient = clientUsers[Math.floor(Math.random() * clientUsers.length)];
      const paymentDate = new Date(now.getTime() - (Math.random() * 30 * 24 * 60 * 60 * 1000)); // Last 30 days
      
      samplePayments.push({
        userId: randomClient.id,
        amount: Math.floor(Math.random() * 500) + 50, // $50-$550
        paymentDate: paymentDate,
        paymentMethod: ['cash', 'credit_card', 'bank_transfer', 'money_order'][Math.floor(Math.random() * 4)],
        status: ['pending', 'verified', 'rejected'][Math.floor(Math.random() * 3)],
        notes: `Payment for bond services - ${paymentDate.toLocaleDateString()}`
      });
    }

    await db.insert(payments).values(samplePayments);
    console.log('✅ Created sample payments');

    // Create sample court dates
    const sampleCourtDates = [];
    for (let i = 0; i < 8; i++) {
      const randomClient = clientUsers[Math.floor(Math.random() * clientUsers.length)];
      const courtDate = new Date(now.getTime() + (Math.random() * 60 * 24 * 60 * 60 * 1000)); // Next 60 days
      
      sampleCourtDates.push({
        userId: randomClient.id,
        date: courtDate,
        title: ['Preliminary Hearing', 'Trial Date', 'Sentencing', 'Status Conference', 'Motion Hearing'][Math.floor(Math.random() * 5)],
        location: ['District Court Room 1A', 'Circuit Court Room 2B', 'Family Court Room 3C'][Math.floor(Math.random() * 3)],
        description: `Court appearance scheduled for ${courtDate.toLocaleDateString()}`,
        notificationSent: Math.random() > 0.5
      });
    }

    await db.insert(courtDates).values(sampleCourtDates);
    console.log('✅ Created sample court dates');

    // Create sample alerts
    const sampleAlerts = [];
    for (let i = 0; i < 15; i++) {
      const randomClient = clientUsers[Math.floor(Math.random() * clientUsers.length)];
      const alertDate = new Date(now.getTime() - (Math.random() * 7 * 24 * 60 * 60 * 1000)); // Last 7 days
      const alertTypes = ['missed_checkin', 'upcoming_court', 'payment_received', 'outside_zone'];
      const alertType = alertTypes[Math.floor(Math.random() * alertTypes.length)];
      
      let message = '';
      switch (alertType) {
        case 'missed_checkin':
          message = `${randomClient.fullName} missed their scheduled check-in`;
          break;
        case 'upcoming_court':
          message = `Upcoming court date reminder for ${randomClient.fullName}`;
          break;
        case 'payment_received':
          message = `Payment received from ${randomClient.fullName}`;
          break;
        case 'outside_zone':
          message = `${randomClient.fullName} checked in outside the allowed zone`;
          break;
      }
      
      sampleAlerts.push({
        userId: randomClient.id,
        type: alertType,
        message: message,
        timestamp: alertDate,
        read: Math.random() > 0.6 // 40% read
      });
    }

    await db.insert(alerts).values(sampleAlerts);
    console.log('✅ Created sample alerts');

    await client.end();
    console.log('🎉 Sample data initialization complete!');
    
  } catch (error) {
    console.error('❌ Error initializing sample data:', error);
  }
}

// Run if called directly
if (require.main === module) {
  initializeSampleData();
}

module.exports = { initializeSampleData };
