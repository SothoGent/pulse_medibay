"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function LogoutButton({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    setLoading(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  if (compact) {
    return (
      <button
        onClick={handleLogout}
        disabled={loading}
        className="rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-muted hover:bg-surface2"
      >
        Sign out
      </button>
    );
  }

  return (
    <button
      onClick={handleLogout}
      disabled={loading}
      className="mt-3 w-full rounded-lg border border-line py-2 text-xs font-semibold text-muted hover:bg-surface2"
    >
      {loading ? "Signing out..." : "Sign out"}
    </button>
  );
}
