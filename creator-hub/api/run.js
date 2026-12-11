// /api/run.js — Vercel serverless function. ONE endpoint powers every tool.
// =============================================================================
// The tool prompts live in api/_lib/prompts.js and never reach the browser.
// The browser sends: which tool, the form answers, the business profile, and
// (optionally) a previous result + revision request. It gets back streamed text.
//
// SETUP (one time):
//   Vercel → Project → Settings → Environment Variables → ANTHROPIC_API_KEY
//   Optional: CLAUDE_MODEL to override the model (default claude-opus-5-5).
//   Edit ALLOWED below to your real domain(s) before launch.
// =============================================================================

import Anthropic from "@anthropic-ai/sdk";
import { PROMPTS } from "./_lib/prompts.js";

const MODEL = process.env.CLAUDE_MODEL || "claude-opus-5-5";

const ALLOWED = [
  "thedigitalcloser",
  "vercel.app",
  "stan.store",
  "localhost",
  "127.0.0.1",
];

function originAllowed(req) {
  const ref = req.headers.origin || req.headers.referer || "";
  if (!ref) return false;
  try {
    const host = new URL(ref).hostname;
    return ALLOWED.some((d) => host === d || host.endsWith("." + d) || host.includes(d));
  } catch {
    return false;
  }
}

const str = (v, max) => (typeof v === "string" ? v.slice(0, max).trim() : "");

// Turns [{label, value}] into a readable block, skipping empty answers.
function block(title, pairs) {
  const lines = (Array.isArray(pairs) ? pairs : [])
    .slice(0, 30)
    .map((p) => [str(p && p.label, 120), str(p && p.value, 6000)])
    .filter(([l, v]) => l && v)
    .map(([l, v]) => `- ${l}: ${v}`);
  return lines.length ? `${title}\n${lines.join("\n")}` : "";
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  if (!originAllowed(req)) return res.status(403).json({ error: "Forbidden" });
  if (!process.env.ANTHROPIC_API_KEY) return res.status(500).json({ error: "Server not configured (missing ANTHROPIC_API_KEY)" });

  const { tool, inputs, profile, previous, revision } = req.body || {};
  const spec = PROMPTS[tool];
  if (!spec) return res.status(400).json({ error: "Unknown tool" });

  const today = new Date().toISOString().slice(0, 10);
  const parts = [
    `Today's date: ${today}`,
    block("BUSINESS PROFILE", profile),
    block("TOOL INPUTS", inputs),
  ].filter(Boolean);
  if (parts.length < 3) return res.status(400).json({ error: "Fill in at least one field first." });

  const messages = [{ role: "user", content: parts.join("\n\n") }];
  const prev = str(previous, 120000);
  const rev = str(revision, 4000);
  if (prev && rev) {
    messages.push({ role: "assistant", content: prev });
    messages.push({
      role: "user",
      content:
        `Revise the deliverable above: ${rev}\n\nReturn the COMPLETE updated deliverable in the same format (not just the changed parts).`,
    });
  }

  const client = new Anthropic();
  res.writeHead(200, {
    "Content-Type": "text/plain; charset=utf-8",
    "Cache-Control": "no-cache, no-transform",
    "X-Accel-Buffering": "no",
  });

  try {
    const stream = client.beta.messages.stream({
      model: MODEL,
      max_tokens: 32000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "medium" },
      system: spec.system,
      messages,
    });

    for await (const event of stream) {
      if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
        res.write(event.delta.text);
      }
    }
    const final = await stream.finalMessage();
    if (final.stop_reason === "refusal") {
      res.write("\n\n[[ERROR]] The AI declined this request. Try rewording your inputs.");
    } else if (final.stop_reason === "max_tokens") {
      res.write("\n\n[[ERROR]] Output hit the length limit. Ask for a shorter version with Revise.");
    }
  } catch (e) {
    console.error("run error:", e);
    const busy = e instanceof Anthropic.RateLimitError || (e instanceof Anthropic.APIError && (e.status === 529 || e.status >= 500));
    res.write(`\n\n[[ERROR]] ${busy ? "The AI is busy right now. Try again in a minute." : "Something went wrong generating this. Try again."}`);
  }
  res.end();
}
