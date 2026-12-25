#!/usr/bin/env bash
# make.sh -> build/open-house.mp4. Run voice.py first (it writes timing.json); PYTHON needs numpy, scipy, soundfile.
set -e; cd "$(dirname "$0")"; P="$PWD"; PY="${PYTHON:-python3}"; "$PY" sound.py & S=$!
(cd "${LEMO_OPUSCAR_HOME:-$HOME/lemo-opuscar}" && node core/render/video.mjs "$P" --fps 12 --workers "${WORKERS:-4}" --size 1080x1920 --out "$P/build/pic.mp4" | grep -v 'GL Driver' | tail -3); wait $S
ffmpeg -v error -y -i build/pic.mp4 -i build/mix.wav -r 24 -c:v libx264 -b:v 8M -maxrate 12M -bufsize 16M -preset fast -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -af loudnorm=I=-14:TP=-1.2:LRA=11,aresample=48000 -c:a aac -b:a 256k -shortest -movflags +faststart build/open-house.mp4
