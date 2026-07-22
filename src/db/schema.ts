import {
  pgTable,
  serial,
  text,
  varchar,
  integer,
  timestamp,
  boolean,
  numeric,
  jsonb,
} from "drizzle-orm/pg-core";

// Users: patients, doctors, pharmacies
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  fullName: varchar("full_name", { length: 255 }).notNull(),
  role: varchar("role", { length: 20 }).notNull(), // "patient" | "doctor" | "pharmacy"
  phone: varchar("phone", { length: 30 }),
  // patient-specific
  medicalAidProvider: varchar("medical_aid_provider", { length: 100 }),
  medicalAidNumber: varchar("medical_aid_number", { length: 100 }),
  allergies: text("allergies"),
  // doctor-specific
  specialization: varchar("specialization", { length: 100 }),
  licenseNumber: varchar("license_number", { length: 100 }),
  // pharmacy-specific
  pharmacyName: varchar("pharmacy_name", { length: 255 }),
  pharmacyAddress: text("pharmacy_address"),
  pharmacyCity: varchar("pharmacy_city", { length: 100 }),
  pharmacyLat: numeric("pharmacy_lat", { precision: 10, scale: 6 }),
  pharmacyLng: numeric("pharmacy_lng", { precision: 10, scale: 6 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const sessions = pgTable("sessions", {
  id: serial("id").primaryKey(),
  token: varchar("token", { length: 128 }).notNull().unique(),
  userId: integer("user_id").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Drug catalog — the "searchable drug database"
export const drugs = pgTable("drugs", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  form: varchar("form", { length: 100 }), // tablet, syrup, injection
  strength: varchar("strength", { length: 100 }),
  category: varchar("category", { length: 100 }),
});

// Prescriptions issued by doctors
export const prescriptions = pgTable("prescriptions", {
  id: serial("id").primaryKey(),
  code: varchar("code", { length: 32 }).notNull().unique(), // QR / prescription id
  doctorId: integer("doctor_id").notNull(),
  patientId: integer("patient_id").notNull(),
  notes: text("notes"),
  status: varchar("status", { length: 20 }).notNull().default("active"), // active, filled, expired
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const prescriptionItems = pgTable("prescription_items", {
  id: serial("id").primaryKey(),
  prescriptionId: integer("prescription_id").notNull(),
  drugId: integer("drug_id").notNull(),
  drugName: varchar("drug_name", { length: 255 }).notNull(),
  dosage: varchar("dosage", { length: 255 }).notNull(), // "1 tablet, 3x daily"
  quantity: integer("quantity").notNull(),
  instructions: text("instructions"),
});

// Pharmacy inventory
export const inventory = pgTable("inventory", {
  id: serial("id").primaryKey(),
  pharmacyId: integer("pharmacy_id").notNull(), // FK to users where role=pharmacy
  drugId: integer("drug_id").notNull(),
  stock: integer("stock").notNull().default(0),
  price: numeric("price", { precision: 10, scale: 2 }).notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Orders (fulfilment)
export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  prescriptionId: integer("prescription_id").notNull(),
  patientId: integer("patient_id").notNull(),
  pharmacyId: integer("pharmacy_id").notNull(),
  totalPrice: numeric("total_price", { precision: 10, scale: 2 }).notNull(),
  copay: numeric("copay", { precision: 10, scale: 2 }),
  medicalAidClaim: numeric("medical_aid_claim", { precision: 10, scale: 2 }),
  fulfillmentType: varchar("fulfillment_type", { length: 20 }).notNull(), // collect | deliver
  paymentMethod: varchar("payment_method", { length: 30 }).notNull(), // ecocash, onemoney, card, zipit
  status: varchar("status", { length: 30 }).notNull().default("pending"), // pending, in_progress, ready, dispensed
  itemsSnapshot: jsonb("items_snapshot"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Appointments
export const appointments = pgTable("appointments", {
  id: serial("id").primaryKey(),
  patientId: integer("patient_id").notNull(),
  doctorId: integer("doctor_id").notNull(),
  scheduledFor: timestamp("scheduled_for").notNull(),
  reason: text("reason"),
  status: varchar("status", { length: 20 }).notNull().default("scheduled"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Medication logs (patient logs when they took medication)
export const medicationLogs = pgTable("medication_logs", {
  id: serial("id").primaryKey(),
  patientId: integer("patient_id").notNull(),
  prescriptionItemId: integer("prescription_item_id").notNull(),
  takenAt: timestamp("taken_at").defaultNow().notNull(),
  notes: text("notes"),
});

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Prescription = typeof prescriptions.$inferSelect;
export type PrescriptionItem = typeof prescriptionItems.$inferSelect;
export type Drug = typeof drugs.$inferSelect;
export type Inventory = typeof inventory.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type Appointment = typeof appointments.$inferSelect;
export type MedicationLog = typeof medicationLogs.$inferSelect;
