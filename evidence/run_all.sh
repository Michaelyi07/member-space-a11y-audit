#!/usr/bin/env bash
# Reproduce every verification artifact of this delivery and capture raw output.
# Usage: bash evidence/run_all.sh   (requires dev server on :5173)
set -u
cd "$(dirname "$0")/.."
LOG=evidence/logs
mkdir -p "$LOG"

run() {
  local name="$1"; shift
  {
    echo "### command: $*"
    echo "### started_at: $(date -u +%Y-%m-%dT%H:%M:%SZ)"
    "$@" 2>&1
    echo "### exit_code: $?"
    echo "### finished_at: $(date -u +%Y-%m-%dT%H:%M:%SZ)"
  } | tee "$LOG/$name"
}

{
  echo "node: $(node -v)"
  echo "npm: $(npm -v)"
  echo "chrome: $('/c/Program Files/Google/Chrome/Application/chrome.exe' --version 2>/dev/null || echo 'n/a')"
  echo "playwright: $(node -e "const fs=require('fs');console.log(JSON.parse(fs.readFileSync('workbench/node_modules/playwright-core/package.json')).version)")"
  echo "axe-core: $(node -e "const fs=require('fs');console.log(JSON.parse(fs.readFileSync('workbench/node_modules/axe-core/package.json')).version)")"
  echo "@axe-core/playwright: $(node -e "const fs=require('fs');console.log(JSON.parse(fs.readFileSync('workbench/node_modules/@axe-core/playwright/package.json')).version)")"
  echo "collected_at: $(date -u +%Y-%m-%dT%H:%M:%SZ)"
} | tee "$LOG/00-environment.txt"

run 01-axe-scan.log        node workbench/scripts/scan.mjs
run 02-lighthouse.log      node workbench/scripts/lighthouse.mjs
run 03-keyboard-walkthrough.log node workbench/scripts/keyboard.mjs
run 04-focus-probe.log     node workbench/scripts/focus_probe.mjs
run 05-ax-tree.log         node workbench/scripts/ax_tree.mjs
run 06-contrast-math.log   node workbench/scripts/contrast_math.mjs
run 07-build.log           bash -c "cd workbench && npm run build"
run 08-build-records.log   node workbench/scripts/build_records.mjs
echo "ALL DONE"
