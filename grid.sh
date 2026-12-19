#!/bin/bash
# grid.sh <tag> <id...>  -> /tmp/grid-<tag>.png, four per row at phone width
set -u
cd /tmp/garden || exit 1
tag="$1"; shift
mkdir -p /tmp/shots
for id in "$@"; do
  ./shoot.sh "index.html?t=19&freeze=1#$id" "/tmp/shots/g-$id.png" 400 830 >/dev/null
done
n=$#
cols=$(( n < 4 ? n : 4 ))
montage $(for id in "$@"; do echo "/tmp/shots/g-$id.png"; done) -tile ${cols}x -geometry 400x830+4+4 -background '#111' "/tmp/grid-$tag.png"
stat -c%s "/tmp/grid-$tag.png"
