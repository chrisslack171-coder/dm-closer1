#!/usr/bin/env bash
# Reinstalls the motion tools that live outside this repo. Safe to run again. Usage: bash motion-studio/setup.sh
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"; BASE="${MOTION_TOOLS:-$(cd "$HERE/../.." && pwd)}"; TOOLS="$BASE/motion-tools"
command -v espeak-ng >/dev/null || { apt-get update -qq; apt-get install -y -qq espeak-ng libpango1.0-dev libcairo2-dev pkg-config xvfb; }
get() { [ -d "$BASE/$2" ] || GIT_LFS_SKIP_SMUDGE=1 git clone -q --depth 1 "https://github.com/$1" "$BASE/$2"; }
get diffusionstudio/lottie diffusionstudio/lottie
get browser-use/video-use browser-use/video-use
get OpenMontageInc/openmontage openmontageinc/openmontage
mkdir -p "$TOOLS" "$HOME/.claude/skills"
pids=()
# Blender for blender-by-parts and blender-to-web, checked against the published sum.
BV=5.2.6; BD="$BASE/blender-5.2"
blender() (
  [ -x "$BD/blender" ] && exit 0
  t="$(mktemp -d)"; trap 'rm -rf "$t"' EXIT; cd "$t"; u=https://download.blender.org/release/Blender5.2; f="blender-$BV-linux-x64.tar.xz"
  curl -fsSLO "$u/$f"; curl -fsSL "$u/blender-$BV.sha256" | grep " $f\$" | sha256sum -c -
  mkdir -p "$BD"; tar xf "$f" -C "$BD" --strip-components=1
)
blender & pids+=($!)
(cd "$HERE/../.claude/skills/blender-to-web/scripts" && npm ci --no-audit --no-fund) & pids+=($!)
python3 -c 'import PIL' 2>/dev/null || { pip install -q pillow & pids+=($!); }
[ -d "$HERE/node_modules" ] || { (cd "$HERE" && npm ci --no-audit --no-fund) & pids+=($!); }
[ -d "$BASE/diffusionstudio/lottie/node_modules" ] || { (cd "$BASE/diffusionstudio/lottie" && npm i --no-audit --no-fund --no-package-lock) & pids+=($!); }
(cd "$BASE/browser-use/video-use" && uv sync -q) & pids+=($!)
[ -d "$BASE/openmontageinc/openmontage/.venv" ] || { (cd "$BASE/openmontageinc/openmontage" && PYTHON_VERSION=3.11 make setup) & pids+=($!); }
# Kokoro needs torch 2.8; ManimGL needs an older setuptools. Keep them apart.
([ -d "$TOOLS/.venv" ] || uv venv -q --python 3.12 "$TOOLS/.venv"; uv pip install -q -p "$TOOLS/.venv" --torch-backend cpu 'torch==2.8.0' kokoro soundfile) & pids+=($!)
([ -d "$TOOLS/.venv-manim" ] || uv venv -q --python 3.12 "$TOOLS/.venv-manim"; uv pip install -q -p "$TOOLS/.venv-manim" manimgl 'setuptools<81') & pids+=($!)
for p in "${pids[@]}"; do wait "$p"; done
ln -sfn "$BASE/browser-use/video-use" "$HOME/.claude/skills/video-use"
ln -sfn "$BD/blender" /usr/local/bin/blender
echo "motion tools ready in $BASE"
