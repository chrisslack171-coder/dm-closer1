#!/usr/bin/env bash
# sheet.sh 0.2 3 7 -> frames/sheet.jpg (two Blender processes, half-size stills)
cd "$(dirname "$0")"; mkdir -p frames; rm -f frames/still_*.jpg; B="${BLENDER:-/home/user/blender-5.2/blender}"; a=(); b=(); i=0
for t in "$@"; do if ((i++%2)); then b+=("$t"); else a+=("$t"); fi; done
run(){ [ $# -gt 0 ] && "$B" -b -t 2 --factory-startup --python-exit-code 1 -P film.py -- still "$@" 2>&1 | grep -E 'FRAME|Error|line '; }
run "${a[@]}" & run "${b[@]}" & wait
ffmpeg -y -loglevel error -pattern_type glob -i 'frames/still_*.jpg' -vf "tile=6x$(( ($#+5)/6 )):padding=4" -frames:v 1 -update 1 frames/sheet.jpg
