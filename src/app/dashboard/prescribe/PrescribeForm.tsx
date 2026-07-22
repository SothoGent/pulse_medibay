"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { Drug } from "@/db/schema";

type PatientOption = {
  id: number;
  fullName: string;
  email: string;
  phone: string | null;
  allergies: string | null;
};

type Item = {
  drugId: number;
  drugName: string;
  dosage: string;
  quantity: number;
  instructions: string;
};

export default function PrescribeForm({
  drugs,
  patients,
}: {
  drugs: Drug[];
  patients: PatientOption[];
}) {
  const router = useRouter();
  const [patientQuery, setPatientQuery] = useState("");
  const [selectedPatient, setSelectedPatient] = useState<PatientOption | null>(null);
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState<Item[]>([]);
  const [drugQuery, setDrugQuery] = useState("");
  const [issuing, setIssuing] = useState(false);
  const [result, setResult] = useState<{ code: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const patientMatches = useMemo(() => {
    const q = patientQuery.toLowerCase().trim();
    if (!q) return patients.slice(0, 6);
    return patients
      .filter(
        (p) =>
          p.fullName.toLowerCase().includes(q) ||
          p.email.toLowerCase().includes(q) ||
          (p.phone || "").includes(q),
      )
      .slice(0, 6);
  }, [patientQuery, patients]);

  const drugMatches = useMemo(() => {
    const q = drugQuery.toLowerCase().trim();
    if (!q) return drugs.slice(0, 8);
    return drugs
      .filter(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          (d.category || "").toLowerCase().includes(q),
      )
      .slice(0, 8);
  }, [drugQuery, drugs]);

  function addDrug(d: Drug) {
    if (items.some((it) => it.drugId === d.id)) return;
    setItems((prev) => [
      ...prev,
      {
        drugId: d.id,
        drugName: `${d.name} ${d.strength ?? ""}`.trim(),
        dosage: "1 tablet × 3 daily",
        quantity: 21,
        instructions: "Take with water after meals",
      },
    ]);
    setDrugQuery("");
  }

  function updateItem(i: number, patch: Partial<Item>) {
    setItems((prev) => prev.map((it, idx) => (idx === i ? { ...it, ...patch } : it)));
  }

  function removeItem(i: number) {
    setItems((prev) => prev.filter((_, idx) => idx !== i));
  }

  async function submit() {
    if (!selectedPatient) {
      setError("Select a patient first.");
      return;
    }
    if (items.length === 0) {
      setError("Add at least one medication.");
      return;
    }
    setError(null);
    setIssuing(true);
    const res = await fetch("/api/prescriptions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ patientId: selectedPatient.id, notes, items }),
    });
    setIssuing(false);
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setError(j.error || "Failed to issue prescription.");
      return;
    }
    const j = await res.json();
    setResult({ code: j.code });
    setItems([]);
    setNotes("");
    router.refresh();
  }

  if (result) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center">
        <div className="text-4xl">✅</div>
        <div className="mt-3 text-lg font-bold text-emerald-800">Prescription issued</div>
        <div className="mt-1 text-sm text-emerald-700">
          Code <span className="font-mono font-bold">{result.code}</span> has been pushed to
          the patient&apos;s app.
        </div>
        <div className="mt-6 flex justify-center gap-3">
          <button
            onClick={() => setResult(null)}
            className="rounded-lg bg-brand px-5 py-2 text-sm font-semibold text-white hover:bg-brand-strong"
          >
            Write another
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <div className="rounded-2xl border border-line bg-surface p-6 shadow-sm">
          <h2 className="text-sm font-bold uppercase tracking-wider text-faint">
            1 · Select patient
          </h2>
          {selectedPatient ? (
            <div className="mt-3 flex items-center justify-between rounded-xl bg-brand-tint p-4">
              <div>
                <div className="text-sm font-semibold text-accent">
                  {selectedPatient.fullName}
                </div>
                <div className="text-xs text-accent">
                  {selectedPatient.email} · {selectedPatient.phone || "no phone"}
                </div>
                {selectedPatient.allergies && (
                  <div className="mt-1 text-xs font-semibold text-rose-600">
                    ⚠ Allergies: {selectedPatient.allergies}
                  </div>
                )}
              </div>
              <button
                onClick={() => setSelectedPatient(null)}
                className="text-xs font-semibold text-muted hover:text-ink"
              >
                Change
              </button>
            </div>
          ) : (
            <>
              <input
                type="text"
                value={patientQuery}
                onChange={(e) => setPatientQuery(e.target.value)}
                placeholder="Search patient by name, email, or phone..."
                className="mt-3 w-full rounded-lg border border-line px-4 py-2.5 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand-tint2"
              />
              <div className="mt-2 space-y-1">
                {patientMatches.length === 0 ? (
                  <div className="rounded-lg bg-surface2 py-3 text-center text-xs text-faint">
                    No matches
                  </div>
                ) : (
                  patientMatches.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => setSelectedPatient(p)}
                      className="flex w-full items-center justify-between rounded-lg border border-line2 bg-surface p-3 text-left hover:border-brand-line hover:bg-brand-tint"
                    >
                      <div>
                        <div className="text-sm font-semibold text-ink2">{p.fullName}</div>
                        <div className="text-xs text-faint">{p.email}</div>
                      </div>
                      <span className="text-xs text-accent">Select →</span>
                    </button>
                  ))
                )}
              </div>
            </>
          )}
        </div>

        <div className="rounded-2xl border border-line bg-surface p-6 shadow-sm">
          <h2 className="text-sm font-bold uppercase tracking-wider text-faint">
            2 · Add medications
          </h2>
          <input
            type="text"
            value={drugQuery}
            onChange={(e) => setDrugQuery(e.target.value)}
            placeholder="Search drug database..."
            className="mt-3 w-full rounded-lg border border-line px-4 py-2.5 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand-tint2"
          />
          {drugQuery && (
            <div className="mt-2 max-h-64 space-y-1 overflow-y-auto">
              {drugMatches.map((d) => (
                <button
                  key={d.id}
                  onClick={() => addDrug(d)}
                  className="flex w-full items-center justify-between rounded-lg border border-line2 p-3 text-left hover:border-brand-line hover:bg-brand-tint"
                >
                  <div>
                    <div className="text-sm font-semibold text-ink2">
                      {d.name} {d.strength}
                    </div>
                    <div className="text-xs text-faint">
                      {d.form} · {d.category}
                    </div>
                  </div>
                  <span className="text-xs text-accent">Add +</span>
                </button>
              ))}
            </div>
          )}

          {items.length > 0 && (
            <div className="mt-4 space-y-3">
              {items.map((it, i) => (
                <div key={i} className="rounded-xl border border-line2 bg-surface2 p-4">
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-semibold text-ink2">💊 {it.drugName}</div>
                    <button
                      onClick={() => removeItem(i)}
                      className="text-xs font-semibold text-rose-600 hover:text-rose-700"
                    >
                      Remove
                    </button>
                  </div>
                  <div className="mt-3 grid gap-3 md:grid-cols-3">
                    <div>
                      <label className="text-xs font-medium text-muted">Dosage</label>
                      <input
                        value={it.dosage}
                        onChange={(e) => updateItem(i, { dosage: e.target.value })}
                        className="mt-1 w-full rounded-md border border-line px-3 py-1.5 text-xs focus:border-brand focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-muted">Quantity</label>
                      <input
                        type="number"
                        min={1}
                        value={it.quantity}
                        onChange={(e) => updateItem(i, { quantity: parseInt(e.target.value) || 1 })}
                        className="mt-1 w-full rounded-md border border-line px-3 py-1.5 text-xs focus:border-brand focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-muted">Instructions</label>
                      <input
                        value={it.instructions}
                        onChange={(e) => updateItem(i, { instructions: e.target.value })}
                        className="mt-1 w-full rounded-md border border-line px-3 py-1.5 text-xs focus:border-brand focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-line bg-surface p-6 shadow-sm">
          <h2 className="text-sm font-bold uppercase tracking-wider text-faint">
            3 · Notes (optional)
          </h2>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            placeholder="Any additional notes for the patient or dispensing pharmacist..."
            className="mt-3 w-full rounded-lg border border-line px-4 py-2.5 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand-tint2"
          />
        </div>
      </div>

      <div className="lg:sticky lg:top-6 lg:h-fit">
        <div className="rounded-2xl border border-line bg-surface p-6 shadow-sm">
          <h2 className="text-sm font-bold uppercase tracking-wider text-faint">Summary</h2>
          <div className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-faint">Patient</span>
              <span className="font-semibold text-ink2">
                {selectedPatient?.fullName ?? "—"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-faint">Medications</span>
              <span className="font-semibold text-ink2">{items.length}</span>
            </div>
          </div>
          {error && (
            <div className="mt-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {error}
            </div>
          )}
          <button
            onClick={submit}
            disabled={issuing || !selectedPatient || items.length === 0}
            className="mt-4 w-full rounded-lg bg-brand py-3 text-sm font-semibold text-white shadow hover:bg-brand-strong disabled:cursor-not-allowed disabled:opacity-50"
          >
            {issuing ? "Issuing..." : "Issue e-prescription"}
          </button>
          <p className="mt-3 text-xs text-faint">
            Digitally signed. Pushed to patient instantly with unique QR code.
          </p>
        </div>
      </div>
    </div>
  );
}
