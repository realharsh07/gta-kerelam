// Road network, traffic lights, traffic that obeys them, and autos you can hail.
import * as THREE from 'three';
import * as V from './vehicles.js';
import { ARMS, W, setSignal, rnd, rr } from './world.js';
import { G, clamp, lerp, dist, floorAt } from './core.js';
import { makePerson, pose, randomLook } from './people.js';

// ------------------------------------------------------------------ vehicles, shared by traffic, parked cars, the player and the police
// size: half length, half width; seat: where a person sits [x, y, z]; body: 1 = hidden inside
const KIND = {
  auto: { make: () => V.auto({ driver: false }), L: 1.3, Wd: .66, seat: [.3, .16, 0], pose: 'drive', max: 12.5, acc: 3.2, turn: .62, name: 'auto-rickshaw', back: [-.62, .25, .28], base: 1.9 },
  car: { make: o => V.car({ paint: o.paint, suv: false }), L: 2.32, Wd: .95, hide: 1, max: 21, acc: 6.2, turn: .56, name: 'car', base: 2.7 },
  suv: { make: o => V.car({ paint: o.paint, suv: true }), L: 2.35, Wd: .96, hide: 1, max: 23, acc: 6.8, turn: .54, name: 'luxury car', base: 2.8 },
  bike: { make: o => V.bike({ paint: o.paint }), L: 1.0, Wd: .38, seat: [-.4, .42, 0], pose: 'ride', max: 22, acc: 7.5, turn: .6, name: 'motorcycle', base: 1.35, lean: 1 },
  scooter: { make: () => V.scooter(), L: .9, Wd: .36, seat: [-.42, .36, 0], pose: 'drive', max: 15, acc: 4.5, turn: .62, name: 'scooter', base: 1.2, lean: 1 },
  jeep: { make: () => V.jeep(), L: 2.15, Wd: .95, hide: 1, max: 20, acc: 6, turn: .56, name: 'police jeep', base: 2.5 },
  bus: { make: () => V.bus(), L: 5.45, Wd: 1.28, hide: 1, max: 9.5, acc: 1.6, turn: .4, name: 'bus', base: 6.4, fixed: 1 }
};
let scene;
export function vehicle(kind, x, z, a, o = {}) {
  const K = KIND[kind], v = { kind, K, x, z, a, y: 0, v: 0, st: 0, owner: null, home: [x, z, a], ...o }; v.mesh = K.make(o); v.mesh.position.set(x, 0, z); v.mesh.rotation.y = a; scene.add(v.mesh); G.vehicles.push(v);
  if (o.driver) seatDriver(v, o.driver); return v;
}
export function seatDriver(v, look, at = v.K.seat) { if (v.K.hide) return; const r = makePerson(look); r.blob.visible = false; for (let i = 0; i < 40; i++) pose(r, v.K.pose, 0, 0, .1); r.mesh.position.set(...at); r.mesh.rotation.y = Math.PI / 2; v.mesh.add(r.mesh); v.rig = r; return r; }
export const nose = (v, d, w = 0) => [v.x + Math.cos(v.a) * d + Math.sin(v.a) * w, v.z - Math.sin(v.a) * d + Math.cos(v.a) * w]; // w > 0 is the right side
export function place(v) { v.mesh.position.set(v.x, v.y + .035, v.z); v.mesh.rotation.set(v.lean || 0, v.a, v.pitch || 0, 'YXZ'); }

