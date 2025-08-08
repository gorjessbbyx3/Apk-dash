import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { dbStorage as storage } from "./database";
import { z } from "zod";
import { writeFile } from "fs/promises";
import { join } from "path";
import * as fs from "fs";
import * as path from "path";
import { 
  insertUserSchema, 
  insertCheckInSchema, 
  insertCourtDateSchema,
  insertPaymentSchema, 
  insertAlertSchema,
  insertMessageSchema
} from "@shared/schema";

// Ensure uploads directory exists
import { mkdirSync } from "fs";
try {
  mkdirSync("uploads/receipts", { recursive: true });
} catch (err) {
  console.error("Failed to create uploads directory:", err);
}

// Middleware to validate message authenticity
const validateMessage = async (req: Request, res: Response, next: Function) => {
  const clientToken = req.headers['x-client-token'];
  const timestamp = req.headers['x-message-timestamp'];

  if (!clientToken || !timestamp) {
    return res.status(401).json({ message: "Missing authentication headers" });
  }

  const messageAge = Date.now() - new Date(timestamp as string).getTime();
  if (messageAge > 5 * 60 * 1000) { // 5 minutes
    return res.status(401).json({ message: "Message expired" });
  }

  next();
};

// Session store for authenticated users
const sessions = new Map<string, { userId: number; role: string; lastActivity: Date }>();

// Request logging middleware
const requestLogger = (req: Request, res: Response, next: Function) => {
  const start = Date.now();
  const method = req.method;
  const url = req.url;
  const userAgent = req.get('User-Agent') || 'Unknown';
  const ip = req.ip || req.connection.remoteAddress || 'Unknown';

  res.on('finish', () => {
    const duration = Date.now() - start;
    const status = res.statusCode;
    console.log(`${new Date().toISOString()} - ${method} ${url} ${status} ${duration}ms - ${ip} - ${userAgent}`);
  });

  next();
};

// Error handling middleware
const handleError = (error: any, req: Request, res: Response, next: Function) => {
  console.error(`${new Date().toISOString()} - Error:`, error);

  if (error.name === 'ValidationError') {
    return res.status(400).json({ 
      message: 'Validation error', 
      errors: error.errors 
    });
  }

  if (error.name === 'UnauthorizedError') {
    return res.status(401).json({ 
      message: 'Authentication required' 
    });
  }

  return res.status(500).json({ 
    message: 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { error: error.message })
  });
};

