// One gold bar runs the whole film: caret -> card edge -> three moves -> sent message -> caret.
import gsap from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { ShaderMount, grainGradientFragmentShader, getShaderColorFromString as col, getShaderNoiseTexture, GrainGradientShapes, ShaderFitOptions, defaultObjectSizing } from '@paper-design/shaders';
import { COPY, T, DUR, typed, caretOn } from './timeline.js';
import { renderSound } from './sound.js';
gsap.registerPlugin(CustomEase);
const ENTER = CustomEase.create('enter', '.20,.75,.34,.94'), SETTLE = CustomEase.create('settle', '0,.65,.51,.99'), TRAVEL = CustomEase.create('travel', '.7,0,.12,1'), EXIT = CustomEase.create('exit', '.7,.02,.84,.5');
const $ = s => document.querySelector(s), stage = $('#stage');

$('#them').innerHTML = 'I need to<br>think about it.';
$('#reply').innerHTML = "Honestly? Whether<br>I’ll stick with it.";
$('.big').textContent = COPY.read[0]; $('.sub').textContent = COPY.read[1]; $('#sent').textContent = COPY.moves[1][1];
const cards = COPY.moves.map(([k, tx], i) => { const d = document.createElement('div'); d.className = 'panel card'; d.style.top = 560 + i * 340 + 'px'; d.innerHTML = `<div class="k">${k}</div><div class="tx">${tx}</div>`; stage.insertBefore(d, $('#b0')); return d; });

const HOME = { x: 128, y: 1128, w: 10, h: 76, r: 3 };
const bars = [0, 1, 2].map(() => ({ ...HOME }));
const s = { sentX: 58, sentY: 95 };
const SHUT = 'inset(0% 100% 0% 0%)', OPEN = 'inset(0% 0% 0% 0%)';

function build() {
  const tl = gsap.timeline({ paused: true });
  gsap.set(['#read', ...cards], { clipPath: SHUT }); gsap.set('#yours', { opacity: 0 });
  gsap.set(['.big', '.sub', '#tag span', '#by span'], { yPercent: 115, display: 'block' });
  gsap.set(['#dots', '#reply'], { y: 1100, scale: 0 });
  // 1. Their message is already on screen; it lands
  tl.fromTo('#them', { y: 600, scale: 0.92 }, { y: 560, scale: 1, duration: 0.55, ease: SETTLE }, 0);
  // 2. The caret gives up on typing and becomes the edge of the read
  tl.to(bars, { h: 50, y: 1141, duration: 0.14, ease: 'power2.out' }, T.launch - 0.14)
    .to(bars, { x: 70, w: 14, y: 640, h: 500, r: 0, duration: 0.55, ease: TRAVEL }, T.launch)
    .to(['#composer', '#typed'], { opacity: 0, duration: 0.2 }, T.launch - 0.05)
    .to('#them', { y: 230, scale: 0.5, duration: 0.6, ease: TRAVEL }, T.launch)
    .to('#read', { clipPath: OPEN, duration: 0.5, ease: ENTER }, T.read - 0.05)
    .to('.big', { yPercent: 0, duration: 0.55, ease: SETTLE }, T.read + 0.08)
    .to('.sub', { yPercent: 0, duration: 0.6, ease: SETTLE }, T.read + 0.42);
  // 3. The edge splits into three moves
  tl.to('#read', { clipPath: SHUT, duration: 0.26, ease: EXIT }, T.readOut);
  bars.forEach((b, i) => tl.to(b, { y: 560 + i * 340, h: 300, duration: 0.5, ease: TRAVEL }, T.split));
  tl.to('#yours', { opacity: 1, duration: 0.25 }, T.split + 0.2);
  cards.forEach((c, i) => tl.to(c, { clipPath: OPEN, duration: 0.45, ease: ENTER }, T.split + [0.36, 0.46, 0.52][i]));
  // 4. One is picked: its edge floods the card and it becomes the sent message
  [0, 2].forEach(i => tl.to(cards[i], { clipPath: SHUT, duration: 0.24, ease: EXIT }, T.pick + 0.04).to(bars[i], { y: 560 + i * 340 + 150, h: 0, duration: 0.24, ease: EXIT }, T.pick + 0.18));
  tl.to('#yours', { opacity: 0, duration: 0.2 }, T.pick)
    .to(bars[1], { w: 940, r: 28, duration: 0.36, ease: TRAVEL }, T.pick)
    .set(cards[1], { opacity: 0 }, T.pick + 0.36)
    .to(s, { sentX: 56, sentY: 50, duration: 0.5, ease: TRAVEL }, T.send)
    .to(bars[1], { x: 206, w: 804, y: 790, h: 240, r: 56, duration: 0.5, ease: TRAVEL }, T.send)
    .to('#them', { y: 440, scale: 0.775, duration: 0.5, ease: TRAVEL }, T.send);
  // 5. They open up
  tl.to('#dots', { scale: 1, duration: 0.3, ease: ENTER }, T.dots).to('#dots', { scale: 0, duration: 0.12, ease: EXIT }, T.reply - 0.12)
    .to('#reply', { scale: 1, duration: 0.42, ease: SETTLE }, T.reply);
  // 6. The sent message folds back into the caret, which writes the name
  tl.to('#them', { y: -420, duration: 0.42, ease: EXIT }, T.collapse).to('#reply', { x: -1120, duration: 0.42, ease: EXIT }, T.collapse + 0.05)
    .to(bars[1], { x: 84, w: 18, y: 815, h: 184, r: 3, duration: 0.45, ease: TRAVEL }, T.collapse)
    .to(bars[1], { x: 84 + $('#name').offsetWidth + 16, duration: 0.6, ease: TRAVEL }, T.name)
    .to('#tag span', { yPercent: 0, duration: 0.6, ease: SETTLE }, T.tag)
    .to('#by span', { yPercent: 0, duration: 0.5, ease: SETTLE }, T.tag + 0.22)
    .to({}, { duration: 0.01 }, DUR);
  return tl;
}

