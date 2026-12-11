import React, { useEffect, useMemo, useRef, useState } from "react";
import { marked } from "marked";
import DOMPurify from "dompurify";
import { TOOLS, PROFILE_FIELDS } from "./tools.js";

// CREATOR HUB — The Digital Closer
// Frontend only. All tool prompts live on the server (api/_lib/prompts.js).
// If you host this page somewhere else and the API on Vercel, set the full URL:
//   const API_URL = "https://your-project.vercel.app/api/run";
const API_URL = "/api/run";
const BRAND = "The Digital Closer";

const GOLD = "#C9A227", INK = "#14110c", PANEL = "#1d1913", PANEL2 = "#24201a", LINE = "#332c20", CREAM = "#f4efe4", MUT = "#a89c84", RED = "#e07a5f";
const FONT = "Helvetica Neue, Arial, sans-serif";

const CSS = `
* { box-sizing: border-box; }
.ch-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 14px; }
.ch-card { display: flex; flex-direction: column; justify-content: flex-start; background: ${PANEL}; border: 1px solid ${LINE}; border-radius: 14px; padding: 18px; cursor: pointer; text-align: left; color: ${CREAM}; font-family: ${FONT}; transition: border-color .15s, transform .15s; }
.ch-card:hover { border-color: ${GOLD}; transform: translateY(-2px); }
.ch-in { width: 100%; background: ${INK}; border: 1px solid ${LINE}; border-radius: 8px; color: ${CREAM}; padding: 11px 12px; font-size: 15px; font-family: ${FONT}; }
.ch-in:focus { outline: none; border-color: ${GOLD}; }
textarea.ch-in { min-height: 84px; resize: vertical; }
.ch-two { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
@media (max-width: 720px) { .ch-two { grid-template-columns: 1fr; } }
.ch-md { color: ${CREAM}; font-family: ${FONT}; font-size: 15px; line-height: 1.65; }
.ch-md h1, .ch-md h2 { color: ${GOLD}; font-size: 20px; margin: 26px 0 10px; border-bottom: 1px solid ${LINE}; padding-bottom: 6px; }
.ch-md h3 { color: ${CREAM}; font-size: 16px; margin: 18px 0 8px; }
.ch-md blockquote { margin: 12px 0; padding: 10px 14px; border-left: 3px solid ${GOLD}; background: ${PANEL2}; border-radius: 0 8px 8px 0; }
.ch-md code { background: ${PANEL2}; padding: 2px 5px; border-radius: 4px; }
.ch-md pre { background: ${PANEL2}; padding: 14px; border-radius: 8px; overflow-x: auto; white-space: pre-wrap; }
.ch-md pre code { background: none; padding: 0; }
.ch-md table { border-collapse: collapse; width: 100%; display: block; overflow-x: auto; margin: 12px 0; }
.ch-md th, .ch-md td { border: 1px solid ${LINE}; padding: 7px 9px; text-align: left; vertical-align: top; font-size: 14px; }
.ch-md th { background: ${PANEL2}; color: ${GOLD}; }
.ch-md a { color: ${GOLD}; }
.ch-md input[type=checkbox] { accent-color: ${GOLD}; }
`;

const btn = { background: GOLD, color: INK, border: "none", borderRadius: 8, padding: "12px 22px", fontSize: 15, fontWeight: 700, cursor: "pointer", fontFamily: FONT };
const ghost = { background: "transparent", color: GOLD, border: `1px solid ${GOLD}`, borderRadius: 8, padding: "8px 14px", fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: FONT };
const lbl = { display: "block", fontFamily: FONT, fontSize: 12, letterSpacing: 1, textTransform: "uppercase", color: MUT, marginBottom: 6 };

