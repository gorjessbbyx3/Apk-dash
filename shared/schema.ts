import { pgTable, text, serial, integer, boolean, timestamp, varchar, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// User model
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  fullName: text("full_name").notNull(),
  email: text("email").notNull(),
  role: text("role").notNull().default("client"), // client or admin
  bondId: varchar("bond_id", { length: 10 }).notNull(),
  profileImageUrl: text("profile_image_url"),
  phoneNumber: text("phone_number")
});

export const insertUserSchema = createInsertSchema(users).omit({ id: true });
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Check-in model
export const checkIns = pgTable("check_ins", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
  latitude: real("latitude").notNull(),
  longitude: real("longitude").notNull(),
  locationAddress: text("location_address"),
  isWithinZone: boolean("is_within_zone").notNull(),
  verificationMethod: text("verification_method").notNull(), // face, fingerprint, etc.
  verified: boolean("verified").notNull(),
});

export const insertCheckInSchema = createInsertSchema(checkIns).omit({ id: true });
export type InsertCheckIn = z.infer<typeof insertCheckInSchema>;
export type CheckIn = typeof checkIns.$inferSelect;

// Court date model
export const courtDates = pgTable("court_dates", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  date: timestamp("date").notNull(),
  title: text("title").notNull(),
  location: text("location").notNull(),
  description: text("description"),
  notificationSent: boolean("notification_sent").notNull().default(false),
});

export const insertCourtDateSchema = createInsertSchema(courtDates).omit({ id: true });
export type InsertCourtDate = z.infer<typeof insertCourtDateSchema>;
export type CourtDate = typeof courtDates.$inferSelect;

// Payment model
export const payments = pgTable("payments", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  amount: real("amount").notNull(),
  paymentDate: timestamp("payment_date").notNull(),
  paymentMethod: text("payment_method").notNull(),
  receiptImageUrl: text("receipt_image_url"),
  status: text("status").notNull().default("pending"), // pending, verified, rejected
  notes: text("notes"),
});

export const insertPaymentSchema = createInsertSchema(payments).omit({ id: true });
export type InsertPayment = z.infer<typeof insertPaymentSchema>;
export type Payment = typeof payments.$inferSelect;

// Alerts/Notifications model
export const alerts = pgTable("alerts", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  type: text("type").notNull(), // missed_checkin, upcoming_court, payment_received, etc.
  message: text("message").notNull(),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
  read: boolean("read").notNull().default(false),
});

export const insertAlertSchema = createInsertSchema(alerts).omit({ id: true });
export type InsertAlert = z.infer<typeof insertAlertSchema>;
export type Alert = typeof alerts.$inferSelect;

// Messages model
export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  message: text("message").notNull(),
  messageHash: text("message_hash").notNull(),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
  permanent: boolean("permanent").notNull().default(true),
  deviceInfo: text("device_info"),
  read: boolean("read").notNull().default(false)
});

export const insertMessageSchema = createInsertSchema(messages).omit({ id: true });
export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type Message = typeof messages.$inferSelect;
