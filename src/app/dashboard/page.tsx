import { requireUser } from "@/lib/auth";
import PatientHome from "./_views/PatientHome";
import DoctorHome from "./_views/DoctorHome";
import PharmacyHome from "./_views/PharmacyHome";

export default async function DashboardHome() {
  const user = await requireUser();
  if (user.role === "patient") return <PatientHome user={user} />;
  if (user.role === "doctor") return <DoctorHome user={user} />;
  return <PharmacyHome user={user} />;
}