// ---------- storage ----------
const load = (k, fb) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? fb; } catch { return fb; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

// ---------- helpers ----------
function extractHTML(t) {
  const s = t.search(/<!DOCTYPE html|<html/i);
  if (s < 0) return t.replace(/```html|```/g, "").trim();
  const e = t.toLowerCase().lastIndexOf("</html>");
  return e > s ? t.slice(s, e + 7) : t.slice(s);
}
// The server stream can carry [[STATUS]] lines and one [[RESEARCH]] block
// before the actual result. Pull them out.
function parseStream(raw) {
  let research = "";
  let t = raw.replace(/\[\[RESEARCH\]\]([\s\S]*?)\[\[\/RESEARCH\]\]/, (_, r) => { research = r; return ""; });
  const statuses = [...t.matchAll(/\[\[STATUS\]\]([^\n]*)\n?/g)].map((m) => m[1]);
  t = t.replace(/\[\[STATUS\]\][^\n]*\n?/g, "").replace(/\[\[RESEARCH\]\][\s\S]*$/, "");
  return { body: t.replace(/^\s+/, ""), status: statuses[statuses.length - 1] || "", research };
}
function splitError(t) {
  const i = t.indexOf("[[ERROR]]");
  return i < 0 ? [t, ""] : [t.slice(0, i).trimEnd(), t.slice(i + 9).trim()];
}
function download(name, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
const pairs = (fields, values) => fields.map((f) => ({ label: f.label, value: values[f.key] || "" })).filter((p) => p.value.trim());

async function streamRun(body, onText, signal) {
  const r = await fetch(API_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal });
  if (!r.ok) {
    let msg = "Error " + r.status;
    try { msg = (await r.json()).error || msg; } catch {}
    throw new Error(msg);
  }
  const reader = r.body.getReader();
  const dec = new TextDecoder();
  let full = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    full += dec.decode(value, { stream: true });
    onText(full);
  }
  return full;
}

// ---------- shared UI ----------
function Field({ f, value, onChange }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={lbl}>{f.label}{f.required ? " *" : ""}</label>
      {f.type === "textarea" ? (
        <textarea className="ch-in" value={value || ""} placeholder={f.placeholder} onChange={(e) => onChange(e.target.value)} />
      ) : f.type === "select" ? (
        <select className="ch-in" value={value || f.options[0]} onChange={(e) => onChange(e.target.value)}>
          {f.options.map((o) => <option key={o}>{o}</option>)}
        </select>
      ) : (
        <input className="ch-in" type={f.type === "date" ? "date" : "text"} value={value || ""} placeholder={f.placeholder} onChange={(e) => onChange(e.target.value)} />
      )}
    </div>
  );
}

function Header({ onHome, onProfile, profileDone }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "18px 0 22px", borderBottom: `1px solid ${LINE}`, marginBottom: 26, flexWrap: "wrap" }}>
      <div onClick={onHome} style={{ cursor: "pointer" }}>
        <div style={{ color: GOLD, fontFamily: FONT, fontSize: 12, letterSpacing: 3, textTransform: "uppercase" }}>{BRAND}</div>
        <div style={{ color: CREAM, fontFamily: "Georgia, serif", fontSize: 26 }}>Creator Hub</div>
      </div>
      <button style={ghost} onClick={onProfile}>{profileDone ? "My Business ✓" : "Set up My Business"}</button>
    </div>
  );
}

