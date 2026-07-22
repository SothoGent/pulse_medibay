import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import LoginForm from "./LoginForm";
import ThemeToggle from "@/components/ThemeToggle";

export default async function LoginPage() {
  const user = await getCurrentUser();
  if (user) redirect("/dashboard");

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
            Welcome back to your medical bay.
          </h2>
          <p className="mt-4 max-w-md text-teal-50">
            Sign in to manage your e-prescriptions, pharmacy inventory, or issue
            new scripts — all from one dashboard.
          </p>
        </div>
        <p className="text-xs text-[#a7ebf2]/80">
          © {new Date().getFullYear()} PULSE Health · Zimbabwe
        </p>
      </div>

      <div className="flex w-full items-center justify-center p-8 lg:w-1/2">
        <div className="w-full max-w-md">
          <Link
            href="/"
            className="mb-8 inline-flex items-center text-sm text-faint hover:text-accent lg:hidden"
          >
            ← Back
          </Link>
          <h1 className="text-3xl font-bold text-ink">Sign in</h1>
          <p className="mt-2 text-sm text-muted">
            Welcome back. Enter your credentials to continue.
          </p>
          <div className="mt-8">
            <LoginForm />
          </div>
          <p className="mt-6 text-sm text-muted">
            New to PULSE?{" "}
            <Link href="/register" className="font-semibold text-accent hover:text-accent">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
