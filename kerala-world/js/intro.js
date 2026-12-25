// The festival ground beside the canal: main menu scene, and the short story of three boys who grew up together.
import * as THREE from 'three';
import { M, kit, tint, v3, sign } from './kit.js';
import { makePerson, pose, LOOKS } from './people.js';
import { G, addBox, turnTo, lerp } from './core.js';
import { houseboat } from './vehicles.js';

const mt = c => tint(M.matte, c), cl = c => tint(M.cloth, c), GOLD = () => tint(M.metal, '#f2b632');
export const O = { x: 24, z: 88.6 };                       // the middle of the stage; the camera looks along +x
const SPOT = { poor: [-1.5, -1.35], average: [-1.1, .15], rich: [-1.5, 1.65] }, men = {}, kids = {};

function flowers(k, x, z) { // pookalam, the Onam flower carpet
  const R = [['#1f7a35', 1.5], ['#f28a12', 1.4], ['#ffd21f', 1.18], ['#ffffff', .98], ['#c4205c', .84], ['#ff9a1f', .62], ['#ffe14a', .46], ['#ffffff', .3], ['#d4245c', .18]]; R.forEach(([c, r], i) => k.cyl(mt(c), r, r, .012, x, .012 + i * .007, z, 40));
  for (const [n, r, c, s] of [[24, 1.29, '#c4205c', .085], [16, 1.08, '#ff7a12', .09], [16, .73, '#ffffff', .075], [12, .54, '#c4205c', .06], [32, 1.46, '#ffd21f', .05]]) for (let i = 0; i < n; i++) { const a = i / n * 6.283; k.ball(mt(c), s, x + Math.cos(a) * r, .075, z + Math.sin(a) * r, 1, .3, 1, 7); }
}
function umbrella(k, x, z, h, c, r = .95) { // muthukuda, carried at temple festivals
  k.rod(GOLD(), v3(x, 0, z), v3(x, h, z), .03, .022, 8); k.loft(cl(c), [[h - .34, r], [h - .2, r * .97], [h - .02, r * .72], [h + .1, r * .36], [h + .14, .04]], 20, x, 0, z); k.loft(GOLD(), [[h - .38, r * 1.005], [h - .31, r * 1.012]], 20, x, 0, z); k.loft(cl('#ffd21f'), [[h - .11, r * .872], [h - .07, r * .815]], 20, x, 0, z); k.loft(GOLD(), [[h + .13, .06], [h + .2, .09], [h + .3, .03], [h + .42, 0]], 10, x, 0, z);
  for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; k.ball(i % 2 ? GOLD() : cl(c), .032, x + Math.cos(a) * r, h - .43, z + Math.sin(a) * r, 1, 1.5, 1, 5); }
}
function elephant(k, x, z, ry) {
  const sk = mt('#57514d'), dk = mt('#453f3c'), g = GOLD(), pk = mt('#9a7468'); k.push(x, 0, z, ry);
  k.ball(sk, 1, 0, 1.8, 0, 1.42, .96, .8, 22); k.ball(sk, .72, .95, 2.02, 0, 1.05, 1.02, .82, 16); for (const [lx, lz] of [[.95, .42], [.85, -.42], [-.85, .42], [-.95, -.42]]) { k.loft(sk, [[0, .29], [.1, .27], [.5, .235], [1.0, .29], [1.7, .36]], 14, lx, 0, lz); for (let i = -1; i < 2; i++) k.ball(mt('#cfc2ae'), .07, lx + .24, .06, lz + i * .13, .6, 1, 1, 6); }
  k.ball(sk, .6, 1.62, 2.36, 0, .98, 1.06, .88, 18); for (const s of [1, -1]) { k.ball(sk, .3, 1.52, 2.8, s * .19, 1, .8, .85, 12); k.push(1.25, 2.3, s * .5, s * -.62); k.ball(dk, .62, 0, -.1, s * .28, .8, 1.05, .09, 16); k.ball(pk, .5, .035, -.12, s * .29, .7, .95, .09, 14); k.pop(); k.ball(M.dark, .045, 2.03, 2.38, s * .38, 1, 1, 1, 8); k.rod(tint(M.paint, '#fbf3dd'), v3(1.9, 1.98, s * .24), v3(2.42, 1.52, s * .33), .085, .07, 10); k.rod(tint(M.paint, '#fbf3dd'), v3(2.42, 1.52, s * .33), v3(2.86, 1.6, s * .27), .07, .02, 10); k.loft(g, [[-.05, .085], [.05, .085]], 10, 2.18, 1.73, s * .285, 0, 0, .8); }
  const T = [[1.95, 2.2, .3], [2.2, 1.85, .25], [2.32, 1.4, .2], [2.34, .95, .16], [2.36, .55, .125], [2.48, .28, .1], [2.66, .2, .085]]; for (let i = 0; i < 6; i++) { k.rod(sk, v3(T[i][0], T[i][1], 0), v3(T[i + 1][0], T[i + 1][1], 0), T[i][2], T[i + 1][2], 14); k.ball(sk, T[i + 1][2], T[i + 1][0], T[i + 1][1], 0, 1, 1, 1, 12); }
  k.rod(sk, v3(-1.35, 2.2, 0), v3(-1.62, 1.2, 0), .05, .03, 6); k.ball(M.dark, .07, -1.63, 1.12, 0, .8, 1.8, .8, 7);
  // nettipattam: the golden forehead shield
  const F = t => { const q = [[1.86, 2.86], [2.18, 2.55], [2.36, 2.1], [2.5, 1.7], [2.545, 1.32]], u = Math.min(3.999, t * 4), i = Math.floor(u), f = u - i; return [lerp(q[i][0], q[i + 1][0], f) + .02, lerp(q[i][1], q[i + 1][1], f)]; }, wd = t => .46 * Math.pow(1 - t, .75) + .03;
  for (let i = 0; i < 16; i++) { const a = i / 16, b = (i + 1) / 16, [x0, y0] = F(a), [x1, y1] = F(b), w0 = wd(a), w1 = wd(b), c0 = w0 * w0 * .75, c1 = w1 * w1 * .75; for (const s of [1, -1]) { k.quad(g, v3(x0, y0, 0), v3(x1, y1, 0), v3(x1 - c1, y1, s * w1), v3(x0 - c0, y0, s * w0)); k.ball(mt(i % 2 ? '#d4245c' : '#1f9a4a'), .034, x0 - c0, y0, s * w0, 1, 1, 1, 5); } if (i % 2 === 0) for (let j = -3; j <= 3; j++) { const u = j / 3.4 * w0; if (Math.abs(j) < 3 || w0 > .2) k.ball(g, .03 + (j ? 0 : .02), x0 - u * u * .75 + .015, y0, u, .7, 1, 1, 6); } }
  k.ball(mt('#c8202c'), .07, F(.2)[0] + .03, F(.2)[1], 0, .5, 1, 1, 9); k.ball(mt('#1f9a4a'), .055, F(.42)[0] + .03, F(.42)[1], 0, .5, 1, 1, 9);
  // cloth, neck bells, umbrella on the back
  const arc = (m, x0, x1, a1, r) => { for (let i = 0; i < 14; i++) { const A = -a1 + i / 14 * a1 * 2, B = -a1 + (i + 1) / 14 * a1 * 2, P = (x, a) => { const e = Math.sqrt(Math.max(0, 1 - (x / 1.42) ** 2)); return v3(x, 1.8 + Math.cos(a) * .96 * e * r, Math.sin(a) * .8 * e * r); }; k.quad(m, P(x0, A), P(x0, B), P(x1, B), P(x1, A)); } };
  for (let i = 0; i < 6; i++) arc(cl(i === 0 || i === 5 ? '#f2b632' : '#c8202c'), -.62 + i * .2, -.42 + i * .2, 1.75, 1.03); for (let i = 0; i < 17; i++) { const a = -2.2 + i / 16 * 4.4; k.ball(g, .055, .98 + Math.cos(a) * .1, 2.02 + Math.cos(a + 3.14) * .8, Math.sin(a) * .66, 1, 1, 1, 7); }
  k.pop();
}
function lampstand(k, x, z, h = 1.05) { const g = GOLD(); k.loft(g, [[0, .24], [.05, .22], [.1, .09], [.2, .05], [h * .45, .045], [h * .5, .08], [h * .55, .04], [h - .1, .045], [h - .06, .2], [h, .22], [h + .01, .1], [h + .16, .03], [h + .24, 0]], 18, x, 0, z); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; k.ball(M.lamp, .034, x + Math.cos(a) * .19, h + .05, z + Math.sin(a) * .19, .7, 1.7, .7, 7); } }
function string(k, a, b, dip, n) { for (let i = 0; i <= n; i++) { const t = i / n, x = lerp(a.x, b.x, t), y = lerp(a.y, b.y, t) - Math.sin(t * Math.PI) * dip, z = lerp(a.z, b.z, t); k.ball(mt(['#f28a12', '#ffd21f', '#ffffff', '#e0304a'][i % 4]), .062, x, y, z, 1, 1, 1, 6); if (i % 5 === 2) { k.rod(mt('#1f8a3a'), v3(x, y - .05, z), v3(x, y - .34, z), .035, .008, 4); k.ball(mt('#ffd21f'), .05, x, y - .38, z, 1, 1, 1, 6); } } }

