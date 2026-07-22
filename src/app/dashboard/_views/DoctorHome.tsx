import Link from "next/link";
import { db } from "@/db";
import { prescriptions, users, appointments } from "@/db/schema";
import { eq, desc, and, gte } from "drizzle-orm";
import type { User } from "@/db/schema";

export default async function DoctorHome({ user }: { user: User }) {
  const recentRx = await db
    .select({
      id: prescriptions.id,
      code: prescriptions.code,
      status: prescriptions.status,
      createdAt: prescriptions.createdAt,
      patientName: users.fullName,
    })
    .from(prescriptions)
    .innerJoin(users, eq(prescriptions.patientId, users.id))
    .where(eq(prescriptions.doctorId, user.id))
    .orderBy(desc(prescriptions.createdAt))
    .limit(6);

  const upcoming = await db
    .select({
      id: appointments.id,
      scheduledFor: appointments.scheduledFor,
      reason: appointments.reason,
      status: appointments.status,
      patientName: users.fullName,
    })
    .from(appointments)
    .innerJoin(users, eq(appointments.patientId, users.id))
    .where(and(eq(appointments.doctorId, user.id), gte(appointments.scheduledFor, new Date())))
    .orderBy(appointments.scheduledFor)
    .limit(5);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-ink">
            Good day, Dr. {user.fullName.split(" ").pop()} 👨‍⚕️
          </h1>
          <p className="mt-1 text-sm text-muted">
            {user.specialization || "General Practice"} · License {user.licenseNumber || "—"}
          </p>
        </div>
        <Link
          href="/dashboard/prescribe"
          className="rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white shadow hover:bg-brand-strong"
        >
          + Write prescription
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard label="Scripts issued" value={recentRx.length} icon="📝" />
        <StatCard label="Upcoming appointments" value={upcoming.length} icon="📅" />
        <StatCard label="Active status" value="Available" icon="🟢" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-line bg-surface p-6 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-ink">Recent prescriptions</h2>
            <Link href="/dashboard/prescriptions" className="text-sm font-semibold text-accent hover:text-accent">
              View all →
            </Link>
          </div>
          {recentRx.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-line bg-surface2 py-10 text-center">
              <div className="text-3xl">📝</div>
              <div className="mt-2 text-sm font-semibold text-soft">No prescriptions issued yet</div>
              <Link
                href="/dashboard/prescribe"
                className="mt-3 inline-block rounded-lg bg-brand px-4 py-2 text-xs font-semibold text-white"
              >
                Write your first script
              </Link>
            </div>
          ) : (
            <div className="mt-4 divide-y divide-line2">
              {recentRx.map((r) => (
                <div key={r.id} className="flex items-center justify-between py-3">
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-faint">
                      {r.code}
                    </div>
                    <div className="text-sm font-semibold text-ink2">{r.patientName}</div>
                    <div className="text-xs text-faint">
                      {new Date(r.createdAt).toLocaleString()}
                    </div>
                  </div>
                  <span className="rounded-full bg-brand-tint2 px-2.5 py-1 text-xs font-semibold capitalize text-accent">
                    {r.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-line bg-surface p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-ink">Upcoming appointments</h2>
          {upcoming.length === 0 ? (
            <p className="mt-4 text-sm text-faint">No upcoming appointments.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {upcoming.map((a) => (
                <div key={a.id} className="rounded-lg border border-line2 bg-surface2 p-3">
                  <div className="text-sm font-semibold text-ink2">{a.patientName}</div>
                  <div className="text-xs text-faint">
                    {new Date(a.scheduledFor).toLocaleString()}
                  </div>
                  {a.reason && <div className="mt-1 text-xs text-muted">{a.reason}</div>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon }: { label: string; value: string | number; icon: string }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <div className="text-sm text-faint">{label}</div>
          <div className="mt-1 text-2xl font-bold text-ink">{value}</div>
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-tint text-lg text-accent">
          {icon}
        </div>
      </div>
    </div>
  );
}
