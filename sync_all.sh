#!/usr/bin/env bash
set -euo pipefail

DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$DIR"

MSG="${1:-Update AULA F75 web console}"

echo "== 1. JS syntax check =="
node --check src/keycodes.js src/protocol.js src/app.js

echo "== 2. Sync local macOS app (/Applications/AULA F75 控制台.app) =="
./build_mac_app.sh

echo "== 3. Sync GitHub Pages (origin/main) =="
git add index.html styles.css src/ .nojekyll README.md AGENTS.md build_mac_app.sh make_icon.swift sync_all.sh
if git diff --cached --quiet; then
  echo "No git changes to commit."
else
  git commit -m "$MSG"
fi
git push -u origin main

echo "== Done! Both local .app and GitHub Pages (https://fishknowsss.github.io/aula-f75-console/) are synced. =="