let tl, bg;
window.renderAt = t => {
  tl.seek(t, false);
  const tx = $('#typed'), on = caretOn(t);
  tx.textContent = typed(t);
  const push = t < T.launch - 0.14 ? tx.offsetWidth + (tx.textContent ? 6 : 0) : 0;
  bars.forEach((b, i) => {
    const show = on && b.h > 0.5 && (i === 1 || (t >= T.split && t < T.pick + 0.42));
    Object.assign($('#b' + i).style, { transform: `translate(${b.x + push}px,${b.y}px)`, width: b.w + 'px', height: b.h + 'px', borderRadius: b.w > 100 && b.r > 40 ? '56px 56px 14px 56px' : b.r + 'px', opacity: show ? 1 : 0 });
  });
  // dark copy of the line is only ever visible on top of gold
  const b = bars[1], sent = $('#sent'), live = t >= T.pick && t < T.collapse + 0.45, sx = s.sentX, sy = s.sentY;
  Object.assign(sent.style, { visibility: live ? 'visible' : 'hidden', transform: `translate(${b.x + sx}px,${b.y + sy}px)`, clipPath: `inset(0 ${Math.max(0, 740 - (b.w - sx))}px 0 0)`, opacity: t > T.collapse ? Math.max(0, 1 - (t - T.collapse) / 0.14) : 1 });
  [...$('#dots').children].forEach((d, i) => { const p = Math.max(0, Math.sin((t - T.dots) * 9 - i * 0.9)); d.style.transform = `translateY(${-14 * p}px)`; d.style.opacity = 0.5 + 0.5 * p; });
  const n = $('#name'); n.style.visibility = t >= T.name ? 'visible' : 'hidden'; n.style.clipPath = `inset(-10% ${Math.max(0, n.offsetWidth - (b.x - 84))}px -10% 0)`;
  bg.setFrame(17000 + t * 450);
};
(async () => {
  await Promise.all(['400 60px Gelasio', '500 60px Gelasio', 'italic 400 60px Gelasio', '700 32px Inter'].map(f => document.fonts.load(f)));
  const noise = getShaderNoiseTexture(); await noise.decode?.();
  bg = new ShaderMount($('#bg'), grainGradientFragmentShader, { ...Object.fromEntries(Object.entries(defaultObjectSizing).filter(([k]) => k !== 'fit').map(([k, v]) => ['u_' + k, v])), u_fit: ShaderFitOptions.cover, u_colorBack: col('#1c160c'), u_colors: ['#2a200f', '#5a4314', '#8f6d1d'].map(col), u_colorsCount: 3, u_softness: 1, u_intensity: 0.35, u_noise: 0.12, u_shape: GrainGradientShapes.corners, u_noiseTexture: noise }, { preserveDrawingBuffer: true }, 0, 17000, 1);
  tl = build(); renderAt(0); window.renderSound = renderSound; window.__ready = true;
  if (!location.search.includes('capture')) { const t0 = performance.now(); (function loop() { renderAt(((performance.now() - t0) / 1000) % DUR); requestAnimationFrame(loop); })(); }
})();
