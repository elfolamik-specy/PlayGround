#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"
: "${CAPTURE_URL:?Set CAPTURE_URL to the deployed game URL}"
: "${CAPTURE_DIR:?Set CAPTURE_DIR to the screenshot output directory}"
mkdir -p "$CAPTURE_DIR"

run_timed() {
  local label="$1"
  shift
  local start=$SECONDS
  "$@"
  printf '%s completed in %ss\n' "$label" "$((SECONDS-start))"
}

browser_failed=75
render_failed=1
cleanup() {
  playwright-cli close >/dev/null 2>&1 || true
}
trap cleanup EXIT

if ! command -v playwright-cli >/dev/null 2>&1; then
  echo 'Playwright CLI unavailable' >&2
  exit "$browser_failed"
fi

if ! run_timed 'Open capture URL' playwright-cli open "$CAPTURE_URL"; then
  echo 'Unable to open the capture URL; this is a temporary navigation/browser failure.' >&2
  exit "$browser_failed"
fi

if ! run_timed 'Wait for rendered content' sleep 5; then
  exit "$render_failed"
fi

if ! run_timed 'Capture desktop view' playwright-cli screenshot --filename="$CAPTURE_DIR/final-desktop.png"; then
  exit "$render_failed"
fi

if ! run_timed 'Resize to mobile viewport' playwright-cli resize 390 844; then
  exit "$browser_failed"
fi

if ! run_timed 'Capture mobile view' playwright-cli screenshot --filename="$CAPTURE_DIR/final-mobile.png"; then
  exit "$render_failed"
fi

for image in "$CAPTURE_DIR/final-desktop.png" "$CAPTURE_DIR/final-mobile.png"; do
  if [[ ! -s "$image" ]]; then
    echo "Capture rendering defect: missing or empty screenshot: $image" >&2
    exit "$render_failed"
  fi
done

cleanup
trap - EXIT
printf 'Capture scripts completed; screenshots are in %s\n' "$CAPTURE_DIR"
