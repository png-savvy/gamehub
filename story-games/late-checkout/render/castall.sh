#!/bin/bash
# sculpt every puppet that is not on the shelf yet: render/castall.sh
cd "$(dirname "$0")"; unset LD_LIBRARY_PATH
for w in dee marcus rosalind toby dennis halloran marcusx deex vanex chef vane pruitt bride groom gary guest guest20 guest21 guest22 guest23 guest24 guest25 guest26 guest27 guest28; do [ -f out/cast/$w.blend ] || echo $w; done | xargs -r -P 3 -I{} sh -c '${BLENDER:-$HOME/opt/blender-4.2.3-linux-x64/blender} -b --factory-startup -P troupe.py -- {} > /tmp/cast_{}.log 2>&1'
