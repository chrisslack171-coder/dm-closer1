# Style menu explainer
A 34 s vertical explainer for the free video style menu page, drawn in code. `timing.json` (from the voice) drives picture, captions and sound.

1. `python voice.py` (Kokoro) writes `build/voice.wav` and `timing.json`.
2. `node capture.cjs <folder with the menu page>` takes the phone screenshots; copy the page's `img/` to `build/img/`.
3. `ffmpeg -i ../crayon-skit/build/open-house.mp4 -vf fps=12,scale=720:-2 -q:v 4 build/skit/%03d.jpg`
4. `bash make.sh` renders `build/style-menu-explainer.mp4` with the Lemo-Opuscar render tools.

Credits: styles and sample pictures by Lemomo (LemoLab), github.com/lemomo-ai/lemo-opuscar, CC BY 4.0, cropped. Rethink Sans, SIL OFL (`fonts/OFL.txt`). Voice: Kokoro, Apache 2.0.