export function buildStage(scene) {
  const k = kit(), X = O.x, Z = O.z; flowers(k, X - 3.3, Z + .35); elephant(k, X + 8.2, Z + 2.2, Math.PI - .32); addBox(X + 6.4, X + 9.8, Z + .9, Z + 3.4, 0, 3, { noCam: 1 });
  for (const [x, z, h, c] of [[5.2, -1.4, 3.3, '#c8202c'], [6.0, 4.6, 3.3, '#1f7a4a'], [8.6, -3.0, 3.5, '#d4245c']]) { umbrella(k, X + x, Z + z, h, c); addBox(X + x - .06, X + x + .06, Z + z - .06, Z + z + .06, 0, 2, { noCam: 1 }); } lampstand(k, X - .6, Z - 2.5); lampstand(k, X - .6, Z + 3.0);
  // heaps of coconuts, a basket of bananas and a brass pot
  const heap = (x, z, n) => { for (let i = 0; i < n; i++) { const a = i * 2.4, r = .23 * Math.sqrt(i % 15), l = i > 14 ? i > 21 ? 2 : 1 : 0; k.ball(mt(['#6f9a2e', '#8cb23a', '#c98a2a', '#7a5230'][i % 4]), .155, X + x + Math.cos(a) * r * (1.25 - l * .3), .14 + l * .22, Z + z + Math.sin(a) * r * (1.25 - l * .3), 1, 1.18, 1, 9); } addBox(X + x - .8, X + x + .8, Z + z - .8, Z + z + .8, 0, .5, { noCam: 1 }); }; heap(1.6, -3.7, 26); heap(2.6, 4.6, 22);
  k.loft(tint(M.thatch, '#c99a5a'), [[0, .3], [.18, .42], [.24, .44]], 16, X + .1, 0, Z - 3.6); for (let i = 0; i < 16; i++) { const a = i * 2.4, r = .1 * Math.sqrt(i); k.push(X + .1 + Math.cos(a) * r, .26, Z - 3.6 + Math.sin(a) * r, a); k.rod(mt('#ffd21f'), v3(-.09, 0, 0), v3(0, .05, 0), .028, .034, 6); k.rod(mt('#f2c21c'), v3(0, .05, 0), v3(.1, .02, 0), .034, .014, 6); k.pop(); }
  // flower strings on bamboo posts
  for (const [x, z] of [[2.6, -5.6], [3.4, 5.9]]) { k.rod(tint(M.wood, '#b0803e'), v3(X + x, 0, Z + z), v3(X + x, 4.2, Z + z), .07, .05, 9); addBox(X + x - .07, X + x + .07, Z + z - .07, Z + z + .07, 0, 4, { noCam: 1 }); } string(k, v3(X + 2.6, 4.15, Z - 5.6), v3(X + 3.4, 4.15, Z + 5.9), .75, 64);
  k.mesh(sign(4.6, .95, '#c8202c', [['പുന്നക്കടവ് പൂരം', .38, .5, '#ffe14a'], ['PUNNAKKADAVU TEMPLE FESTIVAL', .8, .24, '#ffffff']], { border: '#ffe14a', glow: 1 }), X + 4.4, 4.55, Z + .1, -Math.PI / 2); k.box(M.dark, .06, 1, 4.7, X + 4.46, 4.05, Z + .1); for (const s of [-2.3, 2.3]) k.rod(tint(M.wood, '#b0803e'), v3(X + 4.5, 0, Z + .1 + s), v3(X + 4.5, 5.1, Z + .1 + s), .06, .05, 8);
  scene.add(k.build()); const b = houseboat(); b.position.set(X + 24, -1.02, 105.5); b.rotation.y = Math.PI + .16; scene.add(b);
  for (const w in SPOT) { const r = men[w] = makePerson(LOOKS[w]), [x, z] = SPOT[w]; r.mesh.position.set(X + x, 0, Z + z); r.mesh.visible = false; scene.add(r.mesh); const s = kids[w] = makePerson(LOOKS[{ poor: 'kidPoor', average: 'kidAverage', rich: 'kidRich' }[w]], .7); s.mesh.visible = false; scene.add(s.mesh); }
  G.acts.push({ x: X + 6.0, y: 0, z: Z + 2.6, r: 2.1, label: 'Feed the temple elephant a banana (₹8)', fn: () => { if (G.money < 8) return G.say('Mahout', 'Bananas are ₹8. He does not take credit.'); G.money -= 8; G.snd?.eat(); G.say('Mahout', ['Kuttan likes you! He never takes from the left hand.', 'Slowly, slowly. He is an old gentleman.', 'He remembers you three. You used to steal his bananas.'][Math.floor(Math.random() * 3)]); } });
}
const set = (l, on) => { for (const w in l) l[w].mesh.visible = on; }; export const hideStage = () => { set(men, false); set(kids, false); };

