import { redirect } from "next/navigation";
import Link from "next/link";
import type { ReactNode } from "react";
import { getCurrentUser } from "@/lib/auth";
import LogoutButton from "./LogoutButton";
import ThemeToggle from "@/components/ThemeToggle";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const roleLabel =
    user.role === "patient"
      ? "Patient Portal"
      : user.role === "doctor"
        ? "Doctor Portal"
        : "Pharmacy Fulfilment Hub";

  const nav = getNavForRole(user.role);
  const displayName =
    user.role === "pharmacy" && user.pharmacyName ? user.pharmacyName : user.fullName;

  return (
    <div className="min-h-screen bg-surface2">
      <aside className="fixed left-0 top-0 z-30 hidden h-screen w-64 flex-col border-r border-line bg-surface lg:flex">
        <Link href="/dashboard" className="flex items-center gap-2 border-b border-line2 px-6 py-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-[#26658c] to-[#023859] text-white">
            <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
              <path d="M2 12h4l2-6 3 12 2.5-9 1.5 4H22" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            </svg>
          </div>
          <div className="leading-tight">
            <div className="text-sm font-bold tracking-widest text-accent">PULSE</div>
            <div className="text-[10px] font-medium uppercase tracking-[0.15em] text-faint">
              {roleLabel}
            </div>
          </div>
        </Link>
        <nav className="flex flex-1 flex-col gap-1 px-3 py-4">
          {nav.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-soft transition hover:bg-brand-tint hover:text-accent"
            >
              <span className="text-lg">{n.icon}</span>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="border-t border-line2 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-tint2 text-sm font-semibold text-accent">
              {displayName.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold text-ink2">{displayName}</div>
              <div className="truncate text-xs text-faint capitalize">{user.role}</div>
            </div>
            <ThemeToggle />
          </div>
          <LogoutButton />
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-line bg-surface px-4 py-3 lg:hidden">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#26658c] to-[#023859] text-white">
            <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4">
              <path d="M2 12h4l2-6 3 12 2.5-9 1.5 4H22" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            </svg>
          </div>
          <span className="text-sm font-bold tracking-widest text-accent">PULSE</span>
        </Link>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <LogoutButton compact />
        </div>
      </header>

      {/* Mobile nav */}
      <div className="sticky top-[57px] z-10 flex gap-1 overflow-x-auto border-b border-line bg-surface px-4 py-2 lg:hidden">
        {nav.map((n) => (
          <Link
            key={n.href}
            href={n.href}
            className="whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium text-soft hover:bg-brand-tint hover:text-accent"
          >
            {n.icon} {n.label}
          </Link>
        ))}
      </div>

      <main className="lg:ml-64">
        <div className="mx-auto max-w-6xl px-4 py-8 md:px-8">{children}</div>
      </main>
    </div>
  );
}

function getNavForRole(role: string) {
  if (role === "patient") {
    return [
      { href: "/dashboard", icon: "🏠", label: "Dashboard" },
      { href: "/dashboard/prescriptions", icon: "📋", label: "Prescriptions" },
      { href: "/dashboard/find", icon: "🔍", label: "Find medication" },
      { href: "/dashboard/orders", icon: "📦", label: "Orders" },
      { href: "/dashboard/appointments", icon: "📅", label: "Appointments" },
      { href: "/dashboard/reminders", icon: "🔔", label: "Med log" },
    ];
  }
  if (role === "doctor") {
    return [
      { href: "/dashboard", icon: "🏠", label: "Dashboard" },
      { href: "/dashboard/prescribe", icon: "📝", label: "New prescription" },
      { href: "/dashboard/patients", icon: "👥", label: "Patients" },
      { href: "/dashboard/prescriptions", icon: "📋", label: "Issued scripts" },
      { href: "/dashboard/appointments", icon: "📅", label: "Appointments" },
    ];
  }
  // pharmacy
  return [
    { href: "/dashboard", icon: "🏠", label: "Dashboard" },
    { href: "/dashboard/queue", icon: "📥", label: "Fulfilment queue" },
    { href: "/dashboard/inventory", icon: "💊", label: "Inventory" },
    { href: "/dashboard/orders", icon: "📦", label: "Orders" },
  ];
}
