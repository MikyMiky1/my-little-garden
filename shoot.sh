#!/bin/bash
# shoot.sh <query> <outfile> [w] [h] -- one screenshot, server ensured, retried if the page is still growing
set -u
cd /tmp/garden || exit 1
if ! curl -s -o /dev/null --max-time 2 http://127.0.0.1:8811/index.html; then
  (python3 -m http.server 8811 >/tmp/srv.log 2>&1 &)
  for i in $(seq 1 25); do curl -s -o /dev/null --max-time 2 http://127.0.0.1:8811/index.html && break; sleep 0.25; done
fi
q="$1"; out="$2"; w="${3:-620}"; h="${4:-760}"
for budget in 18000 40000; do
  prof=$(mktemp -d /tmp/cprof-XXXXXX)
  google-chrome --headless=new --disable-gpu --enable-unsafe-swiftshader --hide-scrollbars \
    --no-first-run --no-default-browser-check --user-data-dir="$prof" --window-size="$w,$h" \
    --run-all-compositor-stages-before-draw --virtual-time-budget=$budget \
    --screenshot="$out" "http://127.0.0.1:8811/$q" >/dev/null 2>&1
  size=$(stat -c%s "$out" 2>/dev/null || echo 0)
  [ "$size" -gt 20000 ] && break
done
echo "$size"
