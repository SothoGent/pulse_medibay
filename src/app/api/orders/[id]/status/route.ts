import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { requireUser } from "@/lib/auth";

const ALLOWED = ["pending", "in_progress", "ready", "dispensed"];

export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    if (user.role !== "pharmacy") return NextResponse.json({ error: "Pharmacies only" }, { status: 403 });
    const { id } = await ctx.params;
    const orderId = Number(id);
    const { status } = await req.json();
    if (!ALLOWED.includes(status)) return NextResponse.json({ error: "Invalid status" }, { status: 400 });

    const updated = await db
      .update(orders)
      .set({ status })
      .where(and(eq(orders.id, orderId), eq(orders.pharmacyId, user.id)))
      .returning();
    if (updated.length === 0) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("status err", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
