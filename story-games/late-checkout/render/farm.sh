#!/bin/bash
# farm.sh workers threads : films everything that can be filmed, and keeps going as more lines are recorded. Stops when all is done.
cd "$(dirname "$0")"; unset LD_LIBRARY_PATH; B=~/opt/blender-4.2.3-linux-x64/blender
work() { while [ ! -f out/shots/STOP ]; do SHIFT=2400 $B -b --factory-startup -t $1 -P film.py -- 2>&1 | grep --line-buffered -E "FILMED|FAILED|Error|line [0-9]"; n=$(ls out/shots/*/order.json 2>/dev/null | wc -l); [ $n -ge ${TOTAL:-261} ] && break; sleep 20; done; }
for i in $(seq $1); do work $2 & sleep 7; done; wait
