---
name: verify
description: "Check a change to Viral Flipper by building it, running a mocked batch and trying to break it. Use before shipping any change in viral-flipper/src or viral-flipper/api, but not for docs alone."
user-invocable: true
---
Run everything from viral-flipper.
1. Build: `npm ci && npm run build`
2. Confirm the prompt did not ship: `grep -rl "REVERSE-ENGINEER THE BLUEPRINT" dist` must print nothing.
3. Run `npm run preview`, open it in Chromium with Playwright and mock `/api/extract` and `/api/flip`. Try to break it: duplicate and invalid URLs, one failure in a batch, a reload halfway, a script with commas, quotes and new lines in the CSV.
4. Say what you ran and what it showed. If it didn't build or start, give the error. Never call the paid providers without the owner's go-ahead.