// ------------------------------------------------------------------ menu camera
const at = new THREE.Vector3(O.x, 1.3, O.z), eye = new THREE.Vector3(O.x - 7, 1.7, O.z); let who = null, whoT = 0;
export function stepMenu(dt, t, sel, cam) {
  set(men, true); set(kids, false); if (sel !== who) { who = sel; whoT = 0; } whoT += dt;
  for (const w in men) { const r = men[w], on = w === sel, [sx, sz] = SPOT[w], tx = O.x + sx - (on ? .95 : 0), tz = O.z + sz * (on ? .75 : 1), m = r.mesh, dx = tx - m.position.x, d = Math.hypot(dx, tz - m.position.z), mv = Math.min(d, dt * 1.6); if (d > .02) { m.position.x += dx / d * mv; m.position.z += (tz - m.position.z) / d * mv; r.ph = (r.ph || 0) + mv * 4.1; } m.rotation.y = turnTo(m.rotation.y, on ? -Math.PI / 2 : -Math.PI / 2 + (sz > .5 ? .5 : -.5) * (sel === 'average' ? 1 : .6), 1 - Math.exp(-dt * 5)); const chat = Math.floor(t / 4 + sz) % 3 === 0; pose(r, d > .1 ? 'walk' : on ? whoT < 2.4 ? { poor: 'talk', average: 'cheer', rich: 'hips' }[w] : { poor: 'idle', average: 'phone', rich: 'hips' }[w] : chat ? 'talk' : 'idle', t + sz * 3, r.ph || 0, dt); }
  const z = O.z + SPOT[sel][1] * .55; at.x += (O.x - at.x) * .1; at.y += (1.42 - at.y) * (1 - Math.exp(-dt * 2)); at.z += (z - at.z) * (1 - Math.exp(-dt * 2.4)); eye.x += (O.x - 7.1 - eye.x) * (1 - Math.exp(-dt * 2)); eye.y += (1.62 - eye.y) * (1 - Math.exp(-dt * 2)); eye.z += (O.z + SPOT[sel][1] * .3 + Math.sin(t * .22) * .35 - eye.z) * (1 - Math.exp(-dt * 2)); cam.position.copy(eye); cam.lookAt(at); cam.fov = 44;
}

