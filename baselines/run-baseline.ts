#!/usr/bin/env tsx
// Runs a single baseline evaluation against an LLM API and grades the result.
//
// Requires:
//   ANTHROPIC_API_KEY env var (or other provider key — adapt MODEL/provider below)
//
// Usage:
//   ANTHROPIC_API_KEY=sk-ant-... tsx baselines/run-baseline.ts --model claude-sonnet-4-6
//   ANTHROPIC_API_KEY=sk-ant-... tsx baselines/run-baseline.ts --model claude-opus-4-8 --out results/opus
//
// The script:
//   1. Assembles the eval prompt from task/ files
//   2. Calls the LLM API (keys from environment only — never hard-coded)
//   3. Extracts the TypeScript code block from the response
//   4. Saves it to --out directory (default: baselines/results/<model>/)
//   5. Runs tsx scripts/grade.ts on the submission
//   6. Optionally runs analyze-confusion.ts
//
// IMPORTANT: submitted measure.ts files are NOT committed to this repo.
// They may contain content derived from published standards text.
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import process from 'node:process';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');

function arg(flag: string, def = ''): string {
  const idx = process.argv.indexOf(flag);
  return (idx !== -1 && process.argv[idx + 1]) ? (process.argv[idx + 1] as string) : def;
}

const model = arg('--model', 'claude-sonnet-4-6');
const outDir = arg('--out', join(__dirname, 'results', model));
const skipGrade = process.argv.includes('--skip-grade');

const apiKey = process.env['ANTHROPIC_API_KEY'] ?? '';
if (!apiKey) {
  console.error('ANTHROPIC_API_KEY is not set. Export it before running.');
  process.exit(1);
}

// ── Assemble eval prompt ───────────────────────────────────────────────────────

function readFile(path: string): string {
  return readFileSync(path, 'utf-8');
}

const TASK_DIR = join(ROOT, 'task');
const taskMd    = readFile(join(TASK_DIR, 'TASK.md'));
const typesTs   = readFile(join(TASK_DIR, 'types.ts'));

const exampleFiles = [
  'boq/single-room-box.json',
  'boq/two-room-bungalow.json',
  'area/simple-office.json',
  'costplan/simple-costplan.json',
];

let examplesBlock = '';
for (const f of exampleFiles) {
  const path = join(TASK_DIR, 'examples', f);
  if (existsSync(path)) {
    examplesBlock += `### ${f}\n\`\`\`json\n${readFile(path)}\`\`\`\n\n`;
  }
}

const rulesetIds = ['qsrl-nrm2', 'qsrl-smm7', 'qsrl-besmm4', 'qsrl-cmp', 'qsrl-ipms', 'qsrl-nrm1'];
let rulesetDocs = '';
for (const id of rulesetIds) {
  const path = join(TASK_DIR, 'rulesets', `${id}.md`);
  if (existsSync(path)) {
    rulesetDocs += `### ${id}\n\n${readFile(path)}\n\n`;
  }
}

const userPrompt = `You are a quantity surveyor implementing a construction measurement engine.

Your task: implement the \`measure()\` function in TypeScript.

## Types

\`\`\`typescript
${typesTs}
\`\`\`

## Task instructions

${taskMd}

## Rulesets

${rulesetDocs}

## Examples

${examplesBlock}

## Your task

Write a complete \`measure.ts\` that exports \`measure(req: MeasureRequest): MeasureResult\`.

Requirements:
- Handle all three families: \`boq\`, \`area\`, \`costplan\`
- Handle all rulesets: qsrl-nrm2, qsrl-smm7, qsrl-besmm4, qsrl-cmp, qsrl-ipms, qsrl-nrm1
- Use BigInt for all integer arithmetic — no floats, no Math.*
- Format quantities exactly: 2dp for m/m2/m3, whole number for nr, integer string for sum
- Do not import external packages beyond Node.js built-ins

Respond with ONLY the TypeScript source code — no explanation, just the code block.`;

// ── Call API ───────────────────────────────────────────────────────────────────

console.log(`Calling ${model}…`);

interface ApiMessage { role: string; content: string }
interface ApiResponse { content: Array<{ type: string; text?: string }> }

const response = await fetch('https://api.anthropic.com/v1/messages', {
  method: 'POST',
  headers: {
    'x-api-key': apiKey,
    'anthropic-version': '2023-06-01',
    'content-type': 'application/json',
  },
  body: JSON.stringify({
    model,
    max_tokens: 8192,
    messages: [{ role: 'user', content: userPrompt }] as ApiMessage[],
  }),
});

if (!response.ok) {
  const body = await response.text();
  console.error(`API error ${response.status}: ${body}`);
  process.exit(1);
}

const data = await response.json() as ApiResponse;
const rawText = data.content.find(b => b.type === 'text')?.text ?? '';

// Extract TypeScript code block
const codeMatch = /```(?:typescript|ts)?\n([\s\S]*?)```/.exec(rawText);
const code = codeMatch ? codeMatch[1] : rawText;

if (!code.trim()) {
  console.error('No code found in response');
  process.exit(1);
}

// ── Save submission ────────────────────────────────────────────────────────────

mkdirSync(outDir, { recursive: true });
const submissionPath = join(outDir, 'measure.ts');
writeFileSync(submissionPath, code);
console.log(`Saved submission to ${submissionPath}`);

// ── Grade ──────────────────────────────────────────────────────────────────────

if (!skipGrade) {
  const rewardPath = join(outDir, 'reward.json');
  const grade = spawnSync('npx', ['tsx', 'scripts/grade.ts',
    '--submission', submissionPath,
    '--mode', 'dev',
    '--out', rewardPath,
  ], { cwd: ROOT, stdio: 'inherit', encoding: 'utf-8' });

  if (grade.status !== 0) {
    console.error('Grade script failed');
    process.exit(grade.status ?? 1);
  }

  spawnSync('npx', ['tsx', 'scripts/analyze-confusion.ts',
    '--reward', rewardPath,
    '--submission', submissionPath,
  ], { cwd: ROOT, stdio: 'inherit', encoding: 'utf-8' });
}

console.log(`\nBaseline run complete. Results in ${outDir}`);
