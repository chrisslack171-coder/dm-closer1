#!/usr/bin/env bash
# make.sh -> build/style-menu-explainer.mp4. First run: voice.py (Kokoro), capture.cjs <menu page folder>, and the skit frames in build/skit (README).
set -e; cd "$(dirname "$0")"; P="$PWD"; "${PYTHON:-python3}" sound.py & S=$!
(cd "${LEMO_OPUSCAR_HOME:-$HOME/lemo-opuscar}" && node core/render/video.mjs "$P" --fps 24 --workers "${WORKERS:-4}" --size 1080x1920 --out "$P/build/pic.mp4" | grep -v 'GL Driver' | tail -3); wait $S
ffmpeg -v error -y -i build/pic.mp4 -i build/mix.wav -c:v libx264 -b:v 6M -maxrate 10M -bufsize 14M -preset fast -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -af loudnorm=I=-14.5:TP=-3:LRA=11,aresample=48000,alimiter=limit=0.7:level=0 -c:a aac -b:a 192k -shortest -movflags +faststart build/style-menu-explainer.mp4