// ------------------------------------------------------------------ the story: three boys at the same spot, sixteen years ago
const SHOTS = [
  { d: 4.4, cap: 'പുന്നക്കടവ്. Punnakkadavu, sixteen years ago.', cam: u => [[lerp(-11, -8.5, u), lerp(4.6, 3.1, u), lerp(-3.4, -2.2, u)], [4, 1.7, .6], 48], kid: (w, i, u, t) => [lerp(5.2, -.2, u) + i * .7, (i - 1) * 1.25 + Math.sin(u * 7 + i) * .25, -1.57, 'run'] },
  { d: 3.6, cap: 'Three boys. One coconut tree. No slippers.', cam: u => [[lerp(-5.4, -4.6, u), 1.05, lerp(1.6, .9, u)], [-.6, .85, 0], 44], kid: (w, i, u, t) => [-.8 + (i === 1 ? -.3 : 0), (i - 1) * .95, -1.57 + (1 - i) * .25, 'cheer'] },
  { d: 3.0, cap: 'Unni did the homework.', cam: u => [[-3.0, 1.12, -.95 - u * .12], [-.8, 1.02, -.95], 32], kid: (w, i) => [-.8 + (i === 1 ? -.3 : 0), (i - 1) * .95, i ? -1.9 : -1.57, i ? 'idle' : 'talk'] },
  { d: 3.0, cap: 'Anand copied the homework.', cam: u => [[-3.3, 1.12, .05 + u * .12], [-1.1, 1.02, 0], 32], kid: (w, i) => [-.8 + (i === 1 ? -.3 : 0), (i - 1) * .95, i === 1 ? -1.57 : i ? -2 : -1.1, i === 1 ? 'beg' : 'idle'] },
  { d: 3.0, cap: "Ravi's father owned the school. And the coconut tree.", cam: u => [[-3.0, 1.12, .95 + u * .12], [-.8, 1.02, .95], 32], kid: (w, i) => [-.8 + (i === 1 ? -.3 : 0), (i - 1) * .95, i === 2 ? -1.57 : -1.2, i === 2 ? 'hips' : 'idle'] },
  { d: 4.2, men: 1, cap: 'Then they grew up. Same friends. Very different pockets.', cam: u => [[lerp(-5.2, -6.4, u), 1.6, lerp(-.8, .3, u)], [-.6, 1.3, .1], 42] },
  { d: 3.4, men: 1, title: 1, cap: '', cam: u => [[lerp(-6.4, -10, u), lerp(1.6, 3.4, u), .3], [2, lerp(1.5, 2.2, u), .4], 46] }
];
let story = null; export const telling = () => story;
export function startStory(done) { story = { i: 0, t: 0, done }; }
export function endStory() { const s = story; story = null; hideStage(); s?.done(); }
export function stepStory(dt, t, cam, show) {
  const s = story, S = SHOTS[s.i]; s.t += dt; if (s.t > S.d) { s.i++; s.t = 0; if (s.i >= SHOTS.length) return endStory(); return stepStory(0, t, cam, show); }
  const u = s.t / S.d, [e, a, f] = S.cam(u); cam.position.set(O.x + e[0], e[1], O.z + e[2]); cam.lookAt(O.x + a[0], a[1], O.z + a[2]); cam.fov = f; show(S.cap, S.title); set(men, !!S.men); set(kids, !S.men); let i = 0;
  if (S.men) for (const w in men) { const m = men[w].mesh, [x, z] = SPOT[w]; m.position.set(O.x + x, 0, O.z + z); m.rotation.y = -Math.PI / 2 + (z > .5 ? .25 : z < -.5 ? -.25 : 0); pose(men[w], { poor: 'talk', average: 'phone', rich: 'hips' }[w], t + z, 0, dt || .5); }
  else for (const w in kids) { const [x, z, a2, n] = S.kid(w, i, u, t), r = kids[w]; r.mesh.position.set(O.x + x, 0, O.z + z); r.mesh.rotation.y = a2; pose(r, n, t + i, t * 9 + i, dt || .5); i++; }
}

