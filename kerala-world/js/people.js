// Jointed low-poly people. One mesh and one draw call each, eleven bones, posed by code.
import * as THREE from 'three';
import { M, kit, tint, v3 } from './kit.js';

// name, rest position, parent. People face +z, their right hand is at -x.
const BONES = [['hips', 0, .93, 0, -1], ['torso', 0, 1.0, 0, 0], ['head', 0, 1.49, 0, 1], ['armL', .2, 1.41, 0, 1], ['foreL', .225, 1.15, 0, 3], ['armR', -.2, 1.41, 0, 1], ['foreR', -.225, 1.15, 0, 5], ['thighL', .095, .92, 0, 0], ['shinL', .095, .49, 0, 7], ['thighR', -.095, .92, 0, 0], ['shinR', -.095, .49, 0, 9]];
const cache = new Map();

function build(o, lite) {
  const { skin = '#8a5a3c', hair = '#14100d', top = '#e9e4d6', bottom = '#33363d', mundu, trim, full, cap, female, bun, must = !female, bald, shoe = '#2a211b', watch, belt, pallu, badge, beard, style = 'side', belly = 0, print, gold, plait, stripe, slip = mundu } = o;
  const c = x => tint(M.body, x), S = c(skin), T = c(top), B = c(bottom), H = c(hair), K = BONES.map(() => kit()), dk = c('#120d0a'), wh = c('#f4f0e8'), gd = c('#e0a92e'), dim = (x, k) => { const q = tint(M.body, x); q.c.multiplyScalar(k); return q; }, S2 = dim(skin, .72), T2 = dim(top, .82), lip = c(female ? '#a63c3a' : '#74402f'), q = lite ? 7 : 12;
  const [hips, torso, head, aL, fL, aR, fR, tL, sL, tR, sR] = K, both = f => { f(1); f(-1); };
  // hips, belt and the loose shirt tail
  hips.loft(B, [[.8, .15, .118], [.92, .165, .122], [1.02, .155, .114]], q);
  if (belt) { hips.loft(c(belt), [[.955, .171, .129], [.995, .173, .131]], q); hips.box(gd, .045, .036, .012, 0, .957, .128); } else if (!female) hips.loft(T, [[.85, .203, .15 + belly], [.94, .197, .144 + belly], [1.03, .178, .13 + belly * .8]], q);
  const RT = female ? [[.98, .152, .11], [1.09, .137, .102], [1.2, .157, .121, 0, .005], [1.28, .17, .136, 0, .012], [1.34, .172, .124, 0, .006], [1.42, .162, .096], [1.47, .1, .073], [1.495, .054, .054]] : [[.96, .166, .122 + belly], [1.06, .162, .118 + belly, 0, belly * .4], [1.16, .169, .117 + belly * .6], [1.26, .186, .123], [1.36, .198, .12], [1.42, .187, .104], [1.47, .118, .08], [1.5, .06, .06]]; torso.loft(T, RT, q + 2);
  // a band of cloth that follows the chest: [angle from the front, height, width]
  const at = y => { let i = 1; while (i < RT.length - 1 && RT[i][0] < y) i++; const a = RT[i - 1], b = RT[i], t = Math.min(1, Math.max(0, (y - a[0]) / (b[0] - a[0]))), l = j => (a[j] || 0) + ((b[j] || 0) - (a[j] || 0)) * t; return [l(1), l(2), l(4)]; };
  const band = (m, pts, g, rows = 1) => { let p = null; for (const [an, y, w] of pts) { const e = Array.from({ length: rows + 1 }, (_, i) => y - w / 2 + w * i / rows).map(h => { const [rx, rz, cz] = at(h); return v3(Math.sin(an) * (rx + g), h, Math.cos(an) * (rz + g) + cz); }); if (p) for (let i = 0; i < rows; i++) torso.quad(m, p[i], e[i], e[i + 1], p[i + 1]); p = e; } };
  const around = (y, w) => Array.from({ length: 13 }, (_, i) => [i / 12 * 6.283, y, w]);
  if (stripe) for (const y of [1.08, 1.18, 1.28, 1.37]) band(c(stripe), around(y, .026), .006);
  if (!female) { // collar, buttons, pocket
    torso.box(T2, .046, .4, .01, 0, 1.03, .116 + belly * .2); if (!lite) for (let i = 0; i < 4; i++) torso.ball(c('#d8d2c2'), .007, 0, 1.08 + i * .1, .127 + belly * (.3 - i * .08), 1, 1, .5, 5);
    if (!print) both(s => { torso.box(T, .075, .02, .05, s * .044, 1.468, .056, s * .55, .55, s * -.25); }); torso.box(S, .05, .05, .02, 0, 1.452, .07, 0, -.5); if (!print && !stripe) torso.box(T2, .075, .08, .008, .09, 1.24, .122, .22);
  } else if (gold) { torso.loft(gd, [[1.462, .098, .086, 0, .012], [1.472, .094, .08, 0, .01]], 12); torso.ball(gd, .013, 0, 1.43, .102, 1, 1.4, .5, 6); }
  if (print) { torso.ball(c(print), .062, 0, 1.27, .115, 1, 1, .22, 9); torso.ball(T, .04, 0, 1.27, .124, 1, 1, .2, 8); torso.box(c(print), .13, .018, .01, 0, 1.18, .12); }
  if (pallu) { // saree end across the chest, over the left shoulder and down the back
    const P = c(pallu), E = c(trim || pallu); torso.loft(P, [[.97, .17, .125], [1.08, .152, .116], [1.17, .156, .124]], q); const N = lite ? 9 : 17, fold = Array.from({ length: N + 1 }, (_, i) => { const t = i / N; return [-1.75 + t * 2.55, 1.06 + t * .315 + Math.sin(t * 3.14) * .015, .2 - t * .06]; }); band(P, fold, .021, lite ? 2 : 5); band(E, fold.map(([a, y, w]) => [a, y - w / 2 + .008, .024]), .025); if (!lite) for (const f of [.3, .62]) band(dim(pallu, .86), fold.map(([a, y, w]) => [a, y - w / 2 + w * f, .012]), .0235); torso.rod(P, v3(.115, 1.415, .085), v3(.128, 1.462, .012), .052, .05, 7); torso.rod(P, v3(.128, 1.462, .012), v3(.14, 1.44, -.06), .05, .058, 7); torso.rod(P, v3(.14, 1.45, -.05), v3(.1, .84, -.15), .062, .085, 7); torso.box(E, .16, .035, .03, .1, .83, -.155, 0, .1);
    for (let i = -2; i < 3; i++) hips.rod(i % 2 ? B : dim(bottom, .85), v3(i * .02, .99, .118), v3(i * .03, .84, .135), .013, .018, 5);
  }
  if (badge) { torso.box(c(badge), .05, .035, .012, .09, 1.3, .127); if (!lite) torso.rod(c('#24447a'), v3(.09, 1.335, .13), v3(.05, 1.45, .08), .004, .004, 4); }
  // head: jaw, cheeks, ears, brow, eyes, nose, mouth
  head.loft(S, [[1.455, .052, .053], [1.5, .046, .049], [1.565, .048, .052, 0, .004]], 9);
  head.loft(S, [[1.538, 0, 0, 0, .034], [1.543, .024, .027, 0, .036], [1.556, .045, .05, 0, .028], [1.58, .064, .072, 0, .017], [1.612, .077, .087, 0, .01], [1.65, .084, .095, 0, .005], [1.69, .0865, .099], [1.73, .083, .096, 0, -.004], [1.765, .068, .08, 0, -.007], [1.79, .043, .052, 0, -.008], [1.803, 0, 0, 0, -.008]], lite ? 10 : 16);
  both(s => {
    head.ball(wh, .0165, s * .034, 1.667, .0845, 1.12, .7, .55, lite ? 5 : 8); head.ball(dk, .0098, s * .0325, 1.6668, .0922, 1, 1.08, .5, lite ? 4 : 7); head.ball(S, .023, s * .087, 1.653, -.004, .42, 1.2, .8, lite ? 5 : 8);
    head.rod(H, v3(s * .014, 1.6935, .0985), v3(s * .035, 1.6985, .0935), female ? .003 : .0046, female ? .0034 : .005, 5); head.rod(H, v3(s * .035, 1.6985, .0935), v3(s * .056, 1.6915, .082), female ? .0034 : .005, .002, 5);
    if (!lite) { head.ball(S, .0178, s * .034, 1.6765, .0838, 1.15, .5, .62, 7); head.ball(S2, .011, s * .091, 1.653, .001, .3, 1.1, .7, 5); if (female) head.rod(dk, v3(s * .017, 1.674, .0945), v3(s * .054, 1.6745, .0835), .0022, .0014, 4); if (gold || female) head.ball(gd, .0075, s * .093, 1.627, .001, 1, 1.4, 1, 5); }
    if (!lite) { head.rod(lip, v3(s * .025, 1.6015, .086), v3(0, 1.597, .0985), .0024, .004, 5); head.rod(lip, v3(s * .021, 1.597, .087), v3(0, 1.5885, .0978), .0024, .005, 5); head.ball(S, .0078, s * .0105, 1.628, .1045, 1, .9, 1, 5); }
    if (must) head.rod(H, v3(0, 1.6105, .1015), v3(s * .032, 1.603, .087), .0065, .0034, 5);
  });
  if (lite) head.box(lip, .042, .009, .012, 0, 1.59, .092); head.rod(S, v3(0, 1.679, .096), v3(0, 1.634, .112), .008, .012, 6); head.ball(S, .0126, 0, 1.631, .112, 1, .82, .9, 6);
  if (o.shades) { both(s => { head.ball(c('#0b0b0d'), .027, s * .036, 1.668, .094, 1.05, .82, .32, 9); head.rod(dk, v3(s * .062, 1.676, .086), v3(s * .092, 1.672, -.01), .0035, .0035, 4); }); head.rod(gd, v3(-.014, 1.674, .103), v3(.014, 1.674, .103), .0035, .0035, 4); }
  if (beard) head.loft(H, [[1.541, .026, .03, 0, .036], [1.556, .0475, .0525, 0, .0285], [1.584, .0665, .073, 0, .0175]], 12);
  if (!bald) {
    head.ball(H, .1, 0, 1.722, -.017, .935, .91, 1.05, lite ? 8 : 14); both(s => head.box(H, .012, .05, .04, s * .083, 1.655, .012));
    if (!lite) { if (style === 'curly') for (let i = 0; i < 26; i++) { const a = i * 2.39996, u = .15 + i / 26 * .85, r = Math.sqrt(u); head.ball(H, .027, Math.sin(a) * r * .083, 1.803 - u * .072, -.017 + Math.cos(a) * r * .094, 1, .9, 1, 5); } else if (!female) { const p = style === 'side' ? .02 : 0; for (let i = 0; i < 6; i++) head.ball(H, .03, -.055 + i * .021 + p * .4, 1.777 + (i > 1 ? .012 : 0) - Math.abs(i - 2.6) * .003, .046 - Math.abs(i - 2.5) * .005, 1.05, .62, 1.25, 6); } }
  }
  if (female) {
    both(s => head.ball(H, .045, s * .062, 1.735, .03, .8, .95, 1.1, lite ? 5 : 8)); if (!lite) head.rod(S2, v3(0, 1.81, .02), v3(0, 1.776, .07), .002, .002, 4); head.ball(c('#b3161c'), .0062, 0, 1.692, .1005, 1, 1, .5, 6);
    if (bun) { head.ball(H, .056, 0, 1.64, -.125, 1.1, 1, .95, 9); if (!lite) for (let i = 0; i < 13; i++) { const a = i / 13 * 6.283; head.ball(wh, .0125, Math.cos(a) * .058, 1.64 + Math.sin(a) * .05, -.108, 1, 1, 1, 5); } }
    else if (plait) { for (let i = 0; i < 7; i++) head.ball(H, .036 - i * .0032, Math.sin(i * 2) * .006, 1.62 - i * .052, -.112 - Math.min(i, 3) * .008, 1, 1.15, .9, 6); head.ball(c('#e0304a'), .024, 0, 1.262, -.135, 1, .8, 1, 6); head.ball(c('#e0304a'), .026, .0, 1.66, -.115, 1.6, .7, .7, 6); }
    else head.loft(H, [[1.3, .045, .024, 0, -.118], [1.42, .072, .034, 0, -.112], [1.55, .083, .043, 0, -.092], [1.68, .09, .058, 0, -.052]], 9);
  }
  if (cap) { head.loft(c(cap), [[1.722, .096, .108, 0, -.008], [1.75, .101, .113, 0, -.008], [1.775, .121, .13, 0, -.008], [1.797, .104, .112, 0, -.008], [1.8, 0, 0]], 14); head.loft(dk, [[1.72, .098, .11, 0, -.007], [1.742, .1, .112, 0, -.007]], 14); head.box(dk, .15, .01, .075, 0, 1.722, .122, 0, .16); head.ball(gd, .014, 0, 1.757, .11, 1, 1.1, .5, 6); }
  // arms and hands
  for (const [a, f, s] of [[aL, fL, 1], [aR, fR, -1]]) {
    a.ball(T, .0605, s * .178, 1.395, 0, 1, .98, 1.08, lite ? 6 : 10); a.rod(T, v3(s * .19, 1.395, 0), v3(s * .222, full ? 1.15 : 1.215, 0), .056, full ? .045 : .056, 9); if (!full) { a.rod(S, v3(s * .216, 1.24, 0), v3(s * .225, 1.15, 0), .041, .037, 8); a.rod(T2, v3(s * .2205, 1.226, 0), v3(s * .222, 1.21, 0), .0575, .0575, 9); }
    f.ball(full ? T : S, full ? .0445 : .038, s * .225, 1.152, 0, 1, 1, 1, lite ? 5 : 8); f.rod(full ? T : S, v3(s * .225, 1.15, 0), v3(s * .235, .945, 0), full ? .043 : .038, full ? .035 : .027, 9); if (full) f.rod(T2, v3(s * .234, .962, 0), v3(s * .235, .94, 0), .0365, .0365, 9);
    f.ball(S, .037, s * .2365, .9, .004, .55, 1.12, .95, lite ? 5 : 8);
    if (lite) f.rod(S, v3(s * .236, .885, .004), v3(s * .235, .83, .008), .024, .016, 5); else { for (let i = 0; i < 4; i++) f.rod(S, v3(s * .237, .884, -.021 + i * .0155), v3(s * .234, .828 + Math.abs(i - 1.6) * .007, -.019 + i * .0145), .0088, .0064, 5); f.rod(S, v3(s * .228, .915, .026), v3(s * .22, .868, .044), .0105, .0072, 5); }
    if (watch && s > 0) f.cyl(gd, .034, .034, .02, s * .234, .952, 0, 10); if (female && !lite) for (const y of [.955, .967, .979]) f.cyl(y === .967 ? c('#b3202c') : gd, .032, .032, .006, s * .234, y, 0, 10);
  }
  // legs and feet
  for (const [t, h, s] of [[tL, sL, 1], [tR, sR, -1]]) {
    if (mundu) {
      t.loft(B, [[.46, .135, .137, s * .075], [.7, .125, .137, s * .06], [.95, .1, .124, s * .06]], q); h.loft(B, [[.13, .125, .127, s * .08], [.3, .13, .132, s * .078], [.52, .13, .134, s * .075]], q); if (trim) { h.loft(c(trim), [[.125, .128, .13, s * .08], [.168, .13, .132, s * .08]], q); if (s < 0 && !lite) { t.box(c(trim), .026, .46, .008, -.012, .47, .13); h.box(c(trim), .026, .36, .008, -.012, .13, .125); } }
      h.ball(B, .13, s * .076, .505, 0, 1, .98, 1.02, lite ? 7 : 11); h.rod(S, v3(s * .09, .18, 0), v3(s * .092, .05, -.004), .04, .031, 8);
    } else { t.loft(B, [[.46, .067, .073, s * .095], [.6, .074, .083, s * .094], [.78, .086, .1, s * .09], [.95, .092, .11, s * .085]], q); h.ball(B, .069, s * .095, .492, .002, 1, 1, 1.05, lite ? 6 : 9); h.loft(B, [[.065, .058, .066, s * .095, -.002], [.22, .058, .066, s * .095, -.004], [.36, .064, .073, s * .095, -.006], [.5, .067, .072, s * .095]], q); }
    if (slip) { h.box(c('#5a3d26'), .088, .02, .245, s * .096, 0, .045); h.ball(S, .05, s * .096, .042, .04, .8, .62, 2.25, 8); if (!lite) { h.rod(c('#3a2416'), v3(s * .062, .03, .07), v3(s * .096, .078, .05), .009, .009, 5); h.rod(c('#3a2416'), v3(s * .13, .03, .07), v3(s * .096, .078, .05), .009, .009, 5); } }
    else { h.box(dim(shoe, .55), .092, .024, .25, s * .096, 0, .045); h.ball(c(shoe), .05, s * .096, .046, .04, .88, .86, 2.4, lite ? 6 : 9); h.rod(c(shoe), v3(s * .095, .045, -.01), v3(s * .095, .1, -.005), .05, .046, 8); if (!lite) h.box(wh, .03, .008, .06, s * .096, .087, .055, 0, .35); }
  }
  const all = K.map((k, i) => { const g = k.geo(), n = g.attributes.position.count, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4); for (let j = 0; j < n; j++) { si[j * 4] = i; sw[j * 4] = 1; } g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); return g; });
  return merge(all);
}
function merge(gs) {
  const o = new THREE.BufferGeometry(); for (const n of ['position', 'normal', 'uv', 'color', 'skinIndex', 'skinWeight']) { const a = gs.map(g => g.attributes[n]), len = a.reduce((s, q) => s + q.array.length, 0), arr = new a[0].array.constructor(len); let p = 0; for (const q of a) { arr.set(q.array, p); p += q.array.length; } o.setAttribute(n, new THREE.BufferAttribute(arr, a[0].itemSize)); }
  o.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .9, 0), 1.6); return o;
}

