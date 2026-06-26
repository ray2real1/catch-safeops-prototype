#!/usr/bin/env node
/**
 * Claim-safety verifier for the standalone Catch / SafeOps prototype.
 *
 * Fails (exit 1) if scanned source copy either:
 *   - makes a FORBIDDEN affirmative capability claim, or
 *   - is MISSING a REQUIRED boundary disclaimer phrase.
 *
 * The hard part: several forbidden substrings ("emergency dispatch",
 * "production safety system", "real PII", …) also appear legitimately inside
 * required disclaimers ("No emergency dispatch", "not a production safety
 * system"). So a forbidden phrase is only a violation when used AFFIRMATIVELY —
 * i.e. NOT negated within the same sentence. Negation is detected per sentence
 * (from the previous sentence boundary up to the match), which correctly
 * handles list disclaimers like "does not provide A, B, or C".
 *
 * Plain Node, no dependencies. Does NOT scan this script's own directory
 * (scripts/), so the patterns/strings below are never self-flagged.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';

const ROOT = process.cwd();
const SCAN_DIRS = ['app', 'lib', 'data', 'types'];
const SCAN_FILES = ['README.md'];
const EXTS = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.md', '.css']);
const IGNORE_DIRS = new Set(['node_modules', '.next', '.git', '.vercel', 'scripts']);

/**
 * Forbidden affirmative capability claims. Each is only reported when it is NOT
 * negated within its sentence, so required disclaimers reusing the same words
 * pass cleanly.
 */
const FORBIDDEN = [
  'OSHA compliant', 'OSHA-certified', 'certified safety system', 'certified',
  'compliance-ready', 'compliance certification', 'production safety system',
  'production deployment', 'deployed in operations', 'emergency dispatch',
  'dispatches emergency response', 'validated risk methodology',
  'validated severity model', 'real incident reporting', 'real PII',
  'tamper-proof', 'immutable ledger', 'enterprise adoption',
  'live operational system', 'safety-approved', 'official safety workflow',
  'certified compliance workflow',
];

/** Required boundary disclaimer phrases (case-insensitive substring match). */
const REQUIRED = [
  'Read-only model proof', 'Standalone noindex prototype',
  'Simulated immutable record', 'Illustrative severity model', 'Local-only',
  'No emergency dispatch', 'No compliance certification', 'No real PII',
  'not a production safety system',
];

const NEGATION = /\b(no|not|never|without|cannot|non)\b|n['’]t\b/i;

function collect(dir, acc) {
  let entries;
  try { entries = readdirSync(dir); } catch { return; }
  for (const name of entries) {
    if (IGNORE_DIRS.has(name)) continue;
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) collect(p, acc);
    else if (EXTS.has(extname(name))) acc.push(p);
  }
}

const files = [];
for (const d of SCAN_DIRS) collect(join(ROOT, d), files);
for (const f of SCAN_FILES) {
  try { statSync(join(ROOT, f)); files.push(join(ROOT, f)); } catch { /* absent */ }
}

/**
 * Text from the start of the current sentence up to idx. A sentence starts
 * after the nearest preceding `.`/`!`/`?` OR after a blank line (paragraph
 * break). Newlines inside a sentence are kept, so a disclaimer that wraps
 * across comment lines (e.g. "...NOT a validated or\n * certified ...") is
 * evaluated as one unit, while negations never leak across paragraphs.
 */
function precedingSentence(text, idx) {
  let sentenceStart = 0;
  for (let i = idx - 1; i >= 0; i--) {
    if ('.!?'.includes(text[i])) { sentenceStart = i + 1; break; }
  }
  // Nearest preceding blank line (\n, optional whitespace, \n).
  let paragraphStart = 0;
  let nlRun = 0;
  for (let i = idx - 1; i >= 0; i--) {
    const c = text[i];
    if (c === '\n') { nlRun++; if (nlRun >= 2) { paragraphStart = i + 1; break; } }
    else if (c === ' ' || c === '\t' || c === '\r') { /* whitespace-only line */ }
    else { nlRun = 0; }
  }
  return text.slice(Math.max(sentenceStart, paragraphStart), idx);
}
const lineOf = (text, idx) => text.slice(0, idx).split('\n').length;
const escapeRe = (s) => s.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&');

const violations = [];
const corpusParts = [];

for (const file of files) {
  const text = readFileSync(file, 'utf8');
  corpusParts.push(text);
  const rel = file.slice(ROOT.length + 1);
  for (const phrase of FORBIDDEN) {
    const re = new RegExp(escapeRe(phrase), 'gi');
    let m;
    while ((m = re.exec(text)) !== null) {
      const ctx = precedingSentence(text, m.index);
      if (!NEGATION.test(ctx)) {
        violations.push({
          rel,
          line: lineOf(text, m.index),
          phrase: m[0],
          snippet: '…' + ctx.trim().slice(-48) + '«' + m[0] + '»',
        });
      }
    }
  }
}

const corpus = corpusParts.join('\n').toLowerCase();
const missing = REQUIRED.filter((p) => !corpus.includes(p.toLowerCase()));

console.log(`claim-safety verifier — scanned ${files.length} files`);

let ok = true;
if (missing.length) {
  ok = false;
  console.log('\n✖ MISSING required boundary phrase(s):');
  for (const p of missing) console.log(`   - "${p}"`);
} else {
  console.log(`✓ all ${REQUIRED.length} required boundary phrases present`);
}

if (violations.length) {
  ok = false;
  console.log('\n✖ FORBIDDEN affirmative claim(s) found (not negated in-sentence):');
  for (const v of violations) {
    console.log(`   - ${v.rel}:${v.line}  "${v.phrase}"   ${v.snippet}`);
  }
} else {
  console.log('✓ no forbidden affirmative capability claims found');
}

if (!ok) {
  console.log('\nclaim-safety: FAIL');
  process.exit(1);
}
console.log('\nclaim-safety: PASS');
process.exit(0);
