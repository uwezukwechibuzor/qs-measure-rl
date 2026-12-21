#!/usr/bin/env tsx
// Extract a boq-extract measurement schedule from an architectural floor plan image.
//
// Uses the Anthropic vision API to interpret the floor plan and produce a text
// schedule in the format accepted by the boq-extract family.
//
// Usage:
//   ANTHROPIC_API_KEY=sk-ant-... tsx scripts/extract-image.ts <path/to/floorplan.jpg>
//   tsx scripts/extract-image.ts <path/to/floorplan.jpg> --out schedule.txt
//   tsx scripts/extract-image.ts <path/to/floorplan.jpg> --measure --ruleset qsrl-nrm2
//
// Environment:
//   ANTHROPIC_API_KEY — required for vision extraction
//   DOTENV_PATH       — path to .env file (default: .env in project root)
//
// Pipeline:
//   image (JPG/PNG/BMP) → base64 → Claude vision → text schedule → (optional) measure()

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');

// ── Load .env if present ──────────────────────────────────────────────────────

const envPath = join(ROOT, '.env');
if (existsSync(envPath)) {
  for (const line of readFileSync(envPath, 'utf-8').split('\n')) {
    const m = line.match(/^([A-Z_][A-Z0-9_]*)=(.*)/);
    if (m && m[1] && !process.env[m[1]]) process.env[m[1]] = m[2]?.replace(/^["']|["']$/g, '');
  }
}

// ── Arg parsing ───────────────────────────────────────────────────────────────

const args = process.argv.slice(2);
const imagePath = args.find(a => !a.startsWith('-'));
if (!imagePath) {
  process.stderr.write('Usage: tsx scripts/extract-image.ts <floorplan.jpg> [--out schedule.txt] [--measure] [--ruleset qsrl-nrm2]\n');
  process.exit(1);
}

const outIdx = args.indexOf('--out');
const outPath = outIdx !== -1 ? args[outIdx + 1] : undefined;
const doMeasure = args.includes('--measure');
const rulesetIdx = args.indexOf('--ruleset');
const ruleset = rulesetIdx !== -1 ? (args[rulesetIdx + 1] ?? 'qsrl-nrm2') : 'qsrl-nrm2';

// ── MIME type ─────────────────────────────────────────────────────────────────

function mimeForExt(p: string): string {
  const ext = extname(p).toLowerCase();
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
  if (ext === '.png') return 'image/png';
  if (ext === '.gif') return 'image/gif';
  if (ext === '.webp') return 'image/webp';
  return 'image/jpeg';
}

// ── Vision prompt ─────────────────────────────────────────────────────────────

const SYSTEM_PROMPT = `You are a quantity surveyor reading an architectural floor plan.
Your job is to extract building dimensions from the drawing and produce a measurement
schedule in a specific text format.

Output ONLY the measurement schedule — no explanations, no markdown, no preamble.
Follow this exact format:

MEASUREMENT SCHEDULE — <BUILDING TYPE>
Drawing ref: <drawing reference if visible, else UNKNOWN>

ENVELOPE
  External plan: <W> × <D> mm  (E-W × N-S, to outer face of walls)
  Storey height: <H> mm
  External wall thickness: <T> mm

INTERNAL WALLS
  Wall P1: N-S, centreline x = <X> mm from west face, thickness <T> mm
  Wall P2: E-W, centreline y = <Y> mm from south face, thickness <T> mm
  (list all significant load-bearing or partition walls that divide spaces)

FOUNDATION
  Strip foundation to external walls: depth <D> mm, trench width <W> mm

OPENINGS
  South elevation
    <N> no.  <W> × <H> mm   <window|door>
  East elevation
    <N> no.  <W> × <H> mm   <window|door>
  North elevation
    <N> no.  <W> × <H> mm   <window|door>
  West elevation
    <N> no.  <W> × <H> mm   <window|door>
  Wall P1
    <N> no.  <W> × <H> mm   <door>

Rules for dimension extraction:
- If room internal dimensions are labelled (e.g. 3.0M × 3.0M), use them to derive overall external dimensions.
  Add external wall thickness (230mm if unknown) to each side.
  Add internal wall thickness (100mm) between rooms.
- If no storey height is shown, use 2700 mm (standard residential).
- If no foundation is shown, use depth 600 mm, trench width 600 mm.
- If no wall thickness is shown, use 230 mm external, 100 mm internal.
- If opening sizes are not labelled, estimate from standard sizes:
  external doors 900 × 2100 mm, windows 900 × 1200 mm, internal doors 800 × 2000 mm.
- Identify wall index from layout: wall 0 = south, 1 = east, 2 = north, 3 = west.
- Round all dimensions to the nearest 10 mm.
- Use mm throughout (convert metres: 1.0 M = 1000 mm).`;

// ── Anthropic vision call ─────────────────────────────────────────────────────

async function extractScheduleFromImage(imageBytes: Buffer, mimeType: string): Promise<string> {
  const apiKey = process.env['ANTHROPIC_API_KEY'];
  if (!apiKey) {
    throw new Error('ANTHROPIC_API_KEY is not set. Set it in .env or the shell environment.');
  }

  const base64 = imageBytes.toString('base64');

  const body = {
    model: 'claude-sonnet-4-6',
    max_tokens: 1024,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'image',
            source: { type: 'base64', media_type: mimeType, data: base64 },
          },
          {
            type: 'text',
            text: 'Please extract the building measurement schedule from this floor plan.',
          },
        ],
      },
    ],
  };

  const resp = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify(body),
  });

  if (!resp.ok) {
    const err = await resp.text();
    throw new Error(`Anthropic API error ${resp.status}: ${err}`);
  }

  const data = await resp.json() as { content: Array<{ type: string; text: string }> };
  const textBlock = data.content.find(b => b.type === 'text');
  if (!textBlock) throw new Error('No text in Anthropic response');
  return textBlock.text;
}

// ── Main ──────────────────────────────────────────────────────────────────────

async function main(): Promise<void> {
  if (!existsSync(imagePath as string)) {
    process.stderr.write(`Image not found: ${imagePath}\n`);
    process.exit(1);
  }

  const imageBytes = readFileSync(imagePath as string);
  const mimeType = mimeForExt(imagePath as string);

  process.stderr.write(`[extract-image] Reading floor plan: ${imagePath} (${mimeType})\n`);
  process.stderr.write('[extract-image] Calling Claude vision API...\n');

  const schedule = await extractScheduleFromImage(imageBytes, mimeType);

  process.stderr.write('[extract-image] Schedule extracted.\n\n');
  process.stdout.write(schedule + '\n');

  if (outPath) {
    writeFileSync(outPath, schedule, 'utf-8');
    process.stderr.write(`[extract-image] Wrote schedule → ${outPath}\n`);
  }

  if (doMeasure) {
    process.stderr.write(`\n[extract-image] Measuring with ruleset ${ruleset}...\n`);

    // Dynamically import measure to avoid circular dep issues
    const { measure } = await import('../src/measure.js') as { measure: (r: unknown) => unknown };
    const result = measure({
      family: 'boq-extract',
      ruleset,
      model: { kind: 'drawing-description', text: schedule },
    });

    process.stdout.write('\n--- BOQ RESULTS ---\n');
    process.stdout.write(JSON.stringify(result, (_k, v) => typeof v === 'bigint' ? String(v) : v, 2) + '\n');
  }
}

main().catch(err => {
  process.stderr.write(`Error: ${(err as Error).message}\n`);
  process.exit(1);
});
