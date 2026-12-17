#!/bin/sh
# Every browser check against one address: scripts/verify.sh [url]
url=${1:-http://localhost:5173/}
LOGS=${LOGS:-$(mktemp -d)}
for engine in chromium webkit; do
  for s in smoke stage1 stage2 stage3 stage4 stage5; do
    if BROWSER=$engine node scripts/$s.mjs "$url" > "$LOGS/$engine-$s.log" 2>&1; then echo "PASS $engine $s"; else echo "FAIL $engine $s"; grep -m8 -iE "error|assert|expected|actual|\.mjs:|:" "$LOGS/$engine-$s.log" | tail -8; fi
  done
done