const blobG = new THREE.PlaneGeometry(1.1, 1.1).rotateX(-Math.PI / 2);
const shape = (o, lite) => { const k = (lite ? 'L' : '') + JSON.stringify(o); if (!cache.has(k)) cache.set(k, build(o, lite)); return cache.get(k); };
// people far away use a simpler body, so a full street stays fast
export function detail(r, d) { const lite = d > (r.lite ? 13 : 15); if (lite !== r.lite) { r.lite = lite; r.mesh.geometry = shape(r.look, lite); } }
export function makePerson(o, size = 1) {
  const bones = BONES.map(([, x, y, z, p]) => { const b = new THREE.Bone(), q = p < 0 ? [0, 0, 0] : BONES[p].slice(1, 4); b.position.set(x - q[0], y - q[1], z - q[2]); return b; });
  BONES.forEach(([, , , , p], i) => p >= 0 && bones[p].add(bones[i]));
  const m = new THREE.SkinnedMesh(shape(o), M.body); m.add(bones[0]); m.updateMatrixWorld(true); m.bind(new THREE.Skeleton(bones)); m.castShadow = true; m.receiveShadow = true;
  m.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .9, 0), 1.6);
  const blob = new THREE.Mesh(blobG, M.ao); blob.position.y = .035; blob.renderOrder = 2; m.add(blob);
  const r = { mesh: m, blob, b: {}, cur: new Float32Array(33), sink: 0, look: o, lite: false, size }; BONES.forEach(([n], i) => r.b[n] = bones[i]); r.list = bones; if (size < 1) { m.scale.setScalar(size); r.b.head.scale.setScalar(1.24 + (.8 - size) * .5); } return r;
}

