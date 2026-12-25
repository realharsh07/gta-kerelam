// Kerala houses and town buildings. Every building faces +z, with its origin at the centre of its footprint.
import * as THREE from 'three';
import { M, kit, tint, v3, sign } from './kit.js';
import { rr, rnd } from './tex.js';

const pl = c => tint(M.plaster, c), wd = c => tint(M.wood, c), mt = c => tint(M.matte, c), pt = c => tint(M.paint, c);
const both = f => { f(1); f(-1); };

// four-sided Mangalore tile roof
function hip(k, m, w0, d0, h, x, y, z, ov = .8, eave = '#5a3620') {
  const sw = d0 > w0; k.push(x, y, z, sw ? Math.PI / 2 : 0); const w = (sw ? d0 : w0) / 2 + ov, d = (sw ? w0 : d0) / 2 + ov, r = w - d;
  const cap = m.m === M.slate ? mt('#5a5b60') : m.c ? tint(M.matte, m.c.clone().multiply(new THREE.Color('#a85c40'))) : mt('#8e4a33');
  for (const [mm, dy, fl] of [[m, 0, 0], [wd('#6b4630'), -.1, 1]]) {
    const A = v3(-w, dy, d), B = v3(w, dy, d), C = v3(w, dy, -d), D = v3(-w, dy, -d), R = v3(r, h + dy, 0), L = v3(-r, h + dy, 0);
    const q = (a, b, c, e) => fl ? k.quad(mm, b, a, e, c) : k.quad(mm, a, b, c, e); q(A, B, R, L); q(C, D, L, R); q(B, C, R, R.clone().add(v3(0, 1e-3, -1e-3))); q(D, A, L, L.clone().add(v3(0, 1e-3, 1e-3)));
    if (!fl) { k.rod(cap, L, R, .12, .12, 8); for (const [a, b] of [[A, L], [D, L], [B, R], [C, R]]) k.rod(cap, a, b, .1, .1, 8); }
  }
  both(s => { k.box(wd(eave), w * 2, .2, .06, 0, -.16, s * d); k.box(wd(eave), .06, .2, d * 2, s * w, -.16, 0); });
  k.pop();
}
// ridge along local x
function gable(k, m, L, span, h, x, y, z, ry = 0, { ov = .5, wall, slats } = {}) {
  k.push(x, y, z, ry); const w = L / 2 + ov, d = span / 2 + ov, e = -h * ov / (span / 2);
  const cap = m.m === M.slate ? mt('#5a5b60') : m.c ? tint(M.matte, m.c.clone().multiply(new THREE.Color('#a85c40'))) : mt('#8e4a33');
  k.quad(m, v3(-w, e, d), v3(w, e, d), v3(w, h, 0), v3(-w, h, 0)); k.quad(m, v3(w, e, -d), v3(-w, e, -d), v3(-w, h, 0), v3(w, h, 0));
  const u = wd('#6b4630'); k.quad(u, v3(w, e - .09, d), v3(-w, e - .09, d), v3(-w, h - .09, 0), v3(w, h - .09, 0)); k.quad(u, v3(-w, e - .09, -d), v3(w, e - .09, -d), v3(w, h - .09, 0), v3(-w, h - .09, 0));
  k.rod(cap, v3(-w, h + .02, 0), v3(w, h + .02, 0), .12, .12, 8);
  both(s => { for (const t of [1, -1]) k.rod(wd('#4c2c1a'), v3(s * w, e - .05, t * d), v3(s * w, h - .02, 0), .07, .07, 4); k.box(wd('#5a3620'), w * 2, .16, .05, 0, e - .13, s * d);
    if (wall) { const a = v3(s * L / 2, 0, s * span / 2), b = v3(s * L / 2, 0, -s * span / 2), c = v3(s * L / 2, h - .08, 0); k.quad(wall, a, b, c, c.clone().add(v3(0, 1e-3, s * 1e-3))); }
    if (slats) { const n = Math.floor(span / .2); for (let i = 1; i < n; i++) { const zz = -span / 2 + i * span / n, hh = h * (1 - Math.abs(zz) / (span / 2)) - .1; if (hh > .05) k.box(wd('#7a4a2a'), .05, hh, .07, s * (L / 2 + .05), 0, zz); } k.box(wd('#4c2c1a'), .1, .14, span, s * (L / 2 + .06), -.02, 0); k.box(wd('#4c2c1a'), .1, .1, span * .5, s * (L / 2 + .07), h * .48, 0); k.rod(wd('#4c2c1a'), v3(s * w, h - .1, 0), v3(s * (w + .02), h + .55, 0), .06, .01, 6); } });
  k.pop();
}
function win(k, w, h, x, y, z, ry = 0, { frame = '#5a3420', shade = '#d9d0bc', bars = true, div = 2 } = {}) {
  k.push(x, y, z, ry); const f = wd(frame); k.box(M.win, w, h, .05, 0, 0, .01); k.box(f, w + .18, .09, .13, 0, -.09, .03); k.box(f, w + .18, .09, .13, 0, h, .03); both(s => k.box(f, .09, h, .13, s * (w / 2 + .045), 0, .03));
  for (let i = 1; i < div; i++) k.box(f, .06, h, .09, -w / 2 + i * w / div, 0, .03); if (bars) for (let i = 1; i < 8; i++) k.box(M.metal, w, .014, .014, 0, i * h / 8, .06);
  if (shade) k.box(pl(shade), w + .8, .09, .6, 0, h + .22, .28); k.pop();
}
function door(k, w, h, x, y, z, ry = 0, c = '#6b3a1f') { k.push(x, y, z, ry); const f = wd('#472a18'); k.box(wd(c), w, h, .08, 0, 0, 0); k.box(f, w + .24, .12, .16, 0, h, .02); both(s => { k.box(f, .12, h, .16, s * (w / 2 + .06), 0, .02); for (let i = 0; i < 3; i++) k.box(f, w * .34, h * .24, .1, s * w * .23, .14 + i * h * .3, .01); }); k.ball(M.metal, .035, .08, h * .48, .08); k.pop(); }
function wall(k, x0, z0, x1, z1, h, m, cap = '#8c8474', t = .24) { const L = Math.hypot(x1 - x0, z1 - z0), a = -Math.atan2(z1 - z0, x1 - x0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; k.box(m, L, h, t, cx, 0, cz, a); k.box(pl(cap), L + .08, .09, t + .14, cx, h, cz, a); k.push(cx, 0, cz, a); k.ao(L, t, 0, 0, .5); k.pop(); }
const pot = (k, x, y, z, s, m) => k.loft(m, [[0, .09 * s, .09 * s], [.05 * s, .16 * s, .16 * s], [.14 * s, .19 * s, .19 * s], [.23 * s, .14 * s, .14 * s], [.27 * s, .085 * s, .085 * s], [.31 * s, .11 * s, .11 * s]], 12, x, y, z);

export function poorHouse() {
  const k = kit(), lat = tint(M.laterite, '#ffffff'), old = tint(M.tile, '#a89a8c');
  k.box(mt('#8a5a3c'), 7, .32, 5.6); k.box(lat, 5.8, 2.35, 4, 0, .32, -.3); k.box(pl('#c9bda2'), 1.9, 1.5, .06, 1.85, .32, 1.71);
  gable(k, old, 6, 4.9, 1.55, 0, 2.62, 0, 0, { ov: .6, wall: lat });
  door(k, .95, 1.85, -.35, .32, 1.72, 0, '#5a4636'); win(k, .75, .8, 1.75, 1.1, 1.75, 0, { shade: 0, div: 2, frame: '#43505a' }); win(k, .7, .7, 2.91, 1.2, -.2, Math.PI / 2, { shade: 0, frame: '#43505a' });
  both(s => k.rod(wd('#6b5038'), v3(s * 2.9, .32, 2.65), v3(s * 2.86, 2.32, 2.65), .06)); k.rod(wd('#6b5038'), v3(0.9, .32, 2.65), v3(.9, 2.32, 2.65), .055);
  // tarpaulin patch held down with stones
  const sl = Math.atan2(1.55, 2.45); k.push(1.35, 3.42, 1.32, 0, sl); k.box(mt('#1c5a9e'), 2.7, .035, 2.3, 0, .05, 0); for (const [a, b] of [[-1.1, .8], [1, .9], [.1, -.8], [1.1, -.6]]) k.ball(mt('#7d6a5a'), .12, a, .13, b, 1.2, .7, 1); k.pop();
  // lean-to kitchen
  k.push(4.35, 0, -.5); k.box(tint(M.thatch, '#b8a184'), 2.6, 1.9, .06, 0, .1, 1.4); k.box(tint(M.thatch, '#a89274'), .06, 1.9, 2.8, 1.3, .1, 0); k.box(M.tin, 3.1, .04, 3.6, .05, 2.02, .1, 0, .07, -.1); for (const x of [-1.2, 1.3]) k.rod(wd('#6b5038'), v3(x, 0, 1.75), v3(x, 2.1, 1.75), .05); k.box(M.dark, .8, 1.6, .08, -.6, .1, 1.41); k.pop();
  // yard: washing line, pots, wood, well
  const c = [['#b8433a', .8], ['#e3dcc8', 1.25], ['#3a6d8c', .75], ['#d9a53a', .9]], a = v3(-7.2, 1.9, 3.6), b = v3(-3.2, 1.95, 4.3); both(s => 0); k.rod(wd('#7a6048'), v3(-7.2, 0, 3.6), a, .045); k.rod(wd('#7a6048'), v3(-3.2, 0, 4.3), b, .045); k.rod(M.dark, a, b, .008);
  c.forEach(([q, h], i) => { const t = .12 + i * .23, p = a.clone().lerp(b, t), r = a.clone().lerp(b, t + .17); k.quad(tint(M.cloth, q), v3(p.x, p.y - h, p.z + rr(-.08, .08)), v3(r.x, r.y - h + rr(-.06, .06), r.z + .08), r, p); });
  pot(k, 2.5, .32, 2.2, 1.5, tint(M.metal, '#ffffff')); pot(k, 2.95, .32, 2.35, 1.2, pt('#c2512e')); pot(k, 2.7, 0, 3.2, 1.4, pt('#b0342c')); k.cyl(pt('#2866a8'), .2, .16, .36, 3.3, 0, 3.1);
  for (let i = 0; i < 15; i++) k.cyl(wd('#7a5c42'), .05, .055, 1.1, 4.4 + (i % 5) * .13 - .1 * Math.floor(i / 5), .06 + Math.floor(i / 5) * .11 - .5, 2.2, 7, Math.PI / 2);
  k.cyl(tint(M.laterite, '#d9cfc4'), .85, .9, .8, -5.6, 0, .4, 20); k.cyl(M.dark, .68, .68, .02, -5.6, .8, .4, 20); both(s => k.rod(wd('#5a4636'), v3(-5.6 + s * .85, .7, .4), v3(-5.6 + s * .8, 2.1, .4), .05)); k.rod(wd('#5a4636'), v3(-6.45, 2.08, .4), v3(-4.75, 2.08, .4), .05); k.rod(mt('#c9b88c'), v3(-5.6, 2.08, .4), v3(-5.6, 1.0, .4), .012);
  k.box(wd('#8a7158'), 1.4, .06, .34, -1.9, .72, 2.35); both(s => k.box(wd('#8a7158'), .07, .4, .3, -1.9 + s * .58, .32, 2.35));
  k.ao(7, 5.6, 0, 0, 1.3); k.ao(2.8, 3, 4.35, -.4, .8); k.ao(1.7, 1.7, -5.6, .4, .6); return k.build();
}

export function avgHouse() {
  const k = kit(), w = pl('#f0dca6'), ox = tint(M.matte, '#84281e'), tr = pl('#a2503a');
  k.box(tint(M.laterite, '#efe4dc'), 12.6, .55, 9, 0, 0, 0); k.box(w, 11.8, 3, 8.2, 0, .55, 0); k.box(tr, 11.86, .3, 8.26, 0, .55, 0);
  hip(k, M.tile, 11.8, 8.2, 2.9, 0, 3.6, 0, .9);
  k.box(ox, 6, .5, 3.2, -2.3, 0, 5.6); for (let i = 0; i < 3; i++) k.box(ox, 2.2, .17 * (3 - i), .32, -2.3, 0, 7.35 + i * .32);
  for (const x of [-5.05, -3.6, -1, .45]) { k.box(w, .4, .75, .4, x, .5, 6.95); k.box(pl('#fbf3df'), .28, 2.0, .28, x, 1.25, 6.95); k.box(tr, .42, .12, .42, x, 3.2, 6.95); }
  both(s => k.box(ox, 1.3, .42, .36, -2.3 + s * 2.05, .5, 6.95)); both(s => k.box(ox, .36, .42, 2.4, -2.3 + s * 2.75, .5, 5.6));
  gable(k, M.tile, 3.4, 5.9, 2.0, -2.3, 3.45, 5.5, Math.PI / 2, { ov: .55, slats: 1, wall: wd('#6b4630') });
  door(k, 1.25, 2.2, -2.3, .55, 4.14); win(k, 1, 1.25, -4.3, 1.35, 4.12, 0, { shade: 0 }); win(k, 1, 1.25, -.3, 1.35, 4.12, 0, { shade: 0 }); win(k, 1.7, 1.35, 3.2, 1.3, 4.12, 0, { div: 3 }); win(k, 1.4, 1.35, 5.92, 1.3, 1.4, Math.PI / 2, { div: 3 }); win(k, 1.4, 1.35, 5.92, 1.3, -2, Math.PI / 2, { div: 3 }); win(k, 1.4, 1.35, -5.92, 1.3, 1, -Math.PI / 2, { div: 3 });
  k.box(wd('#7a4a2a'), .55, .9, .5, -3.9, .5, 5.2); k.box(wd('#7a4a2a'), .55, .08, .5, -3.9, .95, 5.2); k.box(wd('#7a4a2a'), .08, .7, .5, -4.18, .95, 5.2); k.rod(M.lamp, v3(-2.3, 3.1, 5.6), v3(-2.3, 2.94, 5.6), .08);
  // tulsi pedestal
  k.box(pl('#d9cdb4'), .95, .25, .95, 1.6, 0, 9.6); k.box(tr, .6, .75, .6, 1.6, .25, 9.6); k.box(pl('#d9cdb4'), .78, .1, .78, 1.6, 1.0, 9.6);
  const cw = tint(M.laterite, '#f1e9e2'); wall(k, -9.5, 13.5, -4.2, 13.5, 1.0, cw); wall(k, -.4, 13.5, 10, 13.5, 1.0, cw); wall(k, 10, 13.5, 10, -7, 1.0, cw); wall(k, -9.5, 13.5, -9.5, -7, 1.0, cw);
  for (const x of [-4.2, -.4]) { k.box(w, .5, 1.6, .5, x, 0, 13.5); k.box(tr, .66, .14, .66, x, 1.6, 13.5); k.ball(M.lamp, .15, x, 1.88, 13.5); }
  k.push(-4.0, 0, 13.4, .95); for (let i = 0; i < 9; i++) k.box(pt('#2c5a48'), .03, 1.15, .03, .2 + i * .2, .12, 0); both(s => k.box(pt('#2c5a48'), 1.8, .05, .05, .98, .68 + s * .5, 0)); k.pop();
  k.ao(12.6, 9, 0, 0, 1.5); k.ao(6, 3.2, -2.3, 5.8, 1); return k.build();
}

export function mansion() {
  const k = kit(), w = pl('#fbf8f1'), sl = tint(M.slate, '#ffffff'), st = tint(M.stone, '#ffffff'), dk = wd('#7b4a2b'), al = '#23262a', cap = pl('#e7e2d8');
  k.box(tint(M.stone, '#b9b2a8'), 22, .6, 13.4, 0, 0, 0); k.box(w, 15, 3.5, 11, 2.6, .6, 0); k.box(st, 5.6, 3.6, 9.4, -7.7, .6, 1.4); k.box(w, 11.4, 3.3, 9.4, 3.6, 4.4, -.6); k.box(cap, 15.8, .3, 11.8, 2.6, 4.1, 0);
  k.box(st, 3.3, 8.1, 3.4, -3.6, .6, 4.4); k.box(M.win, 1.1, 5.8, .06, -3.6, 1.7, 6.12); for (let i = 0; i < 9; i++) k.box(tint(M.dark, '#fff'), 1.2, .05, .1, -3.6, 1.7 + i * .72, 6.14); both(s => k.box(tint(M.dark, '#fff'), .07, 5.8, .1, -3.6 + s * .57, 1.7, 6.14)); k.box(cap, 3.9, .22, 4, -3.6, 8.7, 4.4);
  hip(k, sl, 11.4, 9.4, 3, 3.6, 7.75, -.6, 1.1, '#e9e4da'); hip(k, sl, 5.6, 9.4, 1.9, -7.7, 4.25, 1.4, .9, '#e9e4da');
  gable(k, sl, 3, 5.2, 1.9, 1.7, 7.6, 3.8, Math.PI / 2, { ov: .5, slats: 1, wall: w }); k.box(w, 5.2, 3.3, 2, 1.7, 4.4, 3.8);
  // car porch
  k.box(cap, 8, .34, 6.8, 6.2, 4.0, 8.6); k.box(dk, 7.7, .05, 6.5, 6.2, 3.96, 8.6); for (const x of [2.7, 9.7]) for (const z of [6.4, 11.4]) { k.box(st, .72, 1.5, .72, x, 0, z); k.box(w, .5, 2.5, .5, x, 1.5, z); } for (let i = 0; i < 6; i++) k.box(M.lamp, .16, .02, .16, 3.6 + i * 1.05, 3.94, 8.6);
  k.box(M.rail, 7.6, .95, .03, 6.2, 4.45, 11.8); k.box(M.metal, 7.8, .05, .07, 6.2, 5.4, 11.8); both(s => { k.box(M.rail, .03, .95, 6.2, 6.2 + s * 3.85, 4.45, 8.7); k.box(M.metal, .07, .05, 6.2, 6.2 + s * 3.85, 5.4, 8.7); });
  const g = { frame: al, bars: false, shade: 0 };
  win(k, 2.9, 2.5, .2, 1.1, 5.52, 0, { ...g, div: 3 }); win(k, 3, 2.3, 1.7, 4.8, 4.82, 0, { ...g, div: 3 }); win(k, 3.6, 2.5, 6.6, 4.6, 4.12, 0, { ...g, div: 4 }); win(k, 3.4, 2.1, -7.9, 1.3, 6.12, 0, { ...g, div: 3 }); win(k, 3, 1.9, 9.32, 5.1, -.6, Math.PI / 2, { ...g, div: 3 }); win(k, 3, 2.1, 10.12, 1.3, 0, Math.PI / 2, { ...g, div: 3 }); win(k, 3, 2.1, -10.52, 1.3, 1.4, -Math.PI / 2, { ...g, div: 3 }); win(k, 2.6, 1.8, -2.12, 5.1, -.8, -Math.PI / 2, { ...g, div: 3 });
  door(k, 1.9, 2.7, 6.2, .6, 5.54, 0, '#7a3f1c'); for (let i = 0; i < 9; i++) k.box(dk, .07, 2.7, .12, 7.6 + i * .2, .7, 5.56); for (let i = 0; i < 3; i++) k.box(tint(M.stone, '#d8d0c6'), 3.6, .2 * (3 - i), .4, 6.2, 0, 6.6 + i * .4);
  // drive, walls, gate, pool
  k.box(M.paver, 7.6, .07, 17, 6.2, 0, 13.4); k.box(M.paver, 20, .06, 2.4, -1, 0, 9.4); const ww = pl('#f4f0e6'), Z = 21.6;
  wall(k, -15, Z, 2, Z, 1.9, ww, '#4a4a4e', .28); wall(k, 10.4, Z, 16, Z, 1.9, ww, '#4a4a4e', .28); wall(k, 16, Z, 16, -9, 1.9, ww, '#4a4a4e', .28); wall(k, -15, Z, -15, -9, 1.9, ww, '#4a4a4e', .28);
  for (let i = 0; i < 5; i++) k.box(st, 1.1, 1.9, .34, -13.2 + i * 3.6, 0, Z); for (const x of [2, 10.4]) { k.box(st, .9, 2.6, .9, x, 0, Z); k.box(tint(M.matte, '#4a4a4e'), 1.1, .14, 1.1, x, 2.6, Z); k.box(M.lamp, .3, .34, .3, x, 2.74, Z); }
  both(s => { k.push(s > 0 ? 10 : 2.4, 0, Z - .1, s > 0 ? Math.PI - 1.25 : 1.25); k.box(tint(M.dark, '#fff'), 3.7, .1, .06, 1.9, .15, 0); k.box(tint(M.dark, '#fff'), 3.7, .1, .06, 1.9, 2.1, 0); for (let i = 0; i < 19; i++) k.box(tint(M.dark, '#fff'), .05, 1.95, .04, .1 + i * .2, .2, 0); for (let i = 0; i < 3; i++) k.box(pt('#b8903a'), 3.6, .07, .05, 1.9, .7 + i * .45, .02); k.pop(); });
  k.box(tint(M.stone, '#dcd6cc'), 8.4, .22, 4.6, -8.8, 0, 14.2); k.box(M.pool, 7.2, .02, 3.4, -8.8, .215, 14.2); both(s => { k.box(wd('#c9a273'), 1.9, .28, .65, -8.8 + s * 1.7, .22, 17.3, .1); k.box(tint(M.cloth, '#f4f0e6'), 1.8, .09, .6, -8.8 + s * 1.7, .5, 17.3, .1); });
  k.ao(22, 13.4, 0, 0, 2); k.ao(8, 6.8, 6.2, 8.6, .4, .08); return k.build();
}

export function policeStation() {
  const k = kit(), w = pl('#f1e6cc'), b = pl('#9c3a2c'), gr = pl('#d6cbb4');
  k.box(pl('#9a9184'), 15.6, .5, 8.8); k.box(w, 15, 3.5, 8, 0, .5, 0); k.box(b, 15.06, .8, 8.06, 0, .5, 0); k.box(gr, 16.2, .16, 9.4, 0, 3.95, .1); k.box(w, 15.2, .75, .2, 0, 4.1, 4); both(s => k.box(w, .2, .75, 8, s * 7.5, 4.1, 0)); k.box(b, 15.4, .12, .34, 0, 4.85, 4);
  k.box(pl('#9a9184'), 6.4, .5, 3.2, 0, 0, 5.4); for (let i = 0; i < 2; i++) k.box(pl('#9a9184'), 3.6, .34 - i * .17, .34, 0, 0, 7.15 + i * .34);
  for (const x of [-2.9, -1.1, 1.1, 2.9]) { k.cyl(pl('#fbf5e6'), .17, .2, 2.7, x, .5, 6.7, 14); k.box(b, .5, .3, .5, x, .5, 6.7); k.box(gr, .46, .12, .46, x, 3.16, 6.7); }
  gable(k, M.tile, 3.1, 6.6, 1.7, 0, 3.28, 5.4, Math.PI / 2, { ov: .5, slats: 1, wall: w });
  door(k, 1.5, 2.3, 0, .5, 4.04, 0, '#345068'); for (const x of [-5.6, -3.5, 3.5, 5.6]) win(k, 1.25, 1.35, x, 1.5, 4.02, 0, { frame: '#345068', shade: '#d6cbb4' }); for (const z of [-2, 1.4]) both(s => win(k, 1.25, 1.35, s * 7.52, 1.5, z, s * Math.PI / 2, { frame: '#345068', shade: '#d6cbb4' }));
  k.mesh(sign(5.6, .95, '#14357e', [['പോലീസ് സ്റ്റേഷൻ', .34, .46, '#fff'], ['POLICE STATION  PUNNAKKADAVU', .76, .28, '#ffd94a']], { border: '#fff', glow: 1 }), 0, 4.75, 7.62, 0); both(s => k.rod(M.dark, v3(s * 2.4, 3.4, 7.4), v3(s * 2.4, 5.2, 7.58), .03));
  // flag
  k.cyl(M.metal, .035, .05, 7.4, -6.4, 0, 9, 10); k.cyl(pl('#d6cbb4'), .4, .5, .4, -6.4, 0, 9, 16); [['#f08a24', 0], ['#f6f4ee', 1], ['#1c7a38', 2]].forEach(([c, i]) => { for (let j = 0; j < 6; j++) { const x0 = -6.36 + j * .26, f = q => Math.sin(q * 3.4) * .09 * (q + 6.36), y = 7.3 - i * .34; k.quad(tint(M.cloth, c), v3(x0, y - .34, 9 + f(x0)), v3(x0 + .26, y - .34, 9 + f(x0 + .26)), v3(x0 + .26, y, 9 + f(x0 + .26)), v3(x0, y, 9 + f(x0))); } });
  // barricades
  for (const [x, a] of [[5.2, .15], [7.6, -.1]]) { k.push(x, 0, 11.6, a); both(s => { k.rod(pt('#e5b915'), v3(s * .95, 0, .3), v3(s * .95, 1.15, 0), .03); k.rod(pt('#e5b915'), v3(s * .95, 0, -.3), v3(s * .95, 1.15, 0), .03); }); k.box(pt('#e5b915'), 2.1, .5, .05, 0, .55, 0); k.mesh(sign(1.7, .36, '#e5b915', [['POLICE', .56, .9, '#111']]), 0, .8, .035); k.pop(); }
  k.mesh(sign(1.5, 1.1, '#f6f2e6', [['WANTED', .16, .2, '#b01c1f'], ['ജാഗ്രത', .45, .2, '#111'], ['Help line 112', .76, .15, '#14357e']], { border: '#14357e' }), -2.0, 1.9, 4.07); k.cyl(M.dark, .62, .62, 1.3, 5.2, 4.9, -1.5, 18); k.rod(M.lamp, v3(0, 3.2, 5.6), v3(0, 3.05, 5.6), .1);
  k.ao(15.6, 8.8, 0, 0, 1.5); k.ao(6.4, 3.4, 0, 5.6, .8); return k.build();
}

export function shops() {
  const k = kit(), w = pl('#a9d2cf'), p = pl('#e9a99a'), gr = pl('#cfc7b6'), W = 15;
  k.box(gr, W + .6, .35, 7.6); k.box(w, W, 3.1, 6, 0, .35, -.6); k.box(p, W, 3, 4.8, 0, 3.6, -1.2); k.box(gr, W + .8, .2, 7.8, 0, 3.42, .2); k.box(gr, W + .8, .18, 7.4, 0, 6.6, 0); k.box(p, W + .4, .6, .16, 0, 6.78, 3.2);
  const sg = [['#c21f26', 'ശ്രീ ബേക്കറി', 'SREE BAKERY', '#ffe04a'], ['#0f5c9c', 'മൊബൈൽ കെയർ', 'MOBILE CARE', '#fff'], ['#1d7a3e', 'പച്ചക്കറി കട', 'VEGETABLES', '#fff'], ['#e7b613', 'മെഡിക്കൽസ്', 'MEDICALS', '#a3161a']];
  sg.forEach(([bg, a, b, c], i) => { const x = -5.6 + i * 3.74; k.mesh(sign(3.5, .8, bg, [[a, .34, .5, c], [b, .78, .3, c]], { glow: 1 }), x, 3.04, 2.62); k.box(M.dark, 3.2, 2.2, .1, x, .35, 2.4); k.box(w, .42, 2.6, .5, x - 1.87, .35, 2.5);
    if (i === 3) k.box(tint(M.tin, '#cfd8dc'), 3.2, 2.2, .06, x, .35, 2.48); else { k.box(wd('#8a6a4a'), 2.9, .9, .6, x, .35, 2.75); k.box(M.lamp, 1.6, .05, .06, x, 2.5, 2.5); for (let j = 0; j < 3; j++) for (let n = 0; n < 9; n++) k.box(pt(['#d8432e', '#f0c02c', '#3b8f4a', '#e9e4da', '#c96f2a', '#3a6fb0'][(n * 3 + j + i) % 6]), .24, rr(.2, .4), .14, x - 1.28 + n * .32, 1.35 + j * .4, 2.48); }
    if (i === 2) for (let n = 0; n < 7; n++) { k.box(wd('#a88a5c'), .5, .22, .5, x - 1.35 + n % 4 * .62, .35 + Math.floor(n / 4) * .5, 3.4 - Math.floor(n / 4) * .3); for (let q = 0; q < 6; q++) k.ball(mt(['#c7331f', '#e08a1e', '#4f8a2c', '#7a2c50', '#e8c84a', '#c7331f', '#5c9a34'][n]), .1, x - 1.5 + n % 4 * .62 + (q % 3) * .15, .6 + Math.floor(n / 4) * .5, 3.3 + Math.floor(q / 3) * .18 - Math.floor(n / 4) * .3, 1, 1, 1, 7); } });
  k.box(w, .42, 2.6, .5, 7.35, .35, 2.5); for (let i = 0; i < 5; i++) win(k, 1.3, 1.3, -6 + i * 3, 4.6, 1.22, 0, { frame: '#5a4030', shade: 0 }); for (let i = 0; i < 6; i++) k.box(gr, .24, 3, .24, -7.3 + i * 2.92, 3.62, 3.6); for (let i = 0; i < 46; i++) k.box(pt('#7a2c2a'), .025, .8, .025, -7.2 + i * .32, 3.65, 3.6); k.box(pt('#7a2c2a'), W, .05, .06, 0, 4.45, 3.6);
  for (const x of [-4, 3]) { k.cyl(M.dark, .55, .6, 1.1, x, 6.8, -1, 18); k.cyl(M.dark, .25, .5, .2, x, 7.9, -1, 18); } k.rod(M.lamp, v3(-1.9, 3.35, 3.2), v3(-1.9, 3.2, 3.2), .07);
  k.quad(tint(M.cloth, '#d9702a'), v3(-7.3, 2.72, 4.6), v3(-3.9, 2.72, 4.6), v3(-3.9, 3.35, 2.9), v3(-7.3, 3.35, 2.9)); k.ao(W + .6, 7.6, 0, 0, 1.2); return k.build();
}

export function teaShop() {
  const k = kit(), b = wd('#5d8f98'), p = wd('#6b5038');
  k.box(mt('#7a4a34'), 6.2, .22, 4.6); k.box(b, 5.4, 2.4, .1, 0, .22, -1.9); both(s => k.box(b, .1, 2.4, 2.6, s * 2.7, .22, -.65)); for (const x of [-2.8, 0, 2.8]) k.rod(p, v3(x, .2, 2.1), v3(x, 2.5, 2.1), .06);
  k.push(0, 2.72, 0, 0, .13); k.box(M.tin, 6.6, .04, 5.2, 0, 0, 0); k.pop(); k.box(p, 6.4, .1, .1, 0, 2.38, 2.1);
  k.box(wd('#8a5a34'), 3.6, .95, .6, -.7, .22, .75); k.box(wd('#a8764a'), 3.8, .06, .75, -.7, 1.17, .75); for (let i = 0; i < 6; i++) { k.cyl(M.glass, .1, .1, .26, -2.2 + i * .3, 1.23, .8, 12); k.cyl(pt(['#c2362c', '#e6b32a', '#c2362c', '#2f7d4a', '#e6b32a', '#c96f2a'][i]), .105, .105, .05, -2.2 + i * .3, 1.49, .8, 12); }
  k.cyl(tint(M.metal, '#e8b860'), .19, .19, .55, .45, 1.23, .75, 16); k.cyl(tint(M.metal, '#e8b860'), .05, .19, .12, .45, 1.78, .75, 16); for (let i = 0; i < 4; i++) k.cyl(M.glass, .035, .028, .09, .75 + i * .1, 1.23, .95, 8);
  for (const [x, c] of [[-2.4, '#e8c23a'], [-1.9, '#b8c23a'], [1.7, '#e8c23a']]) { k.rod(p, v3(x, 2.4, 1.9), v3(x, 1.5, 1.9), .025); for (let r = 0; r < 5; r++) for (let j = 0; j < 7; j++) { const a = j * .9 + r; k.rod(mt(c), v3(x + Math.cos(a) * .06, 2.2 - r * .15, 1.9 + Math.sin(a) * .06), v3(x + Math.cos(a) * .19, 2.28 - r * .15, 1.9 + Math.sin(a) * .19), .026, .012, 5); } }
  k.box(wd('#7a5a3c'), 2.2, .06, .34, 1.5, .62, 2.75); both(s => k.box(wd('#7a5a3c'), .07, .62, .3, 1.5 + s * .95, 0, 2.75)); k.mesh(sign(3.2, .7, '#b3191c', [['ചായക്കട', .36, .56, '#ffe04a'], ['TEA  SNACKS', .8, .28, '#fff']], { glow: 1 }), 0, 2.9, 2.62); k.rod(M.lamp, v3(-.6, 2.35, 1), v3(-.6, 2.2, 1), .07);
  k.ao(6.2, 4.6, 0, 0, .8); return k.build();
}

export function office() {
  const k = kit(), W = 26, D = 16, H = 21.6, c = pl('#e9ebe8'); k.box(tint(M.stone, '#b9b7b2'), W + 4, .4, D + 5, 0, 0, .6); k.box(M.curtain, W, H, D, 0, 3.6, 0); k.box(M.win, W - 3, 3.3, D - 2, 0, .4, -.4); for (let i = 0; i < 7; i++) k.box(c, .7, 3.4, .7, -W / 2 + .6 + i * (W - 1.2) / 6, .3, D / 2 - .5);
  k.box(c, W + .8, .5, D + .8, 0, 3.5, 0); k.box(c, 5, H + 4.4, D + 1.2, -W / 2 - 1.2, 0, 0); k.box(c, W + 1, 1.2, D + .8, 0, H + 3.6, 0); for (let i = 0; i < 6; i++) k.box(M.win, 1.4, 1.6, .08, -W / 2 - 1.2, 5 + i * 3.6, D / 2 + .62); k.box(tint(M.matte, '#c9cdcb'), 7, 2.4, 5, 4, H + 4.8, -2);
  k.box(c, 8, .35, 4.6, 3, 3.6, D / 2 + 2.2); both(s => k.cyl(M.metal, .14, .14, 3.4, 3 + s * 3.4, .3, D / 2 + 4, 14)); k.mesh(sign(8, 1.5, '#12333d', [['KAYAL TECH PARK', .52, .6, '#fff']], { glow: 1 }), 4.5, H + 4.2, D / 2 + .43); for (let i = 0; i < 3; i++) k.box(tint(M.stone, '#d8d4cc'), 7, .4 - i * .13, .4, 3, 0, D / 2 + 3.3 + i * .4);
  k.box(M.paver, 26, .06, 11, 0, 0, D / 2 + 8); for (let i = 0; i < 5; i++) k.box(pl('#cfd1cc'), 1.6, .5, 1.6, -10 + i * 1.0 * 4.6, .06, D / 2 + 5.4); k.ao(W + 4, D + 5, 0, .6, 2); return k.build();
}

export function station() {
  const k = kit(), L = 150, cr = pl('#f0dfb4'), rd = pl('#a03328');
  k.push(0, 0, -61.6); k.box(pl('#b9b0a0'), L, 1.9, 6.4, 0, 0, 0); k.box(M.paver, L, .04, 6.2, 0, 1.9, 0); k.box(pt('#e6bd1e'), L, .015, .32, 0, 1.94, -2.35); k.box(pl('#e9e4da'), L, .03, .3, 0, 1.94, -3.05); k.pop();
  // shelter
  for (let i = 0; i < 8; i++) { const x = -31 + i * 8.6; both(s => k.cyl(pt('#46606a'), .09, .11, 3.1, x, 1.9, -61.4 + s * 1.5, 10)); k.rod(pt('#46606a'), v3(x, 4.95, -64.6), v3(x, 5.4, -61.4), .06); k.rod(pt('#46606a'), v3(x, 4.95, -58.4), v3(x, 5.4, -61.4), .06); k.box(M.lamp, 1.1, .05, .12, x + 4, 4.85, -61.4); }
  k.push(-1, 5.2, -63.1, 0, -.14); k.box(M.tin, 66, .05, 3.6); k.pop(); k.push(-1, 5.2, -59.7, 0, .14); k.box(M.tin, 66, .05, 3.6); k.pop();
  for (let i = 0; i < 6; i++) { const x = -26 + i * 10.5; k.box(tint(M.stone, '#cfc8bc'), 2.2, .42, .5, x, 1.9, -60.6); k.box(tint(M.stone, '#cfc8bc'), 2.2, .5, .1, x, 2.35, -60.4); }
  // station house
  k.push(0, 0, -53); k.box(pl('#9a9184'), 25, 1.9, 9, 0, 0, 0); k.box(cr, 23, 4.1, 7, 0, 1.9, .3); k.box(rd, 23.06, .9, 7.06, 0, 1.9, .3); hip(k, M.tile, 23, 7, 2.8, 0, 6.05, .3, 1); for (let i = 0; i < 5; i++) { win(k, 1.4, 1.7, -9 + i * 4.5, 3.2, 3.82, 0, { frame: '#7a2c22' }); win(k, 1.4, 1.7, -9 + i * 4.5, 3.2, -3.22, Math.PI, { frame: '#7a2c22' }); }
  k.mesh(sign(7, 1, '#a03328', [['പുന്നക്കടവ് റെയിൽവേ സ്റ്റേഷൻ', .34, .42, '#fff'], ['PUNNAKKADAVU RAILWAY STATION', .77, .28, '#ffe27a']], { glow: 1 }), 0, 5.5, 4.95); for (let i = 0; i < 10; i++) k.box(pl('#b9b0a0'), 4, 1.9 - i * .19, .34, 0, 0, 4.65 + i * .34); k.ao(25, 9, 0, 0, 1.2); k.pop();
  // name board in three scripts
  const nb = [['പുന്നക്കടവ്', .24, .3, '#111'], ['पुन्नक्कडव', .54, .26, '#111'], ['PUNNAKKADAVU', .82, .24, '#111']]; for (const x of [-18, 40]) { k.push(x, 1.9, -59.2, .0); both(s => k.box(pl('#d8d0c0'), .22, 2.6, .22, s * 1.75, 0, 0)); k.box(pt('#f2c418'), 3.4, 1.5, .1, 0, 1.0, 0); k.mesh(sign(3.3, 1.4, '#f2c418', nb, { border: '#111' }), 0, 1.75, -.06, Math.PI); k.mesh(sign(3.3, 1.4, '#f2c418', nb, { border: '#111' }), 0, 1.75, .06, 0); k.pop(); }
  // track
  k.push(0, 0, -68); k.box(M.ballast, 660, .42, 4.6, 0, .4, 0); both(s => { k.box(tint(M.metal, '#8a6e5c'), 660, .16, .075, 0, .96, s * .84); k.box(tint(M.metal, '#ffffff'), 660, .012, .05, 0, 1.12, s * .84); }); for (let i = 0; i < 330; i++) k.box(pl('#a89c8c'), .26, .16, 2.6, -164 + i * 1, .8, 0);
  for (let i = -7; i < 8; i++) { const x = i * 42 + 10; k.box(M.metal, .22, 8, .22, x, .4, -3.4); k.rod(M.metal, v3(x, 7.4, -3.4), v3(x, 7.1, 0), .04); k.rod(M.metal, v3(x, 6.3, -3.4), v3(x, 6.9, -.4), .035); k.rod(tint(M.matte, '#7a3a24'), v3(x, 7.4, -2.9), v3(x, 7.38, -2.6), .08); } k.rod(M.dark, v3(-320, 6.45, 0), v3(320, 6.45, 0), .014, .014, 4); k.rod(M.dark, v3(-320, 7.15, 0), v3(320, 7.15, 0), .014, .014, 4); k.pop();
  return k.build();
}

// concrete poles with sagging wires; each line is [[x,z,towardsRoadX,towardsRoadZ],...]
export const lamps = [];
export function poles(lines) {
  const k = kit(), c = pl('#c9c4b8');
  for (const line of lines) { let last;
    for (const [x, z, dx, dz] of line) {
      const a = Math.atan2(dx, dz) + Math.PI, r = (px, py, pz) => v3(x + px * Math.cos(a) + pz * Math.sin(a), py, z - px * Math.sin(a) + pz * Math.cos(a));
      k.push(x, 0, z, a); k.box(c, .17, 7.6, .2); k.box(M.metal, 1.5, .08, .08, 0, 7.0, 0, Math.PI / 2); k.box(M.metal, 1.1, .08, .08, 0, 6.4, 0, Math.PI / 2); k.rod(M.metal, v3(0, 5.6, -.1), v3(0, 6.1, -1.7), .03); k.box(M.lamp, .22, .07, .55, 0, 6.05, -1.9); k.pop(); lamps.push(r(0, 5.95, -1.9));
      const w = [-.7, 0, .7, -.5].map((d, i) => r(0, i < 3 ? 7.12 : 6.52, d));
      if (last) w.forEach((b, i) => { const q0 = last[i]; let p = q0; for (let s = 1; s <= 5; s++) { const t = s / 5, q = q0.clone().lerp(b, t); q.y -= Math.sin(t * Math.PI) * (.45 + i * .06); k.rod(M.dark, p, q, .012, .012, 3); p = q; } }); last = w;
    } }
  return k.build();
}

export function jetty() {
  const k = kit(); k.box(tint(M.laterite, '#d8ccc0'), 9, 2.4, 4.6, 0, -2.2, 0); k.box(pl('#b9b0a0'), 9.3, .16, 4.9, 0, .2, 0); for (let i = 0; i < 5; i++) k.box(pl('#a8a090'), 2.6, .22, .36, -2, .1 - i * .24, 2.6 + i * .34); for (const x of [-4, 0, 4]) k.cyl(wd('#6b5038'), .1, .12, 1, x, .3, 2, 10);
  k.box(wd('#7a5a3c'), 1.8, .07, .4, 2.4, .8, -1.4); both(s => k.box(pl('#b9b0a0'), .16, .5, .36, 2.4 + s * .7, .34, -1.4)); return k.build();
}
export function busStop() {
  const k = kit(); k.box(pl('#b9b0a0'), 5, .22, 2.2); k.box(pl('#e8c64a'), 5, 2.4, .16, 0, .2, -1); both(s => k.box(pl('#e8c64a'), .16, 2.4, 2, s * 2.42, .2, 0)); k.box(pl('#d6cbb4'), 5.6, .18, 2.9, 0, 2.6, .15); k.box(tint(M.stone, '#cfc8bc'), 4.2, .4, .45, 0, .22, -.65); k.mesh(sign(4.2, .5, '#b3191c', [['പുന്നക്കടവ് ബസ് സ്റ്റോപ്പ്  BUS STOP', .55, .66, '#ffe27a']], { glow: 1 }), 0, 3.05, 1.45); k.ao(5, 2.2, 0, 0, .7); return k.build();
}
export { rnd, hip, gable, win, door, wall, pot };
