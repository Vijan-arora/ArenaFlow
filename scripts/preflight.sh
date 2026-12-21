#!/usr/bin/env bash
# Run after npm ci and npx playwright install chromium.
set -euo pipefail
cd "$(dirname "$0")/.."
npm run format:check
npm run lint
npm run lint:deps
npm run typecheck
npm run test:coverage
npm run build
npm run test:e2e
npm run test:mutation
npm audit --omit=dev --audit-level=high
