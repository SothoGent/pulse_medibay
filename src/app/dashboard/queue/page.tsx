import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { db } from "@/db";
import { orders, users, prescriptions } from "@/db/schema";
import { eq, and, ne, desc } from "drizzle-orm";
import QueueRow from "./QueueRow";

export default async function QueuePage() {
  const user = await requireUser();
  if (user.role !== "pharmacy") redirect("/dashboard");

  const rows = await db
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
      patientName: users.fullName,
      patientPhone: users.phone,
      rxCode: prescriptions.code,
    })
    .from(orders)
    .innerJoin(users, eq(orders.patientId, users.id))
    .innerJoin(prescriptions, eq(orders.prescriptionId, prescriptions.id))
    .where(and(eq(orders.pharmacyId, user.id), ne(orders.status, "dispensed")))
    .orderBy(desc(orders.createdAt));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-ink">Fulfilment queue</h1>
        <p className="mt-1 text-sm text-muted">
          Every order awaiting fulfilment. Update status as you process each one.
        </p>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-surface py-16 text-center">
          <div className="text-4xl">📥</div>
          <div className="mt-3 text-lg font-semibold text-soft">Queue is empty</div>
          <div className="mt-1 text-sm text-faint">
            New e-prescription orders will appear here in real time.
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {rows.map((r) => (
            <QueueRow
              key={r.id}
              order={{
                id: r.id,
                status: r.status,
                total: Number(r.total),
                copay: r.copay ? Number(r.copay) : null,
                claim: r.claim ? Number(r.claim) : null,
                fulfillmentType: r.fulfillmentType,
                paymentMethod: r.paymentMethod,
                createdAt: r.createdAt.toISOString(),
                items: (r.itemsSnapshot as { drugName: string; qty: number; price: number }[]) || [],
                patientName: r.patientName,
                patientPhone: r.patientPhone,
                rxCode: r.rxCode,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
