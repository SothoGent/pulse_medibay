"use client";

import { useMemo, useState } from "react";

type Row = {
  drugId: number;
  name: string;
  strength: string | null;
  form: string | null;
  category: string | null;
  stock: number;
  price: string;
  listed: boolean;
};

export default function InventoryClient({ rows }: { rows: Row[] }) {
  const [data, setData] = useState<Row[]>(rows);
  const [query, setQuery] = useState("");
  const [savingId, setSavingId] = useState<number | null>(null);
  const [tab, setTab] = useState<"listed" | "all">("listed");

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    let list = data;
    if (tab === "listed") list = list.filter((r) => r.listed);
    if (q)
      list = list.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          (r.category || "").toLowerCase().includes(q),
      );
    return list;
  }, [data, query, tab]);

  function update(drugId: number, patch: Partial<Row>) {
    setData((prev) => prev.map((r) => (r.drugId === drugId ? { ...r, ...patch } : r)));
  }

  async function save(row: Row) {
    setSavingId(row.drugId);
    const res = await fetch("/api/inventory", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ drugId: row.drugId, stock: row.stock, price: row.price }),
    });
    setSavingId(null);
    if (res.ok) update(row.drugId, { listed: true });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <button
            onClick={() => setTab("listed")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
              tab === "listed" ? "bg-brand text-white" : "bg-surface text-muted border border-line"
            }`}
          >
            My inventory
          </button>
          <button
            onClick={() => setTab("all")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
              tab === "all" ? "bg-brand text-white" : "bg-surface text-muted border border-line"
            }`}
          >
            Drug catalog
          </button>
        </div>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search drugs…"
          className="w-full max-w-xs rounded-lg border border-line px-3 py-2 text-sm focus:border-brand focus:outline-none"
        />
      </div>

      <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-surface2 text-xs font-semibold uppercase tracking-wider text-faint">
            <tr>
              <th className="px-4 py-3 text-left">Drug</th>
              <th className="px-4 py-3 text-left">Category</th>
              <th className="px-4 py-3 text-center">Stock</th>
              <th className="px-4 py-3 text-center">Price ($)</th>
              <th className="px-4 py-3 text-center">Status</th>
              <th className="px-4 py-3 text-right"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line2">
            {filtered.map((r) => (
              <tr key={r.drugId}>
                <td className="px-4 py-3">
                  <div className="font-semibold text-ink2">
                    {r.name} {r.strength}
                  </div>
                  <div className="text-xs text-faint">{r.form}</div>
                </td>
                <td className="px-4 py-3 text-xs text-muted">{r.category}</td>
                <td className="px-4 py-3 text-center">
                  <input
                    type="number"
                    min={0}
                    value={r.stock}
                    onChange={(e) => update(r.drugId, { stock: parseInt(e.target.value) || 0 })}
                    className="w-20 rounded-md border border-line px-2 py-1 text-center text-sm focus:border-brand focus:outline-none"
                  />
                </td>
                <td className="px-4 py-3 text-center">
                  <input
                    type="number"
                    step="0.01"
                    min={0}
                    value={r.price}
                    onChange={(e) => update(r.drugId, { price: e.target.value })}
                    className="w-24 rounded-md border border-line px-2 py-1 text-center text-sm focus:border-brand focus:outline-none"
                  />
                </td>
                <td className="px-4 py-3 text-center">
                  {r.stock === 0 ? (
                    <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[11px] font-semibold text-rose-700">
                      Out
                    </span>
                  ) : r.stock <= 5 ? (
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
                      Low
                    </span>
                  ) : (
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                      In stock
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    onClick={() => save(r)}
                    disabled={savingId === r.drugId}
                    className="rounded-md bg-brand px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-strong disabled:opacity-50"
                  >
                    {savingId === r.drugId ? "…" : "Save"}
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-sm text-faint">
                  No drugs match your filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
