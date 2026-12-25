---
name: verify
description: "Check a change to the voxel animation by rendering frames, measuring them and reviewing the encoded MP4. Use before sharing any render, but not for docs alone."
user-invocable: true
---
Run everything from voxel-feed.
1. `npm ci && node verify.mjs` checks purity, equal like counts, simultaneous beats and the MP4. `node verify.mjs --plant` must FAIL: it proves the check can catch a defect.
2. `node render.mjs still <times>` for the changed section and 1/60 s either side of any seam. Read `frames/contact.png` as a viewer.
3. `python3 probe.py frames/still_9.100.png`: Claude near D97757, Grok near EDEDED.
4. Report the three largest defects: time, visible evidence, observed or inferred, likely cause, smallest fix. Patch only those, then `node render.mjs video <from> <to>` for the affected frames and `./mux.sh`.
5. Say what you ran and what it showed. If it didn't render, give the error.
