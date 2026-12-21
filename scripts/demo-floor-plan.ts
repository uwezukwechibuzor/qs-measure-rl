#!/usr/bin/env tsx
// Demo: measure a residential floor plan from a JPG image.
//
// Two modes:
//   1. Vision mode (default): sends image to Claude vision API → extracts schedule → measures
//   2. Manual mode (--manual): uses a pre-extracted schedule (for when API key is unavailable)
//
// This demo uses the floor plan image: 916ad15dff10cdf9087b58f4fc2c6673.jpg
// which shows a 2-bedroom unit with kitchen, dining, living room, bathroom, and porch.
//
// Visually extracted dimensions from that image:
//   - Bedroom 1: 3.0M × 3.0M
//   - Bedroom 2: 3.0M × 3.0M
//   - Kitchen:   3.0M × 2.0M
//   - Dining:    3.0M × 2.3M
//   - Living:    3.0M × 3.0M
//   - Bathroom:  compact (~1.2M × 3.0M, inferred from residual space)
//   - Overall:   6 400 × 7 800 mm external (150mm ext walls, 100mm int walls)
//
// Usage:
//   npx tsx scripts/demo-floor-plan.ts <image.jpg> [--ruleset qsrl-nrm2]
//   npx tsx scripts/demo-floor-plan.ts <image.jpg> --manual [--ruleset qsrl-nrm2]

import { readFileSync, existsSync } from 'node:fs';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');

// Load .env
const envPath = join(ROOT, '.env');
if (existsSync(envPath)) {
  for (const line of readFileSync(envPath, 'utf-8').split('\n')) {
    const m = line.match(/^([A-Z_][A-Z0-9_]*)=(.*)/);
    if (m && m[1] && !process.env[m[1]]) process.env[m[1]] = m[2]?.replace(/^["']|["']$/g, '');
  }
}

const args = process.argv.slice(2);
const imagePath = args.find(a => !a.startsWith('-'));
const useManual = args.includes('--manual') || !process.env['ANTHROPIC_API_KEY'];
const rulesetIdx = args.indexOf('--ruleset');
const ruleset = rulesetIdx !== -1 ? (args[rulesetIdx + 1] ?? 'qsrl-nrm2') : 'qsrl-nrm2';

// ── Hand-extracted schedule (from visual inspection of the floor plan image) ──
//
// Dimension sheet working:
//   Plan dimensions (read from room labels):
//     E-W: 3 000 (bedroom W) + 100 (int wall) + 3 000 (kitchen/living E) = 6 100 int
//          + 2 × 150 ext = 6 400 mm external
//     N-S: 2 000 (kitchen) + 100 + 2 300 (dining) + 100 + 3 000 (living) = 7 500 int
//          + 2 × 150 ext = 7 800 mm external
//   Left column bathroom space:
//     7 500 - 3 000 (bed1) - 100 - 3 000 (bed2) - 100 = 1 300 mm → compact wet room
//   Internal wall P1 (N-S divider):
//     centreline x = 150 + 3 000 + 50 = 3 200 mm from west face
//   Storey height: 2 700 mm (residential standard, not shown in drawing)
//   Foundation: 600 deep × 600 wide (residential standard, not shown)
//
//   Openings from symbol inspection:
//     South: main entrance door (from living room to porch)
//     East:  dining + living room windows
//     North: kitchen ventilation window + bathroom ventilation window
//     West:  bedroom 1 + bedroom 2 windows
//     P1:    3 internal doors (bedroom1 → kitchen zone, bathroom, bedroom2 → living zone)

const MANUAL_SCHEDULE = `MEASUREMENT SCHEDULE — 2-BEDROOM RESIDENTIAL UNIT
Drawing ref: FLOOR-PLAN-01

ENVELOPE
  External plan: 6 400 × 7 800 mm  (E-W × N-S, to outer face of walls)
  Storey height: 2 700 mm
  External wall thickness: 150 mm

INTERNAL WALLS
  Wall P1: N-S, centreline x = 3 200 mm from west face, thickness 100 mm

FOUNDATION
  Strip foundation to external walls: depth 600 mm, trench width 600 mm

OPENINGS
  South elevation
    1 no.    900 × 2 100 mm   door
  East elevation
    2 no.    900 × 1 200 mm   window
  North elevation
    2 no.    600 ×   600 mm   window
  West elevation
    2 no.    900 × 1 200 mm   window
  Wall P1
    3 no.    800 × 2 000 mm   door`;

// ── Vision extraction (when ANTHROPIC_API_KEY is set) ─────────────────────────

async function extractFromVision(imageFile: string): Promise<string> {
  const apiKey = process.env['ANTHROPIC_API_KEY']!;
  const bytes = readFileSync(imageFile);
  const base64 = bytes.toString('base64');
  const ext = extname(imageFile).toLowerCase();
  const mime = ext === '.png' ? 'image/png' : 'image/jpeg';

  const system = `You are a quantity surveyor reading an architectural floor plan.
Extract building dimensions and produce a measurement schedule in this exact format (mm throughout):

MEASUREMENT SCHEDULE — <BUILDING TYPE>
Drawing ref: <ref or UNKNOWN>

ENVELOPE
  External plan: <W> × <D> mm  (E-W × N-S, to outer face of walls)
  Storey height: <H> mm
  External wall thickness: <T> mm

INTERNAL WALLS
  Wall P1: N-S, centreline x = <X> mm from west face, thickness <T> mm
  (list all significant walls)

FOUNDATION
  Strip foundation to external walls: depth <D> mm, trench width <W> mm

OPENINGS
  South elevation
    <N> no.  <W> × <H> mm   <window|door>
  (etc. for each elevation and internal wall)

Rules: If room sizes are given in metres, convert to mm and derive overall external
dimensions by adding wall thicknesses. Use 2700mm storey height and 600mm foundation
if not shown. Use 230mm external walls and 100mm internal walls if not shown.
Output ONLY the schedule — no explanations.`;

  const resp = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-api-key': apiKey, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      system,
      messages: [{ role: 'user', content: [
        { type: 'image', source: { type: 'base64', media_type: mime, data: base64 } },
        { type: 'text', text: 'Extract the measurement schedule from this floor plan.' },
      ] }],
    }),
  });
  if (!resp.ok) throw new Error(`API ${resp.status}: ${await resp.text()}`);
  const data = await resp.json() as { content: Array<{ type: string; text: string }> };
  return data.content.find(b => b.type === 'text')?.text ?? '';
}

