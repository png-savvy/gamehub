#!/bin/bash
# [CPU=threads each] farm_gpu.sh workers : the same farm on the Radeon, through the portable Windows Blender in $W (see README). Finished shots are brought home as they come.
H="$(cd "$(dirname "$0")" && pwd)"; W="${LATE_CHECKOUT_WIN:-$(wslpath "$(cd /mnt/c && cmd.exe /c 'echo %LOCALAPPDATA%' 2>/dev/null | tr -d '\r')")/late-checkout-render}"; S=$W/late-checkout/render/out/shots; mkdir -p $S; cd $W
rm -rf "$S"/*.lock
for d in "$H"/out/shots/*/; do b=$(basename $d); [ -f $d/order.json ] && [ ! -f $S/$b/order.json ] && mkdir -p $S/$b && cp $d/order.json $S/$b/ && touch $S/$b/home; done
home() { for d in $S/*/; do b=$(basename $d); [ -f $d/order.json ] && [ ! -f $d/home ] && mkdir -p "$H/out/shots/$b" && cp $d/*.jpg "$H/out/shots/$b/" && cp $d/order.json "$H/out/shots/$b/" && touch $d/home; done; }
work() { while :; do SPP=${SPP:-20} SHIFT=2400 PERSIST=1 WSLENV=SPP:SHIFT:PERSIST ./blender/blender.exe -b -t ${CPU:-0} --factory-startup -P gpu_film.py -- 2>&1 | grep --line-buffered -aE "FILMED|FAILED|Error|line [0-9]|EXCEPTION"; r=${PIPESTATUS[0]}; echo "worker $1 stopped with $r"; [ $r = 0 ] && break; sleep 3; done; }
for i in $(seq $1); do work $i & sleep 12; done
while [ -n "$(jobs -r)" ]; do home; sleep 20; done; home; echo ALL DONE
