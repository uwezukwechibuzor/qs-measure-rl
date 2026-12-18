#!/usr/bin/env tsx
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as YAML from 'yaml';
import { RulesetSchema, type Ruleset } from '../src/ruleset/schema.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const RULESETS_DIR = join(ROOT, 'rulesets');
const DOCS_DIR = join(ROOT, 'docs', 'rulesets');

function renderRuleset(ruleset: Ruleset): string {
  const lines: string[] = [];

  lines.push(`# ${ruleset.title}`);
  lines.push('');
  lines.push(`**ID:** \`${ruleset.id}@${ruleset.version}\`  `);
  lines.push(`**Family:** ${ruleset.family}  `);
  lines.push(
    `**Derived from:** ${ruleset.derivedFrom.standard} — ${ruleset.derivedFrom.publisher}` +
      ` (${ruleset.derivedFrom.edition})  `,
  );
  if (ruleset.extends !== undefined) {
    lines.push(`**Extends:** \`${ruleset.extends}\`  `);
  }
  lines.push('');

  lines.push('## Rounding');
  lines.push('');
  lines.push(`Mode: \`${ruleset.rounding.mode}\`  `);
  lines.push(`Minimum one unit: ${String(ruleset.rounding.minimumOneUnit)}  `);
  lines.push(`Scope: ${ruleset.rounding.scope}  `);
  lines.push('');

  lines.push('## Rules');
  lines.push('');
  if (ruleset.rules.length === 0) {
    lines.push('_(none)_');
    lines.push('');
  }
  for (const rule of ruleset.rules) {
    lines.push(`### ${rule.id}`);
    lines.push('');
    lines.push(`**Source:** ${rule.sourceRef}  `);
    lines.push(`**Status:** ${rule.status}  `);
    if (rule.validatedBy !== null) {
      lines.push(`**Validated by:** ${rule.validatedBy} on ${rule.validatedOn ?? 'unknown'}  `);
    }
    lines.push('');
    const paramEntries = Object.entries(rule.params);
    if (paramEntries.length > 0) {
      lines.push('**Parameters:**');
      lines.push('');
      lines.push('| Parameter | Value |');
      lines.push('|-----------|-------|');
      for (const [key, value] of paramEntries) {
        lines.push(`| \`${key}\` | \`${JSON.stringify(value)}\` |`);
      }
      lines.push('');
    }
  }

  lines.push('## Items');
  lines.push('');
  if (ruleset.items.length === 0) {
    lines.push('_(none)_');
    lines.push('');
  } else {
    lines.push('| Code | Unit | Source | Rules |');
    lines.push('|------|------|--------|-------|');
    for (const item of ruleset.items) {
      const rulesCell = item.rules.length > 0 ? item.rules.join(', ') : '—';
      lines.push(`| \`${item.code}\` | ${item.unit} | ${item.sourceRef} | ${rulesCell} |`);
    }
    lines.push('');
  }

  return lines.join('\n');
}

const checkMode = process.argv.includes('--check');
let driftFound = false;

let yamlFiles: string[] = [];
try {
  yamlFiles = readdirSync(RULESETS_DIR).filter(f => f.endsWith('.yaml'));
} catch (err) {
  if ((err as NodeJS.ErrnoException).code === 'ENOENT') {
    console.log('No rulesets/ directory found; nothing to render.');
    process.exit(0);
  }
  throw err;
}

if (yamlFiles.length === 0) {
  console.log('No ruleset YAML files found; nothing to render.');
  process.exit(0);
}

if (!checkMode) {
  mkdirSync(DOCS_DIR, { recursive: true });
}

for (const file of yamlFiles) {
  const content = readFileSync(join(RULESETS_DIR, file), 'utf-8');
  const raw = YAML.parse(content) as unknown;
  const parsed = RulesetSchema.safeParse(raw);

  if (!parsed.success) {
    console.error(`ERROR: ${file} failed schema validation:\n${parsed.error.message}`);
    process.exit(1);
  }

  const doc = renderRuleset(parsed.data);
  const outPath = join(DOCS_DIR, `${parsed.data.id}.md`);

  if (checkMode) {
    let existing: string;
    try {
      existing = readFileSync(outPath, 'utf-8');
    } catch {
      console.error(`DRIFT: ${outPath} does not exist — run: npm run rulesets`);
      driftFound = true;
      continue;
    }
    if (existing !== doc) {
      console.error(`DRIFT: ${outPath} is out of date — run: npm run rulesets`);
      driftFound = true;
    }
  } else {
    writeFileSync(outPath, doc, 'utf-8');
    console.log(`Generated: ${outPath}`);
  }
}

if (driftFound) {
  process.exit(1);
}

if (checkMode) {
  console.log('Ruleset docs are up to date.');
} else {
  console.log('Done.');
}
