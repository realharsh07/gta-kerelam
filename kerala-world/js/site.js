// A "site" is a building you can walk into: real walls with openings, doors, floors, stairs,
// and an interior that is only built when the player comes near.
import * as THREE from 'three';
import { M, X, kit, tint, v3, signs } from './kit.js';
import { G, addBox, addFloor } from './core.js';

const wd = c => tint(M.wood, c), pl = c => tint(M.plaster, c);

export function site(name, ox, oz, rot = 0, { near = 24, range = 170 } = {}) {
  const c = [1, 0, -1, 0][rot], s = [0, 1, 0, -1][rot], ry = rot * Math.PI / 2, root = new THREE.Group(); root.position.set(ox, 0, oz); root.rotation.y = ry;
  const S = { name, ox, oz, ry, root, k: kit(), near, range, r: 0, inner: null, interior: null, npcs: [], walls: [], mid: () => [0, 0] };
  S.W = (x, z) => [ox + x * c + z * s, oz - x * s + z * c];
  S.rect = (x0, x1, z0, z1) => { const [a, b] = S.W(x0, z0), [d, e] = S.W(x1, z1); return [Math.min(a, d), Math.max(a, d), Math.min(b, e), Math.max(b, e)]; };
  S.solid = (x0, x1, z0, z1, y0 = 0, y1 = 3, o) => { S.r = Math.max(S.r, Math.hypot(x1, z1), Math.hypot(x0, z0)); return addBox(...S.rect(x0, x1, z0, z1), y0, y1, o); };
  S.floor = (x0, x1, z0, z1, y) => addFloor(...S.rect(x0, x1, z0, z1), y);
  S.ramp = (x0, x1, z0, z1, y0, y1, dir) => {
    const m = (a, b) => (a + b) / 2, e = { '+x': [[x0, m(z0, z1)], [x1, m(z0, z1)]], '-x': [[x1, m(z0, z1)], [x0, m(z0, z1)]], '+z': [[m(x0, x1), z0], [m(x0, x1), z1]], '-z': [[m(x0, x1), z1], [m(x0, x1), z0]] }[dir];
    const [ax, az] = S.W(...e[0]), [bx, bz] = S.W(...e[1]), L2 = (bx - ax) ** 2 + (bz - az) ** 2; addFloor(...S.rect(x0, x1, z0, z1), y0, { ax, az, dx: (bx - ax) / L2, dz: (bz - az) / L2, y1 });
  };
  // wall from (x0,z0) to (x1,z1); openings: {at, w, y (sill), h, win} measured from the start
  S.wall = (k, mt, x0, z0, x1, z1, y, h, ops = [], t = .2) => {
    if (k === S.k) S.walls.push({ mt, x0, z0, x1, z1, y, h, ops, t });
    const ax = Math.abs(x1 - x0) > Math.abs(z1 - z0), L = ax ? Math.abs(x1 - x0) : Math.abs(z1 - z0), sg = Math.sign(ax ? x1 - x0 : z1 - z0);
    const piece = (a, b, ya, yb, draw = true, solid = true) => {
      if (b - a < .02 || yb - ya < .02) return; const m = (a + b) / 2 * sg, w = b - a, cx = ax ? x0 + m : x0, cz = ax ? z0 : z0 + m, wx = ax ? w : t, wz = ax ? t : w;
      if (draw) k.box(mt, wx, yb - ya, wz, cx, ya, cz); if (solid) S.solid(cx - wx / 2, cx + wx / 2, cz - wz / 2, cz + wz / 2, ya, yb);
    };
    let p = 0; for (const o of [...ops].sort((a, b) => a.at - b.at)) {
      const a = o.at - o.w / 2, b = o.at + o.w / 2, oy = o.y || 0; piece(p, a, y, y + h); piece(a, b, y, y + oy); piece(a, b, y + oy + o.h, y + h); p = b;
      if (o.win) { piece(a, b, y + oy, y + oy + o.h, false); const m = o.at * sg; S.window(k, ax ? x0 + m : x0, y + oy, ax ? z0 : z0 + m, o.w, o.h, ax ? 0 : Math.PI / 2, t, o); }
    }
    piece(p, L, y, y + h);
  };
  S.window = (k, x, y, z, w, h, a, t, { frame = '#5a3420', bars = true, div = 2, glass = M.win } = {}) => {
    k.push(x, y, z, a); const f = wd(frame), d = t + .06; k.box(glass, w, h, .04); k.box(f, w + .14, .07, d, 0, -.07); k.box(f, w + .14, .07, d, 0, h); for (const q of [-1, 1]) k.box(f, .07, h, d, q * (w / 2 + .035)); for (let i = 1; i < div; i++) k.box(f, .05, h, .1, -w / 2 + i * w / div);
    if (bars) for (let i = 1; i < 6; i++) k.box(M.metal, w, .014, .07, 0, i * h / 6); k.pop();
  };
  // floor plate with holes (stair wells, atriums, courtyards); y is the top
  S.slab = (k, mt, x0, x1, z0, z1, y, holes = [], th = .22, top) => {
    const xs = [x0, x1], zs = [z0, z1]; for (const h of holes) { xs.push(h[0], h[1]); zs.push(h[2], h[3]); } xs.sort((a, b) => a - b); zs.sort((a, b) => a - b);
    for (let j = 1; j < zs.length; j++) { let st = null; for (let i = 1; i <= xs.length; i++) {
      const cx = (xs[i - 1] + xs[i]) / 2, cz = (zs[j - 1] + zs[j]) / 2, full = i < xs.length && zs[j] - zs[j - 1] > .01 && !holes.some(h => cx > h[0] && cx < h[1] && cz > h[2] && cz < h[3]);
      if (full && st === null) st = xs[i - 1]; if (!full && st !== null) { const a = st, b = xs[i - 1], c = zs[j - 1], d = zs[j]; st = null; if (b - a < .01) continue; k.box(mt, b - a, th, d - c, (a + b) / 2, y - th, (c + d) / 2); if (top) k.box(top, b - a, .02, d - c, (a + b) / 2, y - .005, (c + d) / 2); S.floor(a, b, c, d, y + (top ? .015 : 0)); S.solid(a, b, c, d, y - th, y); }
    } }
  };
  // a straight flight; dir is the way up
  S.stairs = (k, mt, x0, x1, z0, z1, y0, y1, dir, { rail = true, n = Math.round((y1 - y0) / .19) } = {}) => {
    S.ramp(x0, x1, z0, z1, y0, y1, dir); if (dir[1] === 'x') { const [a, b] = dir[0] === '+' ? [y0, y1] : [y1, y0]; S.floor(x0 - .2, x0 + .02, z0, z1, a); S.floor(x1 - .02, x1 + .2, z0, z1, b); } else { const [a, b] = dir[0] === '+' ? [y0, y1] : [y1, y0]; S.floor(x0, x1, z0 - .2, z0 + .02, a); S.floor(x0, x1, z1 - .02, z1 + .2, b); } const ax = dir[1] === 'x', L = ax ? x1 - x0 : z1 - z0, w = ax ? z1 - z0 : x1 - x0, g = L / n, r = (y1 - y0) / n, sg = dir[0] === '+' ? 1 : -1, a0 = ax ? (sg > 0 ? x0 : x1) : (sg > 0 ? z0 : z1), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
    for (let i = 0; i < n; i++) { const p = a0 + sg * (i + .5) * g, h = Math.min(.34, r * (i + 1)); ax ? k.box(mt, g + .02, h, w, p, y0 + r * (i + 1) - h, mz) : k.box(mt, w, h, g + .02, mx, y0 + r * (i + 1) - h, p); }
    if (rail) for (const q of [-1, 1]) { const o = w / 2 - .04, A = ax ? v3(a0, y0 + .95, mz + q * o) : v3(mx + q * o, y0 + .95, a0), B = ax ? v3(a0 + sg * L, y1 + .95, mz + q * o) : v3(mx + q * o, y1 + .95, a0 + sg * L); k.rod(M.metal, A, B, .03, .03, 6); for (let i = 0; i <= 5; i++) { const t = A.clone().lerp(B, i / 5); k.rod(M.metal, t.clone().setY(t.y - .92), t, .018, .018, 5); } }
  };
  S.rail = (k, x0, z0, x1, z1, y, glass = true, h = 1) => { const ax = Math.abs(x1 - x0) > Math.abs(z1 - z0), L = Math.hypot(x1 - x0, z1 - z0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; k.box(M.metal, ax ? L : .06, .05, ax ? .06 : L, cx, y + h - .05, cz); if (glass) k.box(M.rail, ax ? L : .03, h - .1, ax ? .03 : L, cx, y + .04, cz); else for (let i = 0; i <= L / .22; i++) k.box(M.metal, .025, h, .025, ax ? Math.min(x0, x1) + i * .22 : cx, y, ax ? cz : Math.min(z0, z1) + i * .22); S.solid(Math.min(x0, x1) - .05, Math.max(x0, x1) + .05, Math.min(z0, z1) - .05, Math.max(z0, z1) + .05, y, y + h + .2, { noCam: true }); };
  S.act = (x, y, z, r, label, fn, o) => { const [wx, wz] = S.W(x, z), a = { x: wx, y, z: wz, r, label, fn, site: S, ...o }; G.acts.push(a); return a; };
  // swinging door that blocks when shut
  S.door = (x, z, y, w, h, along = 'x', { color = '#6b3a1f', locked = false, open = false, two = false, name = 'door', into, glass } = {}) => {
    const g = new THREE.Group(); g.position.set(x, y, z); if (along === 'z') g.rotation.y = Math.PI / 2; into.add(g); const n = two ? 2 : 1, leaves = [];
    for (let i = 0; i < n; i++) { const pw = w / n, q = i ? -1 : 1, k = kit(), piv = new THREE.Group(); k.box(glass ? M.rail : wd(color), pw - .02, h - .03, .055, q * pw / 2, .015, 0); if (!glass) for (let j = 0; j < 3; j++) k.box(wd('#3f2414'), pw * .62, h * .23, .075, q * pw / 2, .12 + j * h * .3, 0); else { k.box(M.metal, pw, .07, .07, q * pw / 2, 0, 0); k.box(M.metal, pw, .07, .07, q * pw / 2, h - .08, 0); } k.ball(M.metal, .035, q * (pw - .11), h * .47, .06); k.ball(M.metal, .035, q * (pw - .11), h * .47, -.06); piv.add(k.build()); piv.position.x = i ? w / 2 : -w / 2; g.add(piv); leaves.push([piv, q]); }
    const b = along === 'x' ? S.solid(x - w / 2, x + w / 2, z - .07, z + .07, y, y + h) : S.solid(x - .07, x + .07, z - w / 2, z + w / 2, y, y + h);
    const d = { open, t: open ? 1 : 0, box: b, leaves, set(v) { if (d.open === v) return; d.open = v; b.on = !v; G.snd?.door(v, d.x, d.z); d.idle = false; }, idle: false }; b.on = !open; [d.x, d.z] = S.W(x, z); G.doors.push(d); d.locked = locked;
    S.act(x, y, z, 1.7, () => d.locked ? `Knock on the ${name}` : d.open ? `Close ${name}` : `Open ${name}`, () => { if (d.locked) { G.snd?.knock(); G.say('', typeof d.locked === 'string' ? d.locked : 'Nobody answers. The door is locked.'); } else d.set(!d.open); }, { low: true }); return d;
  };
  S.npc = o => { const [x, z] = S.W(o.x, o.z), n = { ...o, x, z, a: (o.a || 0) + ry, inside: S, path: o.path?.map(p => { const [a, b] = S.W(p[0], p[1]); return [a, b, p[2]]; }) }; S.npcs.push(n); return n; };
  // painted lining on the room side of the outer walls, with daylight in the windows
  S.lining = q => { if (!S.paint) return; for (const { mt, x0, z0, x1, z1, y, h, ops, t } of S.walls) {
    const ax = Math.abs(x1 - x0) > Math.abs(z1 - z0), L = Math.max(Math.abs(x1 - x0), Math.abs(z1 - z0)), sg = Math.sign(ax ? x1 - x0 : z1 - z0), [mx, mz] = S.mid({ x0, z0, x1, z1, y }), o = (ax ? Math.sign(mz - z0) : Math.sign(mx - x0)) * (t / 2 + .012), c = mt === M.win ? M.win : tint(M.matte, S.paint);
    const put = (m, a, b, ya, yb, d = o) => { if (b - a < .02 || yb - ya < .02) return; const p = (a + b) / 2 * sg; q.box(m, ax ? b - a : .02, yb - ya, ax ? .02 : b - a, ax ? x0 + p : x0 + d, ya, ax ? z0 + d : z0 + p); };
    let p = 0; for (const e of [...ops].sort((a, b) => a.at - b.at)) { const a = e.at - e.w / 2, b = e.at + e.w / 2, oy = e.y || 0; put(c, p, a, y, y + h); put(c, a, b, y, y + oy); put(c, a, b, y + oy + e.h, y + h); if (e.win) put(M.win, a, b, y + oy, y + oy + e.h, Math.sign(o) * .03); p = b; } put(c, p, L, y, y + h);
    if (mt === M.win) for (let i = 0; i <= Math.round(L / 2); i++) { const at = i * L / Math.round(L / 2); if (!ops.some(e => Math.abs(e.at - at) < e.w / 2)) put(M.dark, at - .04, at + .04, y, y + h, o * 1.35); }
  } };
  S.lit = () => S.inner.traverse(e => { if (signs.includes(e.material)) { e.material.userData.inner = 1; e.material.emissiveIntensity = .42; } });
  S.done = scene => { root.add(S.k.build()); scene.add(root); G.sites.push(S); return S; };
  return S;
}

export function stepDoors(dt) { for (const d of G.doors) { if (d.idle) continue; const e = d.open ? 1 : 0; d.t += Math.sign(e - d.t) * Math.min(Math.abs(e - d.t), dt * 3); for (const [p, q] of d.leaves) p.rotation.y = q * -1.62 * d.t * d.t * (3 - 2 * d.t); d.idle = d.t === e; } }

// A little screen picture shared by every TV and monitor that is switched on
const cv = document.createElement('canvas'); cv.width = 160; cv.height = 96; const cx = cv.getContext('2d'); let tex, on = 0;
const off = new THREE.MeshBasicMaterial({ color: 0x07090b }); let lit, sheet;
function sheetMat() { // office computers show a spreadsheet
  const c = document.createElement('canvas'); c.width = 320; c.height = 192; const g = c.getContext('2d'); g.fillStyle = '#f7f8f7'; g.fillRect(0, 0, 320, 192); g.fillStyle = '#1d6b43'; g.fillRect(0, 0, 320, 20); g.fillStyle = '#fff'; g.font = '600 12px sans-serif'; g.fillText('Invoices.xlsx', 8, 14); g.fillStyle = '#e4e9e5'; g.fillRect(0, 20, 320, 14); g.fillRect(0, 20, 26, 172); g.strokeStyle = '#cfd6d1'; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(0, 34 + i * 14); g.lineTo(320, 34 + i * 14); g.stroke(); } for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(26 + i * 52, 20); g.lineTo(26 + i * 52, 192); g.stroke(); }
  g.fillStyle = '#33403a'; for (let r = 0; r < 11; r++) for (let q = 0; q < 5; q++) g.fillRect(32 + q * 52, 39 + r * 14, 14 + (r * 7 + q * 13) % 28, 4); g.fillStyle = '#f0b429'; g.fillRect(238, 104, 46, 12); g.strokeStyle = '#1d6b43'; g.lineWidth = 2; g.strokeRect(130, 76, 52, 14); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshBasicMaterial({ map: t, toneMapped: false });
}
export function screen(w, h, work) { if (work) sheet ||= sheetMat(); if (!tex) { tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; lit = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }); } const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), off); m.userData.set = v => { m.material = v ? work ? sheet : lit : off; if (!work) on += v ? 1 : -1; m.userData.on = v; }; return m; }
let last = 0;
export function stepScreens(t) {
  if (on <= 0 || t - last < .07) return; last = t; const s = t * 60 | 0; cx.fillStyle = '#6fb7e8'; cx.fillRect(0, 0, 160, 44); cx.fillStyle = '#2f8a3c'; cx.fillRect(0, 44, 160, 52); cx.fillStyle = '#444'; cx.beginPath(); cx.moveTo(74, 44); cx.lineTo(86, 44); cx.lineTo(140, 96); cx.lineTo(20, 96); cx.fill();
  cx.fillStyle = '#fff'; for (let i = 0; i < 5; i++) { const k = ((i * 20 + s) % 100) / 100, y = 44 + k * k * 52; cx.fillRect(80 - k * 2, y, 1 + k * 4, 2 + k * 7); } for (let i = 0; i < 6; i++) { const k = ((i * 17 + s * .8) % 100) / 100, y = 44 + k * k * 52, q = 14 + k * 70; cx.fillStyle = '#5a3a20'; cx.fillRect(80 - q, y - k * 26, 1 + k * 3, k * 26); cx.fillRect(80 + q, y - k * 26, 1 + k * 3, k * 26); cx.fillStyle = '#1f6a2c'; cx.beginPath(); cx.arc(80 - q, y - k * 28, 2 + k * 9, 0, 7); cx.arc(80 + q, y - k * 28, 2 + k * 9, 0, 7); cx.fill(); }
  const x = 80 + Math.sin(t * 1.3) * 20; cx.fillStyle = '#e8b80c'; cx.fillRect(x - 9, 72, 18, 9); cx.fillStyle = '#151515'; cx.fillRect(x - 9, 80, 18, 7); cx.fillStyle = '#fff'; cx.font = '700 9px sans-serif'; cx.fillText((s % 9999) + '', 4, 11); tex.needsUpdate = true;
}