// Authentication middleware
const requireAuth = (allowedRoles: string[] = []) => {
  return (req: Request, res: Response, next: Function) => {
    const sessionId = req.headers['x-session-id'] as string;

    if (!sessionId) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const session = sessions.get(sessionId);
    if (!session) {
      return res.status(401).json({ message: "Invalid session" });
    }

    // Check session expiry (24 hours)
    const sessionAge = Date.now() - session.lastActivity.getTime();
    if (sessionAge > 24 * 60 * 60 * 1000) {
      sessions.delete(sessionId);
      return res.status(401).json({ message: "Session expired" });
    }

    // Check role authorization
    if (allowedRoles.length > 0 && !allowedRoles.includes(session.role)) {
      return res.status(403).json({ message: "Insufficient permissions" });
    }

    // Update last activity
    session.lastActivity = new Date();

    // Add user info to request
    (req as any).user = { id: session.userId, role: session.role };

    next();
  };
};
import Parser from "rss-parser";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth routes
  app.post("/api/auth/login", async (req: Request, res: Response) => {
    const { username, password, isMobile } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: "Username and password are required" });
    }

    try {
      const user = await storage.getUserByUsername(username);
      if (!user || user.password !== password) {
        return res.status(401).json({ message: "Invalid username or password" });
      }

      // For mobile app, only allow client role
      if (isMobile && user.role !== 'client') {
        return res.status(403).json({ message: "Access denied. Mobile app is for clients only." });
      }

      // Create session
      const sessionId = Math.random().toString(36).substring(2) + Date.now().toString(36);
      sessions.set(sessionId, {
        userId: user.id,
        role: user.role,
        lastActivity: new Date()
      });

      return res.json({
        id: user.id,
        username: user.username,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        bondId: user.bondId,
        profileImageUrl: user.profileImageUrl,
        phoneNumber: user.phoneNumber,
        sessionId: sessionId
      });
    } catch (error) {
      console.error("Login error:", error);
      return res.status(500).json({ message: "Server error" });
    }
  });

  app.post("/api/auth/logout", (req: Request, res: Response) => {
    const sessionId = req.headers['x-session-id'] as string;
    if (sessionId) {
      sessions.delete(sessionId);
    }
    return res.json({ message: "Logged out successfully" });
  });

  // User routes
  app.post("/api/users", async (req, res) => {
    try {
      const validatedData = insertUserSchema.parse(req.body);
      const user = await storage.createUser(validatedData);

      // Don't return password in response
      const { password, ...userWithoutPassword } = user;
      return res.status(201).json(userWithoutPassword);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid user data", errors: error.errors });
      }
      console.error("Error creating user:", error);
      return res.status(500).json({ message: "Failed to create user" });
    }
  });

  app.get("/api/users", async (req, res) => {
    try {
      const users = await storage.getUsers();
      // Filter out sensitive information
      const sanitizedUsers = users.map(user => ({
        id: user.id,
        username: user.username,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        bondId: user.bondId,
        profileImageUrl: user.profileImageUrl,
        phoneNumber: user.phoneNumber
      }));

      return res.json(sanitizedUsers);
    } catch (error) {
      console.error("Error fetching users:", error);
      return res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  app.get("/api/users/:id", async (req, res) => {
    try {
      const userId = parseInt(req.params.id);
      if (isNaN(userId)) {
        return res.status(400).json({ message: "Invalid user ID" });
      }

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Filter out sensitive information
      return res.json({
        id: user.id,
        username: user.username,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        bondId: user.bondId,
        profileImageUrl: user.profileImageUrl,
        phoneNumber: user.phoneNumber
      });
    } catch (error) {
      console.error(`Error fetching user ${req.params.id}:`, error);
      return res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Check-in routes
  app.post("/api/check-ins", async (req, res) => {
    try {
      const validatedData = insertCheckInSchema.parse(req.body);
      const checkIn = await storage.createCheckIn(validatedData);

      // Create an alert if the check-in is outside the allowed zone
      if (!checkIn.isWithinZone) {
        await storage.createAlert({
          userId: checkIn.userId,
          type: "outside_zone",
          message: `Check-in was outside the allowed zone`,
          timestamp: new Date(),
          read: false
        });
      }

      return res.status(201).json(checkIn);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid check-in data", errors: error.errors });
      }
      console.error("Error creating check-in:", error);
      return res.status(500).json({ message: "Failed to create check-in" });
    }
  });

  app.get("/api/check-ins", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
      const checkIns = await storage.getRecentCheckIns(limit);

      // Get the user data for each check-in
      const checkInsWithUserData = await Promise.all(
        checkIns.map(async (checkIn) => {
          const user = await storage.getUser(checkIn.userId);
          return {
            ...checkIn,
            user: user ? {
              id: user.id,
              fullName: user.fullName,
              bondId: user.bondId,
              username: user.username
            } : null
          };
        })
      );

      return res.json(checkInsWithUserData);
    } catch (error) {
      console.error("Error fetching check-ins:", error);
      return res.status(500).json({ message: "Failed to fetch check-ins" });
    }
  });

  app.get("/api/users/:userId/check-ins", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      if (isNaN(userId)) {
        return res.status(400).json({ message: "Invalid user ID" });
      }

      const checkIns = await storage.getCheckInsByUserId(userId);
      return res.json(checkIns);
    } catch (error) {
      console.error(`Error fetching check-ins for user ${req.params.userId}:`, error);
      return res.status(500).json({ message: "Failed to fetch user's check-ins" });
    }
  });

  // Court dates routes
  app.post("/api/court-dates", async (req, res) => {
    try {
      const validatedData = insertCourtDateSchema.parse(req.body);
      const courtDate = await storage.createCourtDate(validatedData);

      // Create an alert for the upcoming court date
      await storage.createAlert({
        userId: courtDate.userId,
        type: "upcoming_court",
        message: `New court date: ${courtDate.title} on ${new Date(courtDate.date).toLocaleDateString()}`,
        timestamp: new Date(),
        read: false
      });

      return res.status(201).json(courtDate);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid court date data", errors: error.errors });
      }
      console.error("Error creating court date:", error);
      return res.status(500).json({ message: "Failed to create court date" });
    }
  });

  app.get("/api/court-dates/upcoming", async (req, res) => {
    try {
      const days = req.query.days ? parseInt(req.query.days as string) : 30;
      const upcomingCourtDates = await storage.getUpcomingCourtDates(days);

      return res.json(upcomingCourtDates);
    } catch (error) {
      console.error("Error fetching upcoming court dates:", error);
      return res.status(500).json({ message: "Failed to fetch upcoming court dates" });
    }
  });

  app.get("/api/users/:userId/court-dates", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      if (isNaN(userId)) {
        return res.status(400).json({ message: "Invalid user ID" });
      }

      const courtDates = await storage.getCourtDatesByUserId(userId);
      return res.json(courtDates);
    } catch (error) {
      console.error(`Error fetching court dates for user ${req.params.userId}:`, error);
      return res.status(500).json({ message: "Failed to fetch user's court dates" });
    }
  });

  // Payment routes
  // Handle receipt upload
  app.post("/api/upload", async (req, res) => {
    try {
      if (!req.files || !req.files.receipt) {
        return res.status(400).json({ message: "No receipt file uploaded" });
      }

      const receiptFile = req.files.receipt as any; // Assuming req.files is not typed correctly
      const timestamp = Date.now();
      const filename = `receipt_${timestamp}_${receiptFile.name}`;
      const filepath = join("uploads/receipts", filename);

      await writeFile(filepath, receiptFile.data);

      return res.json({ receiptUrl: `/uploads/receipts/${filename}` });
    } catch (error) {
      console.error("Receipt upload failed:", error);
      return res.status(500).json({ message: "Failed to upload receipt" });
    }
  });

  app.post("/api/payments", async (req, res) => {
    try {
      const validatedData = insertPaymentSchema.parse(req.body);
      const payment = await storage.createPayment(validatedData);

      // Create an alert for the new payment with receipt info
      await storage.createAlert({
        userId: payment.userId,
        type: "payment_received",
        message: `New payment of $${payment.amount} received, status: ${payment.status}`,
        timestamp: new Date(),
        read: false
      });

      return res.status(201).json(payment);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid payment data", errors: error.errors });
      }
      console.error("Error creating payment:", error);
      return res.status(500).json({ message: "Failed to create payment" });
    }
  });

  app.get("/api/users/:userId/payments", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      if (isNaN(userId)) {
        return res.status(400).json({ message: "Invalid user ID" });
      }

      const payments = await storage.getPaymentsByUserId(userId);
      return res.json(payments);
    } catch (error) {
      console.error(`Error fetching payments for user ${req.params.userId}:`, error);
      return res.status(500).json({ message: "Failed to fetch user's payments" });
    }
  });

  app.patch("/api/payments/:id/status", async (req, res) => {
    try {
      const paymentId = parseInt(req.params.id);
      if (isNaN(paymentId)) {
        return res.status(400).json({ message: "Invalid payment ID" });
      }

      const { status } = req.body;
      if (!status || !["pending", "verified", "rejected"].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }

      const updatedPayment = await storage.updatePaymentStatus(paymentId, status);
      if (!updatedPayment) {
        return res.status(404).json({ message: "Payment not found" });
      }

      return res.json(updatedPayment);
    } catch (error) {
      console.error(`Error updating payment status for payment ${req.params.id}:`, error);
      return res.status(500).json({ message: "Failed to update payment status" });
    }
  });

  // Alert routes
  app.get("/api/alerts/recent", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
      const alerts = await storage.getRecentAlerts(limit);

      return res.json(alerts);
    } catch (error) {
      console.error("Error fetching recent alerts:", error);
      return res.status(500).json({ message: "Failed to fetch recent alerts" });
    }
  });

  // Get user alerts endpoint
  app.get("/api/users/:id/alerts", async (req, res) => {
    try {
      const userId = parseInt(req.params.id);
      if (isNaN(userId)) {
        return res.status(400).json({ message: "Invalid user ID" });
      }

      const alerts = await storage.getAlertsByUserId(userId);
      return res.json(alerts);
    } catch (error) {
      console.error("Error fetching user alerts:", error);
      return res.status(500).json({ message: "Failed to fetch user alerts" });
    }
  });

  app.patch("/api/alerts/:id/read", async (req, res) => {
    try {
      const alertId = parseInt(req.params.id);
      if (isNaN(alertId)) {
        return res.status(400).json({ message: "Invalid alert ID" });
      }

      const updatedAlert = await storage.markAlertAsRead(alertId);
      if (!updatedAlert) {
        return res.status(404).json({ message: "Alert not found" });
      }

      return res.json(updatedAlert);
    } catch (error) {
      console.error(`Error marking alert ${req.params.id} as read:`, error);
      return res.status(500).json({ message: "Failed to mark alert as read" });
    }
  });

  // Dashboard statistics endpoint
  app.get("/api/dashboard/stats", async (req, res) => {
    try {
      const users = await storage.getUsers();
      const clients = users.filter(user => user.role === 'client');
      const totalClients = clients.length;

      // Get check-ins from last 30 days
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const recentCheckIns = await storage.getRecentCheckIns(1000);
      const complianceRate = recentCheckIns.length > 0 
        ? Math.round((recentCheckIns.filter(ci => ci.verified || ci.isWithinZone).length / recentCheckIns.length) * 100)
        : 0;

      // Get missed check-ins (alerts of type missed_checkin from today)
      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);
      const allAlerts = await storage.getRecentAlerts(1000);
      const missedCheckIns = allAlerts.filter(alert => 
        alert.alert.type === 'missed_checkin' && 
        new Date(alert.alert.timestamp) >= todayStart
      ).length;

      // Get upcoming court dates (next 7 days)
      const upcomingCourtDates = await storage.getUpcomingCourtDates(7);

      return res.json({
        totalClients,
        complianceRate,
        missedCheckIns,
        upcomingCourtDates: upcomingCourtDates.length,
        clientsGrowth: 0, // Would need historical data
        complianceChange: 0, // Would need historical data
        missedCheckInsChange: 0 // Would need historical data
      });
    } catch (error) {
      console.error("Error fetching dashboard statistics:", error);
      return res.status(500).json({ message: "Failed to fetch dashboard statistics" });
    }
  });

  // Court RSS feed route
  app.get("/api/court-rss", async (req, res) => {
    try {
      const parser = new Parser();
      // Hawaii courts system RSS feed
      const feed = await parser.parseURL('https://ecf.hid.uscourts.gov/cgi-bin/rss_outside.pl');

      // Create alerts for any matching cases
      if (feed.items) {
        const users = await storage.getUsers();
        for (const item of feed.items) {
          const matchedUsers = users.filter(user => 
            item.title.toLowerCase().includes(user.fullName.toLowerCase())
          );

          for (const user of matchedUsers) {
            // Create alert for admin
            await storage.createAlert({
              userId: 1, // Admin ID
              type: 'admin_court_case',
              message: `Court case detected for ${user.fullName}: ${item.title}`,
              timestamp: new Date(),
              read: false
            });

            // Create alert for client
            await storage.createAlert({
              userId: user.id,
              type: 'court_case',
              message: `New court case: ${item.title}`,
              timestamp: new Date(),
              read: false
            });

            // Create court date entry
            await storage.createCourtDate({
              userId: user.id,
              title: item.title,
              date: new Date(item.isoDate || item.pubDate).toISOString(),
              location: "Court",
              description: item.contentSnippet || "",
              notificationSent: true
            });
          }
        }
      }

      return res.json(feed);
    } catch (error) {
      console.error('Error fetching RSS feed:', error);
      return res.status(500).json({ 
        message: "Failed to fetch court RSS feed",
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  app.post("/api/alerts", async (req, res) => {
    try {
      const validatedData = insertAlertSchema.parse(req.body);
      const alert = await storage.createAlert(validatedData);

      return res.status(201).json(alert);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid alert data", errors: error.errors });
      }
      console.error("Error creating alert:", error);
      return res.status(500).json({ message: "Failed to create alert" });
    }
  });

  // Build APK endpoint for admin
  app.post("/api/build/android", async (req, res) => {
    try {
      const { execSync } = require('child_process');
      const path = require('path');

      // Build Android APK
      const buildScript = path.join(process.cwd(), 'build-android.sh');
      execSync(`chmod +x ${buildScript} && ${buildScript}`, { 
        stdio: 'inherit',
        cwd: process.cwd()
      });

      res.json({ message: "APK build completed successfully" });
    } catch (error) {
      console.error('APK build failed:', error);
      res.status(500).json({ 
        message: "APK build failed", 
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Serve the APK file for download
  app.get("/api/download/app.apk", (req, res) => {
    const fs = require('fs');
    const path = require('path');

    const apkPath = path.join(process.cwd(), "client/android/app/build/outputs/apk/release/app-release.apk");

    if (fs.existsSync(apkPath)) {
      const stat = fs.statSync(apkPath);

      res.writeHead(200, {
        'Content-Type': 'application/vnd.android.package-archive',
        'Content-Length': stat.size,
        'Content-Disposition': 'attachment; filename="BondTracker-Admin.apk"'
      });

      const readStream = fs.createReadStream(apkPath);
      readStream.pipe(res);
    } else {
      res.status(404).json({ 
        message: "APK file not found", 
        path: apkPath,
        suggestion: "Please build the Android app first using: npm run build:android" 
      });
    }
  });

  // Serve the client APK file for download
  app.get("/api/download/client-app.apk", (req, res) => {
    const fs = require('fs');
    const path = require('path');

    const apkPath = path.join(process.cwd(), "client/android/app/build/outputs/apk/release/app-release.apk");

    if (fs.existsSync(apkPath)) {
      const stat = fs.statSync(apkPath);

      res.writeHead(200, {
        'Content-Type': 'application/vnd.android.package-archive',
        'Content-Length': stat.size,
        'Content-Disposition': 'attachment; filename="BondTracker-Client.apk"'
      });

      const readStream = fs.createReadStream(apkPath);
      readStream.pipe(res);
    } else {
      res.status(404).json({ 
        message: "Client APK file not found", 
        path: apkPath,
        suggestion: "Please build the Android app first" 
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}