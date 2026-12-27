#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
: "${CAPTURE_URL:?Set CAPTURE_URL to the deployed game URL}"
: "${CAPTURE_DIR:?Set CAPTURE_DIR to the screenshot output directory}"
mkdir -p "$CAPTURE_DIR"
if ! command -v playwright-cli >/dev/null 2>&1; then echo 'playwright-cli is unavailable' >&2; exit 75; fi
playwright-cli open "$CAPTURE_URL" || exit 75
cleanup() { playwright-cli close >/dev/null 2>&1 || true; }
trap cleanup EXIT
sleep 2
playwright-cli screenshot --filename="$CAPTURE_DIR/final-desktop.png" || exit 75
playwright-cli resize 390 844 || exit 75
playwright-cli screenshot --filename="$CAPTURE_DIR/final-mobile.png" || exit 75
cleanup
trap - EXIT