// ---------------------------------------------------------------- furniture; y is the floor height
export function furnish(S, k, y) {
  const B = (m, w, h, d, x, yy, z) => k.box(m, w, h, d, x, y + yy, z), at = (x, z, a, f) => { k.push(x, 0, z, a); f(); k.pop(); };
  const block = (x, z, a, w, d, h) => { const t = Math.abs(Math.sin(a)) > .5; S.solid(x - (t ? d : w) / 2, x + (t ? d : w) / 2, z - (t ? w : d) / 2, z + (t ? w : d) / 2, y, y + h, { noCam: true }); };
  const cl = c => tint(M.cloth, c), w1 = wd('#7a4a2a');
  const F = {
    bed(x, z, a, c = '#4a6fa5', w = 1.3) { at(x, z, a, () => { B(w1, w, .34, 2, 0, .06, 0); B(cl('#efe9dc'), w - .06, .16, 1.94, 0, .4, 0); B(cl(c), w, .06, 1.35, 0, .54, .3); B(cl('#fbf8f0'), w * .7, .12, .36, 0, .55, -.72); B(w1, w, .95, .07, 0, 0, -1.02); }); block(x, z, a, w, 2.05, .6); },
    table(x, z, a, w = 1.2, d = .7, h = .74, c = '#8a5a34') { at(x, z, a, () => { B(wd(c), w, .05, d, 0, h - .05, 0); for (const p of [-1, 1]) for (const q of [-1, 1]) B(wd(c), .06, h - .05, .06, p * (w / 2 - .06), 0, q * (d / 2 - .06)); }); block(x, z, a, w, d, h); },
    chair(x, z, a, c = '#7a4a2a', soft) { at(x, z, a, () => { B(soft ? cl(c) : wd(c), .44, .06, .44, 0, .42, 0); B(soft ? cl(c) : wd(c), .44, .5, .05, 0, .48, -.21); if (soft) { B(M.metal, .06, .36, .06, 0, .06, 0); B(M.dark, .5, .05, .07, 0, .02, 0); B(M.dark, .07, .05, .5, 0, .02, 0); } else for (const p of [-1, 1]) for (const q of [-1, 1]) B(wd(c), .04, .42, .04, p * .19, 0, q * .19); }); },
    sofa(x, z, a, c = '#7a3a34', w = 1.9) { at(x, z, a, () => { B(cl(c), w, .3, .8, 0, .1, 0); B(cl(c), w, .5, .2, 0, .4, -.32); for (const p of [-1, 1]) B(cl(c), .18, .5, .8, p * (w / 2 - .09), .12, 0); B(cl('#e2c98a'), .36, .3, .12, -w / 4, .42, -.14); }); block(x, z, a, w, .8, .5); },
    cupboard(x, z, a, w = 1, h = 1.9, c = '#6b4630', d = .5) { at(x, z, a, () => { B(wd(c), w, h, d, 0, 0, 0); B(wd('#3a2416'), .02, h - .1, .02, 0, .05, d / 2); B(M.metal, .03, .16, .03, -.07, h * .5, d / 2 + .01); B(M.metal, .03, .16, .03, .07, h * .5, d / 2 + .01); }); block(x, z, a, w, d, h); },
    tv(x, z, a, w = 1.1) { at(x, z, a, () => { B(w1, w + .5, .5, .42, 0, 0, 0); B(M.dark, w + .06, w * .58 + .06, .05, 0, .6, 0); B(M.dark, .3, .12, .16, 0, .5, 0); }); block(x, z, a, w + .5, .42, .5); const m = screen(w, w * .58); return F.hang(m, x, .63 + w * .29, z, a, .03); },
    hang(m, x, yy, z, a, off = 0) { m.position.set(x + Math.sin(a) * off, y + yy, z + Math.cos(a) * off); m.rotation.y = a; S.inner.add(m); return m; },
    pc(x, z, a, { game, work } = {}) { at(x, z, a, () => { B(wd(game ? '#26282c' : '#b89468'), 1.35, .05, .65, 0, .7, 0); for (const p of [-1, 1]) B(M.metal, .05, .7, .55, p * .6, 0, 0); B(M.dark, .62, .39, .04, 0, .86, -.16); B(M.dark, .06, .12, .06, 0, .75, -.18); B(M.dark, .24, .02, .16, 0, .75, -.18); B(M.dark, .44, .025, .15, 0, .75, .1); B(M.dark, .07, .025, .11, .32, .75, .1); B(M.dark, .2, .42, .42, .5, .16, 0); if (game) { B(M.blue, .03, .36, .03, .39, .19, .2); B(M.red, 1.3, .015, .02, 0, .7, .335); } }); block(x, z, a, 1.35, .65, .72); return F.hang(screen(.57, .34, work), x + Math.sin(a) * -.16, 1.055, z + Math.cos(a) * -.16, a, .025); },
    kitchen(x, z, a, w = 2.6) { at(x, z, a, () => { B(pl('#e6dccb'), w, .82, .55, 0, 0, 0); B(tint(M.stone, '#5a5a5e'), w + .04, .05, .6, 0, .82, 0); B(M.dark, .6, .08, .36, -w * .22, .87, 0); for (const p of [-.15, .15]) k.cyl(M.metal, .09, .09, .03, -w * .22 + p, y + .95, 0, 12); k.cyl(tint(M.metal, '#ffffff'), .13, .1, .17, -w * .22 + .15, y + .98, 0, 14); B(M.metal, .5, .02, .36, w * .28, .865, 0); B(wd('#8a5a34'), w * .9, .5, .28, 0, 1.55, -.12); for (let i = 0; i < 5; i++) k.cyl(tint(M.metal, i % 2 ? '#e8b860' : '#ffffff'), .06, .06, .16, -w * .05 + i * .13, y + .87, -.12, 10); }); block(x, z, a, w, .55, .9); },
    fridge(x, z, a) { at(x, z, a, () => { B(tint(M.paint, '#a7262c'), .62, 1.5, .6, 0, 0, 0); B(M.dark, .62, .02, .61, 0, 1.0, 0); B(M.metal, .03, .3, .04, -.24, 1.08, .31); }); block(x, z, a, .62, .6, 1.5); },
    fan(x, z, h = 2.6) { k.rod(M.metal, v3(x, y + h, z), v3(x, y + h - .3, z), .02); const g = kit(); for (let i = 0; i < 3; i++) g.box(wd('#6b4630'), .62, .015, .14, .36 * Math.cos(i * 2.094), 0, .36 * Math.sin(i * 2.094), -i * 2.094); g.cyl(M.metal, .09, .09, .08, 0, 0, 0, 12); const e = g.build(); e.position.set(x, y + h - .36, z); S.inner.add(e); (S.fans ||= []).push(e); },
    light(x, z, h) { B(M.lamp, .9, .05, .08, x, h - .06, z); },
    frame(x, yy, z, a, c = '#c23a2c', w = .5, h = .65) { at(x, z, a, () => { B(wd('#4c2c1a'), w + .08, h + .08, .03, 0, yy, 0); B(cl(c), w, h, .035, 0, yy + .04, 0); B(cl('#e8d9b0'), w * .4, h * .4, .038, 0, yy + h * .32, 0); }); },
    plant(x, z) { k.cyl(tint(M.matte, '#9a4a30'), .2, .15, .34, x, y, z, 12); for (let i = 0; i < 9; i++) { const a = i * 2.4; k.rod(tint(M.matte, i % 2 ? '#3f7a34' : '#548f3e'), v3(x, y + .3, z), v3(x + Math.cos(a) * .3, y + .75 + (i % 3) * .14, z + Math.sin(a) * .3), .02, .055, 4); } },
    rug(x, z, w, d, c = '#8a2f2c') { k.box(cl(c), w, .015, d, x, y + .012, z); k.box(cl('#d9b86a'), w * .86, .016, d * .8, x, y + .014, z); k.box(cl(c), w * .78, .017, d * .68, x, y + .016, z); },
    desk(x, z, a) { const m = F.pc(x, z, a, { work: 1 }); return m; }
  };
  return F;
}
export { wd, pl, X };
