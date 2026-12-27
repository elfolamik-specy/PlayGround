#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
PROJECT_DIR="$(pwd)"
STATIC_DIR="$PROJECT_DIR"
DEPLOY_DIR="${OPENCODE_WEB_DIR:-$PROJECT_DIR}"
mkdir -p "$DEPLOY_DIR"
run_timed() {
  local label="$1"
  shift
  local start=$SECONDS
  "$@"
  printf '%s completed in %ss\n' "$label" "$((SECONDS-start))"
}
run_timed 'Validate game module' node --check "$STATIC_DIR/game.js"
start=$SECONDS
node -e 'const fs=require("node:fs");fs.writeFileSync(process.argv[1],JSON.stringify({directory:process.argv[2]}));' "$DEPLOY_DIR/deployment-output.json" "$STATIC_DIR"
printf 'Write deployment output completed in %ss\n' "$((SECONDS-start))"
export STATIC_DIR
run_timed 'Serve playable game' node "$PROJECT_DIR/server.mjs"
