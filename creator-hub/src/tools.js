// Public tool list: names, descriptions and form fields only.
// The prompts that make each tool work live on the server (api/_lib/prompts.js).
// To add a tool: add an entry here with the same id as a key in PROMPTS.

export const PROFILE_FIELDS = [
  { key: "name", label: "Your name / brand", placeholder: "e.g. Chris Slack, The Digital Closer" },
  { key: "niche", label: "Niche", placeholder: "e.g. DM sales coaching for online coaches" },
  { key: "audience", label: "Who you help", type: "textarea", placeholder: "Who they are, where they're stuck, what they want" },
  { key: "offer", label: "Main offer(s) and prices", type: "textarea", placeholder: "e.g. DM Closer toolkit $47, 1:1 closing coaching $1,500" },
  { key: "story", label: "Your story and credibility", type: "textarea", placeholder: "How you learned this, real results you can stand behind" },
  { key: "voice", label: "Your voice", placeholder: "e.g. calm, direct, no hype, a bit funny" },
  { key: "platforms", label: "Main platforms", placeholder: "e.g. Instagram, TikTok, Systeme.io, Stan" },
  { key: "brand", label: "Brand colors / style", placeholder: "e.g. black, cream and gold; clean and premium" },
  { key: "links", label: "Key links", type: "textarea", placeholder: "Store, booking link, checkout links" },
];

