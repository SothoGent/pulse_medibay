import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { prescriptions, prescriptionItems } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { generatePrescriptionCode } from "@/lib/utils";

export async function POST(req: NextRequest) {
  try {
    const user = await requireUser();
    if (user.role !== "doctor") {
      return NextResponse.json({ error: "Only doctors can issue prescriptions" }, { status: 403 });
    }
    const body = await req.json();
    const patientId = Number(body.patientId);
    const items = Array.isArray(body.items) ? body.items : [];
    if (!patientId || items.length === 0) {
      return NextResponse.json({ error: "Patient and items required" }, { status: 400 });
    }

    const code = generatePrescriptionCode();
    const inserted = await db
      .insert(prescriptions)
      .values({
        code,
        doctorId: user.id,
        patientId,
        notes: body.notes || null,
        status: "active",
      })
      .returning();
    const rx = inserted[0];

    for (const it of items) {
      await db.insert(prescriptionItems).values({
        prescriptionId: rx.id,
        drugId: Number(it.drugId),
        drugName: String(it.drugName || "").slice(0, 255),
        dosage: String(it.dosage || "").slice(0, 255),
        quantity: Number(it.quantity) || 1,
        instructions: it.instructions || null,
      });
    }

    return NextResponse.json({ ok: true, id: rx.id, code });
  } catch (err) {
    console.error("issue rx error", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
