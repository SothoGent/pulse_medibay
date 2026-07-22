"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type Order = {
  id: number;
  status: string;
  total: number;
  copay: number | null;
  claim: number | null;
  fulfillmentType: string;
  paymentMethod: string;
  createdAt: string;
  items: { drugName: string; qty: number; price: number }[];
  patientName: string;
  patientPhone: string | null;
  rxCode: string;
};

const STATUS_FLOW = ["pending", "in_progress", "ready", "dispensed"] as const;

export default function QueueRow({ order }: { order: Order }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const idx = STATUS_FLOW.indexOf(order.status as (typeof STATUS_FLOW)[number]);
  const nextStatus = idx >= 0 && idx < STATUS_FLOW.length - 1 ? STATUS_FLOW[idx + 1] : null;

  async function advance() {
    if (!nextStatus) return;
    setBusy(true);
    const res = await fetch(`/api/orders/${order.id}/status`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    setBusy(false);
    if (res.ok) router.refresh();
  }

  return (
    <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-faint">
            Order #{order.id} · {order.rxCode}
          </div>
          <div className="mt-0.5 text-lg font-semibold text-ink">{order.patientName}</div>
          <div className="text-xs text-faint">
            {new Date(order.createdAt).toLocaleString()} · {order.fulfillmentType} · {order.paymentMethod}
            {order.patientPhone && ` · ${order.patientPhone}`}
          </div>
        </div>
        <div className="text-right">
          <div className="text-xl font-bold text-ink">${order.total.toFixed(2)}</div>
          {order.claim && order.claim > 0 && (
            <div className="text-xs text-faint">
              Aid: ${order.claim.toFixed(2)} · Copay: ${(order.copay ?? 0).toFixed(2)}
            </div>
          )}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {order.items.map((it, i) => (
          <span key={i} className="rounded-lg bg-surface2 px-3 py-1 text-xs text-soft">
            💊 {it.drugName} × {it.qty}
          </span>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1">
          {STATUS_FLOW.map((s, i) => (
            <div key={s} className="flex items-center gap-1">
              <div
                className={`flex h-6 items-center gap-1 rounded-full px-2 text-[10px] font-semibold uppercase ${
                  i <= idx
                    ? "bg-brand text-white"
                    : "bg-surface3 text-faint"
                }`}
              >
                {i < idx ? "✓" : i + 1} {s.replace("_", " ")}
              </div>
              {i < STATUS_FLOW.length - 1 && <div className="h-px w-3 bg-surface3" />}
            </div>
          ))}
        </div>
        {nextStatus && (
          <button
            onClick={advance}
            disabled={busy}
            className="rounded-lg bg-brand px-4 py-2 text-xs font-semibold text-white shadow hover:bg-brand-strong disabled:opacity-50"
          >
            {busy ? "…" : `Mark ${nextStatus.replace("_", " ")}`}
          </button>
        )}
      </div>
    </div>
  );
}
