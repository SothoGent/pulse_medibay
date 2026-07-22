import Link from "next/link";
import { db } from "@/db";
import { prescriptions, prescriptionItems, users, orders, medicationLogs } from "@/db/schema";
import { eq, desc, and, ne, gte, sql } from "drizzle-orm";
import type { User } from "@/db/schema";

export default async function PatientHome({ user }: { user: User }) {
  const activeRx = await db
    .select({
      id: prescriptions.id,
      code: prescriptions.code,
      status: prescriptions.status,
      createdAt: prescriptions.createdAt,
      doctorName: users.fullName,
    })
    .from(prescriptions)
    .innerJoin(users, eq(prescriptions.doctorId, users.id))
    .where(and(eq(prescriptions.patientId, user.id), ne(prescriptions.status, "expired")))
    .orderBy(desc(prescriptions.createdAt))
    .limit(5);

  const rxIds = activeRx.map((r) => r.id);
  const items = rxIds.length
    ? await db.select().from(prescriptionItems)
    : [];
  const itemsForRx = new Map<number, typeof items>();
  for (const it of items) {
    if (!rxIds.includes(it.prescriptionId)) continue;
    const arr = itemsForRx.get(it.prescriptionId) ?? [];
    arr.push(it);
    itemsForRx.set(it.prescriptionId, arr);
  }

  const recentOrders = await db
    .select()
    .from(orders)
    .where(eq(orders.patientId, user.id))
    .orderBy(desc(orders.createdAt))
    .limit(4);

  // Adherence: doses logged in the last 7 days
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const adherenceCount = await db
    .select({ c: sql<number>`count(*)::int` })
    .from(medicationLogs)
    .where(and(eq(medicationLogs.patientId, user.id), gte(medicationLogs.takenAt, weekAgo)));
  const adherence = adherenceCount[0]?.c ?? 0;

  return (
    <div className="space-y-8">
      {/* Greeting */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-ink">
            Welcome back, {user.fullName.split(" ")[0]} 👋
          </h1>
          <p className="mt-1 text-sm text-muted">
            Here&apos;s a snapshot of your prescriptions, orders, and medication activity.
          </p>
        </div>
        <Link
          href="/dashboard/find"
          className="rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white shadow hover:bg-brand-strong"
        >
          🔍 Find medication
        </Link>
      </div>

      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Active prescriptions" value={activeRx.length} accent="teal" icon="📋" />
        <StatCard label="Recent orders" value={recentOrders.length} accent="emerald" icon="📦" />
        <StatCard label="Doses this week" value={adherence} accent="sky" icon="💊" />
        <StatCard
          label="Medical aid"
          value={user.medicalAidProvider || "Not set"}
          accent="violet"
          icon="🛡️"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Active prescriptions */}
        <div className="rounded-2xl border border-line bg-surface p-6 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-ink">Active prescriptions</h2>
            <Link href="/dashboard/prescriptions" className="text-sm font-semibold text-accent hover:text-accent">
              View all →
            </Link>
          </div>
          {activeRx.length === 0 ? (
            <EmptyState
              icon="📭"
              title="No prescriptions yet"
              body="Your doctor's e-prescriptions will appear here instantly after your consultation."
              action={{ href: "/dashboard/appointments", label: "Book appointment" }}
            />
          ) : (
            <div className="mt-4 space-y-3">
              {activeRx.map((rx) => {
                const rxItems = itemsForRx.get(rx.id) ?? [];
                return (
                  <div key={rx.id} className="rounded-xl border border-line2 bg-surface2 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-xs font-semibold uppercase tracking-wider text-faint">
                          {rx.code}
                        </div>
                        <div className="text-sm font-semibold text-ink2">
                          Prescribed by Dr. {rx.doctorName}
                        </div>
                        <div className="text-xs text-faint">
                          {new Date(rx.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                      <span className="rounded-full bg-brand-tint2 px-2.5 py-1 text-xs font-semibold capitalize text-accent">
                        {rx.status}
                      </span>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {rxItems.map((it) => (
                        <span
                          key={it.id}
                          className="rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-medium text-soft"
                        >
                          💊 {it.drugName} · {it.dosage}
                        </span>
                      ))}
                    </div>
                    <div className="mt-3 flex gap-2">
                      <Link
                        href={`/dashboard/find?rx=${rx.id}`}
                        className="rounded-lg bg-brand px-4 py-1.5 text-xs font-semibold text-white hover:bg-brand-strong"
                      >
                        Find at pharmacy
                      </Link>
                      <Link
                        href="/dashboard/reminders"
                        className="rounded-lg border border-line px-4 py-1.5 text-xs font-semibold text-soft hover:border-brand-line"
                      >
                        Set reminder
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right column */}
        <div className="space-y-6">
          {/* Quick actions */}
          <div className="rounded-2xl border border-line bg-surface p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-ink">Quick actions</h2>
            <div className="mt-4 space-y-2">
              <QuickAction href="/dashboard/find" icon="🔍" title="Find medication" sub="Compare pharmacies & prices" />
              <QuickAction href="/dashboard/appointments" icon="📅" title="Book appointment" sub="Schedule with a doctor" />
              <QuickAction href="/dashboard/reminders" icon="🔔" title="Log medication" sub="Track your intake" />
              <QuickAction href="/dashboard/orders" icon="📦" title="Order history" sub="View past orders" />
            </div>
          </div>

          {/* WhatsApp / USSD fallback */}
          <div className="rounded-2xl border border-line bg-surface p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-ink">Need help?</h2>
            <p className="mt-1 text-xs text-faint">
              No smartphone? No problem. Reach us via WhatsApp or USSD.
            </p>
            <div className="mt-3 space-y-2">
              <a
                href="https://wa.me/263771234567?text=Hello%20PULSE%2C%20I%20need%20help%20with%20my%20prescription"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-3 hover:bg-emerald-100"
              >
                <span className="text-xl">💬</span>
                <div>
                  <div className="text-sm font-semibold text-emerald-800">WhatsApp</div>
                  <div className="text-xs text-emerald-700">+263 77 123 4567</div>
                </div>
              </a>
              <div className="flex items-center gap-3 rounded-lg border border-line bg-surface2 p-3">
                <span className="text-xl">📱</span>
                <div>
                  <div className="text-sm font-semibold text-ink2">USSD</div>
                  <div className="font-mono text-xs text-soft">*401#</div>
                </div>
              </div>
            </div>
          </div>

          {/* Tip */}
          <div className="rounded-2xl bg-gradient-to-br from-[#26658c] to-[#023859] p-6 text-white shadow-sm">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#a7ebf2]">Tip</div>
            <div className="mt-2 text-sm">
              Comparing 3+ pharmacies typically saves patients{" "}
              <span className="font-bold">15–30%</span> on prescriptions.
            </div>
          </div>
        </div>
      </div>

      {/* Recent orders */}
      {recentOrders.length > 0 && (
        <div className="rounded-2xl border border-line bg-surface p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-ink">Recent orders</h2>
            <Link href="/dashboard/orders" className="text-sm font-semibold text-accent hover:text-accent">
              View all →
            </Link>
          </div>
          <div className="mt-4 divide-y divide-line2">
            {recentOrders.map((o) => (
              <div key={o.id} className="flex items-center justify-between py-3">
                <div>
                  <div className="text-sm font-semibold text-ink2">Order #{o.id}</div>
                  <div className="text-xs text-faint">
                    {o.fulfillmentType} · {o.paymentMethod} · {new Date(o.createdAt).toLocaleDateString()}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-ink">${Number(o.totalPrice).toFixed(2)}</div>
                  <span className="rounded-full bg-surface3 px-2 py-0.5 text-xs capitalize text-muted">
                    {o.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  accent,
  icon,
}: {
  label: string;
  value: string | number;
  accent: "teal" | "emerald" | "sky" | "violet";
  icon: string;
}) {
  const colors = {
    teal: "bg-brand-tint text-accent",
    emerald: "bg-emerald-50 text-emerald-700",
    sky: "bg-sky-50 text-sky-700",
    violet: "bg-violet-50 text-violet-700",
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

function QuickAction({ href, icon, title, sub }: { href: string; icon: string; title: string; sub: string }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 rounded-lg border border-line2 p-3 hover:border-brand-line hover:bg-brand-tint"
    >
      <span className="text-xl">{icon}</span>
      <div>
        <div className="text-sm font-semibold text-ink2">{title}</div>
        <div className="text-xs text-faint">{sub}</div>
      </div>
    </Link>
  );
}

function EmptyState({
  icon,
  title,
  body,
  action,
}: {
  icon: string;
  title: string;
  body: string;
  action?: { href: string; label: string };
}) {
  return (
    <div className="mt-4 rounded-xl border border-dashed border-line bg-surface2 py-10 text-center">
      <div className="text-3xl">{icon}</div>
      <div className="mt-2 text-sm font-semibold text-soft">{title}</div>
      <div className="mx-auto mt-1 max-w-sm text-xs text-faint">{body}</div>
      {action && (
        <Link
          href={action.href}
          className="mt-3 inline-block rounded-lg bg-brand px-4 py-2 text-xs font-semibold text-white"
        >
          {action.label}
        </Link>
      )}
    </div>
  );
}
