import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { createSession, hashPassword } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = (body.email || "").toLowerCase().trim();
    const password = body.password || "";
    const role = body.role;
    const fullName = (body.fullName || "").trim();

    if (!email || !password || !role || !fullName) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }
    if (!["patient", "doctor", "pharmacy"].includes(role)) {
      return NextResponse.json({ error: "Invalid role" }, { status: 400 });
    }
    if (password.length < 6) {
      return NextResponse.json({ error: "Password must be at least 6 characters" }, { status: 400 });
    }

    const existing = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (existing.length > 0) {
      return NextResponse.json({ error: "An account with this email already exists" }, { status: 400 });
    }

    // Simulated geocode: assign small pseudo-random offsets around Harare/Bulawayo etc.
    const cityCoords: Record<string, [number, number]> = {
      Harare: [-17.8252, 31.0335],
      Bulawayo: [-20.1594, 28.5906],
      Gweru: [-19.4569, 29.8154],
      Kwekwe: [-18.9282, 29.8149],
      Mutare: [-18.9707, 32.6473],
      Masvingo: [-20.0637, 30.8277],
    };

    let pharmacyLat: string | null = null;
    let pharmacyLng: string | null = null;
    if (role === "pharmacy") {
      const city = body.pharmacyCity || "Harare";
      const [baseLat, baseLng] = cityCoords[city] || cityCoords.Harare;
      const jitter = () => (Math.random() - 0.5) * 0.08;
      pharmacyLat = (baseLat + jitter()).toFixed(6);
      pharmacyLng = (baseLng + jitter()).toFixed(6);
    }

    const inserted = await db
      .insert(users)
      .values({
        email,
        passwordHash: hashPassword(password),
        fullName,
        role,
        phone: body.phone || null,
        medicalAidProvider: role === "patient" ? body.medicalAidProvider || null : null,
        medicalAidNumber: role === "patient" ? body.medicalAidNumber || null : null,
        allergies: role === "patient" ? body.allergies || null : null,
        specialization: role === "doctor" ? body.specialization || null : null,
        licenseNumber: role === "doctor" ? body.licenseNumber || null : null,
        pharmacyName: role === "pharmacy" ? body.pharmacyName || null : null,
        pharmacyAddress: role === "pharmacy" ? body.pharmacyAddress || null : null,
        pharmacyCity: role === "pharmacy" ? body.pharmacyCity || null : null,
        pharmacyLat,
        pharmacyLng,
      })
      .returning();

    await createSession(inserted[0].id);
    return NextResponse.json({ ok: true, role });
  } catch (err) {
    console.error("register error", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
