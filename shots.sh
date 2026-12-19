#!/bin/bash
# shots.sh <query-extra> <id...>   -> /tmp/shots/<id>.png
set -u
cd /tmp/garden || exit 1
if ! curl -s -o /dev/null http://127.0.0.1:8811/index.html; then
  (python3 -m http.server 8811 >/tmp/srv.log 2>&1 &)
  for i in $(seq 1 20); do curl -s -o /dev/null http://127.0.0.1:8811/index.html && break; sleep 0.4; done
fi
Q="${1:-t=19&freeze=1}"
shift
W="${W:-430}"; H="${H:-900}"
pids=()
for id in "$@"; do
  prof=$(mktemp -d /tmp/cprof-XXXXXX)
  google-chrome --headless=new --disable-gpu --enable-unsafe-swiftshader \
    --hide-scrollbars --no-first-run --no-default-browser-check \
    --user-data-dir="$prof" --window-size="$W,$H" --virtual-time-budget=9000 \
    --screenshot="/tmp/shots/$id.png" "http://127.0.0.1:8811/?$Q#$id" 2>/dev/null &
  pids+=($!)
done
for p in "${pids[@]}"; do wait "$p"; done
for id in "$@"; do
  printf '%s %s bytes\n' "$id" "$(stat -c%s /tmp/shots/$id.png 2>/dev/null || echo 0)"
done
