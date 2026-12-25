#!/usr/bin/env bash
# still.sh 1 2 3   -> frames/t_<sec>.jpg   (needs the Lemo-Opuscar library in ~/lemo-opuscar)
cd "$(dirname "$0")"; P="$PWD"; cd "${LEMO_OPUSCAR_HOME:-$HOME/lemo-opuscar}" && node core/render/still.mjs "$P" "$@" --size 1080x1920 --out "$P/frames"
