'use client';

/**
 * Read-only proof viewer for the Catch / SafeOps Object Model v1.2.
 *
 * Strictly read-only: it SELECTS from existing seed reports and DERIVES views
 * from the model layer. There are no create/edit/delete or any mutation
 * controls. Every dynamic value is computed by the model's pure functions.
 *
 * Presentation is an authored proof dossier: a quiet premise, a central
 * argument (event log → replay → cache correction), and supporting boundary
 * proofs. Section weight follows evidentiary role, not a single repeated card.
 */

import { useMemo, useState } from 'react';
import type {
  Consequence,
  Likelihood,
  Report,
  RiskBand,
} from '@/types';
import { seedReportAggregates } from '@/data/seedReports';
import { deriveReportProjection } from '@/lib/projections';
import { deriveAggregateSyncState } from '@/lib/sync';
import { SEVERITY_MATRIX, SLA_HOURS } from '@/lib/severity';
import { generateExportRecord } from '@/lib/exports';
import { anonymousLifecycle } from './demos';

/* ------------------------------------------------------------------ */
/* small helpers                                                      */
/* ------------------------------------------------------------------ */

const NULL = 'null';
const fmt = (v: string | null | undefined): string =>
  v === null || v === undefined ? NULL : v;

const LIKELIHOODS: Likelihood[] = ['likely', 'possible', 'rare'];
const CONSEQUENCES: Consequence[] = [
  'minor',
  'serious',
  'severe',
  'catastrophic',
];
const BANDS: RiskBand[] = ['critical', 'high', 'medium', 'low'];

// Monochrome, schematic weight — illustrative only, never alarm-coloured.
function bandTone(band: RiskBand): string {
  switch (band) {
    case 'critical':
      return 'text-slate-50 font-semibold';
    case 'high':
      return 'text-slate-200';
    case 'medium':
      return 'text-slate-400';
    case 'low':
    default:
      return 'text-slate-600';
  }
}

const projectionFields = (r: Report): Array<[string, string]> => [
  ['report id', r.id],
  ['currentStatus', r.currentStatus],
  ['currentAssigneeId', fmt(r.currentAssigneeId)],
  ['currentSeverityAssessmentId', fmt(r.currentSeverityAssessmentId)],
  ['currentSlaDueAt', fmt(r.currentSlaDueAt)],
  ['mergedIntoReportId', fmt(r.mergedIntoReportId)],
];

const BOUNDARIES = [
  'Local-only',
  'Simulated sync',
  'Simulated immutable record',
  'Illustrative severity only',
  'No emergency dispatch',
  'No compliance certification',
  'No real PII',
];

/* ------------------------------------------------------------------ */
/* presentational primitives                                          */
/* ------------------------------------------------------------------ */

function Eyebrow({
  children,
  accent = false,
}: {
  children: React.ReactNode;
  accent?: boolean;
}) {
  return (
    <p
      className={`font-mono text-[0.66rem] uppercase tracking-[0.24em] ${
        accent ? 'text-amber-300/85' : 'text-slate-500'
      }`}
    >
      {children}
    </p>
  );
}

/** Movement divider — groups sections into an authored sequence (not a section). */
function Movement({ numeral, title }: { numeral: string; title: string }) {
  return (
    <div className="flex items-baseline gap-4 pt-6">
      <span className="font-mono text-sm tabular-nums text-amber-300/80">{numeral}</span>
      <h2 className="font-mono text-[0.7rem] uppercase tracking-[0.3em] text-slate-400">
        {title}
      </h2>
      <span aria-hidden className="h-px flex-1 translate-y-[-2px] bg-white/10" />
    </div>
  );
}

