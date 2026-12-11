// /api/_lib/research.js — SERVER ONLY. Live public-data research via Apify.
// Each tool can pull real data before the AI writes: profiles, posts, comments,
// Meta Ad Library ads, competitor storefronts, partner accounts.
// Needs APIFY_TOKEN in Vercel env. Every run is capped (results + $ per run).

const MAX_USD_PER_RUN = Number(process.env.APIFY_MAX_USD_PER_RUN || 0.3);

async function apify(actor, input, { timeout = 120, maxUsd = MAX_USD_PER_RUN } = {}) {
  const token = process.env.APIFY_TOKEN;
  if (!token) throw new Error("APIFY_TOKEN not set");
  const url =
    `https://api.apify.com/v2/acts/${actor.replace("/", "~")}/run-sync-get-dataset-items` +
    `?timeout=${timeout}&maxTotalChargeUsd=${maxUsd}&clean=true`;
  const r = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(input),
  });
  if (!r.ok) {
    console.error("Apify", actor, r.status, (await r.text()).slice(0, 300));
    throw new Error(`scrape failed (${r.status})`);
  }
  const items = await r.json();
  return Array.isArray(items) ? items.filter((i) => i && !i.error) : [];
}

// ---------- helpers ----------
export function handleOf(v) {
  let s = String(v || "").trim();
  if (!s) return "";
  const m = s.match(/(?:instagram\.com|tiktok\.com)\/@?([A-Za-z0-9._]+)/i);
  if (m) return m[1];
  return s.replace(/^@/, "").split(/[/?\s]/)[0];
}
const list = (v, n) => String(v || "").split(/[\n,]+/).map((x) => x.trim()).filter(Boolean).slice(0, n);
const clip = (s, n) => {
  s = String(s || "").replace(/\s+/g, " ").trim();
  return s.length > n ? s.slice(0, n) + "…" : s;
};
const num = (n) => (typeof n === "number" ? n.toLocaleString("en-US") : "n/a");
const median = (a) => {
  const s = a.filter((x) => typeof x === "number").sort((x, y) => x - y);
  return s.length ? s[Math.floor(s.length / 2)] : 0;
};
const isTikTok = (p) => /tiktok/i.test(p || "");

function igPost(p) {
  return {
    url: p.url,
    type: p.type,
    date: (p.timestamp || "").slice(0, 10),
    views: p.videoPlayCount ?? p.videoViewCount ?? null,
    likes: p.likesCount,
    comments: p.commentsCount,
    caption: p.caption || "",
  };
}
function ttPost(p) {
  return {
    url: p.webVideoUrl,
    type: "Video",
    date: (p.createTimeISO || "").slice(0, 10),
    views: p.playCount,
    likes: p.diggCount,
    comments: p.commentCount,
    caption: p.text || "",
  };
}

function postTable(posts, base) {
  return posts
    .map((p, i) => {
      const metric = p.views ?? p.likes;
      const mult = base && metric ? ` (${(metric / base).toFixed(1)}x usual)` : "";
      return `${i + 1}. [${p.date} ${p.type}] views ${num(p.views)}, likes ${num(p.likes)}, comments ${num(p.comments)}${mult}\n   Caption/hook: "${clip(p.caption, 220)}"`;
    })
    .join("\n");
}

async function igProfile(h) {
  const [d] = await apify("apify/instagram-scraper", {
    directUrls: [`https://www.instagram.com/${h}/`],
    resultsType: "details",
    resultsLimit: 1,
  });
  if (!d || !d.username) throw new Error(`couldn't read @${h} (private, wrong handle, or blocked)`);
  return d;
}

