/**
 * Runs a model against the task package and stores the response + reward.
 *
 * Usage:
 *   npm run baseline -- --model <model-id>
 *   npm run baseline -- --all                  # run all KNOWN_MODELS
 *   npm run baseline -- --all --skip-done       # skip already-completed runs
 *   npm run baseline -- --all --concurrency 4   # limit parallel runs
 *
 * API keys are read from environment / .env (never committed):
 *   ANTHROPIC_API_KEY   — claude-* models
 *   OPENAI_API_KEY      — gpt-*, o1-*, o3-* models
 *   GOOGLE_API_KEY      — gemini-* models   (also accepts GEMINI_API_KEY)
 *   GROQ_API_KEY        — llama, gemma, qwen, openai/gpt-oss-* (via Groq)
 *   OPENROUTER_API_KEY  — provider/model:free slugs
 *   MISTRAL_API_KEY     — open-mistral-*, ministral-*, etc.
 *
 * On success writes to baselines/results/<model>/:
 *   measure.ts    — model's measure() implementation
 *   reward.json   — grader output
 *   meta.json     — run metadata (model, granular, durationMs, runAt)
 *
 * If no API key is available a pending placeholder is written instead.
 * 429 / 503 responses are retried up to 3 times with exponential backoff.
 *
 * IMPORTANT: submitted measure.ts files are NOT committed to this repo.
 * They may contain content derived from published standards text.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import process from 'node:process';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');

// ── Load .env if present (no external dependency) ────────────────────────────

function loadDotEnv(): void {
  const envPath = join(ROOT, '.env');
  if (!existsSync(envPath)) return;
  const lines = readFileSync(envPath, 'utf-8').split('\n');
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq < 1) continue;
    const key = line.slice(0, eq).trim();
    const val = line.slice(eq + 1).trim().replace(/^['"]|['"]$/g, '');
    if (key && !(key in process.env)) process.env[key] = val;
  }
}
loadDotEnv();

// ── Known-working model catalog ───────────────────────────────────────────────
// Add new entries after a successful run so --all picks them up automatically.
export const KNOWN_MODELS: ReadonlyArray<string> = [
  // ── Anthropic (ANTHROPIC_API_KEY) ──────────────────────────────────────────
  'claude-sonnet-4-6',
  'claude-haiku-4-5-20251001',
  'claude-sonnet-4-5',
  // ── OpenAI (OPENAI_API_KEY) ────────────────────────────────────────────────
  'gpt-4o-mini',
  'gpt-4o',
  // ── Google AI Studio (GOOGLE_API_KEY / GEMINI_API_KEY) ────────────────────
  'gemini-3.1-flash-lite',
  'gemini-3.1-flash-lite-preview',
  'gemini-3.5-flash-lite',
  'gemini-3.5-flash',
  'gemini-3.6-flash',
  'gemini-3.7-flash',
  'gemini-3.8-flash',
  'gemini-4-carbon',
  'gemini-flash-lite-latest',
  'gemini-flash-latest',
  // ── Groq (GROQ_API_KEY) — NOTE: free tier TPM cap (~7-8K) is below the
  //    ~10K-token eval prompt. Requires Dev Tier upgrade at console.groq.com.
  // 'openai/gpt-oss-20b',
  // 'openai/gpt-oss-120b',
  // 'qwen/qwen3.8-27b',
  // ── OpenRouter (OPENROUTER_API_KEY) — :free = no cost ────────────────────
  'nvidia/nemotron-3-ultra-550b-a55b:free',
  'nvidia/nemotron-3.5-lightning:free',
  'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free',
  'nvidia/nemotron-3.5-super-vl:free',
  'liquid/lfm-3-1.7b:free',
  'recursive/flint-v1.1:free',
  'google/gemma-4-26b-a4b-it:free',
  'google/gemma-4-31b-it:free',
  'z-ai/glm-5.3:free',
  'prime-intellect/intellect-4:free',
];

// Per-model max_tokens overrides.
const MODEL_MAX_TOKENS: Record<string, number> = {
  'allam-2-7b': 2048,
};

// ── Argument parsing ──────────────────────────────────────────────────────────

interface ParsedArgs {
  model?: string | undefined;
  all: boolean;
  skipDone: boolean;
  concurrency: number;
  apiKey?: string | undefined;
}

function parseArgs(): ParsedArgs {
  const args = process.argv.slice(2);
  let model: string | undefined;
  let all = false;
  let skipDone = false;
  let concurrency = 8;
  let apiKey: string | undefined;

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--model' && args[i + 1]) model = args[++i];
    if (args[i] === '--all') all = true;
    if (args[i] === '--skip-done') skipDone = true;
    if (args[i] === '--concurrency' && args[i + 1]) concurrency = Number(args[++i]);
    if (args[i] === '--api-key' && args[i + 1]) apiKey = args[++i];
  }

  if (!model && !all) {
    process.stderr.write(
      'Usage:\n' +
      '  npm run baseline -- --model <model-id> [--api-key <key>]\n' +
      '  npm run baseline -- --all [--skip-done] [--concurrency N]\n',
    );
    process.exit(1);
  }
  return { model, all, skipDone, concurrency, apiKey };
}

// ── Provider helpers ──────────────────────────────────────────────────────────

function isGroqModel(model: string): boolean {
  return (
    model.startsWith('llama') || model.startsWith('gemma') || model.startsWith('qwen') ||
    model.startsWith('deepseek') || model.startsWith('whisper') || model.startsWith('compound') ||
    model.startsWith('moonshotai') || model.startsWith('allam') ||
    model.startsWith('openai/gpt-oss') || model.startsWith('canopylabs/')
  );
}

function isMistralModel(model: string): boolean {
  return (
    model.startsWith('open-mistral') || model.startsWith('open-mixtral') ||
    model.startsWith('codestral') || model.startsWith('magistral') ||
    model.startsWith('ministral') || model.startsWith('mistral-')
  );
}

export function resolveApiKey(model: string, explicit?: string): string | undefined {
  if (explicit) return explicit;
  if (model.startsWith('claude')) return process.env['ANTHROPIC_API_KEY'];
  if (model.startsWith('gpt') || model.startsWith('o1') || model.startsWith('o3')) {
    return process.env['OPENAI_API_KEY'];
  }
  if (model.startsWith('gemini') || model.startsWith('nano-banana')) {
    return process.env['GOOGLE_API_KEY'] ?? process.env['GEMINI_API_KEY'];
  }
  if (isGroqModel(model)) return process.env['GROQ_API_KEY'];
  if (model.includes('/')) return process.env['OPENROUTER_API_KEY'];
  if (isMistralModel(model)) return process.env['MISTRAL_API_KEY'];
  return (
    process.env['ANTHROPIC_API_KEY'] ?? process.env['OPENAI_API_KEY'] ??
    process.env['GOOGLE_API_KEY'] ?? process.env['GROQ_API_KEY'] ??
    process.env['OPENROUTER_API_KEY'] ?? process.env['MISTRAL_API_KEY']
  );
}

// ── Prompt assembly ───────────────────────────────────────────────────────────

function readFile(p: string): string {
  return readFileSync(p, 'utf-8');
}

function buildPrompt(): string {
  const TASK_DIR = join(ROOT, 'task');
  const taskMd  = readFile(join(TASK_DIR, 'TASK.md'));
  const typesTs = readFile(join(TASK_DIR, 'types.ts'));

  const exampleFiles = [
    'boq/single-room-box.json',
    'boq/two-room-bungalow.json',
    'area/simple-office.json',
    'costplan/simple-costplan.json',
  ];
  let examplesBlock = '';
  for (const f of exampleFiles) {
    const p = join(TASK_DIR, 'examples', f);
    if (existsSync(p)) {
      examplesBlock += `### ${f}\n\`\`\`json\n${readFile(p)}\`\`\`\n\n`;
    }
  }

  const rulesetIds = ['qsrl-nrm2', 'qsrl-smm7', 'qsrl-besmm4', 'qsrl-cmp', 'qsrl-ipms', 'qsrl-nrm1'];
  let rulesetDocs = '';
  for (const id of rulesetIds) {
    const p = join(TASK_DIR, 'rulesets', `${id}.md`);
    if (existsSync(p)) rulesetDocs += `### ${id}\n\n${readFile(p)}\n\n`;
  }

  return `You are a quantity surveyor implementing a construction measurement engine.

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
}

// ── API callers ───────────────────────────────────────────────────────────────

interface ApiResponse { responseTs: string; rawResponse: unknown }

function extractTs(rawText: string): string {
  const m = /```typescript\n([\s\S]*?)```/.exec(rawText) ??
            /```ts\n([\s\S]*?)```/.exec(rawText) ??
            /```\n([\s\S]*?)```/.exec(rawText);
  return m ? (m[1] ?? rawText) : rawText;
}

async function callAnthropic(model: string, apiKey: string, prompt: string): Promise<ApiResponse> {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
    },
    body: JSON.stringify({ model, max_tokens: 8192, messages: [{ role: 'user', content: prompt }] }),
  });
  if (!res.ok) throw new Error(`Anthropic API error ${res.status}: ${(await res.text()).slice(0, 500)}`);
  const data = (await res.json()) as { content: Array<{ type: string; text?: string }> };
  const rawText = data.content.find((c) => c.type === 'text')?.text ?? '';
  return { responseTs: extractTs(rawText), rawResponse: data };
}

async function callOpenAI(model: string, apiKey: string, prompt: string): Promise<ApiResponse> {
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { authorization: `Bearer ${apiKey}`, 'content-type': 'application/json' },
    body: JSON.stringify({ model, max_tokens: 8192, messages: [{ role: 'user', content: prompt }] }),
  });
  if (!res.ok) throw new Error(`OpenAI API error ${res.status}: ${(await res.text()).slice(0, 500)}`);
  const data = (await res.json()) as { choices: Array<{ message: { content: string } }> };
  const rawText = data.choices[0]?.message.content ?? '';
  return { responseTs: extractTs(rawText), rawResponse: data };
}

async function callGemini(model: string, apiKey: string, prompt: string): Promise<ApiResponse> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
  const body = {
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: { maxOutputTokens: 65536 },
  };
  const MAX_RETRIES = 3;
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });
    if ((res.status === 429 || res.status === 503) && attempt < MAX_RETRIES) {
      const retryAfter = Number(res.headers.get('retry-after') ?? 0);
      const delay = retryAfter > 0 ? retryAfter * 1000 : Math.pow(2, attempt) * 5000;
      process.stderr.write(`[baseline] ${res.status} from ${model}, retrying in ${delay / 1000}s (attempt ${attempt + 1}/${MAX_RETRIES})...\n`);
      await new Promise<void>((r) => setTimeout(r, delay));
      continue;
    }
    if (!res.ok) throw new Error(`Gemini API error ${res.status}: ${(await res.text()).slice(0, 500)}`);
    const data = (await res.json()) as { candidates: Array<{ content: { parts: Array<{ text?: string }> } }> };
    const rawText = data.candidates[0]?.content.parts.map((p) => p.text ?? '').join('') ?? '';
    return { responseTs: extractTs(rawText), rawResponse: data };
  }
  throw new Error(`Gemini API: max retries exceeded for ${model}`);
}

async function callOpenAICompat(
  url: string,
  apiKey: string,
  model: string,
  prompt: string,
  extraHeaders: Record<string, string> = {},
  maxTokens = 16384,
): Promise<ApiResponse> {
  const MAX_RETRIES = 3;
  const resolvedMax = MODEL_MAX_TOKENS[model] ?? maxTokens;
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    const res = await fetch(url, {
      method: 'POST',
      headers: { authorization: `Bearer ${apiKey}`, 'content-type': 'application/json', ...extraHeaders },
      body: JSON.stringify({ model, max_tokens: resolvedMax, messages: [{ role: 'user', content: prompt }] }),
    });
    if (res.status === 429 && attempt < MAX_RETRIES) {
      const retryAfter = Number(res.headers.get('retry-after') ?? 0);
      const delay = retryAfter > 0 ? retryAfter * 1000 : Math.pow(2, attempt) * 3000;
      process.stderr.write(`[baseline] 429 rate limit for ${model}, retrying in ${delay / 1000}s (attempt ${attempt + 1}/${MAX_RETRIES})...\n`);
      await new Promise<void>((r) => setTimeout(r, delay));
      continue;
    }
    if (!res.ok) throw new Error(`API error ${res.status} (${url}): ${(await res.text()).slice(0, 500)}`);
    const data = (await res.json()) as { choices: Array<{ message: { content: string } }> };
    const rawText = data.choices[0]?.message.content ?? '';
    return { responseTs: extractTs(rawText), rawResponse: data };
  }
  throw new Error(`API error 429: max retries exceeded for ${model}`);
}

export async function callModel(model: string, apiKey: string, prompt: string): Promise<ApiResponse> {
  if (model.startsWith('claude')) return callAnthropic(model, apiKey, prompt);
  if (model.startsWith('gpt') || model.startsWith('o1') || model.startsWith('o3')) return callOpenAI(model, apiKey, prompt);
  if (model.startsWith('gemini') || model.startsWith('nano-banana')) return callGemini(model, apiKey, prompt);
  if (isGroqModel(model)) return callOpenAICompat('https://api.groq.com/openai/v1/chat/completions', apiKey, model, prompt, {}, 16384);
  if (model.includes('/')) return callOpenAICompat(
    'https://openrouter.ai/api/v1/chat/completions', apiKey, model, prompt,
    { 'HTTP-Referer': 'https://github.com/uwezukwechibuzor/qs-measure-rl' }, 16384,
  );
  if (isMistralModel(model)) return callOpenAICompat('https://api.mistral.ai/v1/chat/completions', apiKey, model, prompt, {}, 16384);
  throw new Error(`Unsupported model: ${model}. Add a provider handler in baselines/run-baseline.ts`);
}

// ── Pending placeholder ───────────────────────────────────────────────────────

function writePending(outDir: string, model: string, reason = 'no API key'): void {
  mkdirSync(outDir, { recursive: true });
  const measurePath = join(outDir, 'measure.ts');
  if (!existsSync(measurePath)) {
    writeFileSync(measurePath, `// PENDING: run \`npm run baseline -- --model ${model}\`\n`, 'utf8');
  }
  writeFileSync(
    join(outDir, 'meta.json'),
    JSON.stringify({ model, status: 'pending', reason, runAt: new Date().toISOString() }, null, 2) + '\n',
    'utf8',
  );
  process.stdout.write(`[baseline] ${model} → pending (${reason})\n`);
}

// ── Grade helper ──────────────────────────────────────────────────────────────

function gradeSubmission(submissionPath: string, rewardPath: string): number {
  const result = spawnSync(
    process.execPath,
    ['--import', 'tsx/esm', 'scripts/grade.ts', '--submission', submissionPath, '--mode', 'dev', '--out', rewardPath],
    { cwd: ROOT, encoding: 'utf8', timeout: 180_000 },
  );
  if (result.status !== 0) {
    process.stderr.write(`grade failed:\n${result.stderr ?? ''}\n`);
    return -1;
  }
  const reward = JSON.parse(readFileSync(rewardPath, 'utf8')) as { granular: number };
  return reward.granular;
}

// ── Concurrency limiter ───────────────────────────────────────────────────────

function pLimit(concurrency: number): <T>(fn: () => Promise<T>) => Promise<T> {
  let active = 0;
  const queue: Array<() => void> = [];
  const run = <T>(fn: () => Promise<T>): Promise<T> =>
    new Promise<T>((resolve, reject) => {
      const start = (): void => {
        active++;
        fn().then(resolve, reject).finally(() => {
          active--;
          if (queue.length > 0) queue.shift()!();
        });
      };
      if (active < concurrency) start(); else queue.push(start);
    });
  return run;
}

// ── Single model run ──────────────────────────────────────────────────────────

async function runModel(model: string, apiKey: string | undefined): Promise<void> {
  const outDir = join(ROOT, 'baselines', 'results', model);
  mkdirSync(outDir, { recursive: true });

  if (!apiKey) {
    writePending(outDir, model, 'no API key in environment');
    return;
  }

  process.stdout.write(`[baseline] Running ${model}...\n`);
  const prompt = buildPrompt();
  const start = Date.now();

  let response: ApiResponse;
  try {
    response = await callModel(model, apiKey, prompt);
  } catch (err) {
    const msg = String(err);
    if (msg.includes('413') || msg.includes('Request too large') || msg.includes('ITPM') || msg.includes('TPM')) {
      process.stderr.write(`[baseline] ${model}: prompt exceeds free-tier token limit — upgrade to Dev Tier.\n`);
      writePending(outDir, model, 'prompt too large for free tier');
    } else if (msg.includes('402') || msg.includes('subscription') || msg.includes('billing')) {
      process.stderr.write(`[baseline] ${model}: API key requires a paid subscription.\n`);
      writePending(outDir, model, 'billing — paid plan required');
    } else {
      process.stderr.write(`[baseline] API call failed for ${model}: ${msg}\n`);
      writePending(outDir, model, 'api error');
    }
    return;
  }

  const durationMs = Date.now() - start;

  if (!response.responseTs.trim()) {
    process.stderr.write(`[baseline] ${model}: empty response — model may not support this task.\n`);
    writePending(outDir, model, 'empty response');
    return;
  }

  const measurePath = join(outDir, 'measure.ts');
  writeFileSync(measurePath, response.responseTs, 'utf8');
  process.stdout.write(`[baseline] Wrote ${measurePath}\n`);

  const rewardPath = join(outDir, 'reward.json');
  const granular = gradeSubmission(measurePath, rewardPath);

  writeFileSync(
    join(outDir, 'meta.json'),
    JSON.stringify({ model, status: 'done', granular, durationMs, runAt: new Date().toISOString() }, null, 2) + '\n',
    'utf8',
  );

  process.stdout.write(`[baseline] ${model} → granular=${granular}\n`);
}

// ── Main ─────────────────────────────────────────────────────────────────────

async function main(): Promise<void> {
  const { model, all, skipDone, concurrency, apiKey: explicitKey } = parseArgs();

  if (all) {
    const limit = pLimit(concurrency);
    let models = [...KNOWN_MODELS];
    if (skipDone) {
      models = models.filter((m) => {
        const metaPath = join(ROOT, 'baselines', 'results', m, 'meta.json');
        try {
          const meta = JSON.parse(readFileSync(metaPath, 'utf8')) as { status: string };
          return meta.status !== 'done';
        } catch { return true; }
      });
      process.stdout.write(
        `[baseline] --skip-done: ${KNOWN_MODELS.length - models.length} already done, running ${models.length} remaining...\n`,
      );
    } else {
      process.stdout.write(`[baseline] Running all ${models.length} known models (concurrency=${concurrency})...\n`);
    }
    await Promise.all(models.map((m) => limit(() => runModel(m, resolveApiKey(m, explicitKey)))));
    process.stdout.write('[baseline] All done.\n');
    return;
  }

  await runModel(model!, resolveApiKey(model!, explicitKey));
}

main().catch((err) => {
  process.stderr.write(String(err) + '\n');
  process.exit(1);
});
