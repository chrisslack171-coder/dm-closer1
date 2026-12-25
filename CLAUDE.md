# dm-closer1

Four independent projects. Work from the folder you are changing.

| Folder | What it is | Prove a change works |
|---|---|---|
| `/` (`src`, `api/close.js`) | DM Closer: Vite + React front end, Vercel function | `/verify` in `.claude/skills` |
| `viral-flipper/` | Viral Flipper: own Vercel project, root directory `viral-flipper` | its own `verify` skill |
| `voxel-feed/` | 18s animation drawn in code | its own `verify` skill |
| `motion-studio/` | Motion-graphics libraries and the DM Closer promo | `node check.mjs`, then `render.mjs still` and look at the frames |

- Read before changing behaviour: `docs/PRODUCT.md`, `docs/DESIGN.md`, `docs/SECURITY.md`.
- Prompts and keys stay in `api/`. Never import or copy them into `src/`.
- There is no unit test suite. Say what you ran and what it showed; don't claim tests passed.
- Label review claims observed (seen in output) or inferred.
- Take the outcome asked for, choose the steps yourself, and stop only for a decision the owner must make.
