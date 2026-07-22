"use client";

import { useRouter } from "next/navigation";
import { useState, useMemo } from "react";

type Item = { id: number; drugName: string; dosage: string; instructions: string | null };
type Log = { id: number; takenAt: string; itemId: number; notes: string | null };

export default function RemindersClient({
  items,
  logs,
}: {
  items: Item[];
  logs: Log[];
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<number | null>(null);
  const [filter, setFilter] = useState<"today" | "week" | "all">("today");

  const todayStr = new Date().toISOString().slice(0, 10);
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

  const filteredLogs = useMemo(() => {
    return logs.filter((l) => {
      if (filter === "today") return l.takenAt.slice(0, 10) === todayStr;
      if (filter === "week") return l.takenAt >= weekAgo;
      return true;
    });
  }, [logs, filter, todayStr, weekAgo]);

  // Group logs by date
  const grouped = useMemo(() => {
    const map = new Map<string, Log[]>();
    for (const l of filteredLogs) {
      const key = l.takenAt.slice(0, 10);
      const arr = map.get(key) ?? [];
      arr.push(l);
      map.set(key, arr);
    }
    return Array.from(map.entries()).sort((a, b) => b[0].localeCompare(a[0]));
  }, [filteredLogs]);

  const itemMap = new Map(items.map((i) => [i.id, i]));

  // Today's adherence progress
  const todayLogs = logs.filter((l) => l.takenAt.slice(0, 10) === todayStr);
  const progress = items.length > 0 ? Math.round((todayLogs.length / items.length) * 100) : 0;

  async function log(itemId: number) {
    setBusy(itemId);
    await fetch("/api/medication-logs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prescriptionItemId: itemId }),
    });
    setBusy(null);
    router.refresh();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Left — active meds + log button */}
      <div className="space-y-4 lg:col-span-2">
        <div className="rounded-2xl border border-line bg-surface p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-ink">Today&apos;s medications</h2>
            <div className="flex items-center gap-2">
              <span className="text-xs text-faint">{todayLogs.length}/{items.length} taken</span>
              <div className="h-2 w-24 overflow-hidden rounded-full bg-surface3">
                <div
                  className="h-full rounded-full bg-brand-tint0 transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>

          {items.length === 0 ? (
            <p className="mt-4 text-sm text-faint">No active medications to track.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {items.map((it) => {
                const takenToday = todayLogs.some((l) => l.itemId === it.id);
                return (
                  <div
                    key={it.id}
                    className={`rounded-xl border p-4 transition ${
                      takenToday ? "border-emerald-200 bg-emerald-50" : "border-line2 bg-surface2"
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-lg">{takenToday ? "✅" : "💊"}</span>
                          <div>
                            <div className="text-sm font-semibold text-ink">{it.drugName}</div>
                            <div className="text-xs text-muted">{it.dosage}</div>
                          </div>
                        </div>
                        {it.instructions && (
                          <div className="mt-1 text-xs italic text-faint">{it.instructions}</div>
                        )}
                      </div>
                      <button
                        onClick={() => log(it.id)}
                        disabled={busy === it.id || takenToday}
                        className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
                          takenToday
                            ? "bg-emerald-200 text-emerald-800 cursor-default"
                            : "bg-brand text-white hover:bg-brand-strong disabled:opacity-50"
                        }`}
                      >
                        {takenToday ? "Taken ✓" : busy === it.id ? "…" : "I took it"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* History */}
        <div className="rounded-2xl border border-line bg-surface p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-ink">Medication history</h2>
            <div className="flex gap-1">
              {(["today", "week", "all"] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold capitalize ${
                    filter === f ? "bg-brand text-white" : "bg-surface3 text-muted hover:bg-surface3"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {grouped.length === 0 ? (
            <p className="mt-4 text-sm text-faint">No doses logged in this period.</p>
          ) : (
            <div className="mt-4 space-y-4">
              {grouped.map(([date, dayLogs]) => (
                <div key={date}>
                  <div className="text-xs font-semibold uppercase tracking-wider text-faint">
                    {formatDateLabel(date)}
                  </div>
                  <div className="mt-2 space-y-1.5">
                    {dayLogs.map((l) => {
                      const it = itemMap.get(l.itemId);
                      return (
                        <div key={l.id} className="flex items-center justify-between rounded-lg bg-surface2 px-3 py-2">
                          <div className="flex items-center gap-2">
                            <span className="text-sm">✓</span>
                            <div>
                              <div className="text-sm font-medium text-ink2">
                                {it?.drugName || "Medication"}
                              </div>
                              {it && <div className="text-xs text-faint">{it.dosage}</div>}
                            </div>
                          </div>
                          <div className="text-xs text-faint">
                            {new Date(l.takenAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right column — adherence + tips */}
      <div className="space-y-4">
        <div className="rounded-2xl border border-line bg-surface p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-ink">Adherence</h2>
          <div className="mt-4 flex items-center justify-center">
            <div className="relative h-32 w-32">
              <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="42" fill="none" stroke="#f1f5f9" strokeWidth="10" />
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  fill="none"
                  stroke={progress >= 80 ? "#0d9488" : progress >= 50 ? "#f59e0b" : "#dc2626"}
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={`${progress * 2.64} 264`}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-2xl font-bold text-ink">{progress}%</span>
              </div>
            </div>
          </div>
          <p className="mt-3 text-center text-xs text-faint">
            {progress >= 80
              ? "Great job! Keep it up."
              : progress >= 50
                ? "You're doing okay — try to stay consistent."
                : "Try to take your medications on time."}
          </p>
        </div>

        <div className="rounded-2xl bg-gradient-to-br from-[#26658c] to-[#023859] p-6 text-white shadow-sm">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#a7ebf2]">Reminder</div>
          <div className="mt-2 text-sm">
            Set a daily reminder so you never miss a dose. We&apos;ll send you a push notification.
          </div>
          <button className="mt-3 rounded-lg bg-surface px-4 py-2 text-xs font-semibold text-accent hover:bg-brand-tint">
            Enable notifications
          </button>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-6 shadow-sm">
          <h2 className="text-sm font-semibold text-ink">💡 Tips</h2>
          <ul className="mt-3 space-y-2 text-xs text-muted">
            <li className="flex gap-2"><span>•</span>Take meds at the same time each day</li>
            <li className="flex gap-2"><span>•</span>Use a pill organiser for multiple meds</li>
            <li className="flex gap-2"><span>•</span>Set phone alarms as backup</li>
            <li className="flex gap-2"><span>•</span>Contact your doctor if you miss a dose</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

function formatDateLabel(dateStr: string): string {
  const date = new Date(dateStr + "T00:00:00");
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.round((today.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
  if (diff === 0) return "Today";
  if (diff === 1) return "Yesterday";
  return date.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
}
