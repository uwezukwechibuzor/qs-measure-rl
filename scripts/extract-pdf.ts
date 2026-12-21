#!/usr/bin/env tsx
// Extract text content from a PDF measurement schedule and write it as a
// boq-extract–compatible text string to stdout (or a file).
//
// This is an ENVIRONMENT pre-processing tool, not part of the measure() API.
// The extracted text can be fed directly to the boq-extract family:
//
//   const text = execSync(`tsx scripts/extract-pdf.ts drawing.pdf`).toString();
//   const result = measure({ family: 'boq-extract', ruleset, model: { kind: 'drawing-description', text } });
//
// For scanned PDFs (images) use scripts/extract-image.ts instead.
//
// Requirements:
//   npm install --save-dev pdf-parse @types/pdf-parse
//
// Usage:
//   tsx scripts/extract-pdf.ts <path/to/schedule.pdf> [--out <path>]

import { readFileSync, writeFileSync } from 'node:fs';
import process from 'node:process';

function usage(): never {
  process.stderr.write('Usage: tsx scripts/extract-pdf.ts <schedule.pdf> [--out output.txt]\n');
  process.exit(1);
}

const args = process.argv.slice(2);
const pdfPath = args[0];
if (!pdfPath || pdfPath.startsWith('-')) usage();

const outIdx = args.indexOf('--out');
const outPath = outIdx !== -1 ? args[outIdx + 1] : undefined;

async function main(): Promise<void> {
  // Dynamically import pdf-parse so the script fails gracefully if not installed.
  let pdfParse: (buffer: Buffer) => Promise<{ text: string }>;
  try {
    const mod = await import('pdf-parse' as string);
    pdfParse = (mod as unknown as { default: typeof pdfParse }).default ?? (mod as unknown as { default: typeof pdfParse });
  } catch {
    process.stderr.write(
      'pdf-parse is not installed. Run: npm install --save-dev pdf-parse @types/pdf-parse\n'
    );
    process.exit(1);
  }

  const buffer = readFileSync(pdfPath as string);
  const { text } = await pdfParse(buffer);

  if (outPath) {
    writeFileSync(outPath, text, 'utf-8');
    process.stdout.write(`Extracted ${text.length} characters → ${outPath}\n`);
  } else {
    process.stdout.write(text);
  }
}

main().catch(err => {
  process.stderr.write(`Error: ${(err as Error).message}\n`);
  process.exit(1);
});
