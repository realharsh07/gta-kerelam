// Jointed low-poly people. One mesh and one draw call each, eleven bones, posed by code.
import * as THREE from 'three';
import { M, kit, tint, v3 } from './kit.js';

// name, rest position, parent. People face +z, their right hand is at -x.
const BONES = [['hips', 0, .93, 0, -1], ['torso', 0, 1.0, 0, 0], ['head', 0, 1.49, 0, 1], ['armL', .2, 1.41, 0, 1], ['foreL', .225, 1.15, 0, 3], ['armR', -.2, 1.41, 0, 1], ['foreR', -.225, 1.15, 0, 5], ['thighL', .095, .92, 0, 0], ['shinL', .095, .49, 0, 7], ['thighR', -.095, .92, 0, 0], ['shinR', -.095, .49, 0, 9]];
const cache = new Map();

function build(o) {
  const { skin = '#8a5a3c', hair = '#14100d', top = '#e9e4d6', bottom = '#33363d', mundu, trim, full, cap, female, bun, must = !female, bald, shoe = '#2a211b', watch, belt, pallu, badge } = o;
  const c = x => tint(M.body, x), S = c(skin), T = c(top), B = c(bottom), H = c(hair), K = BONES.map(() => kit()), dk = c('#120d0a'), wh = c('#f4f0e8');
  const [hips, torso, head, aL, fL, aR, fR, tL, sL, tR, sR] = K;
  hips.loft(B, [[.8, .15, .115], [.92, .165, .12], [1.02, .155, .112]], 10); if (belt) hips.loft(c(belt), [[.95, .171, .128], [1.0, .174, .13]], 10);
  torso.loft(T, female ? [[.98, .15, .108], [1.1, .135, .1], [1.24, .165, .128], [1.34, .172, .12], [1.42, .165, .095], [1.47, .11, .075], [1.5, .055, .055]] : [[.96, .165, .12], [1.1, .16, .115], [1.24, .182, .122], [1.36, .196, .118], [1.43, .182, .1], [1.48, .115, .078], [1.505, .058, .058]], 12);
  if (!female) { torso.box(T, .05, .4, .012, 0, 1.02, .113); for (let i = 0; i < 4; i++) torso.ball(c('#d8d2c2'), .008, 0, 1.08 + i * .1, .124, 1, 1, .5, 5); }
  if (pallu) { torso.loft(c(pallu), [[.97, .168, .122], [1.12, .15, .114], [1.2, .15, .12]], 12); torso.rod(c(pallu), v3(-.12, 1.02, .11), v3(.14, 1.44, .06), .075, .06, 6); torso.rod(c(pallu), v3(.14, 1.46, -.02), v3(.1, .85, -.15), .06, .075, 6); }
  if (badge) torso.box(c(badge), .05, .035, .012, .09, 1.3, .125);
  head.loft(S, [[1.46, .05, .052], [1.56, .047, .05]], 8); head.ball(S, .1, 0, 1.645, .008, .88, 1.18, .98, 12);
  for (const s of [-1, 1]) { head.ball(wh, .0165, s * .036, 1.658, .092, 1.15, .8, .5, 7); head.ball(dk, .0095, s * .036, 1.657, .1, 1, 1, .5, 6); head.box(H, .036, .008, .014, s * .037, 1.686, .092, 0, 0, s * -.1); head.ball(S, .02, s * .09, 1.645, .005, .5, 1.2, 1, 6); }
  head.ball(S, .016, 0, 1.63, .106, .85, 1.3, 1, 6); head.box(c(female ? '#8c3a34' : '#6a3a2c'), .042, .009, .012, 0, 1.592, .094); if (must) head.box(H, .062, .015, .02, 0, 1.606, .096);
  if (!bald) { head.ball(H, .106, 0, 1.688, -.022, .93, 1.0, .98, 12); head.ball(H, .06, 0, 1.735, .045, 1.25, .55, .8, 8); } if (female) { bun ? head.ball(H, .055, 0, 1.63, -.13, 1.1, 1, 1, 8) : head.loft(H, [[1.28, .05, .03, 0, -.11], [1.5, .075, .04, 0, -.095], [1.66, .085, .05, 0, -.06]], 8); head.ball(c('#a3161a'), .006, 0, 1.69, .102, 1, 1, .5, 5); }
  if (cap) { head.loft(c(cap), [[1.7, .1, .108, 0, -.005], [1.755, .118, .126, 0, -.005], [1.78, .1, .108], [1.782, 0, 0]], 12); head.box(dk, .15, .012, .08, 0, 1.7, .118); }
  for (const [a, f, s] of [[aL, fL, 1], [aR, fR, -1]]) {
    a.ball(T, .057, s * .186, 1.402, 0, 1, 1, 1, 8); a.rod(T, v3(s * .2, 1.4, 0), v3(s * .225, 1.15, 0), .055, full ? .043 : .052, 8);
    f.rod(full ? T : S, v3(s * .225, 1.16, 0), v3(s * .235, .945, 0), full ? .043 : .036, full ? .036 : .029, 8); f.ball(S, .04, s * .237, .9, .008, .62, 1.25, .95, 8); f.rod(S, v3(s * .22, .92, .02), v3(s * .205, .88, .035), .012, .01, 5);
    if (watch && s > 0) f.cyl(c('#c9a23c'), .037, .037, .026, s * .234, .945, 0, 10);
  }
  for (const [t, h, s] of [[tL, sL, 1], [tR, sR, -1]]) {
    if (mundu) { t.loft(B, [[.46, .135, .135, s * .075], [.7, .125, .135, s * .06], [.95, .1, .12, s * .06]], 10); h.loft(B, [[.13, .125, .125, s * .08], [.3, .13, .13, s * .078], [.52, .13, .132, s * .075]], 10); if (trim) h.loft(c(trim), [[.125, .128, .128, s * .08], [.165, .13, .13, s * .08]], 10); h.rod(S, v3(s * .09, .16, 0), v3(s * .09, .05, 0), .035, .032, 7); }
    else { t.loft(B, [[.46, .068, .074, s * .095], [.7, .082, .092, s * .092], [.95, .09, .108, s * .085]], 9); h.loft(B, [[.07, .056, .062, s * .095], [.3, .06, .068, s * .095], [.51, .068, .074, s * .095]], 9); }
    h.box(mundu ? c('#5a3d26') : c(shoe), .085, .06, .24, s * .095, 0, .045); if (mundu) h.box(S, .07, .035, .19, s * .095, .05, .045);
  }
  const all = K.map((k, i) => { const g = k.geo(), n = g.attributes.position.count, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4); for (let j = 0; j < n; j++) { si[j * 4] = i; sw[j * 4] = 1; } g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); return g; });
  return merge(all);
}
function merge(gs) {
  const o = new THREE.BufferGeometry(); for (const n of ['position', 'normal', 'uv', 'color', 'skinIndex', 'skinWeight']) { const a = gs.map(g => g.attributes[n]), len = a.reduce((s, q) => s + q.array.length, 0), arr = new a[0].array.constructor(len); let p = 0; for (const q of a) { arr.set(q.array, p); p += q.array.length; } o.setAttribute(n, new THREE.BufferAttribute(arr, a[0].itemSize)); }
  o.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .9, 0), 1.6); return o;
}

