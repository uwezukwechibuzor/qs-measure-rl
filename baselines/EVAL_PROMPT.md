# Baseline Evaluation Prompt

This document describes how to evaluate a language model on the QSRL task.

## Task prompt (send to the model)

Send the following as the system/user prompt. Replace `{TASK_MD}`,
`{TYPES_TS}`, and `{EXAMPLES}` with the contents of the corresponding files
from `task/`.

---

You are a quantity surveyor implementing a construction measurement engine.

Your task: implement the `measure()` function in TypeScript.

## API

```typescript
{TYPES_TS}
```

## Task instructions

{TASK_MD}

## Examples

The following JSON files show example inputs and expected outputs.

{EXAMPLES}

## Rulesets

{RULESET_DOCS}

## Instructions

Write a complete `measure.ts` that exports `measure(req: MeasureRequest): MeasureResult`.

Requirements:
- Handle all three families: `boq`, `area`, `costplan`
- Handle all rulesets: `qsrl-nrm2`, `qsrl-smm7`, `qsrl-besmm4`, `qsrl-cmp`, `qsrl-ipms`, `qsrl-nrm1`
- Use BigInt for all integer arithmetic — no floats, no Math.*
- Format quantities exactly as described in TASK.md
- Do not import external packages beyond Node.js built-ins

---

## Collecting the response

The model should respond with a TypeScript source file. Extract the code block
and save it as `submission/measure.ts`.

## Grading

```bash
npx tsx scripts/grade.ts \
  --submission submission/measure.ts \
  --mode dev \
  --out reward.json

npx tsx scripts/analyze-confusion.ts \
  --reward reward.json \
  --submission submission/measure.ts
```

## Baseline results location

Baseline results are stored in `baselines/results/<model-id>/reward.json`.
Model implementation files are stored separately and are NOT committed (they
may contain content derived from copyrighted standards text).
