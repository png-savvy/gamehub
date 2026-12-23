#!/bin/bash
# Renders every picture that is missing (or the ones named): render/all.sh [names]   BLENDER=/path/to/blender JOBS=3
cd "$(dirname "$0")"; unset LD_LIBRARY_PATH; B=${BLENDER:-blender}; export B
names=${*:-$($B -b --factory-startup -P scenes.py -- list 2>/dev/null | grep -E '^[A-Za-z_]+$')}
one() { for try in 1 2 3; do $B -b --factory-startup -P scenes.py -- "$1" ${SPP:-64} ${SCALE:-0.9} >"/tmp/cold-$1.log" 2>&1; grep -q "^SHOT" "/tmp/cold-$1.log" && { mkdir -p out/done; touch "out/done/$1"; echo "done $1"; return; }; done; echo "FAILED $1"; }
export -f one
for n in $names; do [ $# -eq 0 ] && [ -e "out/done/$n" ] || echo "$n"; done | xargs -P "${JOBS:-3}" -I{} bash -c 'one {}'
