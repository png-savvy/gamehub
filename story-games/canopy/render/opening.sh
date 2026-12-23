#!/bin/bash
# Render the opening in batches of 10 shots per Blender process (a crash only loses one batch), then make the .webp files.
cd "$(dirname "$0")/.."
B=${BLENDER:-$HOME/.local/opt/blender-5.2.6-linux-x64/blender}
ids=$(python3 -c "import json,os;print(' '.join(s['id'] for s in json.load(open('render/opening.json')) if not os.path.exists('public/art-blender/'+s['id']+'.webp')))")
set -- $ids
while [ $# -gt 0 ]; do
  batch=$(echo "${@:1:10}" | tr ' ' ',')
  shift $(( $# < 10 ? $# : 10 ))
  "$B" -b -P render/opening.py -- --only "$batch" "${RENDER_ARGS[@]}" --size 1280x720 --samples 16 2>&1 | grep --line-buffered RENDERED
  python3 render/webp.py > /dev/null
done
ls public/art-blender/*.webp | wc -l
