# motion-studio

Motion-graphics libraries, kept out of the two live apps.

- `node check.mjs` bundles every library and reports its version.
- `bash setup.sh` reinstalls OpenMontage, video-use, the Lottie player, Kokoro, Manim and Blender next to this repo. A new cloud container starts without them.
- Claude skills from Emil Kowalski, GSAP, Diffusion Studio, LottieFiles and React Bits are in `.claude/skills`; licences in `.claude/skill-licenses`.
- `blender-by-parts` builds a detailed 3D object; `blender-to-web` puts it on a web page. Both from cth9191/blender-to-web (MIT).
- React Bits is copy-in: take a component from https://reactbits.dev/r/registry.json rather than installing a package.
- LosslessCut and Friction are desktop apps. Install them on your own computer.
- OpenMontage is AGPL. Check its licence before building it into a product.

## dm-closer-promo

16-second 1080x1920 promo. The gold bar is the one object that never leaves.

- `timeline.js` owns copy and timing, `film.js` draws, `sound.js` makes the audio from the same times.
- `renderAt(t)` depends only on `t`.
- Render: `node render.mjs still 0 5 9`, `sound`, `video [from to]`, then `mux`.
- The read and the three moves are written examples, not captured app output.
