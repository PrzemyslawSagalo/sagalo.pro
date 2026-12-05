.DEFAULT_GOAL := help

# Prefer a sibling ../dev_stack checkout, else a local .dev_stack clone (the TS loader resolves it the same way).
export DEV_STACK_DIR ?= $(if $(wildcard ../dev_stack),../dev_stack,.dev_stack)

.PHONY: help dev-stack install dev cv build lint test

help:
	@echo "Available commands:"
	@echo "  make dev      - Start the Vite dev server (fetches dev_stack if missing)"
	@echo "  make cv       - Validate data/cv.yaml (+ .cv.local.yaml) and compile public/cv.pdf with typst"
	@echo "  make build    - Typecheck, generate llms*.txt, build static HTML with vite-ssg (fetches dev_stack if missing)"
	@echo "  make install  - Install npm dependencies (npm ci)"
	@echo "  make lint     - Run pre-commit checks on all files"
	@echo "  make test     - Run node:test suite"

$(DEV_STACK_DIR):
	git clone --depth 1 https://github.com/PrzemyslawSagalo/dev_stack .dev_stack

dev-stack: $(DEV_STACK_DIR)

install:
	npm ci

dev: dev-stack
	npm run dev

public/cv.pdf: data/cv.yaml data/cv.typ $(wildcard .cv.local.yaml)
	npm run cv
	typst compile --root . data/cv.typ public/cv.pdf

cv: public/cv.pdf

build: dev-stack
	npm run build

lint:
	pre-commit run --all-files

test:
	npm test
