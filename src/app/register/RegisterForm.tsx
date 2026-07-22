"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Role = "patient" | "doctor" | "pharmacy";

export default function RegisterForm({ initialRole }: { initialRole: Role }) {
  const router = useRouter();
  const [role, setRole] = useState<Role>(initialRole);
  const [form, setForm] = useState<Record<string, string>>({
    email: "",
    password: "",
    fullName: "",
    phone: "",
    medicalAidProvider: "",
    medicalAidNumber: "",
    allergies: "",
    specialization: "",
    licenseNumber: "",
    pharmacyName: "",
    pharmacyAddress: "",
    pharmacyCity: "Harare",
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function update(k: string, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, role }),
    });
    setLoading(false);
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setError(j.error || "Registration failed");
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-soft">
          I am a
        </label>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {(["patient", "doctor", "pharmacy"] as Role[]).map((r) => (
            <button
              type="button"
              key={r}
              onClick={() => setRole(r)}
              className={`rounded-lg border px-3 py-2.5 text-sm font-semibold capitalize transition ${
                role === r
                  ? "border-brand bg-brand-tint text-accent"
                  : "border-line bg-surface text-muted hover:border-line"
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Full name" required value={form.fullName} onChange={(v) => update("fullName", v)} />
        <Field label="Phone" value={form.phone} onChange={(v) => update("phone", v)} placeholder="+263 77…" />
      </div>
      <Field label="Email" type="email" required value={form.email} onChange={(v) => update("email", v)} />
      <Field label="Password" type="password" required value={form.password} onChange={(v) => update("password", v)} />

      {role === "patient" && (
        <div className="space-y-3 rounded-lg border border-line2 bg-surface2 p-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-faint">
            Patient details
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field
              label="Medical aid provider"
              value={form.medicalAidProvider}
              onChange={(v) => update("medicalAidProvider", v)}
              placeholder="CIMAS, PSMAS…"
            />
            <Field
              label="Membership number"
              value={form.medicalAidNumber}
              onChange={(v) => update("medicalAidNumber", v)}
            />
          </div>
          <Field
            label="Allergies (optional)"
            value={form.allergies}
            onChange={(v) => update("allergies", v)}
            placeholder="e.g. Penicillin"
          />
        </div>
      )}

      {role === "doctor" && (
        <div className="space-y-3 rounded-lg border border-line2 bg-surface2 p-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-faint">
            Doctor details
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field
              label="Specialization"
              value={form.specialization}
              onChange={(v) => update("specialization", v)}
              placeholder="General Practice"
            />
            <Field
              label="License number"
              value={form.licenseNumber}
              onChange={(v) => update("licenseNumber", v)}
              placeholder="MCZ-XXXX"
            />
          </div>
        </div>
      )}

      {role === "pharmacy" && (
        <div className="space-y-3 rounded-lg border border-line2 bg-surface2 p-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-faint">
            Pharmacy details
          </div>
          <Field
            label="Pharmacy name"
            required
            value={form.pharmacyName}
            onChange={(v) => update("pharmacyName", v)}
          />
          <Field
            label="Address"
            value={form.pharmacyAddress}
            onChange={(v) => update("pharmacyAddress", v)}
            placeholder="123 Main St"
          />
          <div>
            <label className="block text-sm font-medium text-soft">City</label>
            <select
              value={form.pharmacyCity}
              onChange={(e) => update("pharmacyCity", e.target.value)}
              className="mt-1 w-full rounded-lg border border-line px-4 py-2.5 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand-tint2"
            >
              <option>Harare</option>
              <option>Bulawayo</option>
              <option>Gweru</option>
              <option>Kwekwe</option>
              <option>Mutare</option>
              <option>Masvingo</option>
            </select>
          </div>
        </div>
      )}

      {error && (
        <div className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {error}
        </div>
      )}
      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-lg bg-brand py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-strong disabled:opacity-60"
      >
        {loading ? "Creating account..." : "Create account"}
      </button>
    </form>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  required = false,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  required?: boolean;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-soft">{label}</label>
      <input
        type={type}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="mt-1 w-full rounded-lg border border-line px-4 py-2.5 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand-tint2"
      />
    </div>
  );
}
