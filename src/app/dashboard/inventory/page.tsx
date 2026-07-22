import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { db } from "@/db";
import { drugs, inventory } from "@/db/schema";
import { eq } from "drizzle-orm";
import InventoryClient from "./InventoryClient";

export default async function InventoryPage() {
  const user = await requireUser();
  if (user.role !== "pharmacy") redirect("/dashboard");

  const [allDrugs, myInv] = await Promise.all([
    db.select().from(drugs).orderBy(drugs.name),
    db.select().from(inventory).where(eq(inventory.pharmacyId, user.id)),
  ]);

  const invMap = new Map<number, { stock: number; price: string }>();
  for (const r of myInv) invMap.set(r.drugId, { stock: r.stock, price: String(r.price) });

  const rows = allDrugs.map((d) => ({
    drugId: d.id,
    name: d.name,
    strength: d.strength,
    form: d.form,
    category: d.category,
    stock: invMap.get(d.id)?.stock ?? 0,
    price: invMap.get(d.id)?.price ?? "0.00",
    listed: invMap.has(d.id),
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-ink">Inventory & pricing</h1>
        <p className="mt-1 text-sm text-muted">
          Update stock levels and prices in real time. Changes are visible to patients instantly.
        </p>
      </div>
      <InventoryClient rows={rows} />
    </div>
  );
}