// ------------------------------------------------------------------ lanes
const SIDE = 2.35, H = 1.88, J = 11.6, arm = {}, turn = {}, left = d => [d[1], -d[0]];
function track(pts, o) { // even spacing of 0.5 m along the curve
  const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], 0, p[1])), false, 'centripetal'), n = Math.ceil(c.getLength() / .5); c.arcLengthDivisions = n * 4; const q = c.getSpacedPoints(n); return { ...o, q, n, len: c.getLength(), step: c.getLength() / n };
}
function lanes() {
  for (const [k, { d, L }] of Object.entries(ARMS)) { const l = left(d), P = (u, w) => [d[0] * u + l[0] * w, d[1] * u + l[1] * w], r = 5.7, pts = [P(J, H), P(J + 12, H), P(L - 24, H), P(L - 11, H), P(L - 6.6, 3.1)]; for (const g of [128, 96, 64, 32, 0, -32, -64, -96, -128]) pts.push(P(L + Math.cos(g * Math.PI / 180) * r, Math.sin(g * Math.PI / 180) * r)); pts.push(P(L - 6.6, -3.1), P(L - 11, -H), P(L - 24, -H), P(J + 12, -H), P(J, -H)); arm[k] = track(pts, { arm: k, circ: [L - 16, 0] }); arm[k].bend = [arm[k].len / 2 - 21, arm[k].len / 2 + 19]; }
  for (const a in ARMS) for (const b in ARMS) if (a !== b) { const da = ARMS[a].d, db = ARMS[b].d, la = left(da), lb = left(db), p0 = [da[0] * J - la[0] * H, da[1] * J - la[1] * H], p1 = [db[0] * J + lb[0] * H, db[1] * J + lb[1] * H], opp = da[0] === -db[0] && da[1] === -db[1], h = opp ? 7 : dist({ x: p0[0], z: p0[1] }, { x: p1[0], z: p1[1] }) * (lb[0] === -da[0] && lb[1] === -da[1] || Math.hypot(p0[0] - p1[0], p0[1] - p1[1]) > 15 ? .42 : .5), c0 = [p0[0] - da[0] * h, p0[1] - da[1] * h], c1 = [p1[0] - db[0] * h, p1[1] - db[1] * h], pts = []; for (let i = 0; i <= 10; i++) { const t = i / 10, m = 1 - t; pts.push([0, 1].map(j => m * m * m * p0[j] + 3 * m * m * t * c0[j] + 3 * m * t * t * c1[j] + t * t * t * p1[j])); } turn[a + b] = track(pts, { from: a, to: b, turn: true, straight: opp }); }
}
const at = (p, s, o) => { const f = clamp(s / p.step, 0, p.n - .001), i = Math.floor(f), t = f - i, a = p.q[i], b = p.q[i + 1]; o.x = lerp(a.x, b.x, t); o.z = lerp(a.z, b.z, t); const L = Math.hypot(b.x - a.x, b.z - a.z) || 1; o.tx = (b.x - a.x) / L; o.tz = (b.z - a.z) / L; return o; };
// the kerb point of the road nearest to a place
export function kerb(x, z) { let best = null; for (const k in arm) { const p = arm[k]; for (let i = 12; i < p.n - 24; i++) { const d = (p.q[i].x - x) ** 2 + (p.q[i].z - z) ** 2; if (!best || d < best.d) best = { d, arm: k, s: i * p.step }; } } best.d = Math.sqrt(best.d); return best; }

// ------------------------------------------------------------------ lights: each road gets its own green, then everyone waits for people on foot
const ORDER = ['E', 'N', 'W', 'S'], GREEN = 8, YEL = 2, RED = 1.2, WALK = 8, CYCLE = 4 * (GREEN + YEL + RED) + WALK; export const sig = { t: 0, walk: false, state: {} };
// a road with nobody waiting is skipped, so no one sits at a red light for an empty road
const wanted = k => { const { d, L } = ARMS[k], w = arm[k]; for (const v of G.vehicles) { if (v.gone) continue; if (v.ai) { if (v.ai.job?.type !== 'stand' && v.ai.path === w && w.len - v.ai.s < 42) return true; } else if (v.drv) { const u = v.x * d[0] + v.z * d[1], q = Math.abs(v.x * d[1] - v.z * d[0]); if (u > 6 && u < Math.min(L, 45) && q < 6) return true; } } return false; };
let was = -1;
function lights(dt) { sig.t = (sig.t + dt) % CYCLE; const seg = GREEN + YEL + RED; for (let n = 0; n < 4; n++) { const i = Math.floor(sig.t / seg); if (i === was) break; if (i > 3 || wanted(ORDER[i])) { was = i; break; } sig.t = (i + 1) * seg; } const i = Math.floor(sig.t / seg), r = sig.t - i * seg; sig.walk = i > 3 && sig.t - 4 * seg < WALK - 2.5; ORDER.forEach((k, j) => { const c = j === i ? r < GREEN ? 'G' : r < GREEN + YEL ? 'Y' : 'R' : 'R'; sig.state[k] = c; setSignal(k, c); }); }

