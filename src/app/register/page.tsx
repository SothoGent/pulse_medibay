import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import RegisterForm from "./RegisterForm";
import ThemeToggle from "@/components/ThemeToggle";

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string }>;
}) {
  const user = await getCurrentUser();
  if (user) redirect("/dashboard");
  const params = await searchParams;
  const initialRole =
    params.role === "doctor" || params.role === "pharmacy" ? params.role : "patient";

  return (
    <div className="relative flex min-h-screen">
      <div className="absolute right-4 top-4 z-50">
        <ThemeToggle />
      </div>
      <div className="hidden w-1/2 flex-col justify-between bg-gradient-to-br from-[#26658c] to-[#011c40] p-12 text-white lg:flex">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-surface/10">
            <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
              <path
                d="M2 12h4l2-6 3 12 2.5-9 1.5 4H22"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div>
            <div className="text-lg font-bold tracking-widest">PULSE</div>
            <div className="text-[10px] uppercase tracking-[0.2em] text-[#a7ebf2]">
              Centralized Medical Bay
            </div>
          </div>
        </Link>
        <div>
          <h2 className="text-4xl font-bold leading-tight">
            Join the centralized medical bay.
          </h2>
          <p className="mt-4 max-w-md text-teal-50">
            One account, three tailored experiences. Get set up in under two
            minutes — no paperwork.
          </p>
          <ul className="mt-8 space-y-3 text-sm">
            {[
              "Real-time pharmacy stock visibility",
              "Instant e-prescriptions with QR codes",
              "Auto-processed medical aid claims",
              "USSD + WhatsApp fallback support",
            ].map((f) => (
              <li key={f} className="flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-surface/20 text-xs">
                  ✓
                </span>
                {f}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-xs text-[#a7ebf2]/80">
          © {new Date().getFullYear()} PULSE Health · Zimbabwe
        </p>
      </div>

      <div className="flex w-full items-center justify-center p-8 lg:w-1/2">
        <div className="w-full max-w-lg">
          <Link
            href="/"
            className="mb-6 inline-flex items-center text-sm text-faint hover:text-accent lg:hidden"
          >
            ← Back
          </Link>
          <h1 className="text-3xl font-bold text-ink">Create account</h1>
          <p className="mt-2 text-sm text-muted">
            Choose your role to see the fields we&apos;ll need.
          </p>
          <div className="mt-6">
            <RegisterForm initialRole={initialRole} />
          </div>
          <p className="mt-6 text-sm text-muted">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-accent hover:text-accent">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
