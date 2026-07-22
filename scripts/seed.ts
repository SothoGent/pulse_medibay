import * as path from "path";
import { config } from "dotenv";

// Load .env.local from the project root
config({ path: path.resolve(process.cwd(), ".env.local") });

// Verify it loaded
console.log("DATABASE_URL:", process.env.DATABASE_URL ? "✅ Loaded" : "❌ Not loaded");

// Now import everything else
import { db } from "../src/db";
import {
  users,
  drugs,
  inventory,
  prescriptions,
  prescriptionItems,
} from "../src/db/schema";
import { hashPassword } from "../src/lib/auth";
import { generatePrescriptionCode } from "../src/lib/utils";
import { sql } from "drizzle-orm";

async function main() {
  console.log("Clearing existing seed data...");
  await db.execute(sql`TRUNCATE TABLE medication_logs, appointments, orders, prescription_items, prescriptions, inventory, drugs, sessions, users RESTART IDENTITY CASCADE`);

  console.log("Seeding drugs...");
  const drugSeed = [
    { name: "Amoxicillin", form: "capsule", strength: "500mg", category: "Antibiotic" },
    { name: "Paracetamol", form: "tablet", strength: "500mg", category: "Analgesic" },
    { name: "Ibuprofen", form: "tablet", strength: "400mg", category: "NSAID" },
    { name: "Metformin", form: "tablet", strength: "500mg", category: "Diabetes" },
    { name: "Atenolol", form: "tablet", strength: "50mg", category: "Cardiovascular" },
    { name: "Amlodipine", form: "tablet", strength: "5mg", category: "Cardiovascular" },
    { name: "Simvastatin", form: "tablet", strength: "20mg", category: "Cholesterol" },
    { name: "Omeprazole", form: "capsule", strength: "20mg", category: "Gastro" },
    { name: "Salbutamol Inhaler", form: "inhaler", strength: "100mcg", category: "Respiratory" },
    { name: "Cetirizine", form: "tablet", strength: "10mg", category: "Antihistamine" },
    { name: "Loratadine", form: "tablet", strength: "10mg", category: "Antihistamine" },
    { name: "Ciprofloxacin", form: "tablet", strength: "500mg", category: "Antibiotic" },
    { name: "Azithromycin", form: "tablet", strength: "500mg", category: "Antibiotic" },
    { name: "Cough syrup", form: "syrup", strength: "100ml", category: "Respiratory" },
    { name: "ORS Sachet", form: "sachet", strength: "20g", category: "Rehydration" },
    { name: "Vitamin C", form: "tablet", strength: "1000mg", category: "Supplement" },
    { name: "Multivitamin", form: "tablet", strength: "—", category: "Supplement" },
    { name: "Insulin (Actrapid)", form: "vial", strength: "100IU/ml", category: "Diabetes" },
    { name: "Losartan", form: "tablet", strength: "50mg", category: "Cardiovascular" },
    { name: "Prednisone", form: "tablet", strength: "5mg", category: "Steroid" },
    { name: "Diclofenac", form: "tablet", strength: "50mg", category: "NSAID" },
    { name: "Tramadol", form: "capsule", strength: "50mg", category: "Analgesic" },
    { name: "Fluconazole", form: "capsule", strength: "150mg", category: "Antifungal" },
    { name: "Metronidazole", form: "tablet", strength: "400mg", category: "Antibiotic" },
    { name: "Hydrochlorothiazide", form: "tablet", strength: "25mg", category: "Cardiovascular" },
  ];
  const insertedDrugs = await db.insert(drugs).values(drugSeed).returning();
  console.log(`  ${insertedDrugs.length} drugs`);

  console.log("Seeding users...");
  const pw = hashPassword("password");
  const [patient1, patient2, doctor1, doctor2, pharm1, pharm2, pharm3, pharm4] = await db
    .insert(users)
    .values([
      {
        email: "patient@demo.com",
        passwordHash: pw,
        fullName: "Tendai Moyo",
        role: "patient",
        phone: "+263 77 111 2233",
        medicalAidProvider: "CIMAS",
        medicalAidNumber: "CIM-58471",
        allergies: "Penicillin",
      },
      {
        email: "patient2@demo.com",
        passwordHash: pw,
        fullName: "Rutendo Chikanya",
        role: "patient",
        phone: "+263 78 333 4455",
        medicalAidProvider: "PSMAS",
        medicalAidNumber: "PSM-91234",
      },
      {
        email: "doctor@demo.com",
        passwordHash: pw,
        fullName: "Rudo Mangwiro",
        role: "doctor",
        phone: "+263 71 555 6677",
        specialization: "General Practice",
        licenseNumber: "MCZ-2094",
      },
      {
        email: "doctor2@demo.com",
        passwordHash: pw,
        fullName: "Farai Nyathi",
        role: "doctor",
        specialization: "Cardiology",
        licenseNumber: "MCZ-1183",
      },
      {
        email: "pharmacy@demo.com",
        passwordHash: pw,
        fullName: "Greenwood Owner",
        role: "pharmacy",
        pharmacyName: "Greenwood Pharmacy",
        pharmacyAddress: "18 Baines Ave, Milton Park",
        pharmacyCity: "Harare",
        pharmacyLat: "-17.8210",
        pharmacyLng: "31.0420",
      },
      {
        email: "avondale@demo.com",
        passwordHash: pw,
        fullName: "Avondale Chemist",
        role: "pharmacy",
        pharmacyName: "Avondale Chemist",
        pharmacyAddress: "King George Rd, Avondale",
        pharmacyCity: "Harare",
        pharmacyLat: "-17.7940",
        pharmacyLng: "31.0450",
      },
      {
        email: "cbdmed@demo.com",
        passwordHash: pw,
        fullName: "CBD Med Centre",
        role: "pharmacy",
        pharmacyName: "CBD Med Centre",
        pharmacyAddress: "Corner First St & Nelson Mandela",
        pharmacyCity: "Harare",
        pharmacyLat: "-17.8290",
        pharmacyLng: "31.0500",
      },
      {
        email: "byopharm@demo.com",
        passwordHash: pw,
        fullName: "Byo Wellness Pharm",
        role: "pharmacy",
        pharmacyName: "Byo Wellness Pharmacy",
        pharmacyAddress: "Fife St & 12th Ave",
        pharmacyCity: "Bulawayo",
        pharmacyLat: "-20.1500",
        pharmacyLng: "28.5860",
      },
    ])
    .returning();
  console.log("  8 users created");

  console.log("Seeding inventory...");
  const pharmacyList = [pharm1, pharm2, pharm3, pharm4];
  for (const pharm of pharmacyList) {
    for (const drug of insertedDrugs) {
      // Skip ~10% to simulate real out-of-stock variance
      if (Math.random() < 0.1) continue;
      const stock = Math.floor(Math.random() * 80);
      const basePrice = 1 + Math.random() * 12;
      const jitter = 0.85 + Math.random() * 0.35;
      const price = (basePrice * jitter).toFixed(2);
      await db.insert(inventory).values({
        pharmacyId: pharm.id,
        drugId: drug.id,
        stock,
        price,
      });
    }
  }
  console.log("  Inventory seeded");

  console.log("Seeding sample prescriptions...");
  const amox = insertedDrugs.find((d) => d.name === "Amoxicillin")!;
  const para = insertedDrugs.find((d) => d.name === "Paracetamol")!;
  const vita = insertedDrugs.find((d) => d.name === "Vitamin C")!;
  const aten = insertedDrugs.find((d) => d.name === "Atenolol")!;
  const amlo = insertedDrugs.find((d) => d.name === "Amlodipine")!;
  const omep = insertedDrugs.find((d) => d.name === "Omeprazole")!;

  // Active prescription for patient1
  const rx1 = await db
    .insert(prescriptions)
    .values({
      code: generatePrescriptionCode(),
      doctorId: doctor1.id,
      patientId: patient1.id,
      notes: "Complete the full course. Return if symptoms persist after 5 days.",
      status: "active",
    })
    .returning();
  await db.insert(prescriptionItems).values([
    {
      prescriptionId: rx1[0].id,
      drugId: amox.id,
      drugName: `${amox.name} ${amox.strength}`,
      dosage: "1 capsule × 3 daily",
      quantity: 21,
      instructions: "Take with food after meals",
    },
    {
      prescriptionId: rx1[0].id,
      drugId: para.id,
      drugName: `${para.name} ${para.strength}`,
      dosage: "2 tablets when needed",
      quantity: 20,
      instructions: "For fever/pain relief, max 4 doses in 24h",
    },
    {
      prescriptionId: rx1[0].id,
      drugId: vita.id,
      drugName: `${vita.name} ${vita.strength}`,
      dosage: "1 tablet daily",
      quantity: 30,
      instructions: "Take in the morning",
    },
  ]);

  // Second active prescription for patient1
  const rx2 = await db
    .insert(prescriptions)
    .values({
      code: generatePrescriptionCode(),
      doctorId: doctor2.id,
      patientId: patient1.id,
      notes: "Blood pressure management. Monitor BP weekly.",
      status: "active",
    })
    .returning();
  await db.insert(prescriptionItems).values([
    {
      prescriptionId: rx2[0].id,
      drugId: aten.id,
      drugName: `${aten.name} ${aten.strength}`,
      dosage: "1 tablet daily",
      quantity: 30,
      instructions: "Take in the morning before breakfast",
    },
    {
      prescriptionId: rx2[0].id,
      drugId: amlo.id,
      drugName: `${amlo.name} ${amlo.strength}`,
      dosage: "1 tablet daily",
      quantity: 30,
      instructions: "Take in the evening",
    },
  ]);

  // Prescription for patient2
  const rx3 = await db
    .insert(prescriptions)
    .values({
      code: generatePrescriptionCode(),
      doctorId: doctor1.id,
      patientId: patient2.id,
      notes: "Take with plenty of water.",
      status: "active",
    })
    .returning();
  await db.insert(prescriptionItems).values([
    {
      prescriptionId: rx3[0].id,
      drugId: omep.id,
      drugName: `${omep.name} ${omep.strength}`,
      dosage: "1 capsule daily",
      quantity: 28,
      instructions: "Take 30 min before breakfast",
    },
  ]);

  console.log("✅ Seed complete!");
  console.log("");
  console.log("Demo accounts (password: password):");
  console.log("  patient@demo.com   — Tendai Moyo (CIMAS medical aid, 2 active Rx)");
  console.log("  doctor@demo.com    — Dr. Rudo Mangwiro (GP)");
  console.log("  pharmacy@demo.com  — Greenwood Pharmacy");

  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
