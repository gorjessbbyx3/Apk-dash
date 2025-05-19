import { 
  users, type User, type InsertUser,
  checkIns, type CheckIn, type InsertCheckIn,
  courtDates, type CourtDate, type InsertCourtDate,
  payments, type Payment, type InsertPayment,
  alerts, type Alert, type InsertAlert
} from "@shared/schema";

// Storage interface with all CRUD operations needed
export interface IStorage {
  // User operations
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getUsers(): Promise<User[]>;
  updateUser(id: number, user: Partial<User>): Promise<User | undefined>;

  // Check-in operations
  createCheckIn(checkIn: InsertCheckIn): Promise<CheckIn>;
  getCheckIn(id: number): Promise<CheckIn | undefined>;
  getCheckInsByUserId(userId: number): Promise<CheckIn[]>;
  getRecentCheckIns(limit?: number): Promise<CheckIn[]>;
  getMissedCheckIns(date: Date): Promise<{user: User, checkIn: CheckIn | null}[]>;

  // Court date operations
  createCourtDate(courtDate: InsertCourtDate): Promise<CourtDate>;
  getCourtDate(id: number): Promise<CourtDate | undefined>;
  getCourtDatesByUserId(userId: number): Promise<CourtDate[]>;
  getUpcomingCourtDates(days: number): Promise<{user: User, courtDate: CourtDate}[]>;
  updateCourtDate(id: number, courtDate: Partial<CourtDate>): Promise<CourtDate | undefined>;

  // Payment operations
  createPayment(payment: InsertPayment): Promise<Payment>;
  getPayment(id: number): Promise<Payment | undefined>;
  getPaymentsByUserId(userId: number): Promise<Payment[]>;
  updatePaymentStatus(id: number, status: string): Promise<Payment | undefined>;

  // Alert operations
  createAlert(alert: InsertAlert): Promise<Alert>;
  getAlertsByUserId(userId: number): Promise<Alert[]>;
  getRecentAlerts(limit?: number): Promise<{user: User, alert: Alert}[]>;
  markAlertAsRead(id: number): Promise<Alert | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private checkIns: Map<number, CheckIn>;
  private courtDates: Map<number, CourtDate>;
  private payments: Map<number, Payment>;
  private alerts: Map<number, Alert>;
  private currentUserId: number;
  private currentCheckInId: number;
  private currentCourtDateId: number;
  private currentPaymentId: number;
  private currentAlertId: number;

  constructor() {
    this.users = new Map();
    this.checkIns = new Map();
    this.courtDates = new Map();
    this.payments = new Map();
    this.alerts = new Map();
    this.currentUserId = 1;
    this.currentCheckInId = 1;
    this.currentCourtDateId = 1;
    this.currentPaymentId = 1;
    this.currentAlertId = 1;

    // Add some initial data
    this.seedData();
  }

  // Seed the storage with some initial data
  private seedData() {
    // Create some users
    const demoClient: InsertUser = {
      username: "robert",
      password: "password123", // In a real app, this would be hashed
      fullName: "Robert Swanson-Neitzel",
      email: "robert.sn@example.com",
      role: "client",
      bondId: "A-20542",
      phoneNumber: "555-123-4567"
    };

    const admin: InsertUser = {
      username: "snorthup",
      password: "Bo$$m@n808", // In a real app, this would be hashed
      fullName: "Stephen Northup",
      email: "admin@bailbonds.com",
      role: "admin",
      bondId: "ADMIN-001",
      phoneNumber: "555-987-6543"
    };

    const client1 = this.createUser(demoClient);
    this.createUser(admin);
    
    // Create some check-ins
    const checkIn1: InsertCheckIn = {
      userId: client1.id,
      timestamp: new Date(),
      latitude: 37.7749,
      longitude: -122.4194,
      locationAddress: "123 Main Street, Anytown, CA 12345",
      isWithinZone: true,
      verificationMethod: "face",
      verified: true
    };
    this.createCheckIn(checkIn1);

    // Create some court dates
    const courtDate1: InsertCourtDate = {
      userId: client1.id,
      date: new Date(2023, 3, 15, 9, 0), // April 15th, 2023 9:00 AM
      title: "Status Hearing",
      location: "County Courthouse",
      description: "Status hearing for case #12345",
      notificationSent: false
    };

    const courtDate2: InsertCourtDate = {
      userId: client1.id,
      date: new Date(2023, 4, 20, 10, 30), // May 20th, 2023 10:30 AM
      title: "Trial Date",
      location: "County Courthouse",
      description: "Trial for case #12345",
      notificationSent: false
    };
    
    this.createCourtDate(courtDate1);
    this.createCourtDate(courtDate2);

    // Create some payments
    const payment1: InsertPayment = {
      userId: client1.id,
      amount: 250.0,
      paymentDate: new Date(2023, 2, 28), // March 28th, 2023
      paymentMethod: "Money Order",
      status: "verified",
      notes: "Monthly payment"
    };

    const payment2: InsertPayment = {
      userId: client1.id,
      amount: 250.0,
      paymentDate: new Date(2023, 3, 15), // April 15th, 2023
      paymentMethod: "Bank Transfer",
      status: "pending",
      notes: "Monthly payment pending verification"
    };
    
    this.createPayment(payment1);
    this.createPayment(payment2);
  }

