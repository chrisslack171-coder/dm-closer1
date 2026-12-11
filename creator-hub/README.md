# Creator Hub — The Digital Closer

10 AI tools in one app, powered by one protected backend:

| # | Tool | Output |
|---|---|---|
| 01 | Profile Builder | Profile score, name field, 3 bios, link-in-bio plan, highlights, pinned posts |
| 02 | Product Idea Finder | 10 ranked product ideas, top 3 deep dives, value ladder, 7-day validation |
| 03 | Product Launchpad | Dated day-by-day launch plan, launch copy, checklist |
| 04 | Sales Page Builder | A designed sales page (HTML), preview + download |
| 05 | Storefront Designer | Store order, product cards, checkout copy for Stan / Systeme / Beacons / Shopify |
| 06 | Website Builder | A one-page personal brand site (HTML), preview + download |
| 07 | Content Coach | Week plan, 20 hooks, full scripts, 30 ideas, or a content review |
| 08 | Email HQ | Full email sequences (welcome, launch, cart, re-engagement, broadcast) |
| 09 | Ad Maker | 5 ad angles with copy, creative briefs, video scripts, targeting, test plan |
| 10 | Partner Hub | Affiliate / collab / podcast / brand deal outreach and a partner swipe kit |

Every tool also has **Revise** (change the result with a plain instruction),
**Copy**, **Download**, and **Saved results** (last 15 per tool, kept on the
user's device). **My Business** is filled in once and feeds every tool.

## Live data (Apify scraping)

Six tools pull real public data before the AI writes (marked **LIVE DATA** in
the app). Each result shows a "Live data pulled" panel so users see the proof.

| Tool | What it pulls | Apify actor |
|---|---|---|
| Profile Builder | Real bio, link, followers, last 12 posts (IG or TikTok) | apify/instagram-scraper, clockworks/tiktok-profile-scraper |
| Content Coach | Your last 20 posts + up to 3 competitors', with outliers ("8.5x usual views") | same as above |
| Product Idea Finder | Real comments from an account's 3 most-discussed posts | apify/instagram-comment-scraper, clockworks/tiktok-comments-scraper |
| Ad Maker | Live competitor ads from the Meta Ad Library, longest-running first | apify/facebook-ads-scraper |
| Partner Hub | Real Instagram accounts for a search, with followers + engagement | apify/instagram-scraper |
| Storefront Designer | Competitor Stan / Beacons / store pages | apify/rag-web-browser |

- Leave the live-data fields blank and the tool works from typed inputs only (free).
- If a scrape fails (private account, wrong handle, blocked), the tool says so
  and still writes from the inputs. It never stops.
- Revisions reuse the data already pulled, so they don't scrape or cost again.
- Cost: each scrape is capped at $0.30 (`APIFY_MAX_USD_PER_RUN`). Typical runs
  cost roughly $0.01–$0.25 depending on the tool.

## How it's built (same protection as DM Closer)

- `api/run.js` — the ONE endpoint every tool calls. Streams the answer back so
  long outputs (full sales pages) appear live and don't time out.
- `api/_lib/prompts.js` — the tool prompts. **Server only.** Never sent to the
  browser. Edit a prompt here to change how a tool thinks.
- `src/tools.js` — the forms the user sees (names, fields). No prompts.
- `src/CreatorHub.jsx` — the app.

## Deploy (one time)

1. In Vercel: **Add New → Project →** this repo, and set **Root Directory** to
   `creator-hub`. Vercel detects Vite and the `/api` function.
2. **Settings → Environment Variables:** add `ANTHROPIC_API_KEY` and
   `APIFY_TOKEN` (the same token Viral Flipper uses). Redeploy.
   Optional: `CLAUDE_MODEL` to change the model (default `claude-opus-5-5`).
3. Edit the `ALLOWED` list in `api/run.js` to your real domains, and remove
   `localhost` before launch, so other sites can't use your credits.

## Selling it — important

Right now anyone with the URL can use it and you pay for every run. Before you
sell access, put a login/paywall in front of it (for example: members-only page
in Systeme.io or Skool that links to it, plus a password or member check on
`/api/run`), and set a monthly spending limit on your Anthropic account.

## Adding the next 16 tools

1. Add a prompt in `api/_lib/prompts.js` under a new id.
2. Add the form in `src/tools.js` with the same id. That's it — it appears on
   the home grid automatically.

## Using the HTML pages in Systeme.io / Stan

Download the `.html` from Sales Page Builder or Website Builder. Each section
is marked with a comment (`<!-- HERO -->`, `<!-- FAQ -->`…) so you can paste
the whole page or section by section into a custom HTML / raw code block, or
host the file directly.
