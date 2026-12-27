#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"
PROJECT_DIR="$(pwd)"
STATIC_DIR="$PROJECT_DIR/dist"
PORT="${PORT:-3000}"
export PORT

run_timed() {
  local label="$1"
  shift
  local start=$SECONDS
  "$@"
  printf '%s completed in %ss\n' "$label" "$((SECONDS-start))"
}

mkdir -p "$STATIC_DIR"
run_timed 'Install dependencies' bash -c 'if [[ -f package.json ]]; then npm install --no-audit --no-fund; fi'
run_timed 'Build static output' node -e '
const fs=require("node:fs"); const path=require("node:path");
const project=process.cwd(); const dist=path.join(project,"dist"); fs.mkdirSync(dist,{recursive:true});
for (const name of ["index.html","game.js","server.mjs"]) fs.copyFileSync(path.join(project,name),path.join(dist,name));
'

# When a package build writes outside dist, normalize the project-local artifact location.
if [[ -f "$PROJECT_DIR/index.html" ]]; then
  if [[ ! -f "$STATIC_DIR/index.html" ]] || [[ "$PROJECT_DIR/index.html" -nt "$STATIC_DIR/index.html" ]]; then
    cp -f "$PROJECT_DIR/index.html" "$STATIC_DIR/index.html"
  fi
fi
if [[ -f "$PROJECT_DIR/game.js" ]]; then
  cp -f "$PROJECT_DIR/game.js" "$STATIC_DIR/game.js"
fi

run_timed 'Validate game module' node --check "$STATIC_DIR/game.js"

DEPLOY_DIR="${OPENCODE_WEB_DIR:-$PROJECT_DIR/.worker}"
mkdir -p "$DEPLOY_DIR"
start=$SECONDS
node -e 'const fs=require("node:fs");fs.writeFileSync(process.argv[1],JSON.stringify({project:process.argv[2],directory:process.argv[3]}));' \
  "$DEPLOY_DIR/deployment-output.json" "$PROJECT_DIR" "$STATIC_DIR"
printf 'Write deployment output completed in %ss\n' "$((SECONDS-start))"

export STATIC_DIR
run_timed 'Serve static game' node "$PROJECT_DIR/server.mjs"
