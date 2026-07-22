import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { db } from "@/db";
import { prescriptions, prescriptionItems } from "@/db/schema";
import { eq, and, desc, ne } from "drizzle-orm";
import FindClient from "./FindClient";

export default async function FindPage({
  searchParams,
}: {
  searchParams: Promise<{ rx?: string }>;
}) {
  const user = await requireUser();
  if (user.role !== "patient") redirect("/dashboard");

  const params = await searchParams;
  const activeRx = await db
    .select()
    .from(prescriptions)
    .where(and(eq(prescriptions.patientId, user.id), ne(prescriptions.status, "expired")))
    .orderBy(desc(prescriptions.createdAt));

  const rxIds = activeRx.map((r) => r.id);
  const items = rxIds.length
    ? await db.select().from(prescriptionItems)
    : [];
  const itemsByRx = new Map<number, typeof items>();
  for (const it of items) {
    if (!rxIds.includes(it.prescriptionId)) continue;
    const arr = itemsByRx.get(it.prescriptionId) ?? [];
    arr.push(it);
    itemsByRx.set(it.prescriptionId, arr);
  }

  const prescriptionsPayload = activeRx.map((rx) => ({
    id: rx.id,
    code: rx.code,
    items: (itemsByRx.get(rx.id) ?? []).map((it) => ({
      id: it.id,
      drugId: it.drugId,
      drugName: it.drugName,
      dosage: it.dosage,
      quantity: it.quantity,
    })),
  }));

  const preselect = params.rx ? Number(params.rx) : prescriptionsPayload[0]?.id ?? null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-ink">Find medication</h1>
        <p className="mt-1 text-sm text-muted">
          Compare live stock and prices across nearby pharmacies. Reserve to collect or
          request delivery.
        </p>
      </div>
      <FindClient
        prescriptions={prescriptionsPayload}
        initialRxId={preselect}
        medicalAidProvider={user.medicalAidProvider}
      />
    </div>
  );
}
