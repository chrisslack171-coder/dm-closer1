# Threat model

## What we protect
1. Provider keys: `ANTHROPIC_API_KEY`, `APIFY_TOKEN`, `GROQ_API_KEY`, `OPENAI_API_KEY`. Vercel environment variables only.
2. The system prompts in `api/`. Server-side only; they must never appear in `dist/`.
3. The spend behind those keys.

## Who can reach what
- Anyone on the internet can call `/api/*`. There is no login.
- Trusted: Vercel configuration and the code in this repository.
- Untrusted: request bodies, `Referer`/`Origin` headers, scraped captions and transcripts, model output.
- `voxel-feed/` runs locally, serves only to localhost, and holds no secrets.

## Known gaps (open)
- **The origin check is not access control.** `Referer` can be set by any non-browser client, and `host.includes(d)` also accepts look-alike hosts and every `*.vercel.app` or `*.netlify.app` site. With no rate limit, a stranger can spend our credits.
- **`viral-flipper/api/extract.js` fetches a caller-supplied URL.** Any host is accepted if the URL contains `.mp4`, `.mov`, `.m4v` or `.webm`, redirects are followed, and the size limit applies only after the full download.

## Not worth blocking on
- Editing copy, styles, docs or the animation; running builds, local servers and renders.

Ask the owner before: changing `ALLOWED`, adding a provider or key, storing user data on a server, or deploying.
