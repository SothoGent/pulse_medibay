import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { appointments } from "@/db/schema";
import { requireUser } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const user = await requireUser();
    if (user.role !== "patient") return NextResponse.json({ error: "Patients only" }, { status: 403 });
    const { doctorId, scheduledFor, reason } = await req.json();
    if (!doctorId || !scheduledFor)
      return NextResponse.json({ error: "Doctor and date required" }, { status: 400 });
    const date = new Date(scheduledFor);
    if (isNaN(date.getTime())) return NextResponse.json({ error: "Invalid date" }, { status: 400 });
    await db.insert(appointments).values({
      patientId: user.id,
      doctorId: Number(doctorId),
      scheduledFor: date,
      reason: reason || null,
      status: "scheduled",
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("appt err", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
