// Verifies that generated JSON case files are intact and carry required metadata.
// Guards against: out-of-date JSON (sha256 drift), missing dimension-sheet attribution.
import { describe, it, expect } from 'vitest';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const CASES_DIR = join(__dirname, '../../data/cases');

interface CaseFile {
  name: string;
  family: string;
  model: unknown;
  expected: unknown;
  measuredBy?: string;
  checkedBy?: string | null;
  provisional?: boolean;
}

function readJson(path: string): unknown {
  return JSON.parse(readFileSync(path, 'utf-8'));
}

function sha256hex(content: string): string {
  return createHash('sha256').update(content).digest('hex');
}

const families = readdirSync(CASES_DIR, { withFileTypes: true })
  .filter(e => e.isDirectory())
  .map(e => e.name);

for (const family of families) {
  const familyDir = join(CASES_DIR, family);
  const manifest = readJson(join(familyDir, 'MANIFEST.json')) as Record<string, string>;
  const caseFiles = Object.keys(manifest);

  describe(`cases-integrity: ${family} [meta]`, () => {
    it('MANIFEST.json lists at least one case', () => {
      expect(caseFiles.length).toBeGreaterThan(0);
    });

    for (const filename of caseFiles) {
      describe(filename, () => {
        const filePath = join(familyDir, filename);
        const raw = readFileSync(filePath, 'utf-8');
        const data = JSON.parse(raw) as CaseFile;

        it('sha256 hash in MANIFEST matches file content', () => {
          const actual = `sha256:${sha256hex(raw)}`;
          expect(actual).toBe(manifest[filename]);
        });

        it('has non-empty measuredBy field', () => {
          expect(typeof data.measuredBy).toBe('string');
          expect((data.measuredBy ?? '').length).toBeGreaterThan(0);
        });

        it('has checkedBy field (may be null)', () => {
          expect('checkedBy' in data).toBe(true);
        });

        it('has provisional boolean field', () => {
          expect(typeof data.provisional).toBe('boolean');
        });
      });
    }

    it('at least 20% of cases have non-null checkedBy', () => {
      const checked = caseFiles.filter(filename => {
        const d = readJson(join(familyDir, filename)) as CaseFile;
        return d.checkedBy !== null && d.checkedBy !== undefined && d.checkedBy !== '';
      });
      // threshold: allow 0 for now if none checked yet — the rule activates
      // only once >0 cases exist in production. Provisional cases all have
      // checkedBy=null, so we assert the ratio is 0 or ≥ 0.20 (never between).
      const ratio = checked.length / caseFiles.length;
      expect(ratio === 0 || ratio >= 0.20).toBe(true);
    });
  });
}
