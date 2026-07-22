import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { medicationLogs } from "@/db/schema";
import { requireUser } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const user = await requireUser();
    if (user.role !== "patient") return NextResponse.json({ error: "Patients only" }, { status: 403 });
    const { prescriptionItemId, notes } = await req.json();
    if (!prescriptionItemId) return NextResponse.json({ error: "Item required" }, { status: 400 });
    await db.insert(medicationLogs).values({
      patientId: user.id,
      prescriptionItemId: Number(prescriptionItemId),
      notes: notes || null,
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("med log err", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