// ------------------------------------------------------------------ set up
export function setupTraffic(sc) {
  scene = sc; lanes(); const put = (kind, a, f, o = {}) => { const v = vehicle(kind, 0, 0, 0, o); v.ai = { path: arm[a], s: arm[a].len * f, off: 0, offT: 0, route: [], block: 0, vmax: v.K.max * rr(.62, .72), honk: 0 }; v.ai.next = pick(v); v.owner = 'other'; return v; }, drv = { top: '#b59a63', bottom: '#5c5546', skin: '#7f5237' };
  put('auto', 'E', .2, { driver: drv }); put('car', 'E', .66, { paint: '#e8e8e4' }); put('auto', 'W', .24, { driver: { ...drv, skin: '#6e452d', bald: 1 } }); put('auto', 'S', .3, { driver: { ...drv, skin: '#8d5e40' } }); put('bus', 'W', .62); put('bike', 'N', .3, { paint: '#7c1a20', driver: randomLook() }); put('auto', 'N', .72, { driver: drv }); put('car', 'W', .84, { paint: '#28507a' }); put('car', 'S', .7, { paint: '#a9adb1' }); put('scooter', 'E', .42, { driver: randomLook() });
  // an auto resting at the stand near the junction
  const st = { arm: 'E', s: arm.E.len - 4.6 }, s = put('auto', st.arm, 0, { driver: { ...drv, top: '#a98f58' } }); Object.assign(s.ai, { s: st.s, off: SIDE, offT: SIDE, job: { type: 'stand' }, next: pick(s) });
  // parked
  const R = W.homes.rich, P = (h, x, z) => W.homes[h].W(x, z), up = -Math.PI / 2, own = { owner: 'rich' }; vehicle('suv', ...P('rich', 15.5, 14), up, { ...own, paint: '#0d0e10' }); vehicle('suv', ...P('rich', 20.5, 14), up, { ...own, paint: '#f2f1ec' }); vehicle('car', ...P('rich', 25.5, 14), up, { ...own, paint: '#8c1118' }); vehicle('car', ...P('rich', 5.4, 17.6), up + .35, { ...own, paint: '#123a5c' }); vehicle('bike', ...P('rich', -5.6, 15), up, { ...own, paint: '#1b1d20' }); vehicle('bike', ...P('rich', -7, 15), up, { ...own, paint: '#8c1118' });
  vehicle('scooter', ...P('average', 1.4, 7.4), 2.6, { owner: 'average' }); vehicle('scooter', ...P('poor', 1.6, 6.4), -1, { owner: 'poor', make: 1 }); vehicle('auto', ...P('work', -5.6, 8.4), up, { owner: 'free' }); vehicle('bike', ...P('work', 1.4, 7.6), up - .3, { owner: 'free', paint: '#1d4f8a' }); vehicle('car', ...P('work', -5.2, -.4), up, { owner: 'other', paint: '#c9b23a' });
  vehicle('car', -46, -12, up, { owner: 'other', paint: '#5b6f5a' }); vehicle('car', -42.6, -12, up, { owner: 'other', paint: '#d8d4c8' }); vehicle('car', 11.2, -44, 0, { owner: 'other', paint: '#7c1a20' }); vehicle('bike', 11.4, -58.6, Math.PI, { owner: 'other', paint: '#2f5a3c' }); vehicle('jeep', 27.5, -11.5, up + .3, { owner: 'police' });
  G.jeep = vehicle('jeep', 11.8, -12.6, up - .25, { owner: 'police' }); for (const v of G.vehicles) { v.home = [v.x, v.z, v.a]; if (v.ai) follow(v); place(v); } void R;
}
const SHUT = { N: 'S', S: 'N', E: 'W', W: 'E' };
function pick(v) { const p = v.ai.path; if (p.turn) return arm[p.to]; if (v.ai.route.length) return turn[p.arm + v.ai.route[0]]; const o = Object.keys(ARMS).filter(k => k !== p.arm), b = rnd() < .5 ? SHUT[p.arm] : o[Math.floor(rnd() * 3)]; return turn[p.arm + b]; }
const Q = {}, Q2 = {};
function follow(v) { const A = v.ai; at(A.path, A.s, Q); const l = left([Q.tx, Q.tz]); v.x = Q.x + l[0] * A.off; v.z = Q.z + l[1] * A.off; const h = v.K.base * .5; at(A.path, A.s + h > A.path.len ? A.path.len : A.s + h, Q2); const want = Math.atan2(-Q.tz, Q.tx); v.a = want + (v.v > .2 ? clamp((A.offT - A.off) * .16, -.3, .3) : 0); }

