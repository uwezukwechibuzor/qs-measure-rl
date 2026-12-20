.PHONY: help verify rulesets cases grade package-task analyze docker-test docker-grade new-ruleset clean

SHELL := bash

## Show this help
help:
	@grep -E '^[a-zA-Z_-]+:.*?##' $(MAKEFILE_LIST) | \
	  awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-18s\033[0m %s\n", $$1, $$2}'
	@echo ""
	@echo "  new-ruleset ID=qsrl-foo [EXTENDS=qsrl-bar]"
	@echo "  docker-grade SUBMISSION_DIR=./my-submission GRADE_MODE=dev"

## Typecheck, lint, render-rulesets --check, divergence --check, tests, grade
verify: ## Run the full verification suite
	npm run verify

## Regenerate docs/rulesets/*.md from YAML
rulesets: ## Render ruleset docs
	npm run rulesets

## Regenerate data/cases/**/*.json + MANIFEST files
cases: ## Generate JSON cases from TypeScript specs
	npm run cases

## Grade the reference implementation in dev mode (default: src/measure.ts)
grade: ## Grade reference; set SUBMISSION to override
	tsx scripts/grade.ts --mode dev --out reward.json $(if $(SUBMISSION),--submission $(SUBMISSION),)

## Run one model baseline: make baseline MODEL=claude-sonnet-4-6
baseline: ## Run baseline; MODEL=<id>  or  MODEL=--all [CONCURRENCY=N]
	tsx baselines/run-baseline.ts \
	  $(if $(filter --all,$(MODEL)),--all,--model $(MODEL)) \
	  $(if $(CONCURRENCY),--concurrency $(CONCURRENCY),)

## Validate task/ package (run --fix to regenerate)
package-task: ## Validate task/ package integrity
	tsx scripts/package-task.ts

## Cross-standard confusion analysis on reward.json
analyze: ## Analyse ruleset confusion; REWARD=reward.json SUBMISSION=src/measure.ts
	tsx scripts/analyze-confusion.ts \
	  --reward $(or $(REWARD),reward.json) \
	  $(if $(SUBMISSION),--submission $(SUBMISSION),)

## Build and run the Docker verifier (proves green path)
docker-test: ## docker compose up --build verifier
	docker compose up --build --exit-code-from verifier

## Grade a submission via Docker; set SUBMISSION_DIR and optionally GRADE_MODE
docker-grade: ## Docker grader; SUBMISSION_DIR=<path> GRADE_MODE=dev|release
	SUBMISSION_DIR="$(SUBMISSION_DIR)" GRADE_MODE="$(GRADE_MODE)" \
	  docker compose --profile grade run grader

## Create a new ruleset skeleton: make new-ruleset ID=qsrl-foo [EXTENDS=qsrl-bar]
new-ruleset:
	@if [ -z "$(ID)" ]; then echo "Usage: make new-ruleset ID=qsrl-foo [EXTENDS=qsrl-bar]"; exit 1; fi
	@if [ -f rulesets/$(ID).yaml ]; then echo "rulesets/$(ID).yaml already exists"; exit 1; fi
	@printf 'id: $(ID)\nversion: "1.0"\ntitle: "QSRL rules derived from ..."\nfamily: boq\n' \
	  > rulesets/$(ID).yaml
	@printf 'derivedFrom:\n  standard: ""\n  publisher: ""\n  edition: ""\n' >> rulesets/$(ID).yaml
	$(if $(EXTENDS),@printf 'extends: $(EXTENDS)\n' >> rulesets/$(ID).yaml)
	@printf 'rounding:\n  mode: 2dp-half-up\n  minimumOneUnit: false\n  scope: per-item\nrules: []\nitems: []\n' \
	  >> rulesets/$(ID).yaml
	@echo "Created rulesets/$(ID).yaml"

## Remove generated files (cases JSON, reward.json, docs/rulesets/*.md)
clean: ## Remove generated artefacts
	rm -rf data/cases/*/MANIFEST.json data/cases/**/*.json reward.json docs/rulesets/*.md
