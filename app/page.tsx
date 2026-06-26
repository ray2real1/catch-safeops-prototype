import type { Metadata } from "next";
import Link from "next/link";

/**
 * Standalone index for the Catch / SafeOps model-proof prototype. Points to the
 * read-only model proof viewer. noindex.
 */
export const metadata: Metadata = {
  robots: { index: false, follow: false }
};

export default function Home() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-16 space-y-4">
      <p className="text-[0.7rem] font-mono uppercase tracking-[0.2em] text-sky-300/70">
        Standalone prototype · noindex
      </p>
      <h1 className="text-2xl font-bold text-white">
        Catch / SafeOps — Standalone Model Proof
      </h1>
      <p className="text-sm text-slate-300">
        A read-only prototype demonstrating the Catch / SafeOps Object Model
        v1.2: event-sourced records, replayable state,
        anonymous-at-the-record-layer handling, local-only export boundaries,
        and illustrative severity logic.
      </p>
      <p className="text-sm text-slate-400">
        This is a portfolio prototype, not a production safety system. It does
        not provide emergency dispatch, compliance certification, or validated
        risk methodology.
      </p>
      <Link
        href="/lab/catch-model-viewer"
        className="inline-block rounded-lg border border-white/15 bg-white/[0.04] px-4 py-2 text-sm text-sky-100 hover:bg-white/[0.08]"
      >
        Open the read-only model proof viewer →
      </Link>
    </main>
  );
}