  // User operations
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username.toLowerCase() === username.toLowerCase()
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const user = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  async updateUser(id: number, userData: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) {
      return undefined;
    }
    
    const updatedUser = { ...user, ...userData };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  // Check-in operations
  async createCheckIn(insertCheckIn: InsertCheckIn): Promise<CheckIn> {
    const id = this.currentCheckInId++;
    const checkIn = { ...insertCheckIn, id };
    this.checkIns.set(id, checkIn);
    return checkIn;
  }

  async getCheckIn(id: number): Promise<CheckIn | undefined> {
    return this.checkIns.get(id);
  }

  async getCheckInsByUserId(userId: number): Promise<CheckIn[]> {
    return Array.from(this.checkIns.values())
      .filter(checkIn => checkIn.userId === userId)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }

  async getRecentCheckIns(limit: number = 10): Promise<CheckIn[]> {
    return Array.from(this.checkIns.values())
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, limit);
  }

  async getMissedCheckIns(date: Date): Promise<{user: User, checkIn: CheckIn | null}[]> {
    // In a real app, you'd check which users missed their check-ins on a specific date
    // For this demo, we'll just return an empty array
    return [];
  }

  // Court date operations
  async createCourtDate(insertCourtDate: InsertCourtDate): Promise<CourtDate> {
    const id = this.currentCourtDateId++;
    const courtDate = { ...insertCourtDate, id };
    this.courtDates.set(id, courtDate);
    return courtDate;
  }

  async getCourtDate(id: number): Promise<CourtDate | undefined> {
    return this.courtDates.get(id);
  }

  async getCourtDatesByUserId(userId: number): Promise<CourtDate[]> {
    return Array.from(this.courtDates.values())
      .filter(courtDate => courtDate.userId === userId)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }

  async getUpcomingCourtDates(days: number = 30): Promise<{user: User, courtDate: CourtDate}[]> {
    const now = new Date();
    const future = new Date();
    future.setDate(future.getDate() + days);

    const upcomingDates = Array.from(this.courtDates.values())
      .filter(date => {
        const courtDate = new Date(date.date);
        return courtDate >= now && courtDate <= future;
      })
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    return Promise.all(upcomingDates.map(async courtDate => {
      const user = await this.getUser(courtDate.userId);
      if (!user) {
        throw new Error(`User with ID ${courtDate.userId} not found`);
      }
      return { user, courtDate };
    }));
  }

  async updateCourtDate(id: number, courtDateData: Partial<CourtDate>): Promise<CourtDate | undefined> {
    const courtDate = this.courtDates.get(id);
    if (!courtDate) {
      return undefined;
    }
    
    const updatedCourtDate = { ...courtDate, ...courtDateData };
    this.courtDates.set(id, updatedCourtDate);
    return updatedCourtDate;
  }

  // Payment operations
  async createPayment(insertPayment: InsertPayment): Promise<Payment> {
    const id = this.currentPaymentId++;
    const payment = { ...insertPayment, id };
    this.payments.set(id, payment);
    return payment;
  }

  async getPayment(id: number): Promise<Payment | undefined> {
    return this.payments.get(id);
  }

  async getPaymentsByUserId(userId: number): Promise<Payment[]> {
    return Array.from(this.payments.values())
      .filter(payment => payment.userId === userId)
      .sort((a, b) => new Date(b.paymentDate).getTime() - new Date(a.paymentDate).getTime());
  }

  async updatePaymentStatus(id: number, status: string): Promise<Payment | undefined> {
    const payment = this.payments.get(id);
    if (!payment) {
      return undefined;
    }
    
    const updatedPayment = { ...payment, status };
    this.payments.set(id, updatedPayment);
    return updatedPayment;
  }

  // Alert operations
  async createAlert(insertAlert: InsertAlert): Promise<Alert> {
    const id = this.currentAlertId++;
    const alert = { ...insertAlert, id };
    this.alerts.set(id, alert);
    return alert;
  }

  async getAlertsByUserId(userId: number): Promise<Alert[]> {
    return Array.from(this.alerts.values())
      .filter(alert => alert.userId === userId)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }

  async getRecentAlerts(limit: number = 10): Promise<{user: User, alert: Alert}[]> {
    const recentAlerts = Array.from(this.alerts.values())
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, limit);

    return Promise.all(recentAlerts.map(async alert => {
      const user = await this.getUser(alert.userId);
      if (!user) {
        throw new Error(`User with ID ${alert.userId} not found`);
      }
      return { user, alert };
    }));
  }

  async markAlertAsRead(id: number): Promise<Alert | undefined> {
    const alert = this.alerts.get(id);
    if (!alert) {
      return undefined;
    }
    
    const updatedAlert = { ...alert, read: true };
    this.alerts.set(id, updatedAlert);
    return updatedAlert;
  }
}

export const storage = new MemStorage();
