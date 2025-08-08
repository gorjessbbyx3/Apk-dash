
import { Pool } from 'pg';
import {
  User, InsertUser,
  CheckIn, InsertCheckIn,
  CourtDate, InsertCourtDate,
  Payment, InsertPayment,
  Alert, InsertAlert
} from "@shared/schema";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgres://neondb_owner:npg_5lAdjwpbQnN7@ep-solitary-salad-adxsp3q5-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require',
  ssl: {
    rejectUnauthorized: false
  }
});

// Initialize database tables
export async function initializeDatabase() {
  const client = await pool.connect();
  try {
    // Users table
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        full_name VARCHAR(255) NOT NULL,
        email VARCHAR(255),
        role VARCHAR(50) NOT NULL DEFAULT 'client',
        bond_id VARCHAR(255),
        phone_number VARCHAR(20),
        profile_image_url VARCHAR(500),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Check-ins table
    await client.query(`
      CREATE TABLE IF NOT EXISTS check_ins (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        timestamp TIMESTAMP NOT NULL,
        latitude DECIMAL(10, 8),
        longitude DECIMAL(11, 8),
        location_address TEXT,
        is_within_zone BOOLEAN DEFAULT false,
        verification_method VARCHAR(50),
        verified BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Court dates table
    await client.query(`
      CREATE TABLE IF NOT EXISTS court_dates (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        date TIMESTAMP NOT NULL,
        title VARCHAR(255) NOT NULL,
        location VARCHAR(255),
        description TEXT,
        notification_sent BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Payments table
    await client.query(`
      CREATE TABLE IF NOT EXISTS payments (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        amount DECIMAL(10, 2) NOT NULL,
        payment_date TIMESTAMP NOT NULL,
        payment_method VARCHAR(100),
        status VARCHAR(50) DEFAULT 'pending',
        notes TEXT,
        receipt_url VARCHAR(500),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Alerts table
    await client.query(`
      CREATE TABLE IF NOT EXISTS alerts (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        type VARCHAR(100) NOT NULL,
        message TEXT NOT NULL,
        timestamp TIMESTAMP NOT NULL,
        read BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create admin user if not exists
    const adminExists = await client.query(
      'SELECT id FROM users WHERE username = $1',
      ['snorthup']
    );

    if (adminExists.rows.length === 0) {
      await client.query(`
        INSERT INTO users (username, password, full_name, email, role, bond_id, phone_number)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
      `, ['snorthup', 'Bo$$m@n808', 'Stephen Northup', 'admin@bailbonds.com', 'admin', 'ADMIN-001', '555-987-6543']);
    }

    // Create demo client if not exists
    const clientExists = await client.query(
      'SELECT id FROM users WHERE username = $1',
      ['robert']
    );

    if (clientExists.rows.length === 0) {
      await client.query(`
        INSERT INTO users (username, password, full_name, email, role, bond_id, phone_number)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
      `, ['robert', 'password123', 'Robert Swanson-Neitzel', 'robert.sn@example.com', 'client', 'A-20542', '555-123-4567']);
    }

    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  } finally {
    client.release();
  }
}

export class PostgreSQLStorage {
  // User operations
  async getUser(id: number): Promise<User | undefined> {
    const client = await pool.connect();
    try {
      const result = await client.query('SELECT * FROM users WHERE id = $1', [id]);
      if (result.rows.length === 0) return undefined;
      
      const row = result.rows[0];
      return {
        id: row.id,
        username: row.username,
        password: row.password,
        fullName: row.full_name,
        email: row.email,
        role: row.role,
        bondId: row.bond_id,
        phoneNumber: row.phone_number,
        profileImageUrl: row.profile_image_url
      };
    } finally {
      client.release();
    }
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const client = await pool.connect();
    try {
      const result = await client.query('SELECT * FROM users WHERE username = $1', [username]);
      if (result.rows.length === 0) return undefined;
      
      const row = result.rows[0];
      return {
        id: row.id,
        username: row.username,
        password: row.password,
        fullName: row.full_name,
        email: row.email,
        role: row.role,
        bondId: row.bond_id,
        phoneNumber: row.phone_number,
        profileImageUrl: row.profile_image_url
      };
    } finally {
      client.release();
    }
  }

  async createUser(user: InsertUser): Promise<User> {
    const client = await pool.connect();
    try {
      const result = await client.query(`
        INSERT INTO users (username, password, full_name, email, role, bond_id, phone_number, profile_image_url)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING *
      `, [user.username, user.password, user.fullName, user.email, user.role, user.bondId, user.phoneNumber, user.profileImageUrl]);
      
      const row = result.rows[0];
      return {
        id: row.id,
        username: row.username,
        password: row.password,
        fullName: row.full_name,
        email: row.email,
        role: row.role,
        bondId: row.bond_id,
        phoneNumber: row.phone_number,
        profileImageUrl: row.profile_image_url
      };
    } finally {
      client.release();
    }
  }

  async getUsers(): Promise<User[]> {
    const client = await pool.connect();
    try {
      const result = await client.query('SELECT * FROM users ORDER BY created_at DESC');
      return result.rows.map(row => ({
        id: row.id,
        username: row.username,
        password: row.password,
        fullName: row.full_name,
        email: row.email,
        role: row.role,
        bondId: row.bond_id,
        phoneNumber: row.phone_number,
        profileImageUrl: row.profile_image_url
      }));
    } finally {
      client.release();
    }
  }

  // Check-in operations
  async createCheckIn(checkIn: InsertCheckIn): Promise<CheckIn> {
    const client = await pool.connect();
    try {
      const result = await client.query(`
        INSERT INTO check_ins (user_id, timestamp, latitude, longitude, location_address, is_within_zone, verification_method, verified)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING *
      `, [checkIn.userId, checkIn.timestamp, checkIn.latitude, checkIn.longitude, checkIn.locationAddress, checkIn.isWithinZone, checkIn.verificationMethod, checkIn.verified]);
      
      const row = result.rows[0];
      return {
        id: row.id,
        userId: row.user_id,
        timestamp: row.timestamp,
        latitude: parseFloat(row.latitude),
        longitude: parseFloat(row.longitude),
        locationAddress: row.location_address,
        isWithinZone: row.is_within_zone,
        verificationMethod: row.verification_method,
        verified: row.verified
      };
    } finally {
      client.release();
    }
  }

  async getCheckInsByUserId(userId: number): Promise<CheckIn[]> {
    const client = await pool.connect();
    try {
      const result = await client.query(
        'SELECT * FROM check_ins WHERE user_id = $1 ORDER BY timestamp DESC',
        [userId]
      );
      return result.rows.map(row => ({
        id: row.id,
        userId: row.user_id,
        timestamp: row.timestamp,
        latitude: parseFloat(row.latitude),
        longitude: parseFloat(row.longitude),
        locationAddress: row.location_address,
        isWithinZone: row.is_within_zone,
        verificationMethod: row.verification_method,
        verified: row.verified
      }));
    } finally {
      client.release();
    }
  }

  async getRecentCheckIns(limit: number = 10): Promise<CheckIn[]> {
    const client = await pool.connect();
    try {
      const result = await client.query(
        'SELECT * FROM check_ins ORDER BY timestamp DESC LIMIT $1',
        [limit]
      );
      return result.rows.map(row => ({
        id: row.id,
        userId: row.user_id,
        timestamp: row.timestamp,
        latitude: parseFloat(row.latitude),
        longitude: parseFloat(row.longitude),
        locationAddress: row.location_address,
        isWithinZone: row.is_within_zone,
        verificationMethod: row.verification_method,
        verified: row.verified
      }));
    } finally {
      client.release();
    }
  }

  // Court date operations
  async createCourtDate(courtDate: InsertCourtDate): Promise<CourtDate> {
    const client = await pool.connect();
    try {
      const result = await client.query(`
        INSERT INTO court_dates (user_id, date, title, location, description, notification_sent)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *
      `, [courtDate.userId, courtDate.date, courtDate.title, courtDate.location, courtDate.description, courtDate.notificationSent]);
      
      const row = result.rows[0];
      return {
        id: row.id,
        userId: row.user_id,
        date: row.date,
        title: row.title,
        location: row.location,
        description: row.description,
        notificationSent: row.notification_sent
      };
    } finally {
      client.release();
    }
  }

  async getCourtDatesByUserId(userId: number): Promise<CourtDate[]> {
    const client = await pool.connect();
    try {
      const result = await client.query(
        'SELECT * FROM court_dates WHERE user_id = $1 ORDER BY date ASC',
        [userId]
      );
      return result.rows.map(row => ({
        id: row.id,
        userId: row.user_id,
        date: row.date,
        title: row.title,
        location: row.location,
        description: row.description,
        notificationSent: row.notification_sent
      }));
    } finally {
      client.release();
    }
  }

  async getUpcomingCourtDates(days: number = 30): Promise<{user: User, courtDate: CourtDate}[]> {
    const client = await pool.connect();
    try {
      const result = await client.query(`
        SELECT cd.*, u.id as user_id, u.username, u.full_name, u.email, u.role, u.bond_id, u.phone_number, u.profile_image_url
        FROM court_dates cd
        JOIN users u ON cd.user_id = u.id
        WHERE cd.date BETWEEN NOW() AND NOW() + INTERVAL '${days} days'
        ORDER BY cd.date ASC
      `);
      
      return result.rows.map(row => ({
        user: {
          id: row.user_id,
          username: row.username,
          password: '', // Don't expose password
          fullName: row.full_name,
          email: row.email,
          role: row.role,
          bondId: row.bond_id,
          phoneNumber: row.phone_number,
          profileImageUrl: row.profile_image_url
        },
        courtDate: {
          id: row.id,
          userId: row.user_id,
          date: row.date,
          title: row.title,
          location: row.location,
          description: row.description,
          notificationSent: row.notification_sent
        }
      }));
    } finally {
      client.release();
    }
  }

  // Payment operations
  async createPayment(payment: InsertPayment): Promise<Payment> {
    const client = await pool.connect();
    try {
      const result = await client.query(`
        INSERT INTO payments (user_id, amount, payment_date, payment_method, status, notes, receipt_url)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING *
      `, [payment.userId, payment.amount, payment.paymentDate, payment.paymentMethod, payment.status, payment.notes, payment.receiptUrl]);
      
      const row = result.rows[0];
      return {
        id: row.id,
        userId: row.user_id,
        amount: parseFloat(row.amount),
        paymentDate: row.payment_date,
        paymentMethod: row.payment_method,
        status: row.status,
        notes: row.notes,
        receiptUrl: row.receipt_url
      };
    } finally {
      client.release();
    }
  }

  async getPaymentsByUserId(userId: number): Promise<Payment[]> {
    const client = await pool.connect();
    try {
      const result = await client.query(
        'SELECT * FROM payments WHERE user_id = $1 ORDER BY payment_date DESC',
        [userId]
      );
      return result.rows.map(row => ({
        id: row.id,
        userId: row.user_id,
        amount: parseFloat(row.amount),
        paymentDate: row.payment_date,
        paymentMethod: row.payment_method,
        status: row.status,
        notes: row.notes,
        receiptUrl: row.receipt_url
      }));
    } finally {
      client.release();
    }
  }

  async updatePaymentStatus(id: number, status: string): Promise<Payment | undefined> {
    const client = await pool.connect();
    try {
      const result = await client.query(
        'UPDATE payments SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
        [status, id]
      );
      
      if (result.rows.length === 0) return undefined;
      
      const row = result.rows[0];
      return {
        id: row.id,
        userId: row.user_id,
        amount: parseFloat(row.amount),
        paymentDate: row.payment_date,
        paymentMethod: row.payment_method,
        status: row.status,
        notes: row.notes,
        receiptUrl: row.receipt_url
      };
    } finally {
      client.release();
    }
  }

  // Alert operations
  async createAlert(alert: InsertAlert): Promise<Alert> {
    const client = await pool.connect();
    try {
      const result = await client.query(`
        INSERT INTO alerts (user_id, type, message, timestamp, read)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
      `, [alert.userId, alert.type, alert.message, alert.timestamp, alert.read]);
      
      const row = result.rows[0];
      return {
        id: row.id,
        userId: row.user_id,
        type: row.type,
        message: row.message,
        timestamp: row.timestamp,
        read: row.read
      };
    } finally {
      client.release();
    }
  }

  async getAlertsByUserId(userId: number): Promise<Alert[]> {
    const client = await pool.connect();
    try {
      const result = await client.query(
        'SELECT * FROM alerts WHERE user_id = $1 ORDER BY timestamp DESC',
        [userId]
      );
      return result.rows.map(row => ({
        id: row.id,
        userId: row.user_id,
        type: row.type,
        message: row.message,
        timestamp: row.timestamp,
        read: row.read
      }));
    } finally {
      client.release();
    }
  }

  async getRecentAlerts(limit: number = 10): Promise<{user: User, alert: Alert}[]> {
    const client = await pool.connect();
    try {
      const result = await client.query(`
        SELECT a.*, u.id as user_id, u.username, u.full_name, u.email, u.role, u.bond_id, u.phone_number, u.profile_image_url
        FROM alerts a
        JOIN users u ON a.user_id = u.id
        ORDER BY a.timestamp DESC
        LIMIT $1
      `, [limit]);
      
      return result.rows.map(row => ({
        user: {
          id: row.user_id,
          username: row.username,
          password: '', // Don't expose password
          fullName: row.full_name,
          email: row.email,
          role: row.role,
          bondId: row.bond_id,
          phoneNumber: row.phone_number,
          profileImageUrl: row.profile_image_url
        },
        alert: {
          id: row.id,
          userId: row.user_id,
          type: row.type,
          message: row.message,
          timestamp: row.timestamp,
          read: row.read
        }
      }));
    } finally {
      client.release();
    }
  }

  async markAlertAsRead(id: number): Promise<Alert | undefined> {
    const client = await pool.connect();
    try {
      const result = await client.query(
        'UPDATE alerts SET read = true WHERE id = $1 RETURNING *',
        [id]
      );
      
      if (result.rows.length === 0) return undefined;
      
      const row = result.rows[0];
      return {
        id: row.id,
        userId: row.user_id,
        type: row.type,
        message: row.message,
        timestamp: row.timestamp,
        read: row.read
      };
    } finally {
      client.release();
    }
  }
}

export const dbStorage = new PostgreSQLStorage();