// ------------------------------------------------------------------ driving
const obs = [];
function gather(P) { obs.length = 0; for (const v of G.vehicles) { if (v.gone) continue; const n = v.K.L > 3 ? 4 : v.K.L > 1.5 ? 2 : 1; for (let i = 0; i < n; i++) { const [x, z] = nose(v, n === 1 ? 0 : lerp(-v.K.L + v.K.Wd, v.K.L - v.K.Wd, i / (n - 1))); obs.push({ x, z, r: v.K.Wd + .05, v }); } } if (P.mode === 'foot') obs.push({ x: P.x, z: P.z, r: .55, who: 1 }); for (const n of G.npcs) if (n.out && n.on) obs.push({ x: n.x, z: n.z, r: .5, who: 1 }); }
function ahead(A, d, o) { let p = A.path, s = A.s + d; if (s > p.len) { s -= p.len; p = A.next; if (s > p.len) s = p.len; } at(p, s, o); const l = left([o.tx, o.tz]); o.x += l[0] * A.offT; o.z += l[1] * A.offT; return o; }
function drive(v, dt, P) {
  const A = v.ai, p = A.path, K = v.K; let gap = 90, max = A.vmax, hold = false; if (A.gone) return;
  if (A.job?.type === 'ride' || A.job?.type === 'pickup') max = K.max * .86; if (p.turn) max = Math.min(max, p.straight ? 9 : 5.4); else { if (A.s > p.bend[0] - 5 && A.s < p.bend[1]) max = Math.min(max, 5.2); if (p.len - A.s < 16) max = Math.min(max, 7); }
  // let a police jeep with its siren on go past
  if (W.alarm === G.jeep && G.jeep && !p.turn && !A.stop && Math.hypot(v.x - G.jeep.x, v.z - G.jeep.z) < 24) { A.sir = 1; A.offT = 1.8; max = Math.min(max, 3); } else if (A.sir) { A.sir = 0; if (!A.job && !A.stop) A.offT = 0; }
  const front = p.len - A.s - K.L; if (!p.turn && front > -1.2) { const c = sig.state[p.arm]; if (c === 'R' && front > -.6 || c === 'Y' && front > v.v * v.v / 9) { gap = front + 1.1; hold = front < 6; } }
  const due = A.stop && A.stop.arm === p.arm && !p.turn && !A.route.length;
  if (A.stop) { const d = due ? A.stop.s - A.s : 90; if (d < 90) { gap = Math.min(gap, Math.max(0, d) + 1.2); if (d < 14) A.offT = SIDE; } if (d < .5 && v.v < .4) { v.v = 0; A.stop = null; arrived(v); } }
  if (A.wait) { gap = 0; }
  const look = 4.5 + v.v * 1.25; let hit = null; for (let d = K.L + .5; d < K.L + look && d < gap + K.L; d += .9) { ahead(A, d, Q); for (const o of obs) if (o.v !== v && !(A.free > t0 && o.v) && (o.x - Q.x) ** 2 + (o.z - Q.z) ** 2 < (o.r + K.Wd - .12) ** 2) { hit = o; break; } if (hit) { gap = Math.min(gap, d - K.L - .2); break; } }
  // someone is already standing at the stop: pull up behind them and call that arrived
  if (due && A.stop && hit && v.v < .1 && A.stop.s - A.s < 12) { if ((A.near = (A.near || 0) + dt) > 1.2) { A.near = 0; v.v = 0; A.stop = null; arrived(v); } } else A.near = 0;
  // blocked by something that is not in a queue: hoot, then overtake on the right
  if (hit && v.v < .5 && !hold && !A.wait) { A.block += dt; if (A.block > 2.5 && t0 > A.honk) { A.honk = t0 + rr(3, 6); G.snd?.horn(v); } if (A.block > 12 && !hit.who && (hit.v?.ai || p.turn)) { A.free = t0 + 3.5; A.block = 0; } /* never let a jam last */ if (A.block > 8 && !hit.who && !hit.v?.ai && !p.turn) { A.offT = -3.3; A.back = t0 + 6; A.block = 0; } } else if (!hit) A.block = 0;
  if (A.back && t0 > A.back) { A.back = 0; if (!A.stop && !A.job) A.offT = 0; }
  const want = Math.min(max, Math.sqrt(2 * 3.1 * Math.max(0, gap - 1.2))); v.load = want > v.v + .3 ? 1 : 0; v.v = want > v.v ? Math.min(want, v.v + K.acc * .62 * dt) : Math.max(want, v.v - 8 * dt); if (v.v < .03) v.v = 0;
  A.s += v.v * dt; A.off += clamp(A.offT - A.off, -1, 1) * Math.min(1, dt * (.35 + v.v * .16) * (A.sir ? 2.5 : 1)) * (v.v > .1 || A.sir ? 1 : 0);
  if (A.s >= p.len) { A.s -= p.len; A.path = A.next; if (A.path.turn && A.route.length) A.route.shift(); A.next = null; A.next = pick(v); }
  follow(v); v.y = 0; if (K.lean) v.lean = 0; place(v);
}

