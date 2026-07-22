import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { db } from "@/db";
import { drugs, users } from "@/db/schema";
import { eq } from "drizzle-orm";
import PrescribeForm from "./PrescribeForm";

export default async function PrescribePage() {
  const user = await requireUser();
  if (user.role !== "doctor") redirect("/dashboard");

  const [allDrugs, patients] = await Promise.all([
    db.select().from(drugs).orderBy(drugs.name),
    db
      .select({
        id: users.id,
        fullName: users.fullName,
        email: users.email,
        phone: users.phone,
        allergies: users.allergies,
      })
      .from(users)
      .where(eq(users.role, "patient"))
      .orderBy(users.fullName),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-ink">Write a prescription</h1>
        <p className="mt-1 text-sm text-muted">
          Select a patient, search the drug database, and issue the e-prescription. It will
          appear in the patient&apos;s app instantly.
        </p>
      </div>
      <PrescribeForm drugs={allDrugs} patients={patients} />
    </div>
  );
}
