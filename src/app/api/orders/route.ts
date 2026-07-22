import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { prescriptions, prescriptionItems, inventory, orders } from "@/db/schema";
import { and, eq, inArray } from "drizzle-orm";
import { requireUser } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const user = await requireUser();
    if (user.role !== "patient") return NextResponse.json({ error: "Patients only" }, { status: 403 });

    const body = await req.json();
    const prescriptionId = Number(body.prescriptionId);
    const pharmacyId = Number(body.pharmacyId);
    const fulfillmentType = body.fulfillmentType === "deliver" ? "deliver" : "collect";
    const paymentMethod = String(body.paymentMethod || "ecocash").slice(0, 20);

    if (!prescriptionId || !pharmacyId) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    const rx = (
      await db
        .select()
        .from(prescriptions)
        .where(and(eq(prescriptions.id, prescriptionId), eq(prescriptions.patientId, user.id)))
        .limit(1)
    )[0];
    if (!rx) return NextResponse.json({ error: "Prescription not found" }, { status: 404 });

    const items = await db
      .select()
      .from(prescriptionItems)
      .where(eq(prescriptionItems.prescriptionId, prescriptionId));

    const drugIds = items.map((i) => i.drugId);
    const invRows = await db
      .select()
      .from(inventory)
      .where(and(eq(inventory.pharmacyId, pharmacyId), inArray(inventory.drugId, drugIds)));

    const invMap = new Map<number, { stock: number; price: number }>();
    for (const r of invRows) invMap.set(r.drugId, { stock: r.stock, price: Number(r.price) });

    let total = 0;
    const snapshot: {
      drugId: number;
      drugName: string;
      qty: number;
      price: number;
      subtotal: number;
    }[] = [];
    for (const it of items) {
      const inv = invMap.get(it.drugId);
      if (!inv || inv.stock < it.quantity) {
        return NextResponse.json(
          { error: `Insufficient stock for ${it.drugName}` },
          { status: 400 },
        );
      }
      const subtotal = inv.price * it.quantity;
      total += subtotal;
      snapshot.push({
        drugId: it.drugId,
        drugName: it.drugName,
        qty: it.quantity,
        price: inv.price,
        subtotal,
      });
    }

    // Medical aid simulation
    let claim: number | null = null;
    let copay = total;
    if (user.medicalAidProvider) {
      claim = +(total * 0.8).toFixed(2);
      copay = +(total - claim).toFixed(2);
    }

    const inserted = await db
      .insert(orders)
      .values({
        prescriptionId,
        patientId: user.id,
        pharmacyId,
        totalPrice: total.toFixed(2),
        copay: copay.toFixed(2),
        medicalAidClaim: claim !== null ? claim.toFixed(2) : null,
        fulfillmentType,
        paymentMethod,
        status: "pending",
        itemsSnapshot: snapshot,
      })
      .returning();

    // Decrement inventory
    for (const it of items) {
      const inv = invMap.get(it.drugId)!;
      await db
        .update(inventory)
        .set({ stock: inv.stock - it.quantity, updatedAt: new Date() })
        .where(and(eq(inventory.pharmacyId, pharmacyId), eq(inventory.drugId, it.drugId)));
    }

    // Mark prescription filled
    await db
      .update(prescriptions)
      .set({ status: "filled" })
      .where(eq(prescriptions.id, prescriptionId));

    return NextResponse.json({
      ok: true,
      orderId: inserted[0].id,
      total,
      copay,
      claim,
    });
  } catch (err) {
    console.error("order error", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
