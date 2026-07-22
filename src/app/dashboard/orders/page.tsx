import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { db } from "@/db";
import { orders, users, prescriptions } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

export default async function OrdersPage() {
  const user = await requireUser();
  if (user.role === "doctor") redirect("/dashboard");

  const rows =
    user.role === "patient"
      ? await db
          .select({
            id: orders.id,
            status: orders.status,
            total: orders.totalPrice,
            copay: orders.copay,
            claim: orders.medicalAidClaim,
            fulfillmentType: orders.fulfillmentType,
            paymentMethod: orders.paymentMethod,
            createdAt: orders.createdAt,
            itemsSnapshot: orders.itemsSnapshot,
            counterpartName: users.fullName,
            counterpartPharmacyName: users.pharmacyName,
            counterpartAddress: users.pharmacyAddress,
            counterpartCity: users.pharmacyCity,
            rxCode: prescriptions.code,
          })
          .from(orders)
          .innerJoin(users, eq(orders.pharmacyId, users.id))
          .innerJoin(prescriptions, eq(orders.prescriptionId, prescriptions.id))
          .where(eq(orders.patientId, user.id))
          .orderBy(desc(orders.createdAt))
      : await db
          .select({
            id: orders.id,
            status: orders.status,
            total: orders.totalPrice,
            copay: orders.copay,
            claim: orders.medicalAidClaim,
            fulfillmentType: orders.fulfillmentType,
            paymentMethod: orders.paymentMethod,
            createdAt: orders.createdAt,
            itemsSnapshot: orders.itemsSnapshot,
            counterpartName: users.fullName,
            counterpartPharmacyName: users.pharmacyName,
            counterpartAddress: users.pharmacyAddress,
            counterpartCity: users.pharmacyCity,
            rxCode: prescriptions.code,
          })
          .from(orders)
          .innerJoin(users, eq(orders.patientId, users.id))
          .innerJoin(prescriptions, eq(orders.prescriptionId, prescriptions.id))
          .where(eq(orders.pharmacyId, user.id))
          .orderBy(desc(orders.createdAt));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-ink">Orders</h1>
        <p className="mt-1 text-sm text-muted">
          {user.role === "patient"
            ? "Every reserved prescription you've placed — track status in real time."
            : "Complete order history dispensed at your pharmacy."}
        </p>
      </div>
      {rows.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-surface py-16 text-center">
          <div className="text-4xl">📦</div>
          <div className="mt-3 text-lg font-semibold text-soft">No orders yet</div>
        </div>
      ) : (
        <div className="space-y-3">
          {rows.map((o) => {
            const snap = (o.itemsSnapshot as { drugName: string; qty: number; price: number }[]) || [];
            return (
              <div key={o.id} className="rounded-2xl border border-line bg-surface p-5 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-faint">
                      Order #{o.id} · {o.rxCode}
                    </div>
                    <div className="mt-0.5 text-lg font-semibold text-ink">
                      {user.role === "patient"
                        ? (o.counterpartPharmacyName || o.counterpartName)
                        : o.counterpartName}
                    </div>
                    {user.role === "patient" && o.counterpartAddress && (
                      <div className="text-xs text-faint">
                        📍 {o.counterpartAddress}{o.counterpartCity ? `, ${o.counterpartCity}` : ""}
                      </div>
                    )}
                    <div className="text-xs text-faint">
                      {new Date(o.createdAt).toLocaleString()} · {o.fulfillmentType === "deliver" ? "🚚 Delivery" : "🏪 Collection"} · {o.paymentMethod}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xl font-bold text-ink">${Number(o.total).toFixed(2)}</div>
                    {o.claim && Number(o.claim) > 0 && (
                      <div className="text-xs text-faint">
                        Aid: ${Number(o.claim).toFixed(2)} · You: ${Number(o.copay).toFixed(2)}
                      </div>
                    )}
                    <StatusBadge status={o.status} />
                  </div>
                </div>

                {/* Delivery progress */}
                {o.fulfillmentType === "deliver" && o.status !== "dispensed" && (
                  <OrderProgress status={o.status} />
                )}

                <div className="mt-3 flex flex-wrap gap-2">
                  {snap.map((it, i) => (
                    <span key={i} className="rounded-lg bg-surface2 px-3 py-1 text-xs text-soft">
                      💊 {it.drugName} × {it.qty} · ${it.price.toFixed(2)}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    pending: "bg-amber-100 text-amber-700",
    in_progress: "bg-sky-100 text-sky-700",
    ready: "bg-emerald-100 text-emerald-700",
    dispensed: "bg-surface3 text-soft",
  };
  const cls = map[status] || "bg-surface3 text-muted";
  return (
    <span className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${cls}`}>
      {status.replace("_", " ")}
    </span>
  );
}

function OrderProgress({ status }: { status: string }) {
  const steps = [
    { key: "pending", label: "Confirmed", icon: "📋" },
    { key: "in_progress", label: "Preparing", icon: "💊" },
    { key: "ready", label: "Out for delivery", icon: "🚚" },
    { key: "dispensed", label: "Delivered", icon: "✅" },
  ];
  const idx = steps.findIndex((s) => s.key === status);
  return (
    <div className="mt-4 rounded-xl bg-surface2 p-4">
      <div className="flex items-center justify-between">
        {steps.map((s, i) => (
          <div key={s.key} className="flex flex-1 flex-col items-center gap-1">
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-full text-sm ${
                i <= idx ? "bg-brand text-white" : "bg-surface3 text-faint"
              }`}
            >
              {s.icon}
            </div>
            <span className={`text-[10px] font-medium ${i <= idx ? "text-accent" : "text-faint"}`}>
              {s.label}
            </span>
            {i < steps.length - 1 && (
              <div className="absolute" />
            )}
          </div>
        ))}
      </div>
      <div className="mt-2 flex">
        {steps.map((s, i) => (
          <div key={s.key} className="flex-1">
            <div className={`h-1 rounded-full ${i <= idx ? "bg-brand-tint0" : "bg-surface3"}`} />
          </div>
        ))}
      </div>
    </div>
  );
}
