import type { Metadata } from "next";
import Link from "next/link";

/**
 * Standalone index for the Catch / SafeOps model-proof prototype — an
 * editorial, case-study entry point that frames the read-only model proof and
 * points to the model proof viewer. noindex.
 */
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

const dimensions = [
  { label: "Zones", gloss: "configurable lookups" },
  { label: "Hazards", gloss: "typed by config pack" },
  { label: "Severity", gloss: "illustrative bands" },
  { label: "Sync state", gloss: "simulated, local" },
  { label: "Audit", gloss: "append-only history" },
];

const spine = [
  {
    n: "01",
    title: "Append-only event log",
    gloss: "Every consequential change is an immutable ActivityEvent.",
    accent: true,
  },
  {
    n: "02",
    title: "Pure projection",
    gloss: "State is derived — never mutated as a cache directly.",
    accent: false,
  },
  {
    n: "03",
    title: "Rebuilt current state",
    gloss: "Replayed from events; stale caches self-correct.",
    accent: false,
  },
];

const proofPoints = [
  {
    title: "Event-sourced records",
    body: "Every consequential change is an append-only ActivityEvent — the log is the source of truth.",
  },
  {
    title: "Replayable state",
    body: "Current state is rebuilt from the event log, never trusted as a cache; injected stale state self-corrects on replay.",
  },
  {
    title: "Anonymous at the record layer",
    body: "Anonymous reports carry no reporter identity through the record, events, evidence, review, or export.",
  },
  {
    title: "Local-only export boundaries",
    body: "Exports are local-only and never carry sync metadata. Nothing leaves the device.",
  },
  {
    title: "Illustrative severity logic",
    body: "A locked, deliberately small likelihood-by-consequence grid that supports judgment — it certifies nothing.",
  },
  {
    title: "Simulated immutable record",
    body: "Events are frozen on creation; the immutability is modeled and clearly labelled as simulated.",
  },
];

const isList = [
  "Read-only model proof",
  "Standalone noindex prototype",
  "Local-only",
  "Illustrative severity model",
  "Simulated immutable record",
];

const isNotList = [
  "not a production safety system",
  "No emergency dispatch",
  "No compliance certification",
  "No real PII",
];

function Cta({ label }: { label: string }) {
  return (
    <Link
      href="/lab/catch-model-viewer"
      className="group inline-flex flex-none items-center gap-3 rounded-full border border-amber-400/30 bg-amber-400/[0.06] px-5 py-2.5 text-sm font-medium text-amber-100 transition hover:border-amber-400/50 hover:bg-amber-400/[0.1]"
    >
      {label}
      <span aria-hidden className="transition-transform group-hover:translate-x-0.5">
        →
      </span>
    </Link>
  );
}

function Eyebrow({ children, accent = false }: { children: React.ReactNode; accent?: boolean }) {
  return (
    <p
      className={`font-mono text-[0.7rem] uppercase tracking-[0.24em] ${
        accent ? "text-amber-300/85" : "text-slate-500"
      }`}
    >
      {children}
    </p>
  );
}

