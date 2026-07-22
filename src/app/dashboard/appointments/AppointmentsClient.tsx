"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Appt = {
  id: number;
  scheduledFor: string;
  reason: string | null;
  status: string;
  counterpartName: string;
};

type Doc = { id: number; fullName: string; specialization: string | null };

const TIME_SLOTS = ["09:00", "10:00", "11:00", "12:00", "14:00", "15:00", "16:00"];

export default function AppointmentsClient({
  role,
  appointments,
  doctors,
}: {
  role: string;
  appointments: Appt[];
  doctors: Doc[];
}) {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [doctorId, setDoctorId] = useState<number>(doctors[0]?.id ?? 0);
  const [date, setDate] = useState("");
  const [time, setTime] = useState(TIME_SLOTS[0]);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function book(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!doctorId) {
      setError("Please select a doctor.");
      return;
    }
    setBusy(true);
    const scheduledFor = new Date(`${date}T${time}:00`);
    const res = await fetch("/api/appointments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ doctorId, scheduledFor: scheduledFor.toISOString(), reason }),
    });
    setBusy(false);
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setError(j.error || "Could not book");
      return;
    }
    setShowForm(false);
    setDate("");
    setTime(TIME_SLOTS[0]);
    setReason("");
    router.refresh();
  }

  const upcoming = appointments.filter((a) => new Date(a.scheduledFor) >= new Date());
  const past = appointments.filter((a) => new Date(a.scheduledFor) < new Date());

  return (
    <div className="space-y-6">
      {role === "patient" && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted">
            Book a consultation with any registered doctor. You&apos;ll receive an e-prescription instantly after.
          </p>
          <button
            onClick={() => setShowForm((s) => !s)}
            className="shrink-0 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-strong"
          >
            {showForm ? "Cancel" : "+ Book appointment"}
          </button>
        </div>
      )}

      {showForm && (
        <form onSubmit={book} className="space-y-4 rounded-2xl border border-line bg-surface p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-ink">New appointment</h3>
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-faint">Doctor</label>
              <select
                value={doctorId}
                onChange={(e) => setDoctorId(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm focus:border-brand focus:outline-none"
              >
                {doctors.length === 0 ? (
                  <option value="">No doctors available</option>
                ) : (
                  doctors.map((d) => (
                    <option key={d.id} value={d.id}>
                      Dr. {d.fullName} {d.specialization ? `— ${d.specialization}` : ""}
                    </option>
                  ))
                )}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-faint">Date</label>
              <input
                type="date"
                required
                min={new Date().toISOString().slice(0, 10)}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm focus:border-brand focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-faint">Time</label>
              <select
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm focus:border-brand focus:outline-none"
              >
                {TIME_SLOTS.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-faint">Reason for visit</label>
            <input
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Follow-up for hypertension, new symptoms…"
              className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm focus:border-brand focus:outline-none"
            />
          </div>
          {error && <div className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</div>}
          <button
            type="submit"
            disabled={busy || !doctorId || !date}
            className="rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-strong disabled:opacity-50"
          >
            {busy ? "Booking…" : "Confirm booking"}
          </button>
        </form>
      )}

      {/* Upcoming */}
      <div>
        <h2 className="text-lg font-semibold text-ink">Upcoming</h2>
        {upcoming.length === 0 ? (
          <div className="mt-3 rounded-xl border border-dashed border-line bg-surface py-10 text-center">
            <div className="text-3xl">📅</div>
            <div className="mt-2 text-sm font-semibold text-soft">No upcoming appointments</div>
          </div>
        ) : (
          <div className="mt-3 space-y-3">
            {upcoming.map((a) => (
              <AppointmentCard key={a.id} a={a} role={role} />
            ))}
          </div>
        )}
      </div>

      {/* Past */}
      {past.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-ink">Past</h2>
          <div className="mt-3 space-y-3">
            {past.map((a) => (
              <AppointmentCard key={a.id} a={a} role={role} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function AppointmentCard({ a, role }: { a: Appt; role: string }) {
  const date = new Date(a.scheduledFor);
  return (
    <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-lg font-semibold text-ink">
            {role === "patient" ? `Dr. ${a.counterpartName}` : a.counterpartName}
          </div>
          <div className="text-sm text-faint">
            📅 {date.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })} ·{" "}
            {date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </div>
          {a.reason && <div className="mt-1 text-xs text-muted">Reason: {a.reason}</div>}
        </div>
        <span className="rounded-full bg-brand-tint2 px-2.5 py-1 text-xs font-semibold capitalize text-accent">
          {a.status}
        </span>
      </div>
    </div>
  );
}
