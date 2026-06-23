import type { Metadata } from "next";
import Link from "next/link";

/**
 * Minimal internal index. Not a marketing page and not a product shell — it
 * only points to the read-only model proof viewer. noindex.
 */
export const metadata: Metadata = {
  robots: { index: false, follow: false }
};

export default function Home() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-16 space-y-4">
      <p className="text-[0.7rem] font-mono uppercase tracking-[0.2em] text-sky-300/70">
        Internal prototype · not for public indexing
      </p>
      <h1 className="text-2xl font-bold text-white">
        Catch / SafeOps — Standalone Prototype
      </h1>
      <p className="text-sm text-slate-300">
        Local-only proof of the Object Model v1.2. There is no capture UI, no
        product shell, and no marketing content here yet.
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
