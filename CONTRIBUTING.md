# Contributing — especially for QS validators

This project relies on qualified quantity surveyors to validate the measurement
rules against published standards. If you practise under one of the covered
standards, your review is valuable and needed.

## For QS validators

### What needs validating

Every rule in `rulesets/*.yaml` has `status: draft` and `validatedBy: null`
until a qualified reviewer confirms it. The full list is in `VALIDATION.md`.

Each rule records:
- `sourceRef` — the clause or section in the published standard
- `params` — the parameter values derived from that clause
- Notes in `VALIDATION.md` for each rule describing the professional question

### How to validate a rule

1. Locate the rule in `rulesets/<ruleset>.yaml` and read its `sourceRef`.
2. Open the original standard at that clause. Confirm the stated parameter values
   match what the standard requires.
3. If you agree: add an entry to `VALIDATION.md` using the template below.
4. Open a pull request. Do **not** change `status:` in the YAML yourself —
   a maintainer will update it once the PR is merged.

```
| ruleset    | rule id         | reviewer              | qualification                  | date       | decision | notes |
| qsrl-nrm2  | GIRTH.CENTRELINE | Your Name            | MRICS, practising QS since 2005 | 2026-12-19 | approved | Confirmed centreline girth = perimeter − 4t per NRM2 §11.3 |
```

If you disagree with a parameter, add `decision: rejected` and explain in the
`notes` column. The rule stays draft and a maintainer will investigate.

### What you must NOT do

- Do not reproduce any text from the published standard in this repository.
  Cite the clause number only.
- Do not mark a rule `validated` in the YAML yourself. Only maintainers do that
  after recording your sign-off in `VALIDATION.md`.
- Do not validate a rule you drafted yourself.

---

## Measuring test fixtures by hand

Expected values in `data/specs/` come from hand measurement — never from the
reference engine. If you contribute a new test case:

1. Write the case in `data/specs/<family>/<name>.case.ts`.
2. Show the full dimension-sheet working in comments:
   - For BOQ: timesing column, dimension, description, squaring (all in mm).
   - For area: show which elements are added/subtracted and why.
   - For cost-plan: show the quantity × rate calculation for each element.
3. Set `measuredBy: 'Your Name'` in the case's `meta` export.
4. Recruit a second QS to blind-check your working and set `checkedBy`.
5. Run `npm run cases` to regenerate the JSON files.
6. Run `npm run verify` to confirm everything passes.

**Never edit an expected value to match the engine output.** If the engine and
the hand measurement disagree, investigate which is wrong before changing either.

---

## For software contributors

### Setup

```bash
npm ci
npm run verify   # typecheck, lint, tests, grade
```

### Rules for engine code

- No ruleset id may appear in `src/families/**/*.ts` or `src/geometry/**` or
  `src/arith/**`. All behaviour comes from ruleset params.
- Integer BigInt only: no `Math.*`, no `parseFloat`, no floats in `src/`.
- Round exactly once per item using `halfUpDivide`.
- `npm run verify` must stay green before every commit.

### Adding a new ruleset

```bash
make new-ruleset ID=qsrl-foo          # creates skeleton YAML
make new-ruleset ID=qsrl-foo EXTENDS=qsrl-nrm2  # extends an existing ruleset
```

Then:
1. Fill in the params from professional knowledge, citing clause numbers.
2. Add at least one happy-path case and one adversarial case.
3. Add the new standard to the divergence matrix (`npm run divergence`).
4. Add a negative control in `baselines/negative-controls/` that embeds the
   standard's key discriminating rule.
5. Recruit a validator (see above).

### Adding a negative control

A negative control is a buggy `measure.ts` in `baselines/negative-controls/<name>/`:

- It must import from `src/` (uses the real engine) but introduces exactly one specific bug.
- It must score < 1.0 on its declared target category when run through the discrimintation test.
- Run `npx vitest run tests/meta/discrimination.test.ts` to verify.

### Commit conventions

- Conventional Commits: `feat:`, `fix:`, `chore:`, `docs:`, `test:`, `refactor:`
- One commit per build task.
- No `Co-Authored-By:` or `Generated with:` trailers.
- No force-push to `main`.

### Commit author

```bash
git config user.name "uwezukwechibuzor"
git config user.email "uwezukwechibuzor@gmail.com"
```
