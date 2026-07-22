import Link from "next/link";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { db } from "@/db";
import { prescriptions, prescriptionItems, users } from "@/db/schema";
import { eq, desc, inArray } from "drizzle-orm";

export default async function PrescriptionsPage() {
  const user = await requireUser();
  if (user.role === "pharmacy") redirect("/dashboard");

  const rows =
    user.role === "patient"
      ? await db
          .select({
            id: prescriptions.id,
            code: prescriptions.code,
            status: prescriptions.status,
            notes: prescriptions.notes,
            createdAt: prescriptions.createdAt,
            counterpartName: users.fullName,
          })
          .from(prescriptions)
          .innerJoin(users, eq(prescriptions.doctorId, users.id))
          .where(eq(prescriptions.patientId, user.id))
          .orderBy(desc(prescriptions.createdAt))
      : await db
          .select({
            id: prescriptions.id,
            code: prescriptions.code,
            status: prescriptions.status,
            notes: prescriptions.notes,
            createdAt: prescriptions.createdAt,
            counterpartName: users.fullName,
          })
          .from(prescriptions)
          .innerJoin(users, eq(prescriptions.patientId, users.id))
          .where(eq(prescriptions.doctorId, user.id))
          .orderBy(desc(prescriptions.createdAt));

  const rxIds = rows.map((r) => r.id);
  const items = rxIds.length
    ? await db
        .select()
        .from(prescriptionItems)
        .where(inArray(prescriptionItems.prescriptionId, rxIds))
    : [];
  const itemsByRx = new Map<number, typeof items>();
  for (const it of items) {
    const arr = itemsByRx.get(it.prescriptionId) ?? [];
    arr.push(it);
    itemsByRx.set(it.prescriptionId, arr);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-ink">
            {user.role === "patient" ? "My prescriptions" : "Issued prescriptions"}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {user.role === "patient"
              ? "Every e-prescription your doctor issues appears here instantly. Show the QR code at the pharmacy."
              : "Full audit log of every script you have issued."}
          </p>
        </div>
        {user.role === "doctor" && (
          <Link
            href="/dashboard/prescribe"
            className="rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white shadow hover:bg-brand-strong"
          >
            + Write prescription
          </Link>
        )}
      </div>

      {rows.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-surface py-16 text-center">
          <div className="text-4xl">📭</div>
          <div className="mt-3 text-lg font-semibold text-soft">No prescriptions yet</div>
        </div>
      ) : (
        <div className="space-y-3">
          {rows.map((rx) => {
            const rxItems = itemsByRx.get(rx.id) ?? [];
            return (
              <div key={rx.id} className="rounded-2xl border border-line bg-surface p-6 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-faint">
                      {rx.code}
                    </div>
                    <div className="mt-1 text-lg font-semibold text-ink">
                      {user.role === "patient" ? `Dr. ${rx.counterpartName}` : rx.counterpartName}
                    </div>
                    <div className="text-xs text-faint">
                      Issued {new Date(rx.createdAt).toLocaleString()}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-brand-tint2 px-2.5 py-1 text-xs font-semibold capitalize text-accent">
                      {rx.status}
                    </span>
                    <QRBadge code={rx.code} />
                  </div>
                </div>

                <div className="mt-4 grid gap-2 md:grid-cols-2">
                  {rxItems.map((it) => (
                    <div key={it.id} className="rounded-lg border border-line2 bg-surface2 p-3">
                      <div className="text-sm font-semibold text-ink2">💊 {it.drugName}</div>
                      <div className="mt-0.5 text-xs text-muted">
                        {it.dosage} · Qty {it.quantity}
                      </div>
                      {it.instructions && (
                        <div className="mt-1 text-xs italic text-faint">{it.instructions}</div>
                      )}
                    </div>
                  ))}
                </div>

                {rx.notes && (
                  <div className="mt-3 rounded-lg bg-surface2 p-3 text-xs text-muted">
                    <span className="font-semibold text-soft">Notes: </span>
                    {rx.notes}
                  </div>
                )}

                {user.role === "patient" && rx.status === "active" && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Link
                      href={`/dashboard/find?rx=${rx.id}`}
                      className="inline-block rounded-lg bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-strong"
                    >
                      Find at pharmacy →
                    </Link>
                    <a
                      href={`https://wa.me/?text=My%20prescription%20${rx.code}%20is%20ready%20for%20collection.`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                    >
                      💬 Share via WhatsApp
                    </a>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function QRBadge({ code }: { code: string }) {
  // Deterministic visual QR-like grid
  const cells = Array.from({ length: 49 }).map((_, i) => {
    const seed = (code.charCodeAt(i % code.length) + i * 37 + (i % 7)) % 4;
    return seed !== 0;
  });
  return (
    <div className="grid h-14 w-14 grid-cols-7 gap-[1px] rounded-lg border border-line bg-surface p-1">
      {cells.map((on, i) => (
        <div key={i} className={on ? "bg-ink" : "bg-surface"} />
      ))}
    </div>
  );
}