async function postsFor(handles, platform, perAccount) {
  if (isTikTok(platform)) {
    const items = await apify("clockworks/tiktok-profile-scraper", {
      profiles: handles,
      resultsPerPage: perAccount,
      excludePinnedPosts: true,
    });
    const by = {};
    for (const it of items.filter((i) => i.webVideoUrl)) {
      const h = (it.authorMeta && it.authorMeta.name) || "unknown";
      (by[h] = by[h] || { meta: it.authorMeta, posts: [] }).posts.push(ttPost(it));
    }
    return by;
  }
  const items = await apify("apify/instagram-scraper", {
    directUrls: handles.map((h) => `https://www.instagram.com/${h}/`),
    resultsType: "posts",
    resultsLimit: perAccount,
  });
  const by = {};
  for (const it of items) {
    const h = it.ownerUsername || "unknown";
    (by[h] = by[h] || { posts: [] }).posts.push(igPost(it));
  }
  return by;
}

function accountReport(h, posts) {
  const base = median(posts.map((p) => p.views ?? p.likes));
  const sorted = [...posts].sort((a, b) => (b.views ?? b.likes ?? 0) - (a.views ?? a.likes ?? 0));
  const top = sorted.slice(0, 6);
  const bottom = sorted.slice(-3).reverse();
  return `@${h}: ${posts.length} recent posts, typical (median) ${posts.some((p) => p.views != null) ? "views" : "likes"}: ${num(base)}
TOP PERFORMERS:
${postTable(top, base)}
WEAKEST:
${postTable(bottom, base)}`;
}