// ------------------------------------------------------------------ small face pictures for the menu
export function faces(renderer, scene, cam) {
  set(men, false); const out = {}, n = 340, pic = document.createElement('canvas'), g = pic.getContext('2d', { willReadFrequently: true }), shot = c => { scene.background = new THREE.Color(c); renderer.render(scene, cam); g.drawImage(renderer.domElement, 0, 0); return g.getImageData(0, 0, n, n); }; pic.width = pic.height = n; const keep = { p: cam.position.clone(), f: cam.fov, a: cam.aspect }, size = renderer.getSize(new THREE.Vector2()), pr = renderer.getPixelRatio(), B = scene.background, F = scene.fog, seen = scene.children.map(c => [c, c.visible]); scene.fog = null; for (const [c] of seen) if (!c.isLight) c.visible = false; else if (c.isDirectionalLight) { c.position.set(O.x - 60, 90, O.z + 40); c.target.position.set(O.x, 41, O.z); } cam.clearViewOffset(); renderer.setPixelRatio(1); renderer.setSize(n, n, false);
  for (const w in men) { const r = men[w], m = r.mesh; m.visible = true; m.position.set(O.x, 40, O.z); m.rotation.y = -Math.PI / 2 - .3; for (let i = 0; i < 30; i++) pose(r, 'idle', 0, 0, .1); cam.position.set(O.x - 2.2, 41.6, O.z); cam.fov = 21; cam.aspect = 1; cam.updateProjectionMatrix(); cam.lookAt(O.x, 41.46, O.z); const a = shot('#000'), b = shot('#fff'), full = b.data[1] - a.data[1] || 255; /* the same picture on black and on white tells how see-through each dot is */ for (let i = 0; i < a.data.length; i += 4) { const k = Math.min(1, Math.max(0, 1 - (b.data[i + 1] - a.data[i + 1]) / full)); for (let c = 0; c < 3; c++) a.data[i + c] = k ? Math.min(255, a.data[i + c] / k) : 0; a.data[i + 3] = k * 255; } g.putImageData(a, 0, 0); out[w] = pic.toDataURL(); m.visible = false; const [x, z] = SPOT[w]; m.position.set(O.x + x, 0, O.z + z); }
  scene.background = B; scene.fog = F; for (const [c, v] of seen) c.visible = v; renderer.setPixelRatio(pr); renderer.setSize(size.x, size.y, false); cam.position.copy(keep.p); cam.fov = keep.f; cam.aspect = keep.a; cam.updateProjectionMatrix(); return out;
}