const blobG = new THREE.PlaneGeometry(1.1, 1.1).rotateX(-Math.PI / 2);
export function makePerson(o) {
  const k = JSON.stringify(o); if (!cache.has(k)) cache.set(k, build(o));
  const bones = BONES.map(([, x, y, z, p]) => { const b = new THREE.Bone(), q = p < 0 ? [0, 0, 0] : BONES[p].slice(1, 4); b.position.set(x - q[0], y - q[1], z - q[2]); return b; });
  BONES.forEach(([, , , , p], i) => p >= 0 && bones[p].add(bones[i]));
  const m = new THREE.SkinnedMesh(cache.get(k), M.body); m.add(bones[0]); m.updateMatrixWorld(true); m.bind(new THREE.Skeleton(bones)); m.castShadow = true; m.receiveShadow = true;
  m.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .9, 0), 1.6);
  const blob = new THREE.Mesh(blobG, M.ao); blob.position.y = .035; blob.renderOrder = 2; m.add(blob);
  const r = { mesh: m, blob, b: {}, cur: new Float32Array(33), sink: 0 }; BONES.forEach(([n], i) => r.b[n] = bones[i]); r.list = bones; return r;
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
  lie(p) { p[I.armL + 2] = .16; p[I.armR + 2] = -.16; }
};
export const SEATED = new Set(['sit', 'type', 'drive', 'ride', 'eat']);
const tmp = new Float32Array(33);
export function pose(r, name, t, ph, dt) {
  tmp.set(Z); (POSES[name] || POSES.idle)(tmp, t, ph); const k = 1 - Math.exp(-dt * (name === 'run' ? 18 : 12)), c = r.cur;
  for (let i = 0; i < 11; i++) { const j = i * 3; c[j] += (tmp[j] - c[j]) * k; c[j + 1] += (tmp[j + 1] - c[j + 1]) * k; c[j + 2] += (tmp[j + 2] - c[j + 2]) * k; r.list[i].rotation.set(c[j], c[j + 1], c[j + 2]); }
  const bob = name === 'walk' ? Math.abs(Math.sin(ph)) * .025 - .02 : name === 'run' ? Math.abs(Math.sin(ph)) * .07 - .04 : 0, sink = SEATED.has(name) ? -.46 : bob; r.sink += (sink - r.sink) * k; r.b.hips.position.y = .93 + r.sink;
}

