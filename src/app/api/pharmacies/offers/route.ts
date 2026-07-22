import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { prescriptions, prescriptionItems, inventory, users } from "@/db/schema";
import { and, eq, inArray } from "drizzle-orm";
import { requireUser } from "@/lib/auth";
import { haversineKm } from "@/lib/utils";

export async function GET(req: NextRequest) {
  try {
    const user = await requireUser();
    if (user.role !== "patient") return NextResponse.json({ error: "Patients only" }, { status: 403 });

    const rxId = Number(new URL(req.url).searchParams.get("rxId"));
    if (!rxId) return NextResponse.json({ error: "rxId required" }, { status: 400 });

    const rxRows = await db
      .select()
      .from(prescriptions)
      .where(and(eq(prescriptions.id, rxId), eq(prescriptions.patientId, user.id)))
      .limit(1);
    if (rxRows.length === 0) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const items = await db
      .select()
      .from(prescriptionItems)
      .where(eq(prescriptionItems.prescriptionId, rxId));

    if (items.length === 0) return NextResponse.json({ offers: [] });

    const drugIds = items.map((i) => i.drugId);
    // Fetch all inventory across pharmacies matching these drugs
    const invRows = await db
      .select({
        pharmacyId: inventory.pharmacyId,
        drugId: inventory.drugId,
        stock: inventory.stock,
        price: inventory.price,
      })
      .from(inventory)
      .where(inArray(inventory.drugId, drugIds));

    // Group inventory by pharmacy
    const byPharmacy = new Map<number, Map<number, { stock: number; price: number }>>();
    for (const r of invRows) {
      const m = byPharmacy.get(r.pharmacyId) ?? new Map();
      m.set(r.drugId, { stock: r.stock, price: Number(r.price) });
      byPharmacy.set(r.pharmacyId, m);
    }

    const pharmacyIds = Array.from(byPharmacy.keys());
    if (pharmacyIds.length === 0) return NextResponse.json({ offers: [] });

    const pharmacies = await db
      .select({
        id: users.id,
        pharmacyName: users.pharmacyName,
        fullName: users.fullName,
        city: users.pharmacyCity,
        address: users.pharmacyAddress,
        lat: users.pharmacyLat,
        lng: users.pharmacyLng,
      })
      .from(users)
      .where(inArray(users.id, pharmacyIds));

    // Approximate patient location: center of Harare
    const patientLat = -17.8252;
    const patientLng = 31.0335;

    const offers = pharmacies
      .map((ph) => {
        const invMap = byPharmacy.get(ph.id)!;
        const offerItems = items.map((it) => {
          const inv = invMap.get(it.drugId);
          const price = inv?.price ?? 0;
          const stock = inv?.stock ?? 0;
          return {
            drugId: it.drugId,
            drugName: it.drugName,
            price,
            stock,
            subtotal: price * it.quantity,
          };
        });
        const total = offerItems.reduce((s, i) => s + i.subtotal, 0);
        const allInStock = offerItems.every((i) => i.stock >= 1);
        // Only include pharmacies stocking at least one prescribed item
        const hasAny = offerItems.some((i) => i.stock > 0);
        if (!hasAny) return null;

        const distanceKm =
          ph.lat && ph.lng
            ? haversineKm(patientLat, patientLng, Number(ph.lat), Number(ph.lng))
            : null;

        return {
          pharmacyId: ph.id,
          pharmacyName: ph.pharmacyName || ph.fullName,
          city: ph.city,
          address: ph.address,
          lat: ph.lat ? Number(ph.lat) : null,
          lng: ph.lng ? Number(ph.lng) : null,
          distanceKm,
          items: offerItems,
          total,
          allInStock,
        };
      })
      .filter((v) => v !== null);

    return NextResponse.json({ offers });
  } catch (err) {
    console.error("offers error", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