// ── Measure ───────────────────────────────────────────────────────────────────

function fmtItems(items: Record<string, { unit: string; quantity: string; sourceRef: string }>): void {
  const rows = Object.entries(items).map(([k, v]) => [k, v.quantity, v.unit, v.sourceRef] as const);
  const colW = [
    Math.max(...rows.map(r => r[0].length), 15),
    Math.max(...rows.map(r => r[1].length), 8),
    4,
  ];
  const header = `  ${'Item'.padEnd(colW[0]!)}  ${'Quantity'.padStart(colW[1]!)}  Unit`;
  process.stdout.write(header + '\n');
  process.stdout.write('  ' + '─'.repeat(header.length - 2) + '\n');
  for (const [item, qty, unit] of rows) {
    process.stdout.write(`  ${item.padEnd(colW[0]!)}  ${qty.padStart(colW[1]!)}  ${unit}\n`);
  }
}

async function main(): Promise<void> {
  let schedule: string;

  if (useManual || !imagePath) {
    if (!useManual && !imagePath) {
      process.stderr.write('No image path provided; using manually-extracted schedule.\n');
    } else if (!process.env['ANTHROPIC_API_KEY']) {
      process.stderr.write('[demo] ANTHROPIC_API_KEY not found — using manually-extracted schedule.\n');
      process.stderr.write('[demo] Set ANTHROPIC_API_KEY in .env or shell to enable vision extraction.\n\n');
    }
    schedule = MANUAL_SCHEDULE;
    process.stdout.write('=== EXTRACTED MEASUREMENT SCHEDULE ===\n');
    process.stdout.write('(source: manual visual inspection of floor plan)\n\n');
    process.stdout.write(schedule + '\n\n');
  } else {
    if (!existsSync(imagePath)) {
      process.stderr.write(`Image not found: ${imagePath}\n`); process.exit(1);
    }
    process.stderr.write(`[demo] Sending ${imagePath} to Claude vision...\n`);
    schedule = await extractFromVision(imagePath);
    process.stdout.write('=== EXTRACTED MEASUREMENT SCHEDULE ===\n');
    process.stdout.write('(source: Claude vision API)\n\n');
    process.stdout.write(schedule + '\n\n');
  }

  // Run measurement
  const { measure } = await import('../src/measure.js') as {
    measure: (r: { family: string; ruleset: string; model: { kind: string; text: string } }) => { items: Record<string, { unit: string; quantity: string; sourceRef: string }> }
  };

  for (const rs of [ruleset]) {
    process.stdout.write(`=== BOQ — ${rs.toUpperCase()} ===\n`);
    try {
      const result = measure({ family: 'boq-extract', ruleset: rs, model: { kind: 'drawing-description', text: schedule } });
      fmtItems(result.items);
    } catch (e) {
      process.stdout.write(`  ERROR: ${(e as Error).message}\n`);
    }
    process.stdout.write('\n');
  }
}

main().catch(err => { process.stderr.write(`Error: ${(err as Error).message}\n`); process.exit(1); });