export const LOOKS = {
  rich: { top: '#fbfaf5', bottom: '#fbf8ee', mundu: 1, trim: '#c79a2e', full: 1, watch: 1, skin: '#a87350' },
  average: { top: '#c8372f', bottom: '#2c3f63', skin: '#8f5e40', must: 0, shoe: '#e6e3dc' },
  poor: { top: '#8fb4cf', bottom: '#4a4f5a', full: 1, skin: '#7a4e33', belt: '#241a14', badge: '#f4f0e8' },
  father: { top: '#8a6a4c', bottom: '#6b4f8a', mundu: 1, skin: '#6e452d', hair: '#4a4642', cap: '#d9c08a' },
  mother: { top: '#2f7d6b', bottom: '#8c2f4a', mundu: 1, female: 1, bun: 1, pallu: '#a83a58', trim: '#e0b84a' },
  guard: { top: '#5b6f86', bottom: '#27303e', cap: '#27303e', belt: '#111111', badge: '#d9b23c', skin: '#7f5237' },
  police: { top: '#a98b56', bottom: '#94783f', cap: '#6a5230', belt: '#3a2616', badge: '#d8d8d8' }
};
const TOPS = ['#c9695a', '#4f7d5a', '#d9b24a', '#5a7fa8', '#e4e0d4', '#7da0b8', '#a0522d', '#6d4c7d', '#d98c5f', '#3c6e71'], BOT = ['#2f3440', '#4a5260', '#5a4a3a', '#38414e', '#1f2a3c'], SK = ['#7f5237', '#8d5e40', '#a06f4e', '#6e452d'], SAREE = ['#a8324a', '#c98a1e', '#2f6d8c', '#6a3a7d', '#2f7d4a'];
let n = 0;
export function randomLook() {
  n++; const p = (a, k) => a[(n * k + (n >> 2)) % a.length], skin = p(SK, 3);
  if (n % 5 === 1 || n % 5 === 3) return { female: 1, bun: n % 2, skin, top: p(SAREE, 3), bottom: p(SAREE, 2), mundu: 1, pallu: p(SAREE, 2), trim: '#e0b84a' };
  if (n % 5 === 2) return { skin, top: p(TOPS, 3), bottom: '#f3eedf', mundu: 1, trim: p(['#c79a2e', '#2f6d4a', '#8c2f2f'], 1) };
  return { skin, top: p(TOPS, 7), bottom: p(BOT, 3), full: n % 3 === 0, must: n % 2, badge: n % 4 === 0 ? '#f4f0e8' : undefined };
}
