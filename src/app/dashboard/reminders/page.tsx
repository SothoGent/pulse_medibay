import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { db } from "@/db";
import { prescriptions, prescriptionItems, medicationLogs } from "@/db/schema";
import { and, eq, desc, ne, inArray } from "drizzle-orm";
import RemindersClient from "./RemindersClient";

export default async function RemindersPage() {
  const user = await requireUser();
  if (user.role !== "patient") redirect("/dashboard");

  const activeRx = await db
    .select()
    .from(prescriptions)
    .where(and(eq(prescriptions.patientId, user.id), ne(prescriptions.status, "expired")));

  const rxIds = activeRx.map((r) => r.id);
  const items = rxIds.length
    ? await db
        .select()
        .from(prescriptionItems)
        .where(inArray(prescriptionItems.prescriptionId, rxIds))
    : [];

  const logs = await db
    .select()
    .from(medicationLogs)
    .where(eq(medicationLogs.patientId, user.id))
    .orderBy(desc(medicationLogs.takenAt))
    .limit(20);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-ink">Medication log & reminders</h1>
        <p className="mt-1 text-sm text-muted">
          Log each dose so you (and your doctor) can track adherence over time.
        </p>
      </div>
      <RemindersClient
        items={items.map((it) => ({
          id: it.id,
          drugName: it.drugName,
          dosage: it.dosage,
          instructions: it.instructions,
        }))}
        logs={logs.map((l) => ({
          id: l.id,
          takenAt: l.takenAt.toISOString(),
          itemId: l.prescriptionItemId,
          notes: l.notes,
        }))}
      />
    </div>
  );
}