// target angles for each pose; blended so changes look smooth
const Z = new Float32Array(33), I = {}; BONES.forEach(([n], i) => I[n] = i * 3);
const sit = p => { p[I.thighL] = p[I.thighR] = -1.5; p[I.shinL] = p[I.shinR] = 1.5; p[I.thighL + 2] = .1; p[I.thighR + 2] = -.1; };
const POSES = {
  idle(p, t) { p[I.torso] = .015 + Math.sin(t * 1.6) * .012; p[I.armL + 2] = .07; p[I.armR + 2] = -.07; p[I.foreL] = p[I.foreR] = -.16; p[I.head + 1] = Math.sin(t * .43) * .22; },
  walk(p, t, ph) { const s = Math.sin(ph), c = Math.cos(ph); p[I.thighL] = -s * .52; p[I.thighR] = s * .52; p[I.shinL] = Math.max(0, c) * .78 + .06; p[I.shinR] = Math.max(0, -c) * .78 + .06; p[I.armL] = s * .46; p[I.armR] = -s * .46; p[I.foreL] = p[I.foreR] = -.3; p[I.torso] = .05; p[I.torso + 1] = s * .07; p[I.armL + 2] = .06; p[I.armR + 2] = -.06; },
  run(p, t, ph) { const s = Math.sin(ph), c = Math.cos(ph); p[I.thighL] = -s * .92 - .12; p[I.thighR] = s * .92 - .12; p[I.shinL] = Math.max(0, c) * 1.45 + .2; p[I.shinR] = Math.max(0, -c) * 1.45 + .2; p[I.armL] = s * .95; p[I.armR] = -s * .95; p[I.foreL] = p[I.foreR] = -1.45; p[I.torso] = .2; p[I.torso + 1] = s * .13; p[I.armL + 2] = .1; p[I.armR + 2] = -.1; },
  sit(p, t) { sit(p); p[I.armL] = p[I.armR] = -.62; p[I.foreL] = p[I.foreR] = -.5; p[I.head + 1] = Math.sin(t * .5) * .25; },
  type(p, t) { sit(p); p[I.torso] = .08; p[I.armL] = -.75 + Math.sin(t * 9) * .035; p[I.armR] = -.75 + Math.sin(t * 11 + 1) * .035; p[I.foreL] = -.85 + Math.sin(t * 13) * .05; p[I.foreR] = -.85 + Math.sin(t * 10) * .05; p[I.armL + 2] = -.1; p[I.armR + 2] = .1; p[I.head] = .08; },
  drive(p) { sit(p); p[I.armL] = p[I.armR] = -.95; p[I.foreL] = p[I.foreR] = -.42; },
  ride(p) { sit(p); p[I.thighL] = p[I.thighR] = -1.12; p[I.shinL] = p[I.shinR] = 1.25; p[I.thighL + 2] = .3; p[I.thighR + 2] = -.3; p[I.torso] = .22; p[I.armL] = p[I.armR] = -1.12; p[I.foreL] = p[I.foreR] = -.22; p[I.head] = -.16; p[I.armL + 2] = .16; p[I.armR + 2] = -.16; },
  wave(p, t) { POSES.idle(p, t); p[I.armR] = 0; p[I.armR + 2] = -2.72 + Math.sin(t * 9) * .2; p[I.foreR] = -.1; p[I.head + 1] = 0; },
  salute(p, t) { POSES.idle(p, t); p[I.armR] = -1.1; p[I.armR + 2] = -.75; p[I.foreR] = -2.1; p[I.head + 1] = 0; },
  climb(p, t) { const s = Math.sin(t * 3.4); p[I.armL] = -2.5 + s * .38; p[I.armR] = -2.5 - s * .38; p[I.foreL] = p[I.foreR] = -.5; p[I.thighL] = -1.15 + s * .42; p[I.thighR] = -1.15 - s * .42; p[I.shinL] = 1.35 - s * .35; p[I.shinR] = 1.35 + s * .35; p[I.thighL + 2] = .3; p[I.thighR + 2] = -.3; p[I.head] = -.4; },
  work(p, t) { POSES.idle(p, t); p[I.torso] = .3; p[I.armL] = -.9 + Math.sin(t * 4) * .16; p[I.armR] = -1.0 + Math.sin(t * 5) * .22; p[I.foreL] = p[I.foreR] = -.5; p[I.head] = .15; },
  eat(p, t) { sit(p); const k = Math.max(0, Math.sin(t * 1.6)); p[I.armR] = -.55 - k * .5; p[I.foreR] = -1.0 - k * 1.05; p[I.armL] = -.6; p[I.foreL] = -.7; },
  lie(p) { p[I.armL + 2] = .16; p[I.armR + 2] = -.16; },
  // body language
  talk(p, t) { POSES.idle(p, t); p[I.armR] = -.55 + Math.sin(t * 2.9) * .28; p[I.foreR] = -1.15 + Math.sin(t * 4.3) * .35; p[I.armR + 2] = -.2 + Math.sin(t * 2.1) * .12; p[I.armL] = -.25 + Math.sin(t * 2.3 + 2) * .16; p[I.foreL] = -.8 + Math.sin(t * 3.1 + 1) * .25; p[I.head] = Math.sin(t * 3.4) * .07; p[I.head + 1] = Math.sin(t * 1.3) * .12; },
  scold(p, t) { POSES.idle(p, t); p[I.torso] = .1; p[I.armR] = -1.35; p[I.armR + 2] = -.12; p[I.foreR] = -.75 + Math.sin(t * 11) * .2; p[I.armL + 2] = .75; p[I.armL] = .25; p[I.foreL] = -1.5; p[I.foreL + 2] = -.9; p[I.head] = .1 + Math.sin(t * 5) * .05; p[I.head + 1] = 0; },
  beg(p, t) { POSES.idle(p, t); p[I.torso] = .14; p[I.armL] = p[I.armR] = -.85 + Math.sin(t * 3) * .06; p[I.foreL] = p[I.foreR] = -.95; p[I.armL + 2] = -.12; p[I.armR + 2] = .12; p[I.head] = .08; p[I.head + 2] = Math.sin(t * 1.7) * .14; p[I.head + 1] = 0; },
  phone(p, t) { POSES.idle(p, t); p[I.armR] = -.7; p[I.armR + 2] = .18; p[I.foreR] = -1.5 + Math.sin(t * 6) * .03; p[I.armL] = -.6; p[I.armL + 2] = -.2; p[I.foreL] = -1.45; p[I.head] = .42; p[I.head + 1] = Math.sin(t * .3) * .06; },
  stop(p, t) { POSES.idle(p, t); p[I.armR] = -1.5; p[I.armR + 2] = -.05; p[I.foreR] = -.12 + Math.sin(t * 5) * .06; p[I.head + 1] = 0; },
  cheer(p, t) { POSES.idle(p, t); const s = Math.sin(t * 9); p[I.armL + 2] = 2.6 + s * .18; p[I.armR + 2] = -2.6 - s * .18; p[I.foreL] = p[I.foreR] = -.15; p[I.shinL] = p[I.shinR] = Math.max(0, s) * .3; p[I.thighL] = p[I.thighR] = -Math.max(0, s) * .15; },
  hips(p, t) { POSES.idle(p, t); for (const [a, f, s] of [[I.armL, I.foreL, 1], [I.armR, I.foreR, -1]]) { p[a + 2] = s * .72; p[a] = .22; p[f] = -1.45; p[f + 2] = s * -.9; } },
  held(p, t) { POSES.idle(p, t); p[I.armL] = p[I.armR] = .55; p[I.foreL] = p[I.foreR] = -.5; p[I.foreL + 2] = -.6; p[I.foreR + 2] = .6; p[I.head] = .32; p[I.head + 1] = 0; },
  // used in the cutscenes and by the guards
  asleep(p, t) { sit(p); const b = Math.sin(t * 1.3) * .012; p[I.torso] = .86 + b; p[I.head] = .42; p[I.head + 1] = .5; p[I.head + 2] = .12; p[I.armL] = -2.28 - b; p[I.armR] = -2.28 - b; p[I.armL + 2] = -.1; p[I.armR + 2] = .1; p[I.foreL] = -.25; p[I.foreR] = -.25; p[I.foreL + 1] = -1.15; p[I.foreR + 1] = 1.15; },
  nod(p, t) { sit(p); const k = Math.max(0, Math.sin(t * .9)); p[I.torso] = .1 + k * .16; p[I.head] = .2 + k * .5; p[I.head + 2] = .1; p[I.armL] = p[I.armR] = -.72; p[I.foreL] = p[I.foreR] = -.8; p[I.armL + 2] = -.1; p[I.armR + 2] = .1; },
  shock(p, t) { sit(p); p[I.torso] = -.16; p[I.head] = -.12; p[I.armL] = p[I.armR] = -1.25 + Math.sin(t * 22) * .05; p[I.foreL] = p[I.foreR] = -1.5; p[I.armL + 2] = .55; p[I.armR + 2] = -.55; },
  win(p, t) { sit(p); const s = Math.sin(t * 9) * .15; p[I.armL + 2] = 2.55 + s; p[I.armR + 2] = -2.55 - s; p[I.foreL] = p[I.foreR] = -.2; p[I.head] = -.14; },
  droop(p, t) { sit(p); p[I.torso] = .3; p[I.head] = .34 + Math.sin(t * 1.4) * .04; p[I.armL] = p[I.armR] = -.62; p[I.foreL] = p[I.foreR] = -.42; p[I.armL + 2] = -.06; p[I.armR + 2] = .06; },
  grab(p) { p[I.torso] = .5; p[I.armL] = p[I.armR] = -1.25; p[I.foreL] = p[I.foreR] = -.35; p[I.head] = -.1; p[I.shinL] = p[I.shinR] = .12; p[I.thighL] = p[I.thighR] = -.12; },
  fling(p, t) { p[I.torso] = -.2; p[I.armL] = p[I.armR] = -2.75 + Math.sin(t * 8) * .06; p[I.armL + 2] = .42; p[I.armR + 2] = -.42; p[I.foreL] = p[I.foreR] = -.12; p[I.head] = -.26; p[I.thighL + 2] = .12; p[I.thighR + 2] = -.12; },
  duck(p, t) { p[I.torso] = .42; p[I.armL] = p[I.armR] = -2.35; p[I.foreL] = p[I.foreR] = -1.35; p[I.armL + 2] = .22; p[I.armR + 2] = -.22; p[I.head] = .35; p[I.thighL] = p[I.thighR] = -.42 + Math.sin(t * 20) * .02; p[I.shinL] = p[I.shinR] = .8; },
  read(p, t) { sit(p); p[I.torso] = -.1; p[I.armL] = p[I.armR] = -.95; p[I.armL + 2] = .2; p[I.armR + 2] = -.2; p[I.foreL] = p[I.foreR] = -.78 + Math.sin(t * .8) * .02; p[I.head] = .16; p[I.head + 1] = Math.sin(t * .55) * .16; },
  serve(p, t) { POSES.idle(p, t); p[I.armR] = -.75; p[I.foreR] = -.95; p[I.armR + 2] = .08; p[I.head + 1] = 0; },
  carry(p, t, ph) { POSES.walk(p, t, ph); p[I.armR] = -.75; p[I.foreR] = -.95; p[I.armR + 2] = .08; },
  namaste(p, t) { POSES.idle(p, t); p[I.torso] = .13; p[I.head] = .16; p[I.head + 1] = 0; p[I.armL] = p[I.armR] = -.62; p[I.armL + 2] = .1; p[I.armR + 2] = -.1; p[I.foreL] = p[I.foreR] = -1.72; p[I.foreL + 2] = -.62; p[I.foreR + 2] = .62; },
  chat(p, t) { sit(p); p[I.armR] = -.7 + Math.sin(t * 2.9) * .2; p[I.foreR] = -1.1 + Math.sin(t * 4.1) * .3; p[I.armL] = -.6; p[I.foreL] = -.5; p[I.head] = Math.sin(t * 3.4) * .06; }
};
POSES.phone2 = (p, t) => { sit(p); p[I.armL] = p[I.armR] = -.72; p[I.armR + 2] = .16; p[I.armL + 2] = -.16; p[I.foreL] = -1.25; p[I.foreR] = -1.3 + Math.sin(t * 6) * .03; p[I.head] = .34; };
export const SEATED = new Set(['asleep', 'nod', 'shock', 'win', 'droop', 'read', 'phone2', 'sit', 'type', 'drive', 'ride', 'eat', 'chat']);
const tmp = new Float32Array(33);
export function pose(r, name, t, ph, dt) {
  tmp.set(Z); (POSES[name] || POSES.idle)(tmp, t, ph); const k = 1 - Math.exp(-dt * (name === 'run' ? 18 : 12)), c = r.cur;
  for (let i = 0; i < 11; i++) { const j = i * 3; c[j] += (tmp[j] - c[j]) * k; c[j + 1] += (tmp[j + 1] - c[j + 1]) * k; c[j + 2] += (tmp[j + 2] - c[j + 2]) * k; r.list[i].rotation.set(c[j], c[j + 1], c[j + 2]); }
  const bob = name === 'walk' ? Math.abs(Math.sin(ph)) * .025 - .02 : name === 'run' ? Math.abs(Math.sin(ph)) * .07 - .04 : name === 'cheer' ? Math.max(0, Math.sin(t * 9)) * .07 : 0, sink = SEATED.has(name) ? -.46 : bob; r.sink += (sink - r.sink) * k; r.b.hips.position.y = .93 + r.sink;
}