export default function Home() {
  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* restrained depth — a single faint warm wash behind the hero */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[34rem] bg-[radial-gradient(58%_60%_at_50%_-5%,rgba(251,191,36,0.05),transparent_70%)]"
      />

      {/* masthead */}
      <header className="mx-auto flex max-w-5xl items-center justify-between gap-4 border-b border-white/10 px-6 py-4 sm:px-8">
        <span className="font-mono text-[0.72rem] uppercase tracking-[0.28em] text-slate-200">
          Catch / SafeOps
        </span>
        <span className="font-mono text-[0.68rem] uppercase tracking-[0.2em] text-slate-500 tabular-nums">
          Object Model v1.2 · noindex
        </span>
      </header>

      <main className="mx-auto max-w-5xl px-6 sm:px-8">
        {/* hero / thesis */}
        <section className="pt-16 pb-14 sm:pt-24 sm:pb-20">
          <p className="flex items-center gap-2.5 font-mono text-[0.72rem] uppercase tracking-[0.24em] text-amber-300/90">
            <span aria-hidden className="inline-block h-1.5 w-1.5 rounded-full bg-amber-400" />
            Read-only model proof
          </p>
          <h1 className="mt-6 max-w-3xl text-balance text-[2.6rem] font-semibold leading-[1.05] tracking-[-0.03em] text-white sm:text-6xl">
            Near-miss reports, rebuilt into replayable safety intelligence.
          </h1>
          <p className="mt-7 max-w-2xl text-pretty text-lg leading-8 text-slate-300">
            Catch / SafeOps is a read-only model proof of a safety-reporting object
            model — showing how a single near-miss observation becomes a traceable
            record across zones, hazards, severity, sync state, and audit history.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-2.5 font-mono text-[0.7rem] uppercase tracking-[0.18em] text-slate-500">
            <span>Object Model v1.2</span>
            <span aria-hidden className="h-3 w-px bg-white/15" />
            <span>Local-only</span>
            <span aria-hidden className="h-3 w-px bg-white/15" />
            <span>Standalone noindex prototype</span>
          </div>
          <div className="mt-10">
            <Cta label="Open the read-only model proof viewer" />
          </div>
        </section>

        {/* event-sourcing spine — the core claim, made legible */}
        <section className="border-t border-white/10 py-14 sm:py-16">
          <Eyebrow>The model&rsquo;s core claim</Eyebrow>
          <h2 className="mt-3 max-w-2xl text-2xl font-semibold tracking-tight text-white sm:text-[1.7rem]">
            The record is the source of truth — current state is rebuilt from it.
          </h2>
          <ol className="mt-9 grid gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] sm:grid-cols-3">
            {spine.map((s) => (
              <li key={s.n} className="bg-[#0b1020] p-6">
                <span
                  className={`font-mono text-xs tabular-nums ${
                    s.accent ? "text-amber-300" : "text-slate-500"
                  }`}
                >
                  {s.n}
                </span>
                <h3 className="mt-3 text-base font-semibold text-white">{s.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-400">{s.gloss}</p>
              </li>
            ))}
          </ol>

          {/* model dimensions — labels, not charts */}
          <div className="mt-6 flex flex-wrap items-stretch gap-px overflow-hidden rounded-xl border border-white/10 bg-white/[0.04]">
            {dimensions.map((d) => (
              <div
                key={d.label}
                className="flex min-w-[7.5rem] flex-1 flex-col bg-[#0b1020] px-5 py-4"
              >
                <span className="font-mono text-[0.7rem] uppercase tracking-[0.18em] text-slate-200">
                  {d.label}
                </span>
                <span className="mt-1 text-[0.78rem] text-slate-500">{d.gloss}</span>
              </div>
            ))}
          </div>
        </section>

        {/* problem framing */}
        <section className="grid gap-8 border-t border-white/10 py-14 sm:py-16 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <Eyebrow>Why it exists</Eyebrow>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight text-white sm:text-[1.7rem]">
              Safety follow-through leaks between the cracks.
            </h2>
          </div>
          <div className="space-y-5 text-[0.95rem] leading-7 text-slate-300">
            <p>
              Fragmented safety observations leak follow-through across verbal
              reports, paper notes, radios, spreadsheets, and shift handoffs. By the
              time a hazard reaches someone who can act on it, the trail of who saw
              what, when, and why has usually gone cold.
            </p>
            <p>
              This proof models the missing layer: a traceable, replayable record of
              an observation&rsquo;s whole life. The emphasis is traceability and
              proof — <span className="text-slate-100">not</span> a production safety
              system, and not a rollout.
            </p>
          </div>
        </section>

        {/* what this proof demonstrates */}
        <section className="border-t border-white/10 py-14 sm:py-16">
          <Eyebrow>What this proof demonstrates</Eyebrow>
          <h2 className="mt-3 max-w-2xl text-2xl font-semibold tracking-tight text-white sm:text-[1.7rem]">
            Enforced in the model — not painted on in the UI.
          </h2>
          <div className="mt-9 grid gap-x-12 gap-y-9 sm:grid-cols-2">
            {proofPoints.map((p, i) => (
              <div key={p.title} className="flex gap-4 border-t border-white/[0.07] pt-5">
                <span className="font-mono text-xs tabular-nums text-slate-500">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="text-[0.98rem] font-semibold text-white">{p.title}</h3>
                  <p className="mt-1.5 text-sm leading-6 text-slate-400">{p.body}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* boundary panel — claim-safety as a designed feature */}
        <section className="border-t border-white/10 py-14 sm:py-16">
          <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025]">
            <div className="border-b border-white/10 px-6 py-5 sm:px-8">
              <Eyebrow accent>Claim-safety</Eyebrow>
              <h2 className="mt-2 text-xl font-semibold text-white">
                What it is — and what it is not.
              </h2>
            </div>
            <div className="grid sm:grid-cols-2">
              <div className="border-white/10 px-6 py-6 sm:border-r sm:px-8">
                <p className="font-mono text-[0.7rem] uppercase tracking-[0.2em] text-slate-500">
                  This is
                </p>
                <ul className="mt-4 space-y-2.5">
                  {isList.map((x) => (
                    <li key={x} className="flex items-start gap-2.5 text-sm text-slate-200">
                      <span
                        aria-hidden
                        className="mt-[0.45rem] h-1 w-1 flex-none rounded-full bg-emerald-400/70"
                      />
                      {x}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="border-t border-white/10 px-6 py-6 sm:border-t-0 sm:px-8">
                <p className="font-mono text-[0.7rem] uppercase tracking-[0.2em] text-slate-500">
                  This is not
                </p>
                <ul className="mt-4 space-y-2.5">
                  {isNotList.map((x) => (
                    <li key={x} className="flex items-start gap-2.5 text-sm text-slate-300">
                      <span
                        aria-hidden
                        className="mt-[0.45rem] h-1 w-1 flex-none rounded-full bg-rose-400/60"
                      />
                      {x}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* closing */}
        <section className="border-t border-white/10 py-16 sm:py-20">
          <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-xl">
              <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-[1.7rem]">
                Inspect the model, not a mockup.
              </h2>
              <p className="mt-3 text-[0.95rem] leading-7 text-slate-400">
                The viewer is strictly read-only: it selects from seed reports and
                derives every value through the model&rsquo;s pure functions. There
                are no controls that mutate state.
              </p>
            </div>
            <Cta label="Open the model proof viewer" />
          </div>
        </section>
      </main>

      <footer className="mx-auto max-w-5xl border-t border-white/10 px-6 py-8 sm:px-8">
        <p className="font-mono text-[0.68rem] uppercase tracking-[0.2em] text-slate-600">
          Read-only model proof · Catch / SafeOps Object Model v1.2 · Standalone
          noindex prototype
        </p>
      </footer>
    </div>
  );
}