export const TOOLS = [
  {
    id: "profile-builder",
    name: "Profile Builder",
    tagline: "Bio, name field, highlights and pinned posts that convert.",
    format: "markdown",
    fields: [
      { key: "platform", label: "Platform", type: "select", options: ["Instagram", "TikTok", "YouTube", "LinkedIn", "Threads", "X"] },
      { key: "handle", label: "Handle", placeholder: "@yourhandle" },
      { key: "current", label: "Current name field + bio (paste)", type: "textarea", placeholder: "Paste what's there now, or leave blank" },
      { key: "goal", label: "What should profile visitors do?", placeholder: "e.g. grab my free guide, book a call, buy my $27 template" },
    ],
  },
  {
    id: "product-idea-finder",
    name: "Product Idea Finder",
    tagline: "10 ranked digital product ideas plus a 7-day validation plan.",
    format: "markdown",
    fields: [
      { key: "skills", label: "What you know / have done", type: "textarea", required: true, placeholder: "Skills, experience, things people ask you for help with" },
      { key: "problems", label: "Problems your audience talks about", type: "textarea", placeholder: "Questions in your DMs and comments" },
      { key: "formats", label: "Formats you'd enjoy making", placeholder: "e.g. templates, short course, coaching, ebook" },
      { key: "audienceSize", label: "Audience size right now", placeholder: "e.g. 2,000 IG followers, 300 email subscribers" },
    ],
  },
  {
    id: "product-launchpad",
    name: "Product Launchpad",
    tagline: "A dated, day-by-day launch plan with the copy to run it.",
    format: "markdown",
    fields: [
      { key: "product", label: "Product + what's inside", type: "textarea", required: true },
      { key: "price", label: "Price", placeholder: "e.g. $97, or 2 x $57" },
      { key: "date", label: "Launch / cart-open date", type: "date" },
      { key: "length", label: "Launch style", type: "select", options: ["Let the tool decide", "5-day open cart", "7-day open cart", "Waitlist + live launch", "48-hour flash sale", "Evergreen"] },
      { key: "channels", label: "Where your audience is + size", placeholder: "e.g. IG 5k, email list 400, small Skool group" },
    ],
  },
  {
    id: "sales-page-builder",
    name: "Sales Page Builder",
    tagline: "A designed, ready-to-publish sales page (HTML).",
    format: "html",
    fields: [
      { key: "product", label: "Product name + promise", required: true, placeholder: "e.g. DM Closer: turn 'just looking' into booked calls" },
      { key: "inside", label: "What's inside", type: "textarea", required: true, placeholder: "Modules, templates, bonuses" },
      { key: "price", label: "Price + payment options" },
      { key: "for", label: "Who it's for", type: "textarea" },
      { key: "guarantee", label: "Guarantee (leave blank if none)" },
      { key: "proof", label: "Real testimonials / results (optional)", type: "textarea" },
      { key: "link", label: "Checkout link", placeholder: "https://..." },
      { key: "style", label: "Look and feel", placeholder: "e.g. dark and gold, bold, premium" },
    ],
  },
  {
    id: "storefront-designer",
    name: "Storefront Designer",
    tagline: "Store layout, product cards and checkout copy for Stan, Systeme and more.",
    format: "markdown",
    fields: [
      { key: "platform", label: "Store platform", type: "select", options: ["Stan Store", "Systeme.io", "Beacons", "Shopify", "Gumroad", "Other"] },
      { key: "products", label: "Your products + prices", type: "textarea", required: true, placeholder: "One per line" },
      { key: "current", label: "What's on your store now (optional)", type: "textarea" },
      { key: "style", label: "Look and feel" },
    ],
  },
  {
    id: "website-builder",
    name: "Website Builder",
    tagline: "A one-page personal brand website (HTML).",
    format: "html",
    fields: [
      { key: "purpose", label: "What the site is for", required: true, placeholder: "e.g. personal brand hub that sells my course and books calls" },
      { key: "sections", label: "Sections you want", type: "textarea", placeholder: "Leave blank and the tool will choose" },
      { key: "offers", label: "Offers to show (+ prices, links)", type: "textarea" },
      { key: "cta", label: "Main call to action + link", placeholder: "e.g. Book a call: https://..." },
      { key: "socials", label: "Social links" },
      { key: "style", label: "Look and feel" },
    ],
  },
  {
    id: "content-coach",
    name: "Content Coach",
    tagline: "Week plans, hooks, scripts, ideas and content reviews.",
    format: "markdown",
    fields: [
      { key: "mode", label: "What do you need", type: "select", options: ["WEEK PLAN", "HOOKS", "SCRIPT", "IDEAS", "REVIEW"] },
      { key: "platform", label: "Platform", type: "select", options: ["Instagram", "TikTok", "YouTube Shorts", "LinkedIn", "Threads"] },
      { key: "topic", label: "Topic / goal this week", type: "textarea", placeholder: "e.g. sell my $47 template, or 'why DMs beat funnels'" },
      { key: "content", label: "Content to review (REVIEW only)", type: "textarea", placeholder: "Paste a script or caption" },
    ],
  },
  {
    id: "email-hq",
    name: "Email HQ",
    tagline: "Full email sequences and broadcasts, ready to paste.",
    format: "markdown",
    fields: [
      { key: "type", label: "Sequence type", type: "select", options: ["Welcome / nurture", "Sales / launch", "Abandoned cart", "Re-engagement", "Newsletter / single broadcast"] },
      { key: "count", label: "Number of emails", type: "select", options: ["Let the tool decide", "1", "3", "5", "7", "10"] },
      { key: "about", label: "What it's for", type: "textarea", required: true, placeholder: "Lead magnet, product, launch details, the story to tell" },
      { key: "platform", label: "Email platform", placeholder: "e.g. Systeme.io, Kit" },
      { key: "link", label: "Main link" },
    ],
  },
  {
    id: "ad-maker",
    name: "Ad Maker",
    tagline: "5 ad angles, copy, creative briefs, video scripts and a test plan.",
    format: "markdown",
    fields: [
      { key: "platform", label: "Ad platform", type: "select", options: ["Meta (Facebook + Instagram)", "TikTok", "YouTube"] },
      { key: "offer", label: "What you're advertising", type: "textarea", required: true, placeholder: "Product, lead magnet or webinar + price" },
      { key: "goal", label: "Goal", type: "select", options: ["Get leads / email signups", "Sell a low-ticket product", "Book calls", "Webinar registrations"] },
      { key: "budget", label: "Daily budget", placeholder: "e.g. $20/day" },
      { key: "audience", label: "Audience notes (optional)", type: "textarea" },
    ],
  },
  {
    id: "partner-hub",
    name: "Partner Hub",
    tagline: "Affiliate, collab, podcast and brand deal outreach plus partner swipe kits.",
    format: "markdown",
    fields: [
      { key: "type", label: "Partnership type", type: "select", options: ["Recruit affiliates", "Creator collab", "Joint venture", "Podcast guest pitch", "Brand deal pitch"] },
      { key: "target", label: "Who you want to partner with", type: "textarea", placeholder: "A specific person/brand, or the kind of partner" },
      { key: "offer", label: "What you're promoting / offering them", type: "textarea", required: true },
    ],
  },
];
