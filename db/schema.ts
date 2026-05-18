import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const profiles = pgTable("profiles", {
  id: uuid("id").defaultRandom().primaryKey(),
  clerkUserId: text("clerk_user_id").notNull().unique(),
  fullName: text("full_name").notNull(),
  studentId: text("student_id").notNull().unique(),
  email: text("email").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const requests = pgTable("requests", {
  id: uuid("id").defaultRandom().primaryKey(),
  trackingCode: uuid("tracking_code").defaultRandom().unique(),
  studentName: text("student_name").notNull(),
  studentId: text("student_id").notNull(),
  studentEmail: text("student_email").notNull(),
  documentType: text("document_type").notNull(),
  purpose: text("purpose").notNull(),
  specialInstructions: text("special_instructions"),
  status: text("status", { enum: ["pending", "under_review", "approved", "declined"] }).default("pending").notNull(),
  adminNote: text("admin_note"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
