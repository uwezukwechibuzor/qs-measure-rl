@AGENTS.md

## Claude Code specifics
- Start each task by reading SPEC.md, the relevant rulesets/*.yaml and the prompt. Plan with the task
  list; last item: run acceptance, commit, push.
- When a quantity test fails, write the dimension-sheet working for expected and actual, identify the
  rule and param responsible, then decide whether the engine, the ruleset, or the fixture is wrong.
- When you are unsure what a standard actually requires, do NOT guess a value as if it were authoritative:
  keep status draft, add a "NEEDS EXPERT" note in VALIDATION.md, and tell the user.
- Hard stops: push rejected; Docker unavailable (report, don't claim pass); any change that would copy
  standard text or mark rules validated without a reviewer.
- No "Co-Authored-By: Claude" or "Generated with Claude Code" in commits.
