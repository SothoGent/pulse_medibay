import Link from "next/link";
import { db } from "@/db";
import { orders, inventory, users, prescriptions } from "@/db/schema";
import { eq, desc, and, ne } from "drizzle-orm";
import { sql } from "drizzle-orm";
import type { User } from "@/db/schema";

export default async function PharmacyHome({ user }: { user: User }) {
  const pending = await db
    .select({
      id: orders.id,
      status: orders.status,
      totalPrice: orders.totalPrice,
      createdAt: orders.createdAt,
      patientName: users.fullName,
      rxCode: prescriptions.code,
    })
    .from(orders)
    .innerJoin(users, eq(orders.patientId, users.id))
    .innerJoin(prescriptions, eq(orders.prescriptionId, prescriptions.id))
    .where(and(eq(orders.pharmacyId, user.id), ne(orders.status, "dispensed")))
    .orderBy(desc(orders.createdAt))
    .limit(6);

  const stockStats = await db
    .select({
      total: sql<number>`count(*)::int`,
      inStock: sql<number>`sum(case when stock > 5 then 1 else 0 end)::int`,
      low: sql<number>`sum(case when stock > 0 and stock <= 5 then 1 else 0 end)::int`,
      out: sql<number>`sum(case when stock = 0 then 1 else 0 end)::int`,
    })
    .from(inventory)
    .where(eq(inventory.pharmacyId, user.id));

  const s = stockStats[0] ?? { total: 0, inStock: 0, low: 0, out: 0 };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-ink">
            {user.pharmacyName || user.fullName} 💊
          </h1>
          <p className="mt-1 text-sm text-muted">
            {user.pharmacyAddress ? `${user.pharmacyAddress}, ` : ""}
            {user.pharmacyCity || "—"}
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/dashboard/inventory"
            className="rounded-full border border-line bg-surface px-5 py-2.5 text-sm font-semibold text-soft hover:border-brand-line hover:text-accent"
          >
            Manage inventory
          </Link>
          <Link
            href="/dashboard/queue"
            className="rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white shadow hover:bg-brand-strong"
          >
            Fulfilment queue
          </Link>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <StatCard label="SKUs listed" value={s.total ?? 0} icon="📚" />
        <StatCard label="In stock" value={s.inStock ?? 0} icon="✅" accent="emerald" />
        <StatCard label="Low stock" value={s.low ?? 0} icon="⚠️" accent="amber" />
        <StatCard label="Out of stock" value={s.out ?? 0} icon="⛔" accent="rose" />
      </div>

      <div className="rounded-2xl border border-line bg-surface p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-ink">Incoming fulfilment queue</h2>
          <Link href="/dashboard/queue" className="text-sm font-semibold text-accent hover:text-accent">
            View all →
          </Link>
        </div>
        {pending.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-line bg-surface2 py-10 text-center">
            <div className="text-3xl">📥</div>
            <div className="mt-2 text-sm font-semibold text-soft">Queue is empty</div>
            <div className="mt-1 text-xs text-faint">
              New e-prescription orders will appear here in real time.
            </div>
          </div>
        ) : (
          <div className="mt-4 overflow-hidden rounded-xl border border-line2">
            <table className="w-full text-sm">
              <thead className="bg-surface2 text-xs font-semibold uppercase tracking-wider text-faint">
                <tr>
                  <th className="px-4 py-2 text-left">Order</th>
                  <th className="px-4 py-2 text-left">Patient</th>
                  <th className="px-4 py-2 text-left">Rx</th>
                  <th className="px-4 py-2 text-right">Total</th>
                  <th className="px-4 py-2 text-left">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line2">
                {pending.map((o) => (
                  <tr key={o.id}>
                    <td className="px-4 py-3 font-semibold text-ink2">#{o.id}</td>
                    <td className="px-4 py-3 text-soft">{o.patientName}</td>
                    <td className="px-4 py-3 font-mono text-xs text-faint">{o.rxCode}</td>
                    <td className="px-4 py-3 text-right font-semibold text-ink2">
                      ${Number(o.totalPrice).toFixed(2)}
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold capitalize text-amber-700">
                        {o.status.replace("_", " ")}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon,
  accent = "teal",
}: {
  label: string;
  value: string | number;
  icon: string;
  accent?: "teal" | "emerald" | "amber" | "rose";
}) {
  const colors = {
    teal: "bg-brand-tint text-accent",
    emerald: "bg-emerald-50 text-emerald-700",
    amber: "bg-amber-50 text-amber-700",
    rose: "bg-rose-50 text-rose-700",
  }[accent];
  return (
    <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <div className="text-sm text-faint">{label}</div>
          <div className="mt-1 text-2xl font-bold text-ink">{value}</div>
        </div>
        <div className={`flex h-10 w-10 items-center justify-center rounded-lg text-lg ${colors}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}