// ------------------------------------------------------------------ autos for hire
const JUNC = 18;
function plan(A, k, s) { // distance and roads to take from here to a kerb point
  const p = A.path, v = 6, stop = 9; let d, r; if (p.turn) { d = p.len - A.s + s; r = p.to === k ? [] : null; if (!r) { d = p.len - A.s + arm[p.to].len + JUNC + s; r = [k]; } } else if (p.arm === k && s > A.s + stop) { d = s - A.s; r = []; } else if (p.arm !== k) { d = p.len - A.s + JUNC + s; r = [k]; } else { const b = k === 'N' ? 'S' : 'N'; d = p.len - A.s + JUNC + arm[b].len + JUNC + s; r = [b, k]; } return { d: d + v * 0, r };
}
function send(v, k, s) { const A = v.ai, q = plan(A, k, s); A.route = q.r; A.next = pick(v); A.stop = { arm: k, s }; A.wait = false; A.offT = 0; return q.d; }
export function hail(P) {
  const k = kerb(P.x, P.z); if (k.d > 11) return null; let best = null;
  for (const v of G.vehicles) if (v.kind === 'auto' && v.ai && !v.ai.gone && !v.ai.wait && (!v.ai.job || v.ai.job.type === 'stand')) { const d = plan(v.ai, k.arm, k.s).d; if (!best || d < best.d) best = { v, d }; }
  if (!best) return null; best.v.ai.job = { type: 'pickup', t: 0 }; best.v.ai.wait = false; send(best.v, k.arm, k.s); G.auto = best.v; return best;
}
export function release(v) { const A = v.ai; if (!A) return; A.job = null; A.stop = null; A.wait = false; A.offT = 0; A.route = []; A.next = pick(v); if (G.auto === v) G.auto = null; }
export const fare = d => Math.round(30 + d * .1);
export function quote(v, pl) { const k = kerb(pl.x, pl.z); return plan(v.ai, k.arm, k.s).d; }
export function rideTo(v, pl) { const k = kerb(pl.x, pl.z), d = send(v, k.arm, k.s); v.ai.job = { type: 'ride', pl, d }; return d; }
export function stopHere(v) { const A = v.ai; if (A.path.turn || A.path.len - A.s < 24) return false; A.route = []; A.next = pick(v); A.stop = { arm: A.path.arm, s: A.s + v.v * v.v / 5 + 5 }; return true; }
export function left2go(v) { const A = v.ai, s = A.stop; return !s ? 0 : s.arm === A.path.arm && !A.path.turn && !A.route.length ? Math.max(0, s.s - A.s) : plan(A, s.arm, s.s).d; }
function arrived(v) { const A = v.ai, j = A.job; A.wait = true; if (j?.type === 'pickup') { j.type = 'wait'; j.t = 0; G.onAuto?.('here', v); } else if (j?.type === 'ride') { j.type = 'done'; G.onAuto?.('done', v); } }

let t0 = 0;
export function stepTraffic(dt, t, P) {
  t0 = t; lights(dt); gather(P); let n = 0; for (const v of G.vehicles) if (v.ai) { const A = v.ai; if (!A.job && ++n > W.lv.cars) { if (Math.hypot(v.x - P.x, v.z - P.z) > 45) A.gone = true; } else if (A.gone) A.gone = false; v.gone = A.gone; v.mesh.visible = !A.gone; if (A.job?.type === 'stand') { v.v = 0; A.wait = true; follow(v); place(v); } drive(v, dt, P); if (A.job?.type === 'done' && G.ride?.v !== v && (A.job.t = (A.job.t || 0) + dt) > 1) release(v); if (A.job?.type === 'wait' && (A.job.t += dt) > 45 && G.ride?.v !== v) { release(v); G.onAuto?.('left', v); } }
}
export { arm };
// put every vehicle back where it started
export function resetVehicles() {
  const ks = ['E', 'W', 'S', 'N']; let i = 0; for (const v of G.vehicles) {
    if (v.lost) { v.lost = false; const a = ks[i++ % 4]; v.ai = { path: arm[a], s: arm[a].len * (.2 + .13 * i), off: 0, offT: 0, route: [], block: 0, vmax: v.K.max * .66, honk: 0 }; v.ai.next = pick(v); v.v = 0; v.y = 0; v.pitch = 0; if (v.driver) seatDriver(v, v.driver); follow(v); place(v); }
    else if (!v.ai) { [v.x, v.z, v.a] = v.home; v.v = v.y = v.pitch = v.lean = v.st = 0; place(v); } else if (v.ai.job && v.ai.job.type !== 'stand') release(v);
  }
  G.auto = null;
}