// ---------- views ----------
function Home({ open, profileDone, onProfile }) {
  return (
    <div>
      {!profileDone && (
        <div style={{ background: PANEL2, border: `1px solid ${GOLD}`, borderRadius: 12, padding: 16, marginBottom: 22, color: CREAM, fontFamily: FONT, display: "flex", gap: 14, alignItems: "center", justifyContent: "space-between", flexWrap: "wrap" }}>
          <div><b>Start here:</b> fill in My Business once and every tool will write for your niche, offer and voice.</div>
          <button style={btn} onClick={onProfile}>Set up</button>
        </div>
      )}
      <div className="ch-grid">
        {TOOLS.map((t, i) => (
          <button key={t.id} className="ch-card" onClick={() => open(t.id)}>
            <div style={{ color: GOLD, fontSize: 12, letterSpacing: 2, marginBottom: 8 }}>{String(i + 1).padStart(2, "0")}</div>
            <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 6 }}>{t.name}{t.fields.some((f) => f.research) && <span style={{ marginLeft: 8, fontSize: 10, letterSpacing: 1, color: INK, background: GOLD, borderRadius: 4, padding: "2px 6px", verticalAlign: "middle" }}>LIVE DATA</span>}</div>
            <div style={{ color: MUT, fontSize: 14, lineHeight: 1.45 }}>{t.tagline}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

function Profile({ profile, setProfile, done }) {
  const [v, setV] = useState(profile);
  const [saved, setSaved] = useState(false);
  return (
    <div style={{ maxWidth: 760 }}>
      <h2 style={{ color: CREAM, fontFamily: "Georgia, serif", fontWeight: 400, marginTop: 0 }}>My Business</h2>
      <p style={{ color: MUT, fontFamily: FONT, marginTop: -6 }}>Every tool reads this. Saved on this device only.</p>
      {PROFILE_FIELDS.map((f) => <Field key={f.key} f={f} value={v[f.key]} onChange={(x) => { setSaved(false); setV({ ...v, [f.key]: x }); }} />)}
      <button style={btn} onClick={() => { setProfile(v); setSaved(true); setTimeout(done, 500); }}>{saved ? "Saved ✓" : "Save"}</button>
    </div>
  );
}

function Output({ tool, body, streaming }) {
  const [tab, setTab] = useState("preview");
  const html = useMemo(() => {
    if (tool.format !== "markdown") return "";
    return DOMPurify.sanitize(marked.parse(body, { gfm: true, breaks: false }));
  }, [body, tool.format]);

  if (tool.format === "html") {
    const page = extractHTML(body);
    const showCode = streaming || tab === "code";
    return (
      <div>
        {!streaming && (
          <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
            <button style={{ ...ghost, opacity: tab === "preview" ? 1 : 0.5 }} onClick={() => setTab("preview")}>Preview</button>
            <button style={{ ...ghost, opacity: tab === "code" ? 1 : 0.5 }} onClick={() => setTab("code")}>HTML code</button>
          </div>
        )}
        {showCode ? (
          <pre style={{ background: INK, color: MUT, padding: 14, borderRadius: 8, maxHeight: 520, overflow: "auto", whiteSpace: "pre-wrap", fontSize: 12 }}>{streaming ? "Building your page...\n\n" : ""}{page}</pre>
        ) : (
          <iframe title="preview" sandbox="" srcDoc={page} style={{ width: "100%", height: 720, border: `1px solid ${LINE}`, borderRadius: 10, background: "#fff" }} />
        )}
      </div>
    );
  }
  return <div className="ch-md" dangerouslySetInnerHTML={{ __html: html }} />;
}

function ToolView({ tool, profile }) {
  const histKey = "ch_hist_" + tool.id;
  const [values, setValues] = useState(() => load("ch_in_" + tool.id, {}));
  const [text, setText] = useState("");
  const [savedResearch, setSavedResearch] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [err, setErr] = useState("");
  const [revision, setRevision] = useState("");
  const [history, setHistory] = useState(() => load(histKey, []));
  const [copied, setCopied] = useState(false);
  const abortRef = useRef(null);
  const outRef = useRef(null);

  useEffect(() => save("ch_in_" + tool.id, values), [values, tool.id]);

  const parsed = parseStream(text);
  const research = parsed.research || savedResearch;
  const [body, streamErr] = splitError(parsed.body);
  const usesResearch = tool.fields.some((f) => f.research);
  const deliverable = tool.format === "html" ? extractHTML(body) : body;

  async function run(rev) {
    const missing = tool.fields.filter((f) => f.required && !(values[f.key] || "").trim());
    if (!rev && missing.length) { setErr("Fill in: " + missing.map((f) => f.label).join(", ")); return; }
    setErr(""); setStreaming(true);
    const previous = rev ? deliverable : "";
    setText(""); if (!rev) setSavedResearch("");
    setTimeout(() => outRef.current && outRef.current.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const inputs = tool.fields.map((f) => ({ label: f.label, value: values[f.key] || (f.type === "select" ? f.options[0] : "") })).filter((p) => p.value.trim());
      const researchVals = {};
      tool.fields.filter((f) => f.research).forEach((f) => { researchVals[f.key] = values[f.key] || (f.type === "select" ? f.options[0] : ""); });
      const keepResearch = research;
      const full = await streamRun({ tool: tool.id, inputs, profile: pairs(PROFILE_FIELDS, profile), previous, revision: rev || "", research: researchVals, researchText: rev ? keepResearch : "" }, setText, controller.signal);
      const pf = parseStream(full);
      const [okBody, e] = splitError(pf.body);
      const usedResearch = pf.research || (rev ? keepResearch : "");
      if (rev) setSavedResearch(keepResearch);
      if (okBody.trim() && !e) {
        const entry = { at: new Date().toISOString(), title: (values[tool.fields.find((f) => f.type !== "select")?.key] || tool.name).slice(0, 60) + (rev ? " (revised)" : ""), text: okBody, research: usedResearch };
        const h = [entry, ...history].slice(0, 15);
        setHistory(h); save(histKey, h);
      }
      if (rev) setRevision("");
    } catch (e) {
      if (e.name !== "AbortError") setErr(e.message || "Request failed");
    } finally {
      setStreaming(false);
    }
  }

  const ext = tool.format === "html" ? "html" : "md";

  return (
    <div>
      <h2 style={{ color: CREAM, fontFamily: "Georgia, serif", fontWeight: 400, margin: "0 0 4px" }}>{tool.name}</h2>
      <p style={{ color: MUT, fontFamily: FONT, margin: "0 0 20px" }}>{tool.tagline}{usesResearch && <span style={{ color: GOLD }}> Fill in the live-data fields and it pulls real public data first.</span>}</p>

      <div style={{ background: PANEL, border: `1px solid ${LINE}`, borderRadius: 14, padding: 20, marginBottom: 20 }}>
        <div className="ch-two">
          {tool.fields.map((f) => (
            <div key={f.key} style={f.type === "textarea" ? { gridColumn: "1 / -1" } : {}}>
              <Field f={f} value={values[f.key]} onChange={(x) => setValues({ ...values, [f.key]: x })} />
            </div>
          ))}
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <button style={{ ...btn, opacity: streaming ? 0.6 : 1 }} disabled={streaming} onClick={() => run("")}>{streaming ? "Working..." : body ? "Generate again" : "Generate"}</button>
          {streaming && <button style={ghost} onClick={() => abortRef.current && abortRef.current.abort()}>Stop</button>}
          {!Object.values(profile).some(Boolean) && <span style={{ color: MUT, fontFamily: FONT, fontSize: 13 }}>Tip: set up My Business for sharper results.</span>}
        </div>
        {err && <div style={{ color: RED, fontFamily: FONT, marginTop: 12 }}>{err}</div>}
      </div>

      <div ref={outRef} />
      {(body || streaming) && (
        <div style={{ background: PANEL, border: `1px solid ${LINE}`, borderRadius: 14, padding: 20, marginBottom: 20 }}>
          {!streaming && body && (
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
              <button style={ghost} onClick={() => { navigator.clipboard.writeText(deliverable); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>{copied ? "Copied ✓" : "Copy"}</button>
              <button style={ghost} onClick={() => download(`${tool.id}.${ext}`, deliverable, ext === "html" ? "text/html" : "text/markdown")}>Download .{ext}</button>
            </div>
          )}
          {streaming && !body && <div style={{ color: GOLD, fontFamily: FONT }}>{parsed.status && parsed.status !== "Writing..." ? parsed.status : "Thinking it through..."}</div>}
          {research && (
            <details style={{ margin: "0 0 14px", fontFamily: FONT }}>
              <summary style={{ color: GOLD, cursor: "pointer", fontSize: 13, letterSpacing: 1, textTransform: "uppercase" }}>Live data pulled for this result</summary>
              <pre style={{ background: INK, color: MUT, padding: 12, borderRadius: 8, maxHeight: 360, overflow: "auto", whiteSpace: "pre-wrap", fontSize: 12, marginTop: 8 }}>{research}</pre>
            </details>
          )}
          <Output tool={tool} body={body} streaming={streaming} />
          {streamErr && <div style={{ color: RED, fontFamily: FONT, marginTop: 12 }}>{streamErr}</div>}
          {!streaming && body && (
            <div style={{ marginTop: 18, borderTop: `1px solid ${LINE}`, paddingTop: 16 }}>
              <label style={lbl}>Revise it</label>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <input className="ch-in" style={{ flex: 1, minWidth: 220 }} value={revision} placeholder={tool.format === "html" ? "e.g. make the hero bolder, add a video section, change colors to navy" : "e.g. shorter, more casual, focus on TikTok"} onChange={(e) => setRevision(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && revision.trim()) run(revision.trim()); }} />
                <button style={btn} disabled={!revision.trim()} onClick={() => run(revision.trim())}>Revise</button>
              </div>
            </div>
          )}
        </div>
      )}

      {history.length > 0 && (
        <div style={{ marginTop: 10 }}>
          <label style={lbl}>Saved results</label>
          {history.map((h, i) => (
            <div key={h.at + i} style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "center", padding: "10px 0", borderBottom: `1px solid ${LINE}`, fontFamily: FONT }}>
              <div style={{ color: CREAM, fontSize: 14 }}>{h.title}<span style={{ color: MUT, fontSize: 12 }}> · {new Date(h.at).toLocaleString()}</span></div>
              <div style={{ display: "flex", gap: 8 }}>
                <button style={ghost} disabled={streaming} onClick={() => { setText(h.text); setSavedResearch(h.research || ""); setErr(""); outRef.current && outRef.current.scrollIntoView({ behavior: "smooth" }); }}>Open</button>
                <button style={{ ...ghost, color: MUT, borderColor: LINE }} onClick={() => { const n = history.filter((_, j) => j !== i); setHistory(n); save(histKey, n); }}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function CreatorHub() {
  const [view, setView] = useState(() => (location.hash || "").slice(1) || "home");
  const [profile, setProfileState] = useState(() => load("ch_profile", {}));
  const profileDone = Object.values(profile).some((x) => (x || "").trim());

  useEffect(() => {
    const onHash = () => setView((location.hash || "").slice(1) || "home");
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  const go = (v) => { location.hash = v === "home" ? "" : v; setView(v); window.scrollTo(0, 0); };
  const setProfile = (p) => { setProfileState(p); save("ch_profile", p); };

  const tool = TOOLS.find((t) => t.id === view);

  return (
    <div style={{ minHeight: "100vh", background: INK }}>
      <style>{CSS}</style>
      <div style={{ maxWidth: 1040, margin: "0 auto", padding: "0 18px 60px" }}>
        <Header onHome={() => go("home")} onProfile={() => go("profile")} profileDone={profileDone} />
        {view !== "home" && <button style={{ ...ghost, border: "none", padding: "0 0 16px", color: MUT }} onClick={() => go("home")}>← All tools</button>}
        {view === "profile" ? (
          <Profile profile={profile} setProfile={setProfile} done={() => go("home")} />
        ) : tool ? (
          <ToolView key={tool.id} tool={tool} profile={profile} />
        ) : (
          <Home open={go} profileDone={profileDone} onProfile={() => go("profile")} />
        )}
      </div>
    </div>
  );
}
