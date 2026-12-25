// When everything happens, in seconds. Picture (film.js) and sound (sound.js) both read this file.
export const DUR = 16, FPS = 60;
export const COPY = {
  them: 'I need to think about it.',
  drafts: ['No worries, let me know!', 'Any update?'],
  read: ['That’s not a no.', 'It’s a worry they haven’t said out loud.'],
  moves: [
    ['Isolate it', 'Is it the price, the timing, or something else?'],
    ['Get curious', 'What part do you want to think through?'],
    ['Give room', 'Take your time. Can I check in Thursday?'],
  ],
};
export const T = { launch: 4.4, read: 4.95, readOut: 7.1, split: 7.3, pick: 9.7, send: 10.05, dots: 10.8, reply: 11.6, collapse: 13.1, name: 13.5, tag: 14.1 };
// Typing: type from `at`, hold, then delete by `gone`.
const DRAFTS = [{ at: 1.0, cps: 24, del: 2.45, gone: 2.75 }, { at: 3.0, cps: 22, del: 3.75, gone: 3.95 }];
const jitter = i => ((Math.sin(i * 12.9898) * 43758.5453) % 1) * 0.012;
export const KEYS = DRAFTS.flatMap((d, k) => [...COPY.drafts[k]].map((_, i) => ({ t: d.at + i / d.cps + jitter(i + k * 40), k, i })));
export function typed(t) {
  for (const [k, d] of DRAFTS.entries()) {
    const s = COPY.drafts[k];
    if (t < d.at || t >= d.gone) continue;
    if (t >= d.del) return s.slice(0, Math.ceil(s.length * (1 - (t - d.del) / (d.gone - d.del))));
    return s.slice(0, KEYS.filter(e => e.k === k && e.t <= t).length);
  }
  return '';
}
const busy = t => DRAFTS.some(d => t > d.at - 0.1 && t < d.gone + 0.1);
export function caretOn(t) {
  if (t < T.launch - 0.25) return busy(t) || t % 0.9 < 0.55;
  if (t > T.tag + 0.5) return (t - T.tag - 0.5) % 0.9 > 0.4;
  return true;
}
