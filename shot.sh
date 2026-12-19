#!/bin/bash
# Screenshot the garden locally. Usage: shot.sh <outfile> <query> [width] [height]
set -u
OUT="$1"; Q="$2"; W="${3:-430}"; H="${4:-900}"
cd /tmp/garden || exit 1
if ! curl -s -o /dev/null http://127.0.0.1:8811/index.html; then
  (python3 -m http.server 8811 >/tmp/srv.log 2>&1 &)
  sleep 1
fi
google-chrome --headless=new --disable-gpu --enable-unsafe-swiftshader \
  --hide-scrollbars --window-size="$W,$H" --virtual-time-budget=14000 \
  --screenshot="$OUT" "http://127.0.0.1:8811/$Q" 2>/dev/null
echo "$OUT $(stat -c%s "$OUT" 2>/dev/null) bytes"
