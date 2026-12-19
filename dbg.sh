#!/bin/bash
# dbg.sh <id> <pitch,yaw[,zoom]> ...  -> /tmp/shots/dbg-<id>-<pitch>.png
set -u
cd /tmp/garden || exit 1
if ! curl -s -o /dev/null http://127.0.0.1:8811/index.html; then
  (python3 -m http.server 8811 >/tmp/srv.log 2>&1 &)
  for i in $(seq 1 20); do curl -s -o /dev/null http://127.0.0.1:8811/index.html && break; sleep 0.3; done
fi
id="$1"; shift
mkdir -p /tmp/shots
for view in "$@"; do
  p="${view%%,*}"; rest="${view#*,}"; y="${rest%%,*}"; z=1.6
  case "$view" in *,*,*) z="${view##*,}";; esac
  prof=$(mktemp -d /tmp/cprof-XXXXXX)
  google-chrome --headless=new --disable-gpu --enable-unsafe-swiftshader --hide-scrollbars \
    --no-first-run --no-default-browser-check --user-data-dir="$prof" --window-size=620,760 \
    --virtual-time-budget=14000 --screenshot="/tmp/shots/dbg-$id-p$p-y$y.png" \
    "http://127.0.0.1:8811/tests/debug.html?id=$id&pitch=$p&yaw=$y&zoom=$z" >/dev/null 2>&1
  echo "dbg-$id-p$p-y$y.png $(stat -c%s /tmp/shots/dbg-$id-p$p-y$y.png 2>/dev/null || echo MISSING)"
done