// ---------- per-tool research ----------
const RESEARCH = {
  // Pulls the real profile so the score and rewrite are based on what's actually there.
  async "profile-builder"(v, status) {
    const h = handleOf(v.handle);
    if (!h) return "";
    if (isTikTok(v.platform)) {
      status(`Reading @${h} on TikTok...`);
      const items = (await apify("clockworks/tiktok-profile-scraper", { profiles: [h], resultsPerPage: 12, excludePinnedPosts: false })).filter((i) => i.authorMeta && i.webVideoUrl);
      if (!items.length) throw new Error(`couldn't read @${h} on TikTok`);
      const a = items[0].authorMeta || {};
      const posts = items.map(ttPost);
      return `LIVE TIKTOK PROFILE (scraped just now): @${a.name}
Display name: ${a.nickName}
Bio: ${a.signature || "(empty)"}
Bio link: ${a.bioLink || "(none)"}
Followers: ${num(a.fans)} | Following: ${num(a.following)} | Total likes: ${num(a.heart)} | Videos: ${num(a.video)} | Verified: ${a.verified ? "yes" : "no"}
RECENT VIDEOS:
${postTable(posts, median(posts.map((p) => p.views)))}`;
    }
    if (!/instagram/i.test(v.platform || "Instagram")) return "";
    status(`Reading @${h} on Instagram...`);
    const d = await igProfile(h);
    const posts = (d.latestPosts || []).map(igPost);
    return `LIVE INSTAGRAM PROFILE (scraped just now): @${d.username}
Name field: ${d.fullName || "(empty)"}
Bio: ${d.biography || "(empty)"}
Link: ${d.externalUrl || "(none)"}${(d.externalUrls || []).length > 1 ? ` (+${d.externalUrls.length - 1} more links)` : ""}
Followers: ${num(d.followersCount)} | Following: ${num(d.followsCount)} | Posts: ${num(d.postsCount)}
Category: ${d.businessCategoryName || "none"} | Business account: ${d.isBusinessAccount ? "yes" : "no"} | Verified: ${d.verified ? "yes" : "no"}
Pinned posts: ${(d.latestPosts || []).filter((p) => p.isPinned).map((p) => `"${clip(p.caption, 80)}"`).join(" | ") || "none detected"}
LATEST 12 POSTS:
${postTable(posts, median(posts.map((p) => p.likes)))}`;
  },

  // Your recent performance + competitors' outliers.
  async "content-coach"(v, status) {
    const mine = handleOf(v.myHandle);
    const comps = list(v.competitors, 3).map(handleOf).filter(Boolean);
    const handles = [mine, ...comps].filter(Boolean);
    if (!handles.length) return "";
    if (!/instagram|tiktok/i.test(v.platform || "")) return "LIVE RESEARCH: post scraping is only available for Instagram and TikTok. Work from the inputs.";
    status(`Pulling recent posts for ${handles.map((h) => "@" + h).join(", ")}...`);
    const by = await postsFor(handles, v.platform, 20);
    const out = [];
    for (const h of handles) {
      if (!Object.keys(by).length && isTikTok(v.platform)) { out.push(`@${h}: no videos found (check the TikTok handle, or the account is private/empty).`); continue; }
      const key = Object.keys(by).find((k) => k.toLowerCase() === h.toLowerCase());
      if (!key) { out.push(`@${h}: no posts found (private, wrong handle, or blocked).`); continue; }
      out.push((h === mine ? "YOUR ACCOUNT " : "COMPETITOR ") + accountReport(key, by[key].posts));
    }
    return `LIVE CONTENT DATA (scraped just now, ${v.platform}). "x usual" = how far a post beat that account's own median. Model formats from the outliers, never copy wording.\n\n${out.join("\n\n")}`;
  },

  // Mines real comments for questions, pain points and buying language.
  async "product-idea-finder"(v, status) {
    const h = handleOf(v.mineHandle);
    if (!h) return "";
    const tt = isTikTok(v.minePlatform);
    status(`Finding @${h}'s most-discussed posts...`);
    const by = await postsFor([h], tt ? "TikTok" : "Instagram", 12);
    const posts = (Object.values(by)[0] || { posts: [] }).posts;
    const top = posts.filter((p) => p.url).sort((a, b) => (b.comments || 0) - (a.comments || 0)).slice(0, 3);
    if (!top.length) throw new Error(`couldn't read posts for @${h}`);
    status(`Reading comments on ${top.length} posts...`);
    const comments = tt
      ? await apify("clockworks/tiktok-comments-scraper", { postURLs: top.map((p) => p.url), commentsPerPost: 30 })
      : await apify("apify/instagram-comment-scraper", { directUrls: top.map((p) => p.url), resultsLimit: 30 });
    const texts = comments.map((c) => clip(c.text || c.comment, 200)).filter((t) => t && t.split(" ").length > 2);
    return `LIVE AUDIENCE COMMENTS (scraped just now) from @${h}'s 3 most-commented posts:
${top.map((p) => `- "${clip(p.caption, 120)}" (${num(p.comments)} comments)`).join("\n")}
${texts.length} COMMENTS (verbatim, use their exact language for problems and product names):
${texts.slice(0, 120).map((t) => "- " + t).join("\n")}`;
  },

  // Meta Ad Library: competitors' live ads. Longest-running ads are the proven ones.
  async "ad-maker"(v, status) {
    const country = (v.adCountry || "US").slice(0, 2).toUpperCase();
    const lib = (q) =>
      `https://www.facebook.com/ads/library/?active_status=active&ad_type=all&country=${country}&q=${encodeURIComponent(q)}&search_type=keyword_exact_phrase&media_type=all`;
    const urls = [
      ...list(v.adKeyword, 2).map(lib),
      ...list(v.adPages, 3).map((p) => (/^https?:\/\//.test(p) ? p : lib(p))),
    ].slice(0, 4);
    if (!urls.length) return "";
    status("Searching the Meta Ad Library for live competitor ads...");
    const ads = await apify("apify/facebook-ads-scraper", { startUrls: urls.map((url) => ({ url })), resultsLimit: 12, activeStatus: "active" }, { timeout: 150 });
    if (!ads.length) throw new Error("no active ads found for those searches");
    const now = Date.now();
    const rows = ads
      .map((a) => {
        const s = a.snapshot || {};
        const start = a.startDateFormatted ? new Date(a.startDateFormatted) : null;
        const days = start ? Math.max(1, Math.round((now - start) / 864e5)) : null;
        const body = (s.body && s.body.text) || (s.cards && s.cards[0] && s.cards[0].body) || "";
        return { page: a.pageName, days, versions: a.collationCount || 1, platforms: (a.publisherPlatform || []).join("/"), format: s.displayFormat, title: s.title || (s.cards && s.cards[0] && s.cards[0].title), body, cta: s.ctaText, link: s.linkUrl };
      })
      .filter((r) => r.body && !/\{\{/.test(r.body + (r.title || "")))
      .sort((a, b) => (b.days || 0) * b.versions - (a.days || 0) * a.versions)
      .slice(0, 15);
    if (!rows.length) throw new Error("no usable ads found for those searches");
    return `LIVE META AD LIBRARY RESEARCH (scraped just now, country ${country}). Ads running a long time and/or with many versions are usually the profitable ones. Use them to learn angles, hooks, offers and funnels; write ORIGINAL ads, never copy.
${rows
  .map(
    (r, i) => `${i + 1}. ${r.page} | running ${r.days ?? "?"} days | ${r.versions} version(s) | ${r.format || ""} | ${r.platforms}
   Headline: ${clip(r.title, 120) || "(none)"}
   Copy: "${clip(r.body, 600)}"
   CTA: ${r.cta || "?"} -> ${clip(r.link, 120) || "?"}`
  )
  .join("\n")}`;
  },

  // Finds real accounts in the niche to partner with.
  async "partner-hub"(v, status) {
    const q = String(v.partnerSearch || "").trim();
    if (!q) return "";
    status(`Searching Instagram for "${q}" accounts...`);
    const items = await apify("apify/instagram-scraper", { search: q, searchType: "user", searchLimit: 15, resultsType: "details" }, { timeout: 150 });
    const rows = items
      .filter((d) => d.username && !d.private)
      .map((d) => {
        const lp = d.latestPosts || [];
        const avgLikes = lp.length ? Math.round(lp.reduce((s, p) => s + (p.likesCount || 0), 0) / lp.length) : null;
        const eng = d.followersCount && avgLikes != null ? ((avgLikes / d.followersCount) * 100).toFixed(2) + "%" : "n/a";
        return `- @${d.username} (${d.fullName || ""}) | ${num(d.followersCount)} followers | avg likes ${num(avgLikes)} | engagement ~${eng} | ${d.businessCategoryName || ""}\n  Bio: ${clip(d.biography, 160)}\n  Link: ${d.externalUrl || "none"}`;
      });
    if (!rows.length) throw new Error("no public accounts found for that search");
    return `LIVE PARTNER SEARCH (scraped just now, Instagram, "${q}"). Rank these for fit and personalize outreach to the top ones using their real bios:\n${rows.join("\n")}`;
  },

  // Reads competitor storefront pages (Stan, Beacons, Systeme, etc.).
  async "storefront-designer"(v, status) {
    const urls = list(v.competitorStores, 2).filter((u) => /^https?:\/\//.test(u));
    if (!urls.length) return "";
    status("Reading competitor storefronts...");
    const pages = await Promise.all(
      urls.map((u) =>
        apify("apify/rag-web-browser", { query: u, scrapingTool: "browser-playwright", outputFormats: ["markdown"], requestTimeoutSecs: 60 }, { timeout: 90 })
          .then((r) => `--- ${u} ---\n${clip((r[0] && (r[0].markdown || r[0].text)) || "(could not read page)", 5000)}`)
          .catch(() => `--- ${u} ---\n(could not read page)`)
      )
    );
    return `LIVE COMPETITOR STOREFRONTS (scraped just now). Learn product order, pricing and wording patterns; don't copy:\n${pages.join("\n\n")}`;
  },
};

// Runs research for a tool. Never throws: on failure returns a note so the AI
// can still write from the user's inputs.
export async function runResearch(tool, values, status) {
  const fn = RESEARCH[tool];
  if (!fn || !values || !Object.values(values).some((x) => String(x || "").trim())) return "";
  if (!process.env.APIFY_TOKEN) return "LIVE RESEARCH: skipped (scraping isn't set up on this server). Work from the inputs only.";
  try {
    return await fn(values, status);
  } catch (e) {
    console.error("research", tool, e);
    status(`Couldn't pull live data (${e.message}). Writing from your inputs instead...`);
    return `LIVE RESEARCH: failed (${e.message}). Work from the inputs only and mention in one line that live data wasn't available.`;
  }
}
