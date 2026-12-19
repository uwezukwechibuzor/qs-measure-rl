// Guard: no hardcoded ruleset ids in src/families/
// The engine must branch on param VALUES, never on ruleset identity.
import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

function collectSourceFiles(dir: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectSourceFiles(full));
    } else if (entry.isFile() && entry.name.endsWith('.ts')) {
      files.push(full);
    }
  }
  return files;
}

const FAMILIES_DIR = new URL('../../src/families', import.meta.url).pathname;
const RULESET_ID_RE = /qsrl-[a-z0-9]+/g;

describe('no hardcoded ruleset ids in src/families', () => {
  it('src/families/**/*.ts must not contain any qsrl-* literal', () => {
    const violations: { file: string; match: string }[] = [];

    for (const file of collectSourceFiles(FAMILIES_DIR)) {
      const content = readFileSync(file, 'utf-8');
      const matches = content.match(RULESET_ID_RE);
      if (matches !== null) {
        for (const m of matches) {
          violations.push({ file: file.replace(FAMILIES_DIR, 'src/families'), match: m });
        }
      }
    }

    if (violations.length > 0) {
      const detail = violations.map(v => `  ${v.file}: '${v.match}'`).join('\n');
      expect.fail(
        `Hardcoded ruleset id(s) found in engine code — engine must branch on param values only:\n${detail}`,
      );
    }

    expect(violations).toHaveLength(0);
  });
});
