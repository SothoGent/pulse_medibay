"use client";

import { useEffect, useState, useMemo, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import L from "leaflet";

type RxItem = {
  id: number;
  drugId: number;
  drugName: string;
  dosage: string;
  quantity: number;
};
type Rx = { id: number; code: string; items: RxItem[] };

type PharmacyOffer = {
  pharmacyId: number;
  pharmacyName: string;
  city: string | null;
  address: string | null;
  lat: number | null;
  lng: number | null;
  distanceKm: number | null;
  items: {
    drugId: number;
    drugName: string;
    price: number;
    stock: number;
    subtotal: number;
  }[];
  total: number;
  allInStock: boolean;
};

// Harare city centre — used as the patient's reference point
const PATIENT_HOME: [number, number] = [-17.8252, 31.0335];

export default function FindClient({
  prescriptions,
  initialRxId,
  medicalAidProvider,
}: {
  prescriptions: Rx[];
  initialRxId: number | null;
  medicalAidProvider: string | null;
}) {
  const router = useRouter();
  const [rxId, setRxId] = useState<number | null>(initialRxId);
  const [offers, setOffers] = useState<PharmacyOffer[]>([]);
  const [loading, setLoading] = useState(false);
  const [ordering, setOrdering] = useState<number | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [fulfillment, setFulfillment] = useState<"collect" | "deliver">("collect");
  const [payment, setPayment] = useState("ecocash");
  const [sortBy, setSortBy] = useState<"price" | "distance">("price");
  const [view, setView] = useState<"map" | "list">("map");
  const [selectedPharmacy, setSelectedPharmacy] = useState<number | null>(null);

  // Leaflet refs
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.LayerGroup | null>(null);

  const selectedRx = useMemo(
    () => prescriptions.find((r) => r.id === rxId) || null,
    [rxId, prescriptions],
  );

  useEffect(() => {
    if (!rxId) return;
    setLoading(true);
    setMessage(null);
    fetch(`/api/pharmacies/offers?rxId=${rxId}`)
      .then((r) => r.json())
      .then((j) => setOffers(j.offers || []))
      .finally(() => setLoading(false));
  }, [rxId]);

  const sortedOffers = useMemo(() => {
    const list = [...offers];
    if (sortBy === "price") list.sort((a, b) => a.total - b.total);
    else list.sort((a, b) => (a.distanceKm ?? 999) - (b.distanceKm ?? 999));
    return list;
  }, [offers, sortBy]);

  // Initialise Leaflet map
  useEffect(() => {
    if (view !== "map" || !mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: PATIENT_HOME,
      zoom: 13,
      zoomControl: true,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://openstreetmap.org">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(map);

    // Patient home marker (blue)
    const homeIcon = L.divIcon({
      className: "custom-marker",
      html: `<div style="background:#0d9488;color:white;border-radius:50%;width:32px;height:32px;display:flex;align-items:center;justify-content:center;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.3);font-size:14px;">📍</div>`,
      iconSize: [32, 32],
      iconAnchor: [16, 16],
    });
    L.marker(PATIENT_HOME, { icon: homeIcon })
      .addTo(map)
      .bindPopup("<b>Your location</b><br/>Harare, Zimbabwe");

    markersRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    // Force a resize after mount to fix tile rendering
    setTimeout(() => map.invalidateSize(), 200);

    return () => {
      map.remove();
      mapRef.current = null;
      markersRef.current = null;
    };
  }, [view]);

  // Update pharmacy markers whenever offers change
  useEffect(() => {
    const map = mapRef.current;
    const markers = markersRef.current;
    if (!map || !markers) return;

    markers.clearLayers();

    const bounds = L.latLngBounds([PATIENT_HOME, PATIENT_HOME]);

    offers.forEach((o, idx) => {
      if (o.lat == null || o.lng == null) return;
      const pos: [number, number] = [o.lat, o.lng];
      bounds.extend(pos);

      const isBest = sortBy === "price" && idx === 0;
      const color = o.allInStock ? (isBest ? "#0d9488" : "#059669") : "#dc2626";
      const icon = L.divIcon({
        className: "custom-marker",
        html: `<div style="background:${color};color:white;border-radius:50% 50% 50% 0;transform:rotate(-45deg);width:28px;height:28px;display:flex;align-items:center;justify-content:center;border:2px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.3);"><span style="transform:rotate(45deg);font-size:12px;">💊</span></div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 28],
      });

      const m = L.marker(pos, { icon }).addTo(markers);
      m.bindPopup(`
        <div style="min-width:180px;font-family:system-ui;">
          <div style="font-weight:700;font-size:14px;color:#0f172a;">${o.pharmacyName}</div>
          <div style="font-size:12px;color:#64748b;margin-top:2px;">${o.address || ""}${o.city ? ", " + o.city : ""}</div>
          <div style="margin-top:6px;font-size:12px;">
            <b>Distance:</b> ${o.distanceKm !== null ? o.distanceKm.toFixed(1) + " km" : "—"}<br/>
            <b>Total:</b> <span style="color:#0d9488;font-weight:700;">$${o.total.toFixed(2)}</span><br/>
            <b>Stock:</b> ${o.allInStock ? "✅ All in stock" : "⚠️ Partial"}
          </div>
          <div style="margin-top:6px;display:flex;flex-wrap:wrap;gap:4px;">
            ${o.items.map((it) => `<span style="background:#f1f5f9;padding:2px 6px;border-radius:4px;font-size:10px;">${it.drugName}</span>`).join("")}
          </div>
        </div>
      `);

      m.on("click", () => setSelectedPharmacy(o.pharmacyId));
    });

    // Fit bounds if we have pharmacy markers
    if (offers.some((o) => o.lat != null)) {
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 });
    }
  }, [offers, sortBy]);

  // Pan to selected pharmacy
  useEffect(() => {
    if (!selectedPharmacy || !mapRef.current) return;
    const offer = offers.find((o) => o.pharmacyId === selectedPharmacy);
    if (offer?.lat != null && offer?.lng != null) {
      mapRef.current.setView([offer.lat, offer.lng], 15, { animate: true });
    }
  }, [selectedPharmacy, offers]);

  async function reserve(offer: PharmacyOffer) {
    if (!rxId) return;
    setOrdering(offer.pharmacyId);
    setMessage(null);
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prescriptionId: rxId,
        pharmacyId: offer.pharmacyId,
        fulfillmentType: fulfillment,
        paymentMethod: payment,
      }),
    });
    setOrdering(null);
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setMessage(j.error || "Could not reserve.");
      return;
    }
    const j = await res.json();
    setMessage(
      `✅ Reserved at ${offer.pharmacyName}! Order #${j.orderId}${j.copay !== undefined ? ` · Co-pay: $${j.copay.toFixed(2)}` : ""}. Redirecting…`,
    );
    setTimeout(() => router.push("/dashboard/orders"), 1200);
  }

  if (prescriptions.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-line bg-surface py-16 text-center">
        <div className="text-4xl">📋</div>
        <div className="mt-3 text-lg font-semibold text-soft">No active prescriptions</div>
        <div className="mt-1 text-sm text-faint">
          Once your doctor issues one, you can compare pharmacies here.
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Prescription selector */}
      <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm">
        <label className="text-xs font-semibold uppercase tracking-wider text-faint">
          Prescription
        </label>
        <select
          value={rxId ?? ""}
          onChange={(e) => setRxId(Number(e.target.value))}
          className="mt-2 w-full rounded-lg border border-line px-4 py-2.5 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand-tint2"
        >
          {prescriptions.map((rx) => (
            <option key={rx.id} value={rx.id}>
              {rx.code} — {rx.items.map((i) => i.drugName).join(", ")}
            </option>
          ))}
        </select>
        {selectedRx && (
          <div className="mt-3 flex flex-wrap gap-2">
            {selectedRx.items.map((it) => (
              <span key={it.id} className="rounded-lg bg-brand-tint px-3 py-1.5 text-xs font-medium text-accent">
                💊 {it.drugName} · Qty {it.quantity}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Controls bar */}
      <div className="grid gap-4 rounded-2xl border border-line bg-surface p-5 shadow-sm md:grid-cols-4">
        <div>
          <label className="text-xs font-semibold uppercase tracking-wider text-faint">Fulfilment</label>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {(["collect", "deliver"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFulfillment(f)}
                className={`rounded-lg border px-3 py-2 text-xs font-semibold capitalize ${
                  fulfillment === f
                    ? "border-brand bg-brand-tint text-accent"
                    : "border-line text-muted hover:border-line"
                }`}
              >
                {f === "collect" ? "🏪 Collect" : "🚚 Deliver"}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="text-xs font-semibold uppercase tracking-wider text-faint">Payment</label>
          <select
            value={payment}
            onChange={(e) => setPayment(e.target.value)}
            className="mt-2 w-full rounded-lg border border-line px-3 py-2 text-xs focus:border-brand focus:outline-none"
          >
            <option value="ecocash">💰 EcoCash</option>
            <option value="onemoney">📱 OneMoney</option>
            <option value="zipit">🏦 ZIPIT</option>
            <option value="card">💳 Card</option>
          </select>
        </div>
        <div>
          <label className="text-xs font-semibold uppercase tracking-wider text-faint">Sort by</label>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {(["price", "distance"] as const).map((s) => (
              <button
                key={s}
                onClick={() => setSortBy(s)}
                className={`rounded-lg border px-3 py-2 text-xs font-semibold capitalize ${
                  sortBy === s
                    ? "border-brand bg-brand-tint text-accent"
                    : "border-line text-muted hover:border-line"
                }`}
              >
                {s === "price" ? "💵 Price" : "📍 Distance"}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="text-xs font-semibold uppercase tracking-wider text-faint">View</label>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <button
              onClick={() => setView("map")}
              className={`rounded-lg border px-3 py-2 text-xs font-semibold ${
                view === "map"
                  ? "border-brand bg-brand-tint text-accent"
                  : "border-line text-muted hover:border-line"
              }`}
            >
              🗺️ Map
            </button>
            <button
              onClick={() => setView("list")}
              className={`rounded-lg border px-3 py-2 text-xs font-semibold ${
                view === "list"
                  ? "border-brand bg-brand-tint text-accent"
                  : "border-line text-muted hover:border-line"
              }`}
            >
              📋 List
            </button>
          </div>
        </div>
      </div>

      {/* Medical aid banner */}
      {medicalAidProvider && (
        <div className="rounded-xl border border-brand-line bg-brand-tint px-4 py-3 text-sm text-accent">
          🛡️ Medical aid <span className="font-semibold">{medicalAidProvider}</span> detected —
          claims will be submitted automatically at checkout (auto co-pay ≈ 20%).
        </div>
      )}

      {/* Status message */}
      {message && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {message}
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <div className="rounded-2xl border border-line bg-surface py-16 text-center text-sm text-faint">
          <div className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-brand border-t-transparent align-middle" />
          <span className="ml-2 align-middle">Searching pharmacies near you…</span>
        </div>
      ) : sortedOffers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-surface py-16 text-center">
          <div className="text-4xl">🔎</div>
          <div className="mt-3 text-lg font-semibold text-soft">
            No pharmacies have this prescription in stock right now
          </div>
          <div className="mt-1 text-sm text-faint">
            We&apos;ll notify you as soon as one restocks.
          </div>
        </div>
      ) : (
        <>
          {/* ===== MAP VIEW ===== */}
          {view === "map" && (
            <div className="grid gap-4 lg:grid-cols-5">
              {/* Map */}
              <div className="lg:col-span-3">
                <div className="overflow-hidden rounded-2xl border border-line shadow-sm">
                  <div ref={mapContainerRef} className="h-[420px] w-full md:h-[520px]" />
                  <div className="flex items-center justify-between border-t border-line2 bg-surface px-4 py-2">
                    <div className="flex items-center gap-3 text-[11px] text-faint">
                      <span className="flex items-center gap-1"><span className="inline-block h-3 w-3 rounded-full bg-brand" /> You</span>
                      <span className="flex items-center gap-1"><span className="inline-block h-3 w-3 rounded-full bg-emerald-600" /> In stock</span>
                      <span className="flex items-center gap-1"><span className="inline-block h-3 w-3 rounded-full bg-rose-600" /> Partial</span>
                    </div>
                    <span className="text-[11px] text-faint">Showing {sortedOffers.filter((o) => o.lat != null).length} pharmacies</span>
                  </div>
                </div>
              </div>

              {/* Side list */}
              <div className="lg:col-span-2">
                <div className="max-h-[520px] space-y-2 overflow-y-auto pr-1">
                  {sortedOffers.map((o, idx) => (
                    <PharmacyCard
                      key={o.pharmacyId}
                      offer={o}
                      rank={idx + 1}
                      isBest={idx === 0 && sortBy === "price"}
                      isSelected={selectedPharmacy === o.pharmacyId}
                      onHover={() => setSelectedPharmacy(o.pharmacyId)}
                      onReserve={() => reserve(o)}
                      ordering={ordering === o.pharmacyId}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ===== LIST VIEW ===== */}
          {view === "list" && (
            <div className="space-y-3">
              {sortedOffers.map((o, idx) => (
                <div
                  key={o.pharmacyId}
                  className={`rounded-2xl border bg-surface p-5 shadow-sm ${
                    idx === 0 && sortBy === "price"
                      ? "border-brand ring-2 ring-brand-tint2"
                      : "border-line"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-surface3 text-xs font-bold text-muted">
                          #{idx + 1}
                        </span>
                        <h3 className="text-lg font-semibold text-ink">{o.pharmacyName}</h3>
                        {idx === 0 && sortBy === "price" && (
                          <span className="rounded-full bg-brand px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                            Best price
                          </span>
                        )}
                      </div>
                      <div className="mt-1 text-xs text-faint">
                        📍 {o.address || "—"}{o.city ? `, ${o.city}` : ""} ·{" "}
                        <span className="font-semibold text-accent">
                          {o.distanceKm !== null ? `${o.distanceKm.toFixed(1)} km away` : "distance n/a"}
                        </span>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {o.items.map((it) => (
                          <span
                            key={it.drugId}
                            className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${
                              it.stock > 5
                                ? "bg-emerald-100 text-emerald-700"
                                : it.stock > 0
                                  ? "bg-amber-100 text-amber-700"
                                  : "bg-rose-100 text-rose-700"
                            }`}
                          >
                            {it.drugName} · ${it.price.toFixed(2)} ·{" "}
                            {it.stock > 5 ? "In stock" : it.stock > 0 ? `Low (${it.stock})` : "Out"}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-ink">${o.total.toFixed(2)}</div>
                      <div className="text-xs text-faint">Total</div>
                      <button
                        disabled={!o.allInStock || ordering === o.pharmacyId}
                        onClick={() => reserve(o)}
                        className="mt-3 rounded-lg bg-brand px-4 py-2 text-xs font-semibold text-white shadow hover:bg-brand-strong disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {ordering === o.pharmacyId
                          ? "Reserving…"
                          : o.allInStock
                            ? "Reserve here"
                            : "Some items OOS"}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

/* ─── Pharmacy card used in the side panel next to the map ─── */
function PharmacyCard({
  offer,
  rank,
  isBest,
  isSelected,
  onHover,
  onReserve,
  ordering,
}: {
  offer: PharmacyOffer;
  rank: number;
  isBest: boolean;
  isSelected: boolean;
  onHover: () => void;
  onReserve: () => void;
  ordering: boolean;
}) {
  return (
    <div
      onMouseEnter={onHover}
      className={`cursor-pointer rounded-xl border bg-surface p-3 shadow-sm transition hover:shadow-md ${
        isSelected ? "border-brand ring-2 ring-brand-tint2" : "border-line"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-surface3 text-[10px] font-bold text-muted">
            {rank}
          </span>
          <div>
            <div className="text-sm font-semibold leading-tight text-ink">
              {offer.pharmacyName}
            </div>
            <div className="text-[11px] text-faint">
              {offer.distanceKm !== null ? `${offer.distanceKm.toFixed(1)} km` : "—"} · {offer.city || ""}
            </div>
          </div>
        </div>
        <div className="text-right">
          <div className="text-base font-bold text-accent">${offer.total.toFixed(2)}</div>
          {isBest && (
            <span className="text-[9px] font-bold uppercase text-accent">Best</span>
          )}
        </div>
      </div>
      <div className="mt-2 flex flex-wrap gap-1">
        {offer.items.map((it) => (
          <span
            key={it.drugId}
            className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${
              it.stock > 5
                ? "bg-emerald-50 text-emerald-700"
                : it.stock > 0
                  ? "bg-amber-50 text-amber-700"
                  : "bg-rose-50 text-rose-700"
            }`}
          >
            {it.drugName}
          </span>
        ))}
      </div>
      <button
        disabled={!offer.allInStock || ordering}
        onClick={onReserve}
        className="mt-2 w-full rounded-lg bg-brand py-1.5 text-[11px] font-semibold text-white hover:bg-brand-strong disabled:opacity-40"
      >
        {ordering ? "…" : offer.allInStock ? "Reserve" : "OOS"}
      </button>
    </div>
  );
}
