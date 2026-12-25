// Open House: a realtor sells a house a kid drew. Test frame of beat 1 (the dog). A new drawing 12 times a second.
import * as THREE from 'three';
import { makeComp } from './engine/gl.js';
import * as C from './engine/crayon.js';
import { makeNPR, snap, shapes, silhouette, region, mesh, REG, REGM, RW, RH } from './engine/npr.js';
export const DUR = 4;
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
cam.position.set(0, 2.5, 14); cam.lookAt(0, 3.05, 0);
const add = (g, reg, x, y, z, s, rot) => { const m = mesh(g, reg, THREE.DoubleSide); m.position.set(x, y, z); if (s) m.scale.set(...s); if (rot) m.rotation.set(...rot); scene.add(m); return m; };
const ball = (reg, x, y, z, a, b = a, c = a, rot) => add(new THREE.SphereGeometry(1, 40, 28), reg, x, y, z, [a, b, c], rot);
const box = (reg, x, y, z, w, h, d, rot) => add(new THREE.BoxGeometry(w, h, d), reg, x, y, z, null, rot);
function tube(reg, a, b, r) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), m = add(new THREE.CapsuleGeometry(r, A.distanceTo(B), 8, 16), reg, ...A.clone().lerp(B, .5).toArray()); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); }
function tri(reg, pts, z, d) { const s = new THREE.Shape(pts.map(p => new THREE.Vector2(...p))); add(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }), reg, 0, 0, z); }
let N, comp, LY, V = {};
function build() {
  box(R.sky, 0, 10, -40, 90, 60, .1); box(R.ground, 0, -.5, -10, 80, 1, 60);
  tri(R.yard, [[-.5,.01],[.5,.01],[.2,.02],[-.2,.02]], 0, .01);
  // the dog: twice the house
  ball(R.dog, .75, 2.75, -3.2, 2.35, 1.4, 1.2); for (const x of [-1.95, 2.55]) tube(R.leg, [x, .3, -2.6], [x * .93, 2.4, -2.8], .34);
  tube(R.dog, [2.75, 3.4, -3.2], [3.0, 5.0, -3.2], .22);
  tube(R.dog, [-1.05, 4.2, -2.6], [-.75, 3.2, -2.6], .62); ball(R.dog, -1.15, 4.6, -2.3, 1.28, 1.08, 1); ball(R.ear, -2.4, 4.5, -1.9, .42, .95, .3, [0, 0, -.25]); ball(R.ear, .1, 4.5, -1.9, .42, .95, .3, [0, 0, .25]);
  ball(R.snout, -1.15, 4.18, -1.5, .66, .46, .5); ball(R.nose, -1.15, 4.42, -.95, .24, .17, .1); box(R.collar, -.86, 3.42, -1.95, 1.34, .24, .3, [0, 0, .12]);
  // the house: door upstairs, no stairs
  tri(R.wall, [[-1.35, 0], [1.3, 0], [1.42, 2.25], [-1.25, 2.4]], 0, 1); tri(R.roof, [[-1.75, 2.3], [1.85, 2.12], [.2, 3.75]], .02, 1.1);
  box(R.chim, .95, 3.2, .3, .36, .9, .4, [0, 0, .12]); box(R.door, .42, 1.62, 1.02, .55, .95, .06, [0, 0, .04]); box(R.win, -.58, 1.55, 1.02, .55, .5, .06, [0, 0, -.1]);
  // realtor: proud, no hands
  const z = 4, a = -1.32; for (const s of [-.2, .2]) { tube(R.legA, [a + s, .15, z], [a + s, .8, z], .09); ball(R.shoe, a + s * 1.4, .08, z + .15, .2, .1, .16); }
  add(new THREE.CylinderGeometry(.26, .56, 1.05, 32), R.jacket, a, 1.2, z); ball(R.skinA, a, 2.25, z, .58, .56, .5);
  tube(R.armA, [a + .3, 1.5, z + .2], [a + .98, 2.02, z + .2], .1); tube(R.armA, [a - .3, 1.5, z + .2], [a - .55, .95, z + .2], .1);
  // buyer: hat, one arm far too long
  const b = 1.36; for (const s of [-.17, .17]) { tube(R.legB, [b + s, .15, z], [b + s, .85, z], .1); ball(R.shoe, b + s * 1.5, .08, z + .15, .2, .1, .16); }
  box(R.shirt, b, 1.18, z, .78, .92, .4, [0, 0, -.04]); ball(R.skinB, b, 2.05, z, .5, .52, .5);
  tube(R.armB, [b - .35, 1.5, z + .2], [b - .72, .62, z + .2], .085); tube(R.armB, [b + .35, 1.5, z + .2], [b + .52, 1.15, z + .2], .085);
  box(R.hat, b, 2.45, z + .1, 1.05, .09, .5, [0, 0, .06]); box(R.hat, b, 2.67, z + .1, .56, .4, .4, [0, 0, .06]);
  V = { dog: [-1.15, 4.62, -1.2], A: [a, 2.25, z + .5], B: [b, 2.05, z + .5], sign: [0, 2.0, 1.1], a, b, z };
}
const pr = (x, y, z) => { const v = new THREE.Vector3(x, y, z).project(cam); return [(v.x + 1) * 540, (1 - v.y) * 960]; };
const anc = r => { const m = REGM[r]?.[0]; return m ? pr(...m.position.toArray()).map(v => Math.max(-3000, Math.min(3000, v))) : [0, 0]; };
function open(rings) { const out = []; for (const l of rings) { const ok = ([x, y]) => x > 3 && x < 1077 && y > 3 && y < 1917; if (l.every(ok)) { out.push([...l, l[0], l[1], l[2]]); continue; } const s = l.findIndex((p, i) => !ok(p)), q = [...l.slice(s), ...l.slice(0, s)]; let c = []; for (const p of q) { if (ok(p)) c.push(p); else { if (c.length > 3) out.push(c); c = []; } } if (c.length > 3) out.push(c); } return out; }
export async function init() {
  comp = makeComp(document.getElementById('gl')); N = makeNPR(); build(); const L = () => C.layer();
  LY = { bg: [L(), L()], ch: [L(), L()], fg: [L(), L()], tx: L(), k: L(), sil: document.createElement('canvas') }; LY.sil.width = RW; LY.sil.height = RH; await document.fonts.load('80px "Patrick Hand"');
}
const ln = (L, pts, w = 8, col = P.line, seed = 1) => C.line(L, pts, { col, w, p: .95, seed, taper: .1 });
function eye(L, x, y, r, dx, dy, s) { L.g.save(); L.g.globalCompositeOperation = 'destination-out'; L.g.beginPath(); L.g.arc(x, y, r, 0, 7); L.g.fill(); L.g.restore(); ln(L, C.handCircle(x, y, r, s), 7, P.line, s); C.dab(L, x + dx * r, y + dy * r, r * .42, { col: P.line, p: 1, seed: s, gap: 3, w: 6 }); }
function white(Lf, x, y, r) { Lf.g.save(); Lf.g.globalCompositeOperation = 'destination-out'; Lf.g.beginPath(); Lf.g.arc(x, y, r, 0, 7); Lf.g.fill(); Lf.g.restore(); }
function faces() {
  const [Bf, B] = LY.bg, [Kf, K] = LY.ch;
  let [x, y] = pr(...V.dog); for (const [s, r] of [[-1, 34], [1, 42]]) { white(Bf, x + s * 62, y - 52, r); eye(B, x + s * 62, y - 52, r, .15, .4, 20 + s); }
  [x, y] = pr(-1.15, 4.2, -.95); ln(B, [[x, y - 6], [x, y + 24]], 7); ln(B, C.bez([[x - 62, y + 8], [x - 40, y + 50], [x - 8, y + 48], [x, y + 22], [x + 8, y + 48], [x + 40, y + 50], [x + 62, y + 8]]), 8, P.line, 3);
  C.fill(Bf, C.ellipse(x + 26, y + 66, 21, 34), { col: P.rose, p: .95, gap: 6, w: 9, seed: 4 }); ln(B, C.ellipse(x + 26, y + 66, 21, 34), 7, P.line, 5);
  [x, y] = pr(...V.A); for (const s of [-1, 1]) { white(Kf, x + s * 46, y - 28, 28); eye(K, x + s * 46, y - 28, 28, .45, -.2, 30 + s); }
  const grin = [...C.ellipse(x + 4, y + 26, 82, 62, 20, 0, Math.PI), [x + 86, y + 26]]; Kf.g.save(); Kf.g.globalCompositeOperation = 'destination-out'; Kf.g.beginPath(); grin.forEach(([a, b], i) => i ? Kf.g.lineTo(a, b) : Kf.g.moveTo(a, b)); Kf.g.fill(); Kf.g.restore(); ln(K, grin, 8, P.line, 7); for (const q of [-46, -14, 18, 50]) ln(K, [[x + q, y + 28], [x + q, y + 28 + 58 * Math.sqrt(1 - (q / 86) ** 2)]], 5, P.line, 8 + q);
  for (let i = 0; i < 7; i++) { const a = -2.5 + i * .31, X = x + Math.cos(a) * 150, Y = y + Math.sin(a) * 146; ln(K, [[X, Y], [X + Math.cos(a) * 58 + 8, Y + Math.sin(a) * 62]], 13, P.earth, 40 + i); }
  let [tx, ty] = pr(V.a, 1.68, V.z + .4); const tie = [[tx - 16, ty], [tx + 16, ty], [tx + 24, ty + 92], [tx, ty + 118], [tx - 22, ty + 92], [tx - 16, ty]]; C.fill(K, tie, { col: P.lemon, p: 1, gap: 5, w: 9, seed: 9 }); ln(K, tie, 6, P.line, 9);
  [x, y] = pr(...V.B); for (const [s, r] of [[-1, 34], [1, 24]]) { white(Kf, x + s * 42 - 8, y - 8, r); eye(K, x + s * 42 - 8, y - 8, r, -.35, -.5, 50 + s); }
  ln(K, C.bez([[x - 50, y + 62], [x - 34, y + 44], [x - 20, y + 78], [x - 4, y + 60], [x + 10, y + 44], [x + 22, y + 74], [x + 36, y + 56]]), 9, P.line, 12); C.fill(K, [[x + 92, y - 36], [x + 104, y - 4], [x + 92, y + 8], [x + 80, y - 4]], { col: P.sky, p: 1, gap: 4, w: 8, seed: 13 });
  const [hx, hy] = pr(V.b - .72, .56, V.z + .2); for (const d of [-26, 0, 26]) ln(K, [[hx, hy], [hx + d - 8, hy + 46]], 9, P.line, 60 + d);   // three fingers, the lucky one
}
function extras(t) {
  const [Bf, B] = LY.bg, [Ff, F] = LY.fg;
  let [x, y] = pr(.62, 1.62, 1.1); C.dab(B, x, y, 7, { col: P.lemon, p: 1, seed: 2 });
  [x, y] = pr(-.58, 1.55, 1.1); ln(B, [[x - 48, y - 5], [x + 48, y + 5]], 7); ln(B, [[x + 4, y - 44], [x - 4, y + 44]], 7);
  [x, y] = pr(0, .52, 1.1); C.text(B, 'OPEN', x, y - 14, { size: 74, col: P.brick, seed: 3, stroke: 3 }); C.text(B, 'HOWSE', x, y + 54, { size: 74, col: P.brick, seed: 5, stroke: 3 });
  // the sun lives in the corner and watches
  const S = C.ellipse(1085, -5, 235, 235, 40, Math.PI / 2 - .02, Math.PI + .02); C.fill(Ff, [...S, [1100, -20]], { col: P.lemon, p: .95, gap: 10, w: 14, seed: 6, ang: .8, hand: 1 }); ln(F, S, 11, P.line, 6);
  for (let i = 0; i < 6; i++) { const a = Math.PI / 2 + .12 + i * .265; ln(F, [[1085 + Math.cos(a) * 265, -5 + Math.sin(a) * 265], [1085 + Math.cos(a) * (i % 2 ? 325 : 350), -5 + Math.sin(a) * (i % 2 ? 325 : 350)]], 16, P.lemon, 70 + i); }
  for (const [ex, ey, s] of [[945, 72, 1], [1025, 62, 2]]) { white(Ff, ex, ey, 27); eye(F, ex, ey, 27, -.4, .45, 80 + s); } ln(F, C.bez([[925, 118], [945, 178], [1015, 182], [1050, 112]]), 9, P.line, 9);
}
const Q = [['Why is the dog', 285, P.line], ['bigger than the house?', 372, P.line], ['He really loves that dog.', 484, P.brick]];
export const texts = () => Q.map(([text], i) => ({ id: 'q' + i, text }));
export function frame(t) {
  C.BOIL.step = Math.floor(t * 12 + 1e-6); C.BOIL.amp = 0; scene.updateMatrixWorld(true); cam.updateMatrixWorld();
  const S = snap(N, scene, cam), SH = shapes(S); for (const k of ['bg', 'ch', 'fg']) LY[k].forEach(C.clear); C.clear(LY.tx);
  for (const r of Object.keys(SH).map(Number).sort((a, b) => SH[b].n - SH[a].n)) {
    const g = REG[r], s = SH[r]; if (!g || !s.rings.length) continue; const [F, L] = LY[g.grp], anchor = anc(r);
    if (r === R.sky) { F.g.save(); F.g.beginPath(); F.g.moveTo(0, 1920); for (let x = 0; x <= 1080; x += 40) F.g.lineTo(x, 720 + Math.sin(x * .021) * 16 + (x % 80 ? 10 : -10)); F.g.lineTo(1080, 1920); F.g.clip(); }
    if (!g.nofill) C.fill(F, s.rings, { col: g.col, p: g.p * (1.05 - .25 * s.shade), ang: g.ang, gap: g.gap, w: g.w, over: g.over, seed: r * 7.3, anchor, hand: 1, cross: g.cross, crossP: .55 });
    if (r === R.sky) F.g.restore();
    if (s.dark.length) C.fill(F, s.dark, { col: g.col, p: Math.min(1, g.p + .15), ang: g.ang + 1.1, gap: g.gap * .8, w: g.w * .9, over: 3, seed: r * 7.3 + 50, anchor });
    if (g.ow) open(s.rings).forEach((l, i) => C.line(L, l, { col: P.line, w: g.ow, p: .92, seed: r * 13 + i, taper: .08 }));
  }
  faces(); extras(t); Q.forEach(([s, y, col], i) => C.text(LY.tx, s, 70, y, { size: 88, align: 'left', col, seed: 7 + i, stroke: 2.5 }));
  comp.paperCam(0, 0, 1); comp.begin(PAPER, [0, 0]); const all = k => LY[k].forEach(l => comp.crayon(l.c, {}));
  all('bg'); C.clear(LY.k); LY.k.g.drawImage(silhouette(S, new Set(REG.filter(g => g?.grp === 'ch').map(g => g.id)), LY.sil), 0, 0, 1080, 1920); comp.knock(LY.k.c, PAPER, [0, 0]); all('ch'); all('fg'); comp.crayon(LY.tx.c, {}); comp.finish({ vig: .22, emb: .55 });
}
