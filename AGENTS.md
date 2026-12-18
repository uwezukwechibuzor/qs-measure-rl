# AGENTS.md — qs-measure-rl

## What this is
A multi-standard construction measurement RL environment. Families: boq, area, costplan.
Rulesets in rulesets/*.yaml are independent restatements of published standards; docs/rulesets/*.md
are generated from them and are what the evaluated agent reads.

## Rules
1. Rulesets are data. Engine code must never branch on a ruleset id; behaviour comes from params.
2. Never copy text from RICS, NIQS, ASAQS, AIQS, ICE or IPMS publications. Cite clause/section numbers only.
3. Never mark a rule `validated` yourself. Only a qualified reviewer recorded in VALIDATION.md can.
   Do not invent parameter differences between standards; if unsure, leave status draft and flag it.
4. Integer mm / BigInt / integer minor currency units only. No floats or Math.* in src/.
   Round exactly as the ruleset's `rounding` says, once per item.
5. Expected values come from hand measurement with dimension-sheet comments, never from the engine.
   Never edit an expectation to match code without re-measuring by hand.
6. Every graded test has one category tag. Reference scores 1.0 in dev and release mode;
   every negative control scores < 1.0 and fails its target category.
7. `npm run verify` green before every commit.

## Git
Repo-local identity: user.name "uwezukwechibuzor", user.email "uwezukwechibuzor@gmail.com".
Author name only — no Co-Authored-By or "Generated with" lines (check every commit with
git log -1 --format=%B | grep -iE 'co-authored|generated with'). Conventional Commits, one per
build task, push to origin main. Never force-push or rewrite pushed history; on rejection stop and report.
