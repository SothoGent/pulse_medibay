import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { db } from "@/db";
import { appointments, users } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import AppointmentsClient from "./AppointmentsClient";

export default async function AppointmentsPage() {
  const user = await requireUser();
  if (user.role === "pharmacy") redirect("/dashboard");

  const rows =
    user.role === "patient"
      ? await db
          .select({
            id: appointments.id,
            scheduledFor: appointments.scheduledFor,
            reason: appointments.reason,
            status: appointments.status,
            counterpartName: users.fullName,
          })
          .from(appointments)
          .innerJoin(users, eq(appointments.doctorId, users.id))
          .where(eq(appointments.patientId, user.id))
          .orderBy(desc(appointments.scheduledFor))
      : await db
          .select({
            id: appointments.id,
            scheduledFor: appointments.scheduledFor,
            reason: appointments.reason,
            status: appointments.status,
            counterpartName: users.fullName,
          })
          .from(appointments)
          .innerJoin(users, eq(appointments.patientId, users.id))
          .where(eq(appointments.doctorId, user.id))
          .orderBy(desc(appointments.scheduledFor));

  const doctors =
    user.role === "patient"
      ? await db
          .select({
            id: users.id,
            fullName: users.fullName,
            specialization: users.specialization,
          })
          .from(users)
          .where(eq(users.role, "doctor"))
      : [];

  const list = rows.map((r) => ({
    id: r.id,
    scheduledFor: r.scheduledFor.toISOString(),
    reason: r.reason,
    status: r.status,
    counterpartName: r.counterpartName,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-ink">Appointments</h1>
        <p className="mt-1 text-sm text-muted">
          {user.role === "patient"
            ? "Book and track consultations with your doctors."
            : "Manage your upcoming and past appointments."}
        </p>
      </div>
      <AppointmentsClient role={user.role} appointments={list} doctors={doctors} />
    </div>
  );
}
