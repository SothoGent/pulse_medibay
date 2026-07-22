import { redirect } from "next/navigation";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { db } from "@/db";
import { users, prescriptions } from "@/db/schema";
import { eq, sql } from "drizzle-orm";

export default async function PatientsPage() {
  const user = await requireUser();
  if (user.role !== "doctor") redirect("/dashboard");

  const rows = await db
    .select({
      id: users.id,
      fullName: users.fullName,
      email: users.email,
      phone: users.phone,
      allergies: users.allergies,
      medicalAidProvider: users.medicalAidProvider,
      medicalAidNumber: users.medicalAidNumber,
      rxCount: sql<number>`(select count(*) from ${prescriptions} where ${prescriptions.patientId} = ${users.id} and ${prescriptions.doctorId} = ${user.id})::int`,
    })
    .from(users)
    .where(eq(users.role, "patient"))
    .orderBy(users.fullName);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-ink">Patients</h1>
        <p className="mt-1 text-sm text-muted">
          Every patient in the network. Search by name, phone or email to write a new script.
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-surface2 text-xs font-semibold uppercase tracking-wider text-faint">
            <tr>
              <th className="px-4 py-3 text-left">Patient</th>
              <th className="px-4 py-3 text-left">Contact</th>
              <th className="px-4 py-3 text-left">Medical aid</th>
              <th className="px-4 py-3 text-left">Allergies</th>
              <th className="px-4 py-3 text-center">Scripts by you</th>
              <th className="px-4 py-3 text-right"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line2">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-sm text-faint">
                  No patients registered yet.
                </td>
              </tr>
            ) : (
              rows.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3 font-semibold text-ink2">{p.fullName}</td>
                  <td className="px-4 py-3 text-xs text-muted">
                    <div>{p.email}</div>
                    <div>{p.phone || "—"}</div>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted">
                    {p.medicalAidProvider ? (
                      <>
                        <div>{p.medicalAidProvider}</div>
                        <div className="text-faint">{p.medicalAidNumber}</div>
                      </>
                    ) : (
                      <span className="text-faint">None</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {p.allergies ? (
                      <span className="rounded bg-rose-50 px-2 py-0.5 text-rose-700">
                        ⚠ {p.allergies}
                      </span>
                    ) : (
                      <span className="text-faint">None</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-center font-semibold text-ink2">{p.rxCount}</td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href="/dashboard/prescribe"
                      className="rounded-md bg-brand px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-strong"
                    >
                      Prescribe
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
