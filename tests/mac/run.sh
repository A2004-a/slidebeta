#!/usr/bin/env bash
# Builds a test copy of the Mac app, runs selftest.js inside it with throwaway storage, and checks the files it wrote.
set -euo pipefail
if [[ "$(ioreg -n Root -d1)" == *'"CGSSessionScreenIsLocked"=Yes'* ]]; then echo "Unlock the screen first: macOS pauses drawing in windows while it is locked"; exit 2; fi
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"; OUT="${1:-$(mktemp -d)}"; mkdir -p "$OUT"; cp "$ROOT/tests/mac/selftest.js" "$OUT/test.js"; rm -f "$OUT"/result.txt "$OUT"/*.pdf
APP_ONLY="$OUT" "$ROOT/desktop/build_dmg.sh"
SLIDEBETA_MCP_STATE_DIR="$OUT/agents/state" SLIDEBETA_MCP_DATA_DIR="$OUT/agents/data" SB_TEST_OUT="$OUT" "$OUT/SlideBeta.app/Contents/MacOS/SlideBeta" 2>"$OUT/stderr.txt" & P=$!
for _ in $(seq 70); do kill -0 $P 2>/dev/null || break; sleep 1; done
kill $P 2>/dev/null && { echo "The app did not finish"; exit 1; }
cat "$OUT/result.txt"; ls -l "$OUT" | awk '{print $5,$9,$10}'
unzip -tq "$OUT/Mac Test.pptx" 2>/dev/null || unzip -tq "$OUT"/*.pptx
for f in slides notes; do [[ "$(grep -ac '/Type /Page ' "$OUT/$f.pdf")" -ge 3 ]] || { echo "$f.pdf is missing pages"; exit 1; }; done
grep -q '"failed": \[\]' "$OUT/result.txt" && grep -q 'missing: $' "$OUT/result.txt"
