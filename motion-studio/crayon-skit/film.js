// Open House: a realtor sells a house a kid drew. Every shot, word and mouth is read from timing.json (voice.py). A new drawing 12 times a second.
import * as THREE from 'three';
import { makeComp } from './engine/gl.js';
import * as C from './engine/crayon.js';
import { makeNPR, snap, shapes, silhouette, region, mesh, REG, REGM, RW, RH } from './engine/npr.js';
const TM = await (await fetch('./timing.json')).json(), SH = Object.fromEntries(TM.shots.map(s => [s.id, s]));
export const DUR = TM.duration;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ease = x => { x = clamp(x); return x * x * (3 - 2 * x); }, seg = (t, a, b) => ease((t - a) / (b - a)), lerp = (a, b, k) => a + (b - a) * k;
const P = { line:'#2c2f6b', sky:'#8cc3e8', grass:'#6cb24a', lemon:'#f7d02c', caramel:'#d9932f', earth:'#8a5a35', brick:'#d1402f', rose:'#ec8a9a', cream:'#f4c49a', plum:'#8a4f8c', blue:'#3f7fd0' }, PAPER = [.957,.937,.89];
const r_ = (col, p, ang, gap, w, ow, o = {}) => region({ col, p, ang, gap, w, ow, ...o }), ch = { grp:'ch' };
const R = {
  sky: r_(P.sky,.5,.12,15,15,0,{cross:1}), ground: r_(P.grass,.62,.08,13,14,8), yard: r_(P.caramel,.45,.1,12,13,6),
  dog: r_(P.caramel,.85,.9,12,14,11,{shade:1}), ear: r_(P.earth,.9,1.2,9,11,10), leg: r_(P.caramel,.85,1.4,10,12,10), snout: r_('#ffffff',0,0,9,9,9,{nofill:1}), nose: r_(P.line,.95,.3,6,9,6), collar: r_(P.brick,.95,.1,7,10,8),
  wall: r_('#ffffff',0,0,9,9,10,{nofill:1}), roof: r_(P.brick,.9,.75,11,13,11), door: r_(P.plum,.85,1.45,8,10,8), win: r_(P.sky,.8,.6,8,10,8), chim: r_(P.earth,.85,.3,8,10,8),
  jacket: r_(P.brick,.92,.7,9,12,11,{...ch,shade:1}), armA: r_(P.brick,.92,.2,8,10,10,ch), legA: r_(P.line,.7,1.4,8,10,9,ch), skinA: r_(P.cream,.7,.5,9,11,11,ch),
  shirt: r_(P.blue,.85,.8,9,12,11,{...ch,shade:1}), armB: r_(P.blue,.85,.2,8,10,10,ch), legB: r_(P.grass,.85,1.4,8,10,9,ch), skinB: r_(P.cream,.7,-.5,9,11,11,ch), shoe: r_(P.earth,.9,.3,6,9,9,ch), hat: r_(P.lemon,.9,.3,8,10,10,ch),
};
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 1080/1920, .1, 200);
let G = scene; const V3 = (...a) => new THREE.Vector3(...a);
const add = (g, reg, x, y, z, s, rot) => { const m = mesh(g, reg, THREE.DoubleSide); m.position.set(x, y, z); if (s) m.scale.set(...s); if (rot) m.rotation.set(...rot); G.add(m); return m; };
const ball = (reg, x, y, z, a, b = a, c = a, rot) => add(new THREE.SphereGeometry(1, 40, 28), reg, x, y, z, [a, b, c], rot);
const box = (reg, x, y, z, w, h, d, rot) => add(new THREE.BoxGeometry(w, h, d), reg, x, y, z, null, rot);
function tube(reg, a, b, r) { const A = V3(...a), B = V3(...b), m = add(new THREE.CapsuleGeometry(r, A.distanceTo(B), 8, 16), reg, ...A.clone().lerp(B, .5).toArray()); m.quaternion.setFromUnitVectors(V3(0, 1, 0), B.clone().sub(A).normalize()); }
function tri(reg, pts, z, d) { const s = new THREE.Shape(pts.map(p => new THREE.Vector2(...p))); add(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }), reg, 0, 0, z); }
function group(x, y, z, fn) { const old = G, g = new THREE.Group(); g.position.set(x, y, z); old.add(g); G = g; fn(g); G = old; return g; }
const limb = (reg, x, y, z, len, r) => group(x, y, z, () => tube(reg, [0, 0, 0], [0, -len, 0], r));   // hangs from the shoulder; rotation.z raises it
let N, comp, LY; const W = {};
function build() {
  box(R.sky, 0, 10, -40, 120, 60, .1); box(R.ground, 0, -.5, -10, 100, 1, 60);
  W.dog = group(0, 0, 0, () => {
    ball(R.dog, .75, 2.75, -3.2, 2.35, 1.4, 1.2); for (const x of [-1.95, 2.55]) tube(R.leg, [x, .3, -2.6], [x * .93, 2.4, -2.8], .34);
    W.tail = group(2.75, 3.4, -3.2, () => tube(R.dog, [0, 0, 0], [.25, 1.6, 0], .22)); tube(R.dog, [-1.05, 4.2, -2.6], [-.75, 3.2, -2.6], .62);
    W.dogHead = group(-1.15, 4.0, -2, () => { ball(R.dog, 0, .6, -.3, 1.28, 1.08, 1); W.earL = group(-1.05, 1.2, .1, () => ball(R.ear, -.2, -.7, 0, .42, .95, .3, [0, 0, -.25])); W.earR = group(1.05, 1.2, .1, () => ball(R.ear, .2, -.7, 0, .42, .95, .3, [0, 0, .25])); ball(R.snout, 0, .18, .5, .66, .46, .5); ball(R.nose, 0, .42, 1.05, .24, .17, .1); });
    box(R.collar, -.86, 3.42, -1.95, 1.34, .24, .3, [0, 0, .12]);
  });
  W.house = group(0, 0, 0, () => { tri(R.wall, [[-1.35, 0], [1.3, 0], [1.42, 2.25], [-1.25, 2.4]], 0, 1); tri(R.roof, [[-1.75, 2.3], [1.85, 2.12], [.2, 3.75]], .02, 1.1); box(R.chim, .95, 3.2, .3, .36, .9, .4, [0, 0, .12]); box(R.door, .42, 1.62, 1.02, .55, .95, .06, [0, 0, .04]); box(R.win, -.58, 1.55, 1.02, .55, .5, .06, [0, 0, -.1]); });
  W.A = group(0, 0, 4, () => {
    for (const s of [-.2, .2]) { tube(R.legA, [s, .15, 0], [s, .8, 0], .09); ball(R.shoe, s * 1.4, .08, .15, .2, .1, .16); } add(new THREE.CylinderGeometry(.26, .56, 1.05, 32), R.jacket, 0, 1.2, 0);
    W.Ah = group(0, 1.75, 0, () => ball(R.skinA, 0, .5, 0, .58, .56, .5)); W.Ar = limb(R.armA, .3, 1.5, .2, .85, .1); W.Al = limb(R.armA, -.3, 1.5, .2, .6, .1); });
  W.B = group(0, 0, 4, () => {
    for (const s of [-.17, .17]) { tube(R.legB, [s, .15, 0], [s, .85, 0], .1); ball(R.shoe, s * 1.5, .08, .15, .2, .1, .16); } box(R.shirt, 0, 1.18, 0, .78, .92, .4, [0, 0, -.04]);
    W.Bh = group(0, 1.6, 0, () => { ball(R.skinB, 0, .45, 0, .5, .52, .5); W.hat = group(0, .85, .1, () => { box(R.hat, 0, 0, 0, 1.05, .09, .5, [0, 0, .06]); box(R.hat, 0, .22, 0, .56, .4, .4, [0, 0, .06]); }); }); W.Bl = limb(R.armB, -.35, 1.5, .2, .95, .085); W.Br = limb(R.armB, .35, 1.5, .2, .39, .085); });
}
const pr = (x, y, z) => { const v = V3(x, y, z).project(cam); return [(v.x + 1) * 540, (1 - v.y) * 960]; };
const ppu = z => 960 / Math.tan(Math.PI / 9) / (cam.position.z - z), wp = (o, x = 0, y = 0, z = 0) => o.localToWorld(V3(x, y, z));
const anc = r => { const m = REGM[r]?.[0]; return m ? pr(...wp(m).toArray()).map(v => clamp(v, -3000, 3000)) : [0, 0]; };
function open(rings) { const out = []; for (const l of rings) { const ok = ([x, y]) => x > 3 && x < 1077 && y > 3 && y < 1917; if (l.every(ok)) { out.push([...l, l[0], l[1], l[2]]); continue; } const s = l.findIndex(p => !ok(p)), q = [...l.slice(s), ...l.slice(0, s)]; let c = []; for (const p of q) { if (ok(p)) c.push(p); else { if (c.length > 3) out.push(c); c = []; } } if (c.length > 3) out.push(c); } return out; }
export async function init() {
  comp = makeComp(document.getElementById('gl')); N = makeNPR(); build(); const L = () => C.layer();
  LY = { bg: [L(), L()], ch: [L(), L()], fg: [L(), L()], tx: L(), k: L(), k2: L(), sil: document.createElement('canvas') }; LY.sil.width = RW; LY.sil.height = RH; await document.fonts.load('80px "Patrick Hand"');
}

