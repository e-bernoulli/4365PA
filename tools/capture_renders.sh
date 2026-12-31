#!/usr/bin/env bash
# Portable headless WebGL verification capture script for 4365 Prince Albert St 3D Model.
# Works on Linux cloud VMs (/usr/bin/google-chrome, chromium) AND macOS Chrome.
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJ="$(cd "$SCRIPT_DIR/.." && pwd)"
OUT="$PROJ/docs/verification"
PORT="${1:-8438}"
shift || true

CHROME=""
for cand in \
  "${CHROME_BIN:-}" \
  "/usr/bin/google-chrome" \
  "/usr/bin/chromium" \
  "/usr/bin/chromium-browser" \
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"; do
  if [[ -n "$cand" && -x "$cand" ]]; then
    CHROME="$cand"
    break
  fi
done

if [[ -z "$CHROME" ]]; then
  echo "Error: Google Chrome / Chromium not found." >&2
  exit 1
fi

EXTRA_FLAGS=()
if [[ "$(uname -s)" == "Linux" ]]; then
  EXTRA_FLAGS+=(--no-sandbox --disable-dev-shm-usage)
fi

mkdir -p "$OUT"
TMP_LOG_DIR="$(mktemp -d /tmp/pa4365_capture.XXXXXX)"
trap 'kill "${SRV_PID:-}" 2>/dev/null || true; rm -rf "$TMP_LOG_DIR"' EXIT

python3 "$PROJ/serve.py" "$PORT" --no-open > "$TMP_LOG_DIR/server.log" 2>&1 &
SRV_PID=$!

for _ in $(seq 1 30); do
  if curl -sf "http://127.0.0.1:$PORT/" >/dev/null 2>&1; then break; fi
  sleep 0.25
done

# Default 10 high-signal views (can pass subset as args, e.g. bash tools/capture_renders.sh 8438 street rear)
if [[ $# -gt 0 ]]; then
  VIEWS=()
  for v in "$@"; do VIEWS+=("${v}:verify_${v}.png"); done
else
  VIEWS=(
    "street:verify_street.png"
    "rear:verify_rear.png"
    "courtyard:verify_courtyard.png"
    "rooftop:verify_rooftop.png"
    "kitchen:verify_kitchen.png"
    "master_bath:verify_master_bath.png"
    "sun_ui:verify_sun_ui.png"
    "audit_f1:verify_audit_f1.png"
    "audit_f2:verify_audit_f2.png"
    "audit_lwh0:verify_audit_lwh0.png"
  )
fi

for item in "${VIEWS[@]}"; do
  v="${item%%:*}"
  f="${item##*:}"
  udir="$TMP_LOG_DIR/profile_${v}"
  echo "Capturing ?view=${v}&snap=1 -> docs/verification/${f}"
  for attempt in 1 2; do
    "$CHROME" \
      "${EXTRA_FLAGS[@]}" \
      --headless=new \
      --user-data-dir="$udir" \
      --no-first-run --no-default-browser-check \
      --use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader \
      --enable-webgl --ignore-gpu-blocklist \
      --window-size=1440,920 \
      --virtual-time-budget=8500 \
      --screenshot="$OUT/$f" \
      "http://127.0.0.1:$PORT/?view=${v}&snap=1" 2>> "$TMP_LOG_DIR/chrome.log"
    rm -rf "$udir"
    sz=$(stat -c%s "$OUT/$f" 2>/dev/null || stat -f%z "$OUT/$f" 2>/dev/null || echo 0)
    if [[ "$sz" -ge 180000 ]]; then break; fi
    echo "  Retrying ${f} (size=${sz} bytes < 180KB)..."
  done
done

ls -lh "$OUT"/verify_*.png