/** Refined, monochrome definition grid — reads as evidence, not raw output. */
function DataGrid({ rows }: { rows: Array<[string, string]> }) {
  return (
    <dl className="mt-4 grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-white/10 bg-white/[0.07] sm:grid-cols-2">
      {rows.map(([k, v]) => (
        <div key={k} className="bg-[#0b1020] px-4 py-3">
          <dt className="font-mono text-[0.62rem] uppercase tracking-[0.16em] text-slate-500">
            {k}
          </dt>
          <dd className="mt-1 break-all font-mono text-[0.82rem] text-slate-100">
            {v}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function Scroll({ children }: { children: React.ReactNode }) {
  return <div className="-mx-1 overflow-x-auto px-1">{children}</div>;
}

const thBase =
  'border-b border-white/10 px-2.5 py-2 text-left font-mono text-[0.62rem] font-medium uppercase tracking-[0.12em] text-slate-500';
const tdBase = 'border-b border-white/[0.06] px-2.5 py-2 align-top';

/* ------------------------------------------------------------------ */
/* main viewer                                                        */
/* ------------------------------------------------------------------ */

export default function CatchModelViewer() {
  const aggregates = seedReportAggregates;
  const [selectedId, setSelectedId] = useState(aggregates[0].report.id);

  const selected = useMemo(
    () => aggregates.find((a) => a.report.id === selectedId) ?? aggregates[0],
    [aggregates, selectedId],
  );

  const view = useMemo(() => {
    const { report, events, evidence, severityAssessments } = selected;

    const projection = deriveReportProjection(report, events);
    const aggregateSync = deriveAggregateSyncState([
      report,
      ...evidence,
      ...events,
      ...severityAssessments,
    ]);
    const timeline = [...events].sort((a, b) =>
      a.occurredAt < b.occurredAt ? -1 : a.occurredAt > b.occurredAt ? 1 : 0,
    );
    const replay = timeline.map((event, i) => ({
      step: i + 1,
      event,
      projection: deriveReportProjection(report, timeline.slice(0, i + 1)),
    }));

    // Stale-projection correction (in-memory only).
    const corrupted: Report = {
      ...report,
      currentStatus: 'closed',
      currentAssigneeId: 'WRONG',
      currentSlaDueAt: '1999-01-01T00:00:00.000Z',
    };
    const corrected = deriveReportProjection(corrupted, events);

    const exportRecord = generateExportRecord(report, events, {
      exportId: `exp_view_${report.id}`,
      now: report.createdAt,
    });

    return {
      projection,
      aggregateSync,
      timeline,
      replay,
      corrupted,
      corrected,
      exportRecord,
    };
  }, [selected]);

  const anonSeed = useMemo(
    () => aggregates.find((a) => a.report.isAnonymous) ?? null,
    [aggregates],
  );
  const anonSeedExport = useMemo(
    () =>
      anonSeed
        ? generateExportRecord(anonSeed.report, anonSeed.events, {
            exportId: `exp_anon_${anonSeed.report.id}`,
            now: anonSeed.report.createdAt,
          })
        : null,
    [anonSeed],
  );

  const correction = [
    {
      field: 'currentStatus',
      corrupted: view.corrupted.currentStatus,
      authoritative: view.corrected.currentStatus,
    },
    {
      field: 'currentAssigneeId',
      corrupted: fmt(view.corrupted.currentAssigneeId),
      authoritative: fmt(view.corrected.currentAssigneeId),
    },
    {
      field: 'currentSlaDueAt',
      corrupted: fmt(view.corrupted.currentSlaDueAt),
      authoritative: fmt(view.corrected.currentSlaDueAt),
    },
  ];

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[30rem] bg-[radial-gradient(56%_60%_at_50%_-6%,rgba(251,191,36,0.045),transparent_72%)]"
      />

      {/* masthead — inherits the root editorial language */}
      <header className="mx-auto flex max-w-4xl items-center justify-between gap-4 border-b border-white/10 px-5 py-4 sm:px-8">
        <span className="font-mono text-[0.7rem] uppercase tracking-[0.26em] text-slate-200">
          Catch / SafeOps
        </span>
        <span className="font-mono text-[0.66rem] uppercase tracking-[0.2em] text-slate-500 tabular-nums">
          Model Proof Viewer · noindex
        </span>
      </header>

      <main id="top" className="mx-auto max-w-4xl px-5 sm:px-8">
        {/* hero intro */}
        <div className="pt-12 pb-4 sm:pt-16">
          <Eyebrow accent>
            <span className="mr-2 inline-block h-1.5 w-1.5 translate-y-[-1px] rounded-full bg-amber-400 align-middle" />
            Read-only model proof
          </Eyebrow>
          <h1 className="mt-5 max-w-3xl text-balance text-3xl font-semibold leading-[1.08] tracking-[-0.02em] text-white sm:text-[2.6rem]">
            The event log is the source of truth — everything else is derived.
          </h1>
          <p className="mt-5 max-w-2xl text-[0.95rem] leading-7 text-slate-300">
            A read-only exhibit of the Object Model v1.2. It selects from fixed
            seed reports and derives every value through the model&rsquo;s pure
            functions — the claim-safety boundaries are enforced in the model, not
            painted on in the UI.
          </p>
        </div>

        {/* =============================== MOVEMENT I — PREMISE =============== */}
        <Movement numeral="I" title="Premise" />

        {/* 1. Boundary ledger — compact, recedes, sets scope -------------- */}
        <section
          id="boundaries"
          aria-labelledby="boundaries-h"
          className="border-t border-white/10 pt-7"
        >
          <Eyebrow>Boundary ledger</Eyebrow>
          <h3 id="boundaries-h" className="mt-2 text-base font-semibold text-white">
            Boundaries are built into the model
          </h3>
          <div className="mt-4 flex flex-wrap items-center gap-x-3.5 gap-y-2 font-mono text-[0.72rem] tracking-wide text-slate-300">
            {BOUNDARIES.map((b, i) => (
              <span key={b} className="flex items-center gap-3.5">
                {i > 0 ? (
                  <span aria-hidden className="h-3 w-px bg-white/12" />
                ) : null}
                {b}
              </span>
            ))}
          </div>
          <p className="mt-4 max-w-2xl text-[0.82rem] leading-6 text-slate-500">
            Read-only model proof · Standalone noindex prototype. It demonstrates
            the Object Model v1.2 as evidence, and it is not a production safety
            system.
          </p>
        </section>

        {/* 2. Seed scenario — quiet setup, not a product form ------------- */}
        <section
          id="selector"
          aria-labelledby="selector-h"
          className="border-t border-white/10 pt-7"
        >
          <Eyebrow>Seed scenario</Eyebrow>
          <h3 id="selector-h" className="mt-2 text-base font-semibold text-white">
            A fixed, read-only seed
          </h3>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
            <label
              htmlFor="seed-select"
              className="text-[0.8rem] text-slate-400 sm:w-52 sm:flex-none"
            >
              Seed report — no create, edit, or delete
            </label>
            <select
              id="seed-select"
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              className="w-full max-w-md rounded-md border border-white/15 bg-[#0b1020] px-3 py-2 text-sm text-slate-100 outline-none transition focus:border-amber-400/40"
            >
              {aggregates.map((a) => (
                <option key={a.report.id} value={a.report.id}>
                  {a.report.title}
                  {a.report.isAnonymous ? ' · anonymous' : ''} ({a.report.id})
                </option>
              ))}
            </select>
          </div>
          <p className="mt-3 text-[0.8rem] text-slate-500">
            Selecting only changes which derived view is shown. No model state is
            mutated.
          </p>
        </section>

        {/* 3. Derived projection — supporting snapshot -------------------- */}
        <section
          id="projection"
          aria-labelledby="projection-h"
          className="border-t border-white/10 pt-7"
        >
          <Eyebrow>Derived projection</Eyebrow>
          <h3 id="projection-h" className="mt-2 text-base font-semibold text-white">
            Current state, rebuilt from the log
          </h3>
          <DataGrid rows={projectionFields(view.projection)} />
          <DataGrid
            rows={[
              ['aggregate sync state', view.aggregateSync.state],
              [
                'synced / queued / local',
                `${view.aggregateSync.synced} / ${view.aggregateSync.queued} / ${view.aggregateSync.local}`,
              ],
            ]}
          />
        </section>

        {/* =============================== MOVEMENT II — THE ARGUMENT ========= */}
        <Movement numeral="II" title="The argument" />

        {/* 4. Event log — foundational ----------------------------------- */}
        <section
          id="timeline"
          aria-labelledby="timeline-h"
          className="border-t border-white/10 pt-7"
        >
          <Eyebrow accent>Source of truth</Eyebrow>
          <h3
            id="timeline-h"
            className="mt-2 text-xl font-semibold tracking-tight text-white"
          >
            The append-only event log
          </h3>
          <p className="mt-3 max-w-2xl text-[0.9rem] leading-6 text-slate-400">
            Every consequential change is an <code>ActivityEvent</code>. Nothing is
            edited in place — current state is a projection of this log.
          </p>
          <div className="mt-5 overflow-hidden rounded-xl border border-white/10">
            <Scroll>
              <table className="w-full min-w-[44rem] border-collapse text-[0.76rem]">
                <caption className="sr-only">
                  Append-only ActivityEvent log for the selected seed report
                </caption>
                <thead>
                  <tr>
                    {['type', 'actor role', 'actor id', 'field', 'before', 'after', 'reason', 'occurredAt'].map(
                      (h) => (
                        <th key={h} scope="col" className={thBase}>
                          {h}
                        </th>
                      ),
                    )}
                  </tr>
                </thead>
                <tbody className="font-mono text-slate-300">
                  {view.timeline.map((e) => (
                    <tr key={e.id}>
                      <td className={`${tdBase} font-medium text-slate-100`}>{e.type}</td>
                      <td className={tdBase}>{e.actorRole}</td>
                      <td className={tdBase}>{fmt(e.actorId)}</td>
                      <td className={tdBase}>{fmt(e.field)}</td>
                      <td className={`${tdBase} text-slate-500`}>{fmt(e.before)}</td>
                      <td className={tdBase}>{fmt(e.after)}</td>
                      <td className={`${tdBase} text-slate-500`}>{fmt(e.reason)}</td>
                      <td className={`${tdBase} whitespace-nowrap text-slate-500`}>{e.occurredAt}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Scroll>
          </div>
        </section>

        {/* 5. Replay — foundational proof sequence ----------------------- */}
        <section
          id="replay"
          aria-labelledby="replay-h"
          className="border-t border-white/10 pt-7"
        >
          <Eyebrow accent>Replay proof</Eyebrow>
          <h3
            id="replay-h"
            className="mt-2 text-xl font-semibold tracking-tight text-white"
          >
            State is rebuilt by replaying the log
          </h3>
          <p className="mt-3 max-w-2xl text-[0.9rem] leading-6 text-slate-400">
            Each row is the report projection after replaying events up to that
            step — the same pure derivation, run incrementally.
          </p>
          <div className="mt-5 overflow-hidden rounded-xl border border-white/10">
            <Scroll>
              <table className="w-full min-w-[48rem] border-collapse text-[0.76rem]">
                <caption className="sr-only">
                  Report projection after each replayed event
                </caption>
                <thead>
                  <tr>
                    {['#', 'event applied', 'currentStatus', 'currentAssigneeId', 'currentSeverityAssessmentId', 'currentSlaDueAt', 'mergedIntoReportId'].map(
                      (h) => (
                        <th key={h} scope="col" className={thBase}>
                          {h}
                        </th>
                      ),
                    )}
                  </tr>
                </thead>
                <tbody className="font-mono text-slate-300">
                  {view.replay.map(({ step, event, projection }) => (
                    <tr key={event.id}>
                      <td className={`${tdBase} tabular-nums text-amber-300/70`}>{step}</td>
                      <td className={`${tdBase} font-medium text-slate-100`}>{event.type}</td>
                      <td className={tdBase}>{projection.currentStatus}</td>
                      <td className={tdBase}>{fmt(projection.currentAssigneeId)}</td>
                      <td className={tdBase}>{fmt(projection.currentSeverityAssessmentId)}</td>
                      <td className={`${tdBase} whitespace-nowrap`}>{fmt(projection.currentSlaDueAt)}</td>
                      <td className={tdBase}>{fmt(projection.mergedIntoReportId)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Scroll>
          </div>
        </section>

        {/* 6. Cache correction — HERO PROOF, forensic before/after -------- */}
        <section
          id="stale"
          aria-labelledby="stale-h"
          className="relative mt-8 overflow-hidden rounded-2xl border border-amber-400/20 bg-white/[0.02] p-6 sm:p-8"
        >
          <span aria-hidden className="absolute inset-y-0 left-0 w-px bg-amber-400/30" />
          <Eyebrow accent>The proof</Eyebrow>
          <h3
            id="stale-h"
            className="mt-2 max-w-2xl text-2xl font-semibold leading-tight tracking-tight text-white sm:text-[1.85rem]"
          >
            A corrupted cache loses to the authoritative replay.
          </h3>
          <p className="mt-4 max-w-2xl text-[0.92rem] leading-7 text-slate-300">
            We inject a deliberately wrong cached state, then re-derive the record
            from its event log. The cached values never win — the log is
            authoritative by construction.
          </p>

          <div className="mt-7 overflow-hidden rounded-xl border border-white/10 bg-[#0b1020]">
            <div className="grid grid-cols-[minmax(7rem,1fr)_1.3fr_1.3fr] border-b border-white/10 px-4 py-2.5 font-mono text-[0.6rem] uppercase tracking-[0.16em]">
              <span className="text-slate-600">field</span>
              <span className="text-slate-500">corrupted cache sample</span>
              <span className="text-amber-300/80">authoritative replay result</span>
            </div>
            {correction.map((row, i) => (
              <div
                key={row.field}
                className={`grid grid-cols-[minmax(7rem,1fr)_1.3fr_1.3fr] items-baseline px-4 py-3.5 ${
                  i > 0 ? 'border-t border-white/[0.06]' : ''
                }`}
              >
                <span className="font-mono text-[0.68rem] uppercase tracking-[0.12em] text-slate-500">
                  {row.field}
                </span>
                <span className="break-all font-mono text-[0.84rem] text-slate-500 line-through decoration-slate-600">
                  {row.corrupted}
                </span>
                <span className="break-all font-mono text-[0.84rem] font-medium text-white">
                  {row.authoritative}
                </span>
              </div>
            ))}
          </div>
          <p className="mt-4 max-w-2xl text-[0.82rem] leading-6 text-slate-500">
            Struck values are the injected cache; the authoritative column is
            replayed purely from the event log. No remediation step is involved —
            the derivation simply ignores the bad cache.
          </p>
        </section>

        {/* =============================== MOVEMENT III — BOUNDARIES PROVEN === */}
        <Movement numeral="III" title="Boundaries proven" />

        {/* 7. Severity — quieted, schematic, illustrative ---------------- */}
        <section
          id="severity"
          aria-labelledby="severity-h"
          className="border-t border-white/10 pt-7"
        >
          <Eyebrow>Illustrative severity model</Eyebrow>
          <h3 id="severity-h" className="mt-2 text-base font-semibold text-white">
            Severity supports judgment; it does not certify risk
          </h3>
          <p className="mt-3 max-w-2xl text-[0.86rem] leading-6 text-slate-400">
            A locked, deliberately small likelihood-by-consequence grid. It is an
            Illustrative severity model — schematic decision support, not a
            certified risk methodology.
          </p>
          <div className="mt-5 overflow-hidden rounded-xl border border-white/10">
            <Scroll>
              <table className="w-full min-w-[34rem] border-collapse text-center text-[0.78rem]">
                <caption className="sr-only">
                  Locked 3 by 4 likelihood by consequence severity matrix,
                  illustrative only
                </caption>
                <thead>
                  <tr>
                    <th
                      scope="col"
                      className="border-b border-r border-white/10 px-3 py-2.5 text-left font-mono text-[0.6rem] uppercase tracking-[0.14em] text-slate-600"
                    >
                      likelihood \ consequence
                    </th>
                    {CONSEQUENCES.map((c) => (
                      <th
                        key={c}
                        scope="col"
                        className="border-b border-white/10 px-3 py-2.5 font-mono text-[0.62rem] uppercase tracking-[0.12em] text-slate-400"
                      >
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {LIKELIHOODS.map((l) => (
                    <tr key={l}>
                      <th
                        scope="row"
                        className="border-b border-r border-white/10 px-3 py-2.5 text-left font-mono text-[0.7rem] text-slate-300"
                      >
                        {l}
                      </th>
                      {CONSEQUENCES.map((c) => {
                        const band = SEVERITY_MATRIX[l][c];
                        return (
                          <td
                            key={c}
                            className="border-b border-white/[0.06] px-3 py-2.5"
                          >
                            <span className={`font-mono text-[0.72rem] tracking-wide ${bandTone(band)}`}>
                              {band}
                            </span>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </Scroll>
          </div>

          <div className="mt-5">
            <p className="font-mono text-[0.62rem] uppercase tracking-[0.16em] text-slate-600">
              SLA mapping by risk band
            </p>
            <DataGrid
              rows={BANDS.map((b) => [
                b,
                `${SLA_HOURS[b]} hour${SLA_HOURS[b] === 1 ? '' : 's'}`,
              ])}
            />
          </div>
        </section>

        {/* 8. Anonymous enforcement — supporting privacy proof ----------- */}
        <section
          id="anonymous"
          aria-labelledby="anonymous-h"
          className="border-t border-white/10 pt-7"
        >
          <Eyebrow>Privacy boundary</Eyebrow>
          <h3 id="anonymous-h" className="mt-2 text-base font-semibold text-white">
            Anonymous is enforced at the record layer
          </h3>

          {anonSeed && anonSeedExport ? (
            <>
              <DataGrid
                rows={[
                  ['seed report id', anonSeed.report.id],
                  ['Report.reporterId', fmt(anonSeed.report.reporterId)],
                  ['export snapshot.reporterId', anonSeedExport.snapshot.reporterId],
                ]}
              />
              <div className="mt-5">
                <p className="font-mono text-[0.62rem] uppercase tracking-[0.16em] text-slate-600">
                  Reporter-role ActivityEvents (actor id is null)
                </p>
                <DataGrid
                  rows={anonSeed.events
                    .filter((e) => e.actorRole === 'reporter')
                    .map((e) => [e.type, `actorId = ${fmt(e.actorId)}`])}
                />
              </div>
            </>
          ) : null}

          <div className="mt-6">
            <p className="font-mono text-[0.62rem] uppercase tracking-[0.16em] text-slate-600">
              Full anonymous lifecycle — creation → evidence → triage → assignment →
              severity review → export
            </p>
            <p className="mt-2 max-w-2xl text-[0.8rem] leading-6 text-slate-500">
              Built in this viewer by feeding a fake reporter identity (
              <code className="break-all text-slate-400">{anonymousLifecycle.secret}</code>
              ) into every command. It must never persist.
            </p>
            <div className="mt-4 overflow-hidden rounded-xl border border-white/10">
              <Scroll>
                <table className="w-full min-w-[34rem] border-collapse text-[0.76rem]">
                  <caption className="sr-only">
                    Anonymous report lifecycle stages with null actor identity
                  </caption>
                  <thead>
                    <tr>
                      {['stage', 'event type', 'actor role', 'actor id', 'occurredAt'].map((h) => (
                        <th key={h} scope="col" className={thBase}>
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="font-mono text-slate-300">
                    {anonymousLifecycle.stages.map((s, i) => (
                      <tr key={`${s.eventType}-${i}`}>
                        <td className={tdBase}>{s.label}</td>
                        <td className={`${tdBase} font-medium text-slate-100`}>{s.eventType}</td>
                        <td className={tdBase}>{s.actorRole}</td>
                        <td className={`${tdBase} text-slate-500`}>{fmt(s.actorId)}</td>
                        <td className={`${tdBase} whitespace-nowrap text-slate-500`}>{s.occurredAt}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Scroll>
            </div>
            <p className="mt-4 flex flex-wrap items-baseline gap-2 border-l border-white/15 pl-3 font-mono text-[0.78rem]">
              <span className="uppercase tracking-[0.14em] text-slate-500">
                secret leaked across lifecycle
              </span>
              <span className="text-slate-600">—</span>
              <span className="font-semibold text-white">
                {String(anonymousLifecycle.secretLeaked)}
              </span>
            </p>
          </div>
          <p className="mt-5 text-[0.86rem] leading-6 text-slate-400">
            Anonymous reporting removes identity from the record layer, not just
            from the UI.
          </p>
        </section>

        {/* 9. Export — supporting boundary close ------------------------- */}
        <section
          id="export"
          aria-labelledby="export-h"
          className="border-t border-white/10 pt-7"
        >
          <Eyebrow>Local-only export</Eyebrow>
          <h3 id="export-h" className="mt-2 text-base font-semibold text-white">
            Export stays local-only
          </h3>
          <DataGrid
            rows={[
              ['isLocalOnly', String(view.exportRecord.isLocalOnly)],
              ['carries SyncMeta', String('syncMeta' in view.exportRecord)],
              ['format', view.exportRecord.format],
              ['generatedAt', view.exportRecord.generatedAt],
            ]}
          />
          <div className="mt-5">
            <p className="font-mono text-[0.62rem] uppercase tracking-[0.16em] text-slate-600">
              snapshot fields
            </p>
            <DataGrid
              rows={Object.entries(view.exportRecord.snapshot).map(([k, v]) => [
                k,
                v,
              ])}
            />
          </div>
          <p className="mt-4 text-[0.82rem] leading-6 text-slate-500">
            {selected.report.isAnonymous
              ? 'Selected report is anonymous → snapshot.reporterId is null.'
              : 'Selected report is attributed → reporterId is present in the snapshot, but no SyncMeta is ever attached.'}
          </p>
        </section>
      </main>

      <footer className="mx-auto mt-12 max-w-4xl border-t border-white/10 px-5 py-8 sm:px-8">
        <p className="font-mono text-[0.66rem] uppercase tracking-[0.2em] text-slate-600">
          Read-only model proof · Catch / SafeOps Object Model v1.2 · Standalone
          noindex prototype
        </p>
      </footer>
    </div>
  );
}