// ── the shots: x, h (camera height), z, extra tilt; who stands where; looks; every cut changes size, height or side
const base = { ax: -1.32, bx: 1.36, dog: 1, house: 1, sun: 1, aLook: [.45, -.2], bLook: [-.35, -.5], aTilt: 0, bTilt: 0, aR: 2.22, aL: -.43, bL: -.4, bR: .45, grin: 1, shock: 0, ty: .55, roll: 0, dino: 0 };
const SHOT = {
  dog: (u, t) => ({ x: 0, h: 2.5, z: lerp(14.6, 13.7, u), bTilt: .08 }),
  loves: (u, t) => ({ x: -1.12, h: 2.75, z: lerp(9.6, 9.2, u), ty: 0, dog: 0, sun: 0, aLook: [.35, -.1], aTilt: -.1 * seg(t, .2, .6), aR: 2.5 }),
  lick: (u, t) => ({ x: -1.15, h: 5.0, z: lerp(8.6, 8.0, u), ty: 0, sun: 0, a0: 1, b0: 1 }),
  floors: (u, t) => ({ x: -.02, h: 2.62, z: lerp(7.9, 7.3, u), ty: 0, dog: 0, sun: 0, a0: 1, b0: 1 }),
  getup: (u, t) => ({ x: 1.16, h: 2.5, z: 9.4, ty: 0, dog: 0, sun: 0, bLook: [-.4, -.55], bTilt: .14 * seg(t, 0, .4), bL: -.5 }),
  dont: (u, t) => ({ x: -1.32, h: 2.42, z: lerp(8.0, 7.6, u), ty: 0, dog: 0, sun: 0, house: 0, aLook: [t < .5 ? 0 : .4, 0] }),
  sun: (u, t) => ({ x: 0, h: 5.35, z: 14, ty: 0, dog: 0, sun: 2, aLook: [.1, -.6], bLook: [-.2, -.6], ax: -1.15, bx: 1.15 }),
  wave: (u, t) => ({ x: 0, h: 2.55, z: 12.2, ty: .25, dog: 0, ax: -.92, bx: .98, aR: .35, aLook: [t > .45 ? .5 : .1, 0], bLook: [.15, -.55], bL: lerp(-.4, -2.75, seg(t, .08, .42)) + (t > .42 && t < .95 ? Math.sin(t * 24) * .22 : 0) + 2.35 * seg(t, .95, 1.15), bTilt: t > .95 ? .1 : -.06 }),
  hands: (u, t) => ({ x: 1.56, h: 2.42, z: 8.9, ty: 0, dog: 0, sun: 0, house: 0, bLook: [-.5, .4], bTilt: .1 }),
  stumps: (u, t) => ({ x: -1.3, h: 2.05, z: 7.3, ty: 0, dog: 0, sun: 0, house: 0, aR: 2.5 + Math.sin(t * 20) * .16, aL: -2.6 + Math.sin(t * 20 + 1) * .16, aLook: [.3, .35], grin: 0 }),
  tired: (u, t) => ({ x: -1.2, h: 2.65, z: 9.0, ty: 0, dog: 0, sun: 0, aR: 1.95 + .3 * seg(t, .1, .4), aL: -1.95 - .3 * seg(t, .1, .4), aTilt: .12, aLook: [.35, 0] }),
  safe: (u, t) => ({ x: .1, h: 2.2, z: 13, ty: .7, bLook: [-.45, 0], aLook: [.45, 0], bTilt: .06, aR: .5 }),
  very: (u, t) => ({ x: -1.5, h: 2.3, z: lerp(7.9, 7.2, u), ty: .12, dog: 0, sun: 0, house: 0, aLook: [.4, 0], aR: 2.75, aTilt: .1 }),
  draw: (u, t) => ({ x: 2, h: 3, z: lerp(15, 14.4, u), ty: 0, dog: 0, ax: .12, bx: 3.86, aR: .6, dino: u, dx: 2.15, ds: .0082, aLook: [.45, t < .5 ? 0 : -.4], bLook: [-.45, t < .4 ? 0 : -.45], grin: t < .9 ? 1 : 0, shock: t > .9 ? .5 : 0, earDown: 1 }),
  gasp: (u, t) => ({ x: 1.4, h: 2.45, z: lerp(8.6, 7.9, u), ty: 0, dog: 0, sun: 0, house: 0, shock: 1, bLook: [-.1, -.5], hatUp: Math.sin(Math.PI * clamp(t / .5)) * .35 }),
  roar: (u, t) => ({ x: 2.0 + Math.sin(t * 60) * .04, h: 3.35, z: lerp(8.8, 7.4, ease(u * 2)), ty: 0, dog: 0, sun: 0, house: 0, a0: 1, b0: 1, dino: 1, dx: 2.6, ds: .0084, dy: -.5, roar: seg(t, .12, .3) }),
  was: (u, t) => ({ x: -.72, h: 2.75, z: lerp(9.6, 9.0, u), ty: 0, dog: 0, house: 0, sun: 0, dino: 1, dx: lerp(4.4, .98, seg(t, .05, .75)), ds: .0062, dz: 1, dy: -.75, aR: .4, aLook: [t < .45 ? 0 : t < 1.0 ? .5 : t < 1.75 ? 0 : .5, t > .45 && t < 1 || t > 1.75 ? -.15 : 0], grin: 1, twitch: 1 }),
};
let S0, st, sh;   // the shot now, seconds into it, its settings
function pose(tq) {
  S0 = TM.shots.find(s => tq < s.e - 1e-4) || TM.shots.at(-1); st = Math.max(0, tq - S0.s); const u = clamp(st / (S0.e - S0.s)); sh = { ...base, ...SHOT[S0.id](u, st) };
  const m = S0.env[Math.min(S0.env.length - 1, Math.round(st * 12))] / .22, talk = clamp(m); sh.mA = S0.who === 'A' ? talk : 0; sh.mB = S0.who === 'B' ? talk : 0;
  cam.position.set(sh.x, sh.h, sh.z); cam.lookAt(sh.x, sh.h + sh.ty, 0);
  W.dog.visible = !!sh.dog; W.house.visible = !!sh.house; W.A.visible = !sh.a0; W.B.visible = !sh.b0; W.A.position.x = sh.ax; W.B.position.x = sh.bx;
  W.tail.rotation.z = Math.sin(tq * 15) * (sh.earDown ? .04 : .3) - (sh.earDown ? 1.5 : 0); W.dogHead.rotation.z = S0.id === 'lick' ? Math.sin(st * 13) * .1 : Math.sin(tq * 4) * .035;
  const flap = S0.id === 'lick' ? Math.sin(st * 13 - .7) * .35 : Math.sin(tq * 4 - .8) * .06; W.earL.rotation.z = flap; W.earR.rotation.z = flap;
  W.Ah.rotation.z = sh.aTilt + sh.mA * .05 * Math.sin(tq * 17); W.Bh.rotation.z = sh.bTilt + sh.mB * .05 * Math.sin(tq * 15); W.A.position.y = sh.mA * .05; W.B.position.y = sh.mB * .04 + (sh.shock === 1 ? Math.sin(tq * 50) * .02 : 0);
  W.Ar.rotation.z = sh.aR + sh.mA * .14; W.Al.rotation.z = sh.aL; W.Bl.rotation.z = sh.bL; W.Br.rotation.z = sh.bR; W.hat.position.y = .85 + (sh.hatUp || 0);
}
// ── drawing on top: a frame around a head, in the pixels of the first picture, turned and scaled with it
let K = 1; const ln = (L, pts, w = 8, col = P.line, seed = 1) => C.line(L, pts, { col, w: w * clamp(K, .7, 1.9), p: .95, seed, taper: .1 });
const at = (x, y, k, a) => (px, py) => [x + k * (px * Math.cos(a) + py * Math.sin(a)), y + k * (py * Math.cos(a) - px * Math.sin(a))];
const cut = (L, pts) => { const g = L.g; g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.fill(); g.restore(); };
const onScreen = (x, y, r) => x > -r && x < 1080 + r && y > -r && y < 1920 + r;
const blink = (seed, t = C.BOIL.step) => (t + seed * 17) % 41 < 1;
function eye(F, L, M, x, y, r, [dx, dy], s, shut) {
  const [cx, cy] = M(x, y), R0 = r * K; if (shut) { ln(L, [M(x - r, y), M(x, y + r * .3), M(x + r, y)], 7, P.line, s); return; }
  cut(F, C.ellipse(cx, cy, R0, R0)); cut(L, C.ellipse(cx, cy, R0, R0)); ln(L, C.handCircle(cx, cy, R0, s), 7, P.line, s); C.dab(L, cx + dx * R0, cy + dy * R0, R0 * .42, { col: P.line, p: 1, seed: s, gap: 3 * K, w: 6 * K });
}
function faceA() {
  if (!W.A.visible) return; const [F, L] = LY.ch; K = ppu(4.5) / 277.6; const [x, y] = pr(...wp(W.Ah, 0, .5, .5).toArray()); if (!onScreen(x, y, 200 * K)) return; const M = at(x, y, K, W.Ah.rotation.z), sq = blink(1);
  for (const s of [-1, 1]) eye(F, L, M, s * 46, -28, sh.twitch && s > 0 ? 28 - 9 * (C.BOIL.step % 5 < 2) : 28, sh.aLook, 30 + s, sq);
  if (sh.grin) { const h = S0.who === 'A' && st < S0.ve - S0.s + .05 && st > S0.vs - S0.s ? 24 + 52 * sh.mA : 58, g = []; for (let i = 0; i <= 18; i++) { const a = Math.PI * i / 18; g.push(M(4 + 82 * Math.cos(a), 26 + h * Math.sin(a))); } g.push(M(86, 26)); cut(F, g); cut(L, g); ln(L, g, 8, P.line, 7); for (const q of [-46, -14, 18, 50]) ln(L, [M(q, 28), M(q, 26 + h * Math.sqrt(1 - ((q - 4) / 82) ** 2))], 5, P.line, 8 + q); }
  else { const s = S0.id === 'draw'; ln(L, s ? [M(-46, 46), M(0, 40), M(52, 48)] : C.bez([M(-40, 40), M(-20, 62), M(24, 62), M(46, 38)]), 9, P.line, 7); }
  for (let i = 0; i < 7; i++) { const a = -2.5 + i * .31, X = 4 + Math.cos(a) * 150, Y = Math.sin(a) * 146; ln(L, [M(X, Y), M(X + Math.cos(a) * 58 + 8, Y + Math.sin(a) * 62)], 13, P.earth, 40 + i); }
  const T = at(...pr(...wp(W.A, 0, 1.68, .4).toArray()), K, 0), tie = [T(-16, 0), T(16, 0), T(24, 92), T(0, 118), T(-22, 92), T(-16, 0)]; C.fill(L, tie, { col: P.lemon, p: 1, gap: 5 * K, w: 9 * K, seed: 9 }); ln(L, tie, 6, P.line, 9);
}
function faceB() {
  if (!W.B.visible) return; const [F, L] = LY.ch; K = ppu(4.5) / 277.6; const [x, y] = pr(...wp(W.Bh, 0, .45, .5).toArray()); if (!onScreen(x, y, 200 * K)) return; const M = at(x, y, K, W.Bh.rotation.z), sq = blink(2) && !sh.shock, big = sh.shock ? 1.22 : 1;
  for (const [s, r] of [[-1, 34], [1, 24]]) eye(F, L, M, s * 42 * big - 8, -10, r * big, sh.bLook, 50 + s, sq);
  const o = Math.max(sh.mB, sh.shock * .95);
  if (o > .12) { const m = C.ellipse(0, 0, 18 + 12 * o, 8 + 34 * o).map(([a, b]) => M(a - 2, b + 66)); cut(F, m); cut(L, m); C.fill(F, m, { col: P.line, p: .95, gap: 6 * K, w: 9 * K, seed: 3 }); ln(L, [...m, m[0]], 7, P.line, 12); }
  else ln(L, C.bez([M(-50, 62), M(-34, 44), M(-20, 78), M(-4, 60), M(10, 44), M(22, 74), M(36, 56)]), 9, P.line, 12);
  const dy = (C.BOIL.step % 14) * 3; for (const [q, w] of sh.shock === 1 ? [[92, 0], [112, 26], [-116, 6]] : [[92, 0]]) C.fill(L, [M(q, -36 + dy + w), M(q + 12, -4 + dy + w), M(q, 8 + dy + w), M(q - 12, -4 + dy + w)], { col: P.sky, p: 1, gap: 4 * K, w: 8 * K, seed: 13 });
  const a = W.Bl.rotation.z, H = at(...pr(...wp(W.Bl, 0, -1.0, .1).toArray()), K, a); for (const d of [-26, 0, 26]) ln(L, [H(0, 0), H(d - 4, 46)], 9, P.line, 60 + d);
}
function dogFace() {
  if (!W.dog.visible) return; const [F, L] = LY.bg; K = ppu(-1.2) / 173.5; const M = at(...pr(...wp(W.dogHead, 0, .62, .8).toArray()), K, W.dogHead.rotation.z), scared = sh.earDown, look = scared ? [.4, -.1] : S0.id === 'lick' ? [0, 0] : [.15, .4];
  for (const [s, r] of [[-1, 34], [1, 42]]) eye(F, L, M, s * 62, -52, r, look, 20 + s, blink(3)); K = ppu(-1.2) / 173.5;
  const m = [0, 80]; ln(L, [M(0, 74), M(0, 104)], 7); ln(L, C.bez([M(-62, 88), M(-40, 130), M(-8, 128), M(0, 102), M(8, 128), M(40, 130), M(62, 88)]), 8, P.line, 3);
  if (!scared) { const len = 34 + (S0.id === 'lick' ? 26 * (1 + Math.sin(st * 26)) / 2 : 6 * Math.sin(C.BOIL.step)), tg = C.ellipse(0, 0, 23, len).map(([a, b]) => M(a + 26, b + 112 + len)); cut(F, tg); cut(L, tg); C.fill(F, tg, { col: P.rose, p: .95, gap: 6 * K, w: 9 * K, seed: 4 }); ln(L, [...tg, tg[0]], 7, P.line, 5); ln(L, [M(26, 116), M(26, 112 + len * 1.3)], 5, P.line, 6); }
}
function houseBits() {
  if (!W.house.visible) return; const [F, L] = LY.bg; K = ppu(1.1) / 204.5; let M = at(...pr(.62, 1.62, 1.1), K, 0); C.dab(L, ...M(0, 0), 7 * K, { col: P.lemon, p: 1, seed: 2 });
  M = at(...pr(-.58, 1.55, 1.1), K, 0); ln(L, [M(-48, -5), M(48, 5)], 7); ln(L, [M(4, -44), M(-4, 44)], 7);
  M = at(...pr(0, .52, 1.1), K, 0); C.text(L, 'OPEN', ...M(0, -14), { size: 74 * K, col: P.brick, seed: 3, stroke: 3 }); C.text(L, 'HOWSE', ...M(0, 54), { size: 74 * K, col: P.brick, seed: 5, stroke: 3 });
}
function sun() {
  if (!sh.sun) return; const big = sh.sun === 2, [F, L] = big ? LY.bg : LY.fg; K = big ? 1.3 : 1; const [cx, cy, r] = big ? [540, 885, 285] : [1085, -5, 235], q = big ? C.BOIL.step * .035 : 0;
  const O = C.ellipse(cx, cy, r, r); if (big) { cut(F, O); cut(L, O); } C.fill(F, O, { col: P.lemon, p: .95, gap: 10, w: 14, seed: 6, ang: .8, hand: 1 }); ln(L, open([O])[0] || O, 11, P.line, 6);
  for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12 + q, b = r + (i % 2 ? 88 : 112); ln(L, [[cx + Math.cos(a) * (r + 30), cy + Math.sin(a) * (r + 30)], [cx + Math.cos(a) * b, cy + Math.sin(a) * b]], 16, P.lemon, 70 + i); }
  if (big) { const lk = st < .5 ? [-.4, .1] : st < 1.1 ? [0, .5] : [.12, .52]; K = 2.4; const M = at(cx, cy, K, 0), sq = st > .4 && st < .5; for (const s of [-1, 1]) eye(F, L, M, s * 40, -26, 27, lk, 80 + s, sq); const g = seg(st, .9, 1.5); ln(L, C.bez([M(-62, 28), M(-34, 60 + 18 * g), M(34, 60 + 18 * g), M(62, 28)]), 5, P.line, 9); }
  else { K = 1; const M = at(985, 67, 1, 0); for (const s of [-1, 1]) eye(F, L, M, s * 40, -5 * s, 27, [-.4, .45], 80 + s, blink(4)); ln(L, C.bez([[925, 118], [945, 178], [1015, 182], [1050, 112]]), 9, P.line, 9); }
}
// ── the dinosaur: drawn flat, stroke by stroke, by the giant crayon
const smooth = (p, n = 6) => { const o = []; for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)]; for (let j = 0; j < n; j++) { const t = j / n, t2 = t * t, t3 = t2 * t; o.push([0, 1].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3))); } } o.push(p.at(-1)); return o; };
const DINO = smooth([[-225, -470], [-236, -540], [-170, -592], [-50, -596], [20, -530], [50, -420], [115, -300], [205, -190], [300, -125], [395, -165], [330, -45], [200, -18], [160, 0], [62, 0], [60, -52], [10, -52], [6, 0], [-92, 0], [-100, -130], [-104, -280], [-72, -372], [-120, -408], [-210, -418], [-225, -470]]);
const MAW = o => [[-226, -486], [-80, -470], [-206, -470 + 66 * o]];
let pen = null;
function dino() {
  pen = null; if (!sh.dino) return; const [F, L] = LY.bg, z = sh.dz ?? -1, k = sh.ds * ppu(z), [ox, oy] = pr(sh.dx, sh.dy || 0, z), full = sh.dino >= 1, o = sh.roar || 0, d = sh.dino; K = k / .85 * .8 + .2;
  const M = (x, y) => { const h = clamp((-y - 330) / 200), w = full ? Math.sin(C.BOIL.step * .55) * 10 * h : 0; return [ox + k * (x + w - 26 * o * h), oy + k * (y - 22 * o * h)]; }, pts = DINO.map(p => M(...p));
  const pOut = clamp((d - .12) / .36), pFill = clamp((d - .48) / .3), pTop = clamp((d - .78) / .2), tip = v => { pen = v; };
  if (d < .12) { const q = ease(d / .12); tip([lerp(900, pts[0][0], q), lerp(-300, pts[0][1], q)]); return; }
  if (pFill > 0) { const x0 = ox - 250 * k, x1 = ox + 410 * k, y0 = oy - 610 * k, yy = y0 + 625 * k * (full ? 1 : pFill), clip = f => { for (const l of [F, L]) { l.g.save(); l.g.beginPath(); l.g.rect(x0, y0 - 60, x1 - x0, yy - y0 + 60); l.g.clip(); } f(); for (const l of [F, L]) l.g.restore(); };
    clip(() => { cut(F, pts); cut(L, pts); C.fill(F, pts, { col: P.grass, p: .95, ang: .5, gap: 13, w: 17, over: 5, seed: 91, hand: 1, anchor: [ox, oy] }); }); if (pFill < 1) tip([lerp(ox - 180 * k, ox + 180 * k, .5 + .5 * Math.sin(C.BOIL.step * 2.1)), yy]); }
  const n = full ? pts.length : Math.max(2, Math.ceil(pts.length * pOut)); ln(L, pts.slice(0, n), 13, P.line, 92); if (pOut < 1) tip(pts[n - 1]);
  const sp = [[36, -500], [58, -410], [104, -320], [168, -236], [240, -172]]; sp.forEach(([x, y], i) => { if (!full && pTop < (i + 1) / 8) return; const s = [M(x - 14, y - 26), M(x + 58, y - 52), M(x + 26, y + 26)]; C.fill(F, s, { col: P.brick, p: 1, gap: 7, w: 11, seed: 93 + i }); ln(L, [...s, s[0]], 8, P.line, 94 + i); if (!full) tip(s[1]); });
  if (full || pTop > .7) { eye(F, L, (x, y) => { const c = M(-96, -540); return [c[0] + x * k, c[1] + y * k]; }, 0, 0, 30 * k / K, S0.id === 'was' ? [-.4, .3] : [-.3, .2], 99, blink(5)); if (!full) tip(M(-96, -540)); ln(L, [M(-140, -590), M(-62, -566)], 11, P.line, 98);
    const mw = MAW(o).map(p => M(...p)); if (o > .05) { cut(F, mw); C.fill(F, mw, { col: P.brick, p: 1, gap: 8, w: 13, seed: 97 }); ln(L, [...mw, mw[0]], 10, P.line, 97); } else ln(L, [M(-226, -486), M(-150, -466), M(-78, -486)], 10, P.line, 97);
    for (let i = 0; i < 5; i++) { const x = -214 + i * 26, y = -484 + i * 3, tt = [M(x - 11, y), M(x, y + 24), M(x + 11, y)]; cut(F, tt); cut(L, tt); ln(L, tt, 6, P.line, 100 + i); }
    ln(L, [M(-100, -262), M(-156, -250), M(-176, -226)], 12, P.line, 105); ln(L, [M(-156, -250), M(-184, -256)], 10, P.line, 106); }
  if (d >= .97 && !full) { const q = ease((d - .97) / .03); tip([lerp(M(-96, -540)[0], 1250, q), lerp(M(-96, -540)[1], -350, q)]); }
}
function giantCrayon(knock) {
  if (!pen) return; const [F, L] = LY.fg, a = .62 + Math.sin(C.BOIL.step * .9) * .04, U = [Math.sin(a), -Math.cos(a)], Q = [Math.cos(a), Math.sin(a)], M = (x, y) => [pen[0] + Q[0] * x + U[0] * y, pen[1] + Q[1] * x + U[1] * y]; K = 1.2;
  const all = [M(-14, 0), M(14, 0), M(80, 170), M(80, 1500), M(-80, 1500), M(-80, 170)]; knock(all); cut(F, all); cut(L, all);
  C.fill(F, [M(-14, 0), M(14, 0), M(80, 170), M(-80, 170)], { col: P.grass, p: 1, ang: 1, gap: 8, w: 13, seed: 120 }); C.fill(F, [M(-80, 170), M(80, 170), M(80, 1500), M(-80, 1500)], { col: P.grass, p: .85, ang: a + 1.5, gap: 12, w: 16, seed: 121 });
  ln(L, [M(-80, 1500), M(-80, 170), M(-14, 0), M(14, 0), M(80, 170), M(80, 1500)], 11, P.line, 122); for (const y of [172, 250, 285]) ln(L, [M(-80, y), M(0, y - 14), M(80, y)], 9, P.line, 123 + y);
}
// ── words: written on the blank paper as they are said
const LINES = { dog: ['Why is the dog', 'bigger than the house?'], loves: ['He really loves', 'that dog.'], floors: ['Two floors!', 'No stairs.'], getup: ['How do you get up?'], dont: ["You don't."], sun: ['Is the sun...', 'watching us?'], wave: ["Don't wave."], hands: ['Where are', 'your hands?'], tired: ['He got tired.'], safe: ['Is the neighborhood', 'safe?'], very: ['Very safe.'], was: ['It was.'] };
function shown() { const l = LINES[S0.id]; if (!l) return []; const n = l.join(' ').length, d = S0.ve - S0.vs, t0 = S0.vs - S0.s; let c = 0; return l.map(s => { let o = []; for (const w of s.split(' ')) { if (st >= t0 + d * c / n - .06) o.push(w); c += w.length + 1; } return o.join(' '); }); }
export const texts = t => { pose(t); return shown().filter(Boolean).map((text, i) => ({ id: S0.id + i, text })); };
export function frame(t) {
  C.BOIL.step = Math.floor(t * 12 + 1e-6); C.BOIL.amp = 0; pose(C.BOIL.step / 12); scene.updateMatrixWorld(true); cam.updateMatrixWorld();
  const S = snap(N, scene, cam), SH = shapes(S); for (const k of ['bg', 'ch', 'fg']) LY[k].forEach(C.clear); C.clear(LY.tx);
  for (const r of Object.keys(SH).map(Number).sort((a, b) => SH[b].n - SH[a].n)) {
    const g = REG[r], s = SH[r]; if (!g || !s.rings.length) continue; const [F, L] = LY[g.grp], anchor = anc(r);
    if (r === R.sky) { F.g.save(); F.g.beginPath(); F.g.moveTo(0, 1920); for (let x = 0; x <= 1080; x += 40) F.g.lineTo(x, 720 + Math.sin(x * .021) * 16 + (x % 80 ? 10 : -10)); F.g.lineTo(1080, 1920); F.g.clip(); }
    if (!g.nofill) C.fill(F, s.rings, { col: g.col, p: g.p * (1.05 - .25 * s.shade), ang: g.ang, gap: g.gap, w: g.w, over: g.over, seed: r * 7.3, anchor, hand: 1, cross: g.cross, crossP: .55 });
    if (r === R.sky) F.g.restore();
    if (s.dark.length) C.fill(F, s.dark, { col: g.col, p: Math.min(1, g.p + .15), ang: g.ang + 1.1, gap: g.gap * .8, w: g.w * .9, over: 3, seed: r * 7.3 + 50, anchor });
    if (g.ow) open(s.rings).forEach((l, i) => C.line(L, l, { col: P.line, w: g.ow, p: .92, seed: r * 13 + i, taper: .08 }));
  }
  C.clear(LY.k2); const g2 = LY.k2.g; dogFace(); houseBits(); dino(); faceA(); faceB(); sun(); giantCrayon(p => { g2.fillStyle = '#fff'; g2.beginPath(); p.forEach((q, i) => i ? g2.lineTo(...q) : g2.moveTo(...q)); g2.fill(); });
  shown().forEach((s, i) => s && C.text(LY.tx, s, 70, 300 + i * 100, { size: 100, align: 'left', col: S0.who === 'A' ? P.brick : P.line, seed: 7 + i, stroke: 2.5 }));
  if (S0.id === 'roar' && st > .12) C.text(LY.tx, 'RAWR!', 540 + Math.sin(C.BOIL.step * 5) * 9, 400 + Math.cos(C.BOIL.step * 7) * 8, { size: 330, col: P.grass, seed: 3, stroke: 9 });
  comp.paperCam(0, 0, 1); comp.begin(PAPER, [0, 0]); const all = k => LY[k].forEach(l => comp.crayon(l.c, {}));
  all('bg'); C.clear(LY.k); LY.k.g.drawImage(silhouette(S, new Set(REG.filter(g => g?.grp === 'ch').map(g => g.id)), LY.sil), 0, 0, 1080, 1920); comp.knock(LY.k.c, PAPER, [0, 0]); all('ch'); if (pen) comp.knock(LY.k2.c, PAPER, [0, 0]); all('fg'); comp.crayon(LY.tx.c, {}); comp.finish({ vig: .22, emb: .55 });
}
