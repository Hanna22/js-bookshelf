#!/usr/bin/env bash
# Publishes local changes without exposing your name, email or time zone.
#   npm run ship -- "Add a book"
set -euo pipefail
cd "$(dirname "$0")/.."

export TZ=UTC
npm run --silent privacy
git add -A
git diff --cached --quiet || git commit -qm "${1:-chore: update bookshelf}"
git pull --quiet --rebase origin main
git push origin main
