# Design

## Apps
- Palette (`src/DMCloser.jsx`): gold `#C9A227`, ink `#14110c`, panel `#1d1913`, line `#332c20`, cream `#f4efe4`, muted `#a89c84`.
- Headings and body in Georgia/Cambria; labels and buttons in Helvetica Neue.
- Styles are inline constants at the top of each component. Reuse them.
- Browser -> same-origin `/api/*` -> provider. The browser never calls a provider directly.

## voxel-feed
- `renderAt(t)` is pure: any frame renders alone and identically. Seeded randomness only; no clock outside the preview loop.
- `timeline.js` owns when, `characters.js` and `feed.js` own what, `scene.js` draws, `audio.mjs` reads the same event times.
- Fixed values: Claude `#D97757`, Grok `#EDEDED`, eyes `#0F0F0F`, cards `#000000`, dividers `#2F3336`, text `#E7E9EA`, accent `#1D9BF0`.
- One take, no cuts, no fade to black.