export const LOOKS = {
  rich: { top: '#fbfaf5', bottom: '#fbf8ee', mundu: 1, trim: '#c79a2e', full: 1, watch: 1, gold: 1, skin: '#a87350', style: 'side', belly: .018 },
  average: { top: '#d4342c', bottom: '#2c3f63', skin: '#8f5e40', must: 0, shoe: '#e6e3dc', style: 'curly', print: '#f6c21c' },
  poor: { top: '#8fb4cf', bottom: '#4a4f5a', full: 1, skin: '#7a4e33', belt: '#241a14', badge: '#f4f0e8', style: 'neat' },
  father: { top: '#8a6a4c', bottom: '#6b4f8a', mundu: 1, skin: '#6e452d', hair: '#5a5652', beard: 1, trim: '#d9c08a' },
  mother: { top: '#2f7d6b', bottom: '#8c2f4a', mundu: 1, female: 1, bun: 1, gold: 1, pallu: '#a83a58', trim: '#e0b84a', skin: '#8a5a3c' },
  wife: { top: '#b3164a', bottom: '#f3ead2', mundu: 1, female: 1, bun: 1, gold: 1, pallu: '#f3ead2', trim: '#d9a21e', skin: '#ad7a56' },
  son: { top: '#1f8ac0', bottom: '#6b4a2a', skin: '#a87350', must: 0, stripe: '#ffd23c', shoe: '#c8202c', style: 'neat' },
  daughter: { top: '#f0a81c', bottom: '#d4245c', skin: '#ad7a56', female: 1, plait: 1, mundu: 1, trim: '#ffe27a' },
  manager: { skin: '#8d5e40', top: '#f4f0e8', bottom: '#1f2a3c', full: 1, belt: '#111111', watch: 1, belly: .03, style: 'neat', hair: '#3a3632' },
  guard: { top: '#5b6f86', bottom: '#27303e', cap: '#27303e', belt: '#111111', badge: '#d9b23c', skin: '#7f5237' },
  police: { top: '#a98b56', bottom: '#94783f', cap: '#6a5230', belt: '#3a2616', badge: '#d8d8d8' },
  // the three friends as schoolboys, for the intro
  kidPoor: { top: '#f4f0e8', bottom: '#24447a', skin: '#7a4e33', must: 0, style: 'neat', shoe: '#5a3d26' }, kidAverage: { top: '#f4f0e8', bottom: '#24447a', skin: '#8f5e40', must: 0, style: 'curly', shoe: '#5a3d26' }, kidRich: { top: '#f4f0e8', bottom: '#24447a', skin: '#a87350', must: 0, style: 'side', shoe: '#1a1a1a', watch: 1 }
};
const TOPS = ['#c9695a', '#4f7d5a', '#d9b24a', '#5a7fa8', '#e4e0d4', '#7da0b8', '#a0522d', '#6d4c7d', '#d98c5f', '#3c6e71'], BOT = ['#2f3440', '#4a5260', '#5a4a3a', '#38414e', '#1f2a3c'], SK = ['#7f5237', '#8d5e40', '#a06f4e', '#6e452d'], SAREE = ['#a8324a', '#c98a1e', '#2f6d8c', '#6a3a7d', '#2f7d4a'];
let n = 0;
export function randomLook() {
  n++; const p = (a, k) => a[(n * k + (n >> 2)) % a.length], skin = p(SK, 3);
  if (n % 5 === 1 || n % 5 === 3) return { female: 1, bun: n % 2, plait: n % 4 === 0, gold: n % 3 === 0, skin, top: p(SAREE, 3), bottom: p(SAREE, 2), mundu: 1, pallu: p(SAREE, 2), trim: '#e0b84a' };
  if (n % 5 === 2) return { skin, top: p(TOPS, 3), bottom: '#f3eedf', mundu: 1, trim: p(['#c79a2e', '#2f6d4a', '#8c2f2f'], 1) };
  return { skin, top: p(TOPS, 7), bottom: p(BOT, 3), full: n % 3 === 0, must: n % 2, badge: n % 4 === 0 ? '#f4f0e8' : undefined, style: ['side', 'curly', 'neat'][n % 3], stripe: n % 7 === 0 ? '#f4f0e8' : undefined, beard: n % 6 === 0 };
}
