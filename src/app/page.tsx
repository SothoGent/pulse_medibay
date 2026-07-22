import Link from "next/link";
import { redirect } from "next/navigation";
// Render-stable id source for the declarative ECG SVGs (server-rendered, no hydration concern)
let ecgCounter = 0;
import { getCurrentUser } from "@/lib/auth";
import ThemeToggle from "@/components/ThemeToggle";
import Reveal from "@/components/Reveal";

const ECG_D =
  "M0 60 H120 l10 0 l8 -34 l10 70 l9 -46 l8 10 H260 l10 0 l9 -22 l9 44 l9 -22 H600";

export default async function LandingPage() {
  const user = await getCurrentUser();
  if (user) redirect("/dashboard");

  return (
    <div className="min-h-screen overflow-x-hidden">
      {/* ── Nav ── */}
      <header className="sticky top-0 z-40 border-b border-line bg-surface/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3.5">
          <Link href="/" className="flex items-center gap-2.5">
            <Logo />
            <div className="leading-none">
              <div className="font-display text-xl font-bold tracking-[0.22em] text-ink">
                PULSE
              </div>
              <div className="mt-1 font-mono text-[9px] uppercase tracking-[0.28em] text-faint">
                Centralized Medical Bay
              </div>
            </div>
          </Link>
          <nav className="hidden items-center gap-8 lg:flex">
            {[
              ["#solution", "Solution"],
              ["#portals", "Portals"],
              ["#journey", "Journey"],
              ["#benefits", "Impact"],
            ].map(([href, label]) => (
              <a
                key={href}
                href={href}
                className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted transition hover:text-accent"
              >
                {label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <Link
              href="/login"
              className="hidden rounded-full px-4 py-2 text-sm font-semibold text-soft transition hover:text-accent sm:inline-block"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="rounded-full bg-brand px-5 py-2 text-sm font-semibold text-white shadow-sm shadow-brand/20 transition hover:bg-brand-strong"
            >
              Get started
            </Link>
          </div>
        </div>
      </header>

      {/* ── Hero ── */}
      <section className="relative mx-auto max-w-7xl px-6 pb-20 pt-14 md:pt-20">
        <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr]">
          {/* Left */}
          <Reveal>
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-line bg-brand-tint px-3 py-1 font-mono text-[10px] uppercase tracking-[0.22em] text-accent">
              <span className="live-dot h-1.5 w-1.5 rounded-full bg-[#34d399]" />
              Zimbabwe · Live medical bay
            </span>
            <h1 className="mt-6 font-display text-5xl font-bold leading-[0.95] text-ink md:text-7xl">
              Stop hunting
              <br />
              for medicine.
              <br />
              <span className="font-serif text-6xl font-normal italic text-accent md:text-8xl">
                Find it
              </span>{" "}
              in minutes.
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-relaxed text-muted">
              PULSE puts patients, doctors, pharmacies and medical aids on one
              transparent grid. Real-time stock, honest prices, signed
              e-prescriptions — and a co-pay that calculates itself at checkout.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link
                href="/register"
                className="rounded-full bg-brand px-7 py-3 text-base font-semibold text-white shadow-lg shadow-brand/25 transition hover:bg-brand-strong"
              >
                Create your account
              </Link>
              <Link
                href="/login"
                className="rounded-full border border-line bg-surface2 px-7 py-3 text-base font-semibold text-ink transition hover:border-brand-line hover:text-accent"
              >
                Sign in
              </Link>
              <span className="ml-1 font-mono text-[11px] uppercase tracking-wider text-faint">
                no card · 2 min setup
              </span>
            </div>
            <div className="mt-12 grid max-w-md grid-cols-3">
              {[
                ["15m", "to medication"],
                ["4×", "fewer visits"],
                ["10", "provinces"],
              ].map(([v, l], i) => (
                <div
                  key={l}
                  className={i === 0 ? "pr-4" : "border-l border-line px-4"}
                >
                  <div className="font-serif text-4xl italic leading-none text-ink">
                    {v}
                  </div>
                  <div className="mt-2 font-mono text-[10px] uppercase tracking-[0.16em] text-faint">
                    {l}
                  </div>
                </div>
              ))}
            </div>
          </Reveal>

          {/* Right — the pulse monitor */}
          <Reveal delay={120} className="relative">
            <div className="relative mx-auto max-w-md">
              {/* floating chip — light, over the dark monitor */}
              <div className="float-slow absolute -left-5 -top-5 z-20 hidden rounded-2xl border border-line bg-surface px-4 py-3 shadow-xl shadow-[#011c40]/10 sm:block">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#34d399]/15 text-[#34d399]">
                    ✓
                  </span>
                  <div>
                    <div className="font-mono text-[9px] uppercase tracking-wider text-faint">
                      Medical aid
                    </div>
                    <div className="text-sm font-semibold text-ink">
                      Claim approved
                    </div>
                  </div>
                </div>
              </div>
              {/* floating chip — constant dark */}
              <div className="float-slower absolute -bottom-5 -right-4 z-20 hidden rounded-2xl bg-[#26658c] px-4 py-3 text-white shadow-xl shadow-[#011c40]/30 sm:block">
                <div className="font-mono text-[9px] uppercase tracking-wider text-white/70">
                  vs. avg price
                </div>
                <div className="font-display text-xl font-bold">−27%</div>
              </div>

              {/* monitor */}
              <div className="relative rounded-3xl border border-white/10 bg-gradient-to-br from-[#023859] to-[#011c40] p-5 shadow-2xl shadow-[#011c40]/40">
                <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em]">
                  <span className="text-[#7fb6c9]">RX-8F2A1C · T. MOYO</span>
                  <span className="flex items-center gap-1.5 text-[#a7ebf2]">
                    <span className="live-dot h-1.5 w-1.5 rounded-full bg-[#34d399]" />
                    HR 72
                  </span>
                </div>

                <div
                  className="relative mt-3 h-32 overflow-hidden rounded-xl border border-white/10 bg-[#00122b]/70"
                  style={{
                    backgroundImage:
                      "linear-gradient(rgba(167,235,242,.08) 1px,transparent 1px),linear-gradient(90deg,rgba(167,235,242,.08) 1px,transparent 1px)",
                    backgroundSize: "22px 22px",
                  }}
                >
                  <Ecg className="absolute inset-0 h-full w-full text-[#a7ebf2]" />
                </div>

                <div className="mt-4 font-mono text-[9px] uppercase tracking-[0.22em] text-[#7fb6c9]">
                  Nearby · 1.2 km radius
                </div>
                <div className="mt-2 space-y-1.5">
                  <MonitorRow name="Greenwood Pharm." dist="1.2km" price="$4.20" ok />
                  <MonitorRow name="Avondale Chemist" dist="2.4km" price="$4.75" ok />
                  <MonitorRow name="CBD Med Centre" dist="3.8km" price="$5.10" low />
                </div>

                <button className="mt-4 w-full rounded-xl bg-[#a7ebf2] py-2.5 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[#011c40] transition hover:bg-white">
                  Reserve at Greenwood →
                </button>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── Marquee strip ── */}
      <div className="marquee relative overflow-hidden border-y border-line bg-surface2/60 py-3">
        <div className="marquee-track font-mono text-[11px] uppercase tracking-[0.28em] text-faint">
          {Array.from({ length: 2 }).map((_, k) => (
            <span key={k} className="flex shrink-0 items-center">
              {[
                "Harare",
                "Bulawayo",
                "Gweru",
                "Kwekwe",
                "Mutare",
                "Masvingo",
                "MCAZ-aligned",
                "EcoCash",
                "OneMoney",
                "ZIPIT",
                "WhatsApp",
                "USSD *401#",
              ].map((c) => (
                <span key={c} className="flex items-center">
                  <span className="px-6">{c}</span>
                  <span className="text-brand-line">◆</span>
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>

      {/* ── Problem ── */}
      <section className="mx-auto max-w-7xl px-6 py-24">
        <div className="grid gap-14 lg:grid-cols-[0.9fr_1.1fr]">
          <Reveal>
            <SectionLabel index="01" label="The problem" />
            <h2 className="mt-5 font-display text-4xl font-bold leading-[1.02] text-ink md:text-6xl">
              A prescription
              <br />
              should not cost
              <br />
              <span className="font-serif italic font-normal text-accent">
                a working day.
              </span>
            </h2>
            <div className="mt-8 flex items-end gap-5">
              <div className="font-serif text-7xl italic leading-none text-brand md:text-8xl">
                4–6
              </div>
              <div className="pb-2 font-mono text-[11px] uppercase leading-relaxed tracking-[0.16em] text-faint">
                pharmacies visited
                <br />
                per prescription
              </div>
            </div>
          </Reveal>

          <div className="flex flex-col justify-center gap-3">
            {problems.map((p, i) => (
              <Reveal as="article" key={p.n} delay={i * 90}>
                <div className="group flex items-start gap-5 rounded-2xl border border-line bg-surface2/50 p-6 transition hover:-translate-y-0.5 hover:border-brand-line hover:bg-surface2">
                  <div className="font-serif text-3xl italic text-brand-line transition group-hover:text-accent">
                    {p.n}
                  </div>
                  <div>
                    <h3 className="font-display text-xl font-semibold text-ink">
                      {p.t}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted">
                      {p.d}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── Solution ── */}
      <section id="solution" className="scroll-mt-24 border-y border-line bg-surface2/40 py-24">
        <div className="mx-auto max-w-7xl px-6">
          <Reveal className="max-w-3xl">
            <SectionLabel index="02" label="The solution" />
            <h2 className="mt-5 font-display text-4xl font-bold leading-[1.02] text-ink md:text-6xl">
              One grid.
              <span className="font-serif italic font-normal text-accent">
                {" "}
                Zero guesswork.
              </span>
            </h2>
            <p className="mt-5 max-w-2xl text-lg text-muted">
              PULSE replaces door-to-door pharmacy hunting with instant,
              price-comparable, stock-verified fulfilment — wired into the
              medical-aid layer so the money works as fast as the medicine.
            </p>
          </Reveal>

          <div className="mt-14 grid gap-x-12 gap-y-px md:grid-cols-2">
            {capabilities.map((c, i) => (
              <Reveal key={c.n} delay={(i % 2) * 80}>
                <div className="group flex gap-5 border-t border-line py-7 transition">
                  <div className="font-mono text-xs text-faint transition group-hover:text-accent">
                    {c.n}
                  </div>
                  <div className="w-px bg-line transition-all duration-500 group-hover:bg-brand" />
                  <div>
                    <h3 className="font-display text-2xl font-semibold text-ink">
                      {c.t}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">
                      {c.d}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── Portals ── */}
      <section id="portals" className="scroll-mt-24 mx-auto max-w-7xl px-6 py-24">
        <Reveal className="max-w-3xl">
          <SectionLabel index="03" label="Choose your portal" />
          <h2 className="mt-5 font-display text-4xl font-bold leading-[1.02] text-ink md:text-6xl">
            Three doors.
            <br />
            <span className="font-serif italic font-normal text-accent">
              One medical bay.
            </span>
          </h2>
        </Reveal>

        <div className="mt-12 space-y-4">
          {portals.map((p, i) => (
            <Reveal as="article" key={p.role} delay={i * 90}>
              <div className="group grid items-center gap-6 rounded-3xl border border-line bg-surface2/50 p-6 transition hover:-translate-y-0.5 hover:border-brand-line hover:bg-surface2 md:grid-cols-12 md:p-8">
                <div className="font-serif text-6xl italic leading-none text-brand md:col-span-1 md:text-7xl">
                  {p.i}
                </div>
                <div className="md:col-span-3">
                  <div className="text-3xl">{p.e}</div>
                  <h3 className="mt-2 font-display text-2xl font-bold text-ink">
                    {p.t}
                  </h3>
                  <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-faint">
                    /{p.role} portal
                  </div>
                </div>
                <p className="text-sm leading-relaxed text-muted md:col-span-4">
                  {p.d}
                </p>
                <ul className="flex flex-wrap gap-1.5 md:col-span-3">
                  {p.pts.map((pt) => (
                    <li
                      key={pt}
                      className="rounded-full border border-line bg-surface px-2.5 py-1 text-[11px] font-medium text-soft"
                    >
                      {pt}
                    </li>
                  ))}
                </ul>
                <div className="md:col-span-1 md:text-right">
                  <Link
                    href={p.href}
                    className="inline-flex items-center gap-1 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-accent transition group-hover:gap-2"
                  >
                    Enter →
                  </Link>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ── Journey (always-dark band) ── */}
      <section
        id="journey"
        className="scroll-mt-24 relative overflow-hidden bg-abyss py-24 text-white"
      >
        <div className="pointer-events-none absolute inset-x-0 top-10 h-16 opacity-40">
          <Ecg className="h-full w-full text-[#54acbf]" />
        </div>
        <div className="relative mx-auto max-w-7xl px-6">
          <Reveal className="max-w-3xl">
            <div className="font-mono text-[11px] uppercase tracking-[0.28em] text-[#7fd0de]">
              04 · The journey
            </div>
            <h2 className="mt-4 font-display text-4xl font-bold leading-[1.02] md:text-6xl">
              Consultation to collection,
              <br />
              <span className="font-serif italic font-normal text-[#a7ebf2]">
                in fifteen minutes.
              </span>
            </h2>
          </Reveal>

          <div className="mt-14 grid gap-8 md:grid-cols-4">
            {journey.map((j, i) => (
              <Reveal key={j.n} delay={i * 90}>
                <div className="relative">
                  <div className="font-mono text-xs tracking-[0.2em] text-[#7fd0de]">
                    STEP {j.n}
                  </div>
                  <div className="mt-3 h-px w-full bg-gradient-to-r from-[#54acbf] to-transparent" />
                  <h3 className="mt-4 font-display text-xl font-semibold">
                    {j.t}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#9fd0de]">
                    {j.d}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── Benefits ─ */}
      <section id="benefits" className="scroll-mt-24 mx-auto max-w-7xl px-6 py-24">
        <Reveal className="max-w-3xl">
          <SectionLabel index="05" label="Impact" />
          <h2 className="mt-5 font-display text-4xl font-bold leading-[1.02] text-ink md:text-6xl">
            Everyone on the grid
            <span className="font-serif italic font-normal text-accent">
              {" "}
              wins.
            </span>
          </h2>
        </Reveal>

        <div className="mt-12 space-y-2">
          {benefits.map((b, i) => (
            <Reveal key={b.who} delay={i * 70}>
              <div className="group flex flex-col gap-3 rounded-2xl p-5 transition hover:bg-surface2/60 md:flex-row md:items-baseline md:gap-8">
                <div className="flex items-baseline gap-4 md:w-72 md:shrink-0">
                  <span className="h-2 w-2 shrink-0 translate-y-[-2px] rounded-full bg-brand transition group-hover:scale-150" />
                  <h3 className="font-serif text-3xl italic text-ink">
                    {b.who}
                  </h3>
                </div>
                <p className="text-base leading-relaxed text-muted md:flex-1">
                  {b.what}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ── CTA band (always-dark) ── */}
      <section className="mx-auto max-w-7xl px-6 pb-24">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#184d72] via-[#023859] to-[#011c40] p-10 text-white shadow-2xl shadow-[#011c40]/30 md:p-16">
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 opacity-30">
            <Ecg className="h-full w-full text-[#a7ebf2]" />
          </div>
          <div className="relative grid gap-10 md:grid-cols-3 md:items-center">
            <div className="md:col-span-2">
              <div className="font-mono text-[11px] uppercase tracking-[0.28em] text-[#7fd0de]">
                Join the bay
              </div>
              <h3 className="mt-4 font-display text-4xl font-bold leading-[1.02] md:text-5xl">
                A dignified, fifteen-minute
                <br />
                <span className="font-serif italic font-normal text-[#a7ebf2]">
                  healthcare experience.
                </span>
              </h3>
              <p className="mt-5 max-w-xl text-[#cdeef6]">
                Patient, doctor or pharmacy — onboarding takes two minutes.
                Together we turn a national scavenger hunt into a working grid.
              </p>
            </div>
            <div className="flex flex-col gap-3 md:items-end">
              <Link
                href="/register"
                className="rounded-full bg-white px-7 py-3 text-center text-base font-semibold text-[#023859] shadow-lg transition hover:bg-[#a7ebf2]"
              >
                Create your account
              </Link>
              <Link
                href="/login"
                className="rounded-full border border-white/40 px-7 py-3 text-center text-base font-semibold text-white transition hover:bg-white/10"
              >
                Sign in
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-line bg-surface2/60">
        <div className="mx-auto max-w-7xl px-6 py-14">
          <div className="flex flex-col justify-between gap-10 md:flex-row">
            <div className="max-w-sm">
              <div className="flex items-center gap-2.5">
                <Logo />
                <span className="font-display text-2xl font-bold tracking-[0.22em] text-ink">
                  PULSE
                </span>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-muted">
                The centralized medical bay for Zimbabwe. Real-time stock,
                transparent pricing, signed e-prescriptions — built with the
                Ministry of Health & MCAZ transparency frameworks in mind.
              </p>
              <div className="mt-5 flex items-center gap-2">
                <ThemeToggle />
                <span className="font-mono text-[10px] uppercase tracking-wider text-faint">
                  toggle light / dark
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
              <FooterCol
                title="Product"
                links={["Find medication", "E-prescriptions", "Medical aid", "Delivery"]}
              />
              <FooterCol
                title="Portals"
                links={["Patients", "Doctors", "Pharmacies", "USSD *401#"]}
              />
              <FooterCol
                title="Reach us"
                links={["WhatsApp +263 77 123 4567", "hello@pulse.health", "Harare, ZW"]}
              />
            </div>
          </div>
          <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-line pt-6 font-mono text-[10px] uppercase tracking-[0.18em] text-faint md:flex-row md:items-center">
            <span>© {new Date().getFullYear()} PULSE Health · Centralized Medical Bay</span>
            <span>Built for Zimbabwe · Aligned with MCAZ</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

/* ── small pieces ── */

function Logo() {
  return (
    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#26658c] to-[#023859] shadow-inner">
      <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5 text-white">
        <path
          d="M2 12h4l2-6 3 12 2.5-9 1.5 3H22"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

function Ecg({ className = "" }: { className?: string }) {
  const id = String(ecgCounter++);
  return (
    <svg
      viewBox="0 0 600 120"
      preserveAspectRatio="none"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <g>
        <animateTransform
          attributeName="transform"
          attributeType="XML"
          type="translate"
          from="0 0"
          to="-600 0"
          dur="2.8s"
          repeatCount="indefinite"
        />
        <path id={`ecg-${id}`} className="ecg-path" d={ECG_D} />
        <use href={`#ecg-${id}`} x={600} />
      </g>
      <circle cx={588} cy={60} r={3.5} fill="currentColor" stroke="none">
        <animate attributeName="r" values="3;6;3" dur="1.3s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="1;0.35;1" dur="1.3s" repeatCount="indefinite" />
      </circle>
    </svg>
  );
}

function MonitorRow({
  name,
  dist,
  price,
  ok,
  low,
}: {
  name: string;
  dist: string;
  price: string;
  ok?: boolean;
  low?: boolean;
}) {
  return (
    <div className="flex items-center justify-between rounded-lg bg-white/5 px-3 py-2">
      <div className="flex items-center gap-2">
        <span
          className={`h-2 w-2 rounded-full ${ok ? "bg-[#34d399]" : low ? "bg-[#fbbf24]" : "bg-[#fb7185]"}`}
        />
        <span className="text-[12px] font-medium text-[#cdeef6]">{name}</span>
      </div>
      <div className="flex items-center gap-3 font-mono text-[11px]">
        <span className="text-[#7fb6c9]">{dist}</span>
        <span className="font-semibold text-[#a7ebf2]">{price}</span>
      </div>
    </div>
  );
}

function SectionLabel({ index, label }: { index: string; label: string }) {
  return (
    <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.28em] text-accent">
      <span className="h-px w-8 bg-brand" />
      <span className="text-faint">{index}</span>
      <span>{label}</span>
    </div>
  );
}

function FooterCol({ title, links }: { title: string; links: string[] }) {
  return (
    <div>
      <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-faint">
        {title}
      </div>
      <ul className="mt-3 space-y-2">
        {links.map((l) => (
          <li key={l}>
            <span className="cursor-pointer text-sm text-soft transition hover:text-accent">
              {l}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const problems = [
  {
    n: "01",
    t: "Wasted hours & transport",
    d: "Patients and families lose entire workdays — 3 to 5 hours per script — driving between chemists.",
  },
  {
    n: "02",
    t: "Financial uncertainty",
    d: "No price visibility means no budgeting. People overpay out of sheer desperation.",
  },
  {
    n: "03",
    t: "Poor health outcomes",
    d: "Every hour spent hunting is an hour without treatment. Adherence quietly collapses.",
  },
];

const capabilities = [
  { n: "01", t: "Real-time stock", d: "See exactly which pharmacy holds your drug right now — before you leave home." },
  { n: "02", t: "Price comparison", d: "Line up three to five pharmacies side by side. Sort by price or by distance." },
  { n: "03", t: "Instant e-scripts", d: "Doctors push digitally-signed prescriptions to your phone in two minutes." },
  { n: "04", t: "Auto claims", d: "Medical-aid adjudication in under 30 seconds. Your co-pay, shown before you pay." },
  { n: "05", t: "Mobile money", d: "EcoCash, OneMoney, ZIPIT or card. Collect in store or request delivery." },
  { n: "06", t: "USSD + WhatsApp", d: "No smartphone? Dial *401# or message us. Every Zimbabwean is on the grid." },
];

const portals = [
  {
    i: "01",
    e: "🧑‍⚕️",
    role: "patient",
    t: "Patients",
    d: "Find, compare and receive prescribed medication in minutes — not hours.",
    pts: ["Live e-scripts", "Map + price", "EcoCash", "Reminders"],
    href: "/register?role=patient",
  },
  {
    i: "02",
    e: "👩‍️",
    role: "doctor",
    t: "Doctors",
    d: "Issue secure, searchable e-prescriptions with a full patient audit trail.",
    pts: ["History", "One-click", "Appointments", "Audit log"],
    href: "/register?role=doctor",
  },
  {
    i: "03",
    e: "💊",
    role: "pharmacy",
    t: "Pharmacies",
    d: "Broadcast stock, clear the fulfilment queue and auto-submit claims.",
    pts: ["Inventory", "Queue", "One-tap", "Claims"],
    href: "/register?role=pharmacy",
  },
];

const journey = [
  { n: "01", t: "Doctor issues", d: "A signed digital script lands on the patient's phone with a unique QR code." },
  { n: "02", t: "Patient compares", d: "Four nearby pharmacies, confirmed stock, sorted by price or distance." },
  { n: "03", t: "Order & pay", d: "Collect or deliver. EcoCash. The medical-aid co-pay calculates itself." },
  { n: "04", t: "Pharmacy dispenses", d: "Marked ready in the hub; the patient is notified within minutes." },
];

const benefits = [
  { who: "Patients", what: "Ends the pharmacy hunt; transparent pricing; better adherence to treatment." },
  { who: "Doctors", what: "Streamlined e-prescribing; faster medication access; cleaner, legible records." },
  { who: "Pharmacies", what: "More footfall; automated dispensing; fewer phone calls; regulatory compliance." },
  { who: "Medical aids", what: "Real-time adjudication; fraud reduction; data-driven cost containment." },
  { who: "Health system", what: "Policy-grade data; less stock wastage; aligned with MCAZ transparency." },
];
