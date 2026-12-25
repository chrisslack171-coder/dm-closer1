---
name: verify
description: "Check a change to DM Closer by building it, clicking through it and trying to break it. Use before shipping any change to src/ or api/close.js, but not for docs alone."
user-invocable: true
---
Run everything from the repository root.
1. Build: `npm install --no-package-lock && npm run build`
2. Confirm the prompt did not ship: `grep -rl "THE DOOR CLOSE" dist` must print nothing.
3. Run `npm run preview`, open it in Chromium with Playwright and mock `/api/close`. Try to break it: empty input, a very long paste, a double click on send, a 403, a 500, a reply that is not JSON, New conversation halfway through.
4. Say what you ran and what it showed. If it didn't build or start, give the error. The live model call is untested unless a key was available; say so.
