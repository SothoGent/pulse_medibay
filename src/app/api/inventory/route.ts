import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { inventory } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { requireUser } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const user = await requireUser();
    if (user.role !== "pharmacy") return NextResponse.json({ error: "Pharmacies only" }, { status: 403 });
    const { drugId, stock, price } = await req.json();
    const drugIdNum = Number(drugId);
    const stockNum = Math.max(0, Number(stock) || 0);
    const priceNum = Math.max(0, Number(price) || 0);
    if (!drugIdNum) return NextResponse.json({ error: "drugId required" }, { status: 400 });

    const existing = await db
      .select()
      .from(inventory)
      .where(and(eq(inventory.pharmacyId, user.id), eq(inventory.drugId, drugIdNum)))
      .limit(1);

    if (existing.length > 0) {
      await db
        .update(inventory)
        .set({ stock: stockNum, price: priceNum.toFixed(2), updatedAt: new Date() })
        .where(and(eq(inventory.pharmacyId, user.id), eq(inventory.drugId, drugIdNum)));
    } else {
      await db.insert(inventory).values({
        pharmacyId: user.id,
        drugId: drugIdNum,
        stock: stockNum,
        price: priceNum.toFixed(2),
      });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("inv err", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
