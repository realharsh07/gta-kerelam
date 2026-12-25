// You: walking, running, jumping, sitting, driving, riding in autos, and the camera that follows.
import * as THREE from 'three';
import { G, clamp, lerp, dist, turnTo, floorAt, push, clearView, money } from './core.js';
import { makePerson, pose, LOOKS, randomLook } from './people.js';
import { W, PLACES, under, moodFor } from './world.js';
import { hail, release, rideTo, stopHere, fare, quote, left2go, nose, seatDriver, place, kerb } from './traffic.js';
import { move, crime, E, people } from './actors.js';

export const P = { x: 0, y: 0, z: 0, vy: 0, a: 0, sp: 0, ph: 0, mode: 'foot', v: null, rig: null, air: false, hand: 0 };
export const look = { yaw: 0, pitch: -.2, dist: 4.6, zoom: 1, idle: 9, d: 4.6, px: 0, py: 0, pz: 0, shake: 0 };
export const K = {}; let cam, scene;
// `scene` is the short film that plays before you take over; `after` is where you stand when it ends
export const START = {
  poor: { name: 'Unni', kind: 'Poor', cash: 120, hour: 8.3, home: 'poor', at: [-.35, 7.6], cam: [2.4, 1.55, 11.6], see: [-.2, 1.35, 4.4], line: 'Small laterite house near the canal. Honest, proud, and always counting rupees.', goal: 'Go to the office (follow the pink line) and sit at your desk, floor 1, yellow file. Every 3 minutes of work pays ₹200.', mark: ['Kayal Tech Park (office)', 6, -52] },
  average: { name: 'Anand', kind: 'Average', cash: 1800, hour: 7.2, home: 'average', at: [-2.3, 10.2], cam: [1.5, 1.55, 12.9], see: [-2.9, 1.55, 7.6], line: 'Games all day while his father climbs coconut palms. Lazy hands, golden heart.', goal: 'Amma wants one packet of pappadam from Lakshmi Stores in the market (follow the pink line). Or do what you like: follow your father to the coconut field, or go and find your friends.', mark: ['Lakshmi Stores', -29.4, 8.2], scene: 'night' },
  rich: { name: 'Ravi', kind: 'Very rich', cash: 950000, hour: 9, home: 'rich', at: [0, 17.6], cam: [3, 1.5, 23.4], see: [-.3, 1.95, 15], line: 'Mansion, four cars, a coconut estate, a wife who is always right and two loud children.', goal: 'Say hello to Lakshmi, Appu and Ammu. Your cars are in the shed. In the evening your two friends will find you.', scene: 'paper', after: [-4.5, 11.5, .6] }
};
export function setupPlayer(c, s) { cam = c; scene = s; }
export function become(who) {
  const S = START[who], h = W.homes[S.home], [x, z] = h.W(...S.at); if (P.rig) scene.remove(P.rig.mesh); if (P.v) P.v.drv = null; P.rig = makePerson(LOOKS[who]); scene.add(P.rig.mesh);
  Object.assign(P, { x, z, y: 0, vy: 0, a: h.ry, sp: 0, mode: 'foot', v: null, seat: null }); G.ride = null; G.who = who; G.money = S.cash; G.hour = S.hour; look.yaw = h.ry; look.pitch = -.14; look.idle = 9; snap();
}
const snap = () => { look.px = P.x; look.py = P.y; look.pz = P.z; look.d = look.dist; };
G.place = (x, z, y, a) => { P.x = x; P.z = z; P.y = y; P.vy = 0; if (a !== undefined) { P.a = a; look.yaw = a; } snap(); };
G.crime = crime;

// ------------------------------------------------------------------ sitting and sleeping
G.seat = o => { P.seat = { ...o, back: [P.x, P.y, P.z] }; P.mode = 'sit'; P.sp = 0; o.on?.(); if (o.work && G.who === 'poor') clockIn(); };
function stand() { const s = P.seat; s.off?.(); P.mode = 'foot'; [P.x, P.y, P.z] = s.back; P.seat = null; }
G.sleep = () => G.fade(() => { G.day++; G.hour = 7; G.newDay?.(true); G.toast('Good morning. A new day begins.'); });

// ------------------------------------------------------------------ vehicles
function enter(v) {
  const theirs = v.owner !== G.who && v.owner !== 'free'; if (v.ai) { const n = v.rig; release(v); v.lost = true; if (n) v.mesh.remove(n.mesh); v.rig = null; v.ai = null; const [x, z] = nose(v, -.2, v.K.Wd + 1), dr = { look: n ? { ...LOOKS.poor, top: '#b59a63' } : randomLook(), name: 'Driver', x, z, y: 0, a: v.a, v: 0, ph: 0, speed: 1.2, out: true, temp: true, wave: performance.now() / 1000 + 1e6, talk: () => ['Give back my vehicle!', 'I am calling the police!'], ph0: 0 }; G.npcs.push(dr); G.say('Driver', 'Eda! That is mine! Thief!'); }
  P.mode = 'drive'; P.v = v; v.drv = P; v.st = 0; G.snd?.door(true, v.x, v.z); if (v.K.hide) P.rig.mesh.visible = false; else { P.rig.mesh.position.set(...v.K.seat); P.rig.mesh.rotation.y = Math.PI / 2; v.mesh.add(P.rig.mesh); } P.rig.blob.visible = false; look.idle = 9;
  if (theirs) crime(v.owner === 'police' ? 'You took a police jeep' : `You took someone's ${v.K.name}`);
}
function leave() {
  const v = P.v; if (Math.abs(v.v) > 6) return G.toast('Slow down first.'); let ok = null; for (const [d, w] of [[0, -v.K.Wd - .5], [0, v.K.Wd + .5], [-v.K.L - .6, 0], [v.K.L + .6, 0]]) { const [x, z] = nose(v, d, w), q = { x, z }; push(q, .3, v.y + .5, v.y + 1.6); if (Math.hypot(q.x - x, q.z - z) < .12) { ok = q; break; } ok ||= q; }
  scene.add(P.rig.mesh); P.rig.mesh.visible = true; P.rig.blob.visible = true; v.drv = null; v.v = 0; v.lean = 0; place(v); P.v = null; P.mode = 'foot'; P.x = ok.x; P.z = ok.z; P.y = floorAt(ok.x, ok.z, v.y + .4); P.a = v.a + Math.PI / 2; P.sp = 0; G.snd?.door(false, v.x, v.z); W.headlamp = null;
}
export function dropOut() { if (P.mode === 'sit') stand(); if (P.mode === 'drive') { P.v.v = 0; leave(); } if (P.mode === 'ride') getOut(true); }
function getIn(v) { G.ride = { v, st: 'ask', at: [P.x, P.z] }; P.mode = 'ride'; P.sp = 0; v.ai.wait = true; v.ai.job = { type: 'wait', t: 0 }; v.mesh.add(P.rig.mesh); P.rig.mesh.position.set(...v.K.back); P.rig.mesh.rotation.y = Math.PI / 2; P.rig.blob.visible = false; look.idle = 9; G.snd?.door(true, v.x, v.z); ask(); }
function ask() {
  const { v } = G.ride, here = { x: v.x, z: v.z }, list = [...(G.marker ? [{ id: 'mark', name: G.marker.name === 'your marker' ? 'My marker' : `My marker: ${G.marker.name}`, x: G.marker.x, z: G.marker.z }] : []), ...PLACES].filter(p => dist(p, here) > 22).map(p => { const f = fare(quote(v, p)); return { t: p.name, s: '₹' + f, no: f > G.money, fn: () => { G.ride.st = 'go'; G.ride.pl = p; G.ride.fare = f; rideTo(v, p); G.say('Auto driver', `${p.name}? Okay, ₹${f}. Hold tight.`); } }; });
  G.menu('Where to?', [...list, { t: 'Get out', fn: () => getOut(true) }], () => getOut(true));
}
function getOut(quiet) {
  const { v, st, fare: f } = G.ride; if (!quiet && f) { G.money = Math.max(0, G.money - f); G.say('Auto driver', `₹${f}. Thank you, see you again.`); G.snd?.cash(); } scene.add(P.rig.mesh); P.rig.blob.visible = true; const [x, z] = nose(v, -.4, -1.35), q = { x, z }; push(q, .3, .5, 1.6); P.x = q.x; P.z = q.z; P.y = floorAt(q.x, q.z, .5); P.a = v.a + Math.PI / 2; P.mode = 'foot'; G.ride = null; G.snd?.door(false, v.x, v.z); if (v.ai) { v.ai.stop = null; v.ai.wait = true; v.ai.job = { type: 'done', t: 0 }; } if (G.auto === v) G.auto = null; void st;
}
G.onAuto = (what, v) => { if (what === 'here') { G.toast('Your auto is here. Walk to it and press E.'); G.snd?.horn(v); } if (what === 'left') G.toast('The auto got tired of waiting and left.'); if (what === 'done' && G.ride?.v === v) { G.ride.st = 'there'; G.toast(`You are at ${G.ride.pl.name}. Press E to pay and get out.`); G.snd?.ding(); } };

// ------------------------------------------------------------------ what E and F would do right now
export function options() {
  const o = { E: null, F: null }; if (P.mode === 'sit') { o.E = { t: 'Stand up', fn: stand }; return o; }
  if (P.mode === 'drive') { o.F = { t: `Get out of the ${P.v.K.name}`, fn: leave }; return o; }
  if (P.mode === 'ride') { const r = G.ride; if (r.st === 'ask') o.E = { t: 'Choose where to go', fn: ask }; else if (r.st === 'there') o.E = { t: `Pay ₹${r.fare} and get out`, fn: () => getOut() }; else o.E = { t: 'Ask to stop here', fn: () => { if (stopHere(r.v)) { r.pl = { name: 'the roadside' }; r.st = 'stopping'; G.say('Auto driver', 'Here? Okay, okay.'); } else G.say('Auto driver', 'Not in the junction, sir. One minute.'); } }; if (r.st === 'stopping') o.E = null; return o; }
  const nx = G.inTalk?.(); if (nx) { o.E = { t: 'Continue talking', fn: nx }; }
  let best = 9; const fx = Math.sin(P.a), fz = Math.cos(P.a), sc = (x, z, d) => d + .55 * (1 - ((x - P.x) * fx + (z - P.z) * fz) / (d || 1));
  for (const n of people) { if (n.hidden || n.cop || n.pose === 'climb' && n.y > 2) continue; const d = dist(P, n); if (d < 2 && Math.abs(P.y - n.y) < 1.2) { const s = sc(n.x, n.z, d) + .1; if (s < best) { best = s; o.E = { t: n.label || `Talk to ${n.name}`, fn: () => talk(n) }; } } }
  for (const a of G.acts) { const dx = a.x - P.x, dz = a.z - P.z; if (dx > 3 || dx < -3 || dz > 3 || dz < -3 || a.y - P.y > 1.7 || a.y - P.y < -.9) continue; const d = Math.hypot(dx, dz); if (d > a.r) continue; const s = sc(a.x, a.z, d) + (a.low ? .35 : 0); if (s < best) { best = s; o.E = { t: typeof a.label === 'function' ? a.label(G.who) : a.label, fn: a.fn }; } } if (nx) o.E = { t: 'Continue talking', fn: nx };
  let bv = 2; for (const v of G.vehicles) { if (v.gone || v.K.fixed || Math.abs(v.x - P.x) > 6 || Math.abs(v.z - P.z) > 6 || Math.abs(v.v) > 2.6 || Math.abs(v.y - P.y) > 1) continue; const dx = P.x - v.x, dz = P.z - v.z, l = Math.max(0, Math.abs(dx * Math.cos(v.a) - dz * Math.sin(v.a)) - v.K.L), w = Math.max(0, Math.abs(dx * Math.sin(v.a) + dz * Math.cos(v.a)) - v.K.Wd), d = Math.hypot(l, w); if (d < bv) { bv = d; const mine = v.owner === G.who || v.owner === 'free'; o.F = { t: `${mine ? (v.K.lean ? 'Ride' : 'Drive') : 'Steal'} the ${v.K.name}`, fn: () => enter(v), bad: !mine }; } if (v.kind === 'auto' && v.ai && (v.ai.job?.type === 'wait' || v.ai.job?.type === 'stand') && d < (G.auto === v ? 4.6 : 2)) { const s = d * .4 + .2; if (s < best + 1) { best = s; o.E = { t: 'Get in the auto', fn: () => getIn(v) }; } } }
  if (!o.E && P.y < .6 && !W.indoor) { const k = kerb(P.x, P.z); if (k.d < 9.5) o.E = G.auto?.ai?.job?.type === 'wait' ? { t: 'Walk to your auto', wait: true, fn: () => {} } : k.d > 6.2 && !G.auto ? { t: 'Go to the road edge to signal an auto', wait: true, fn: () => {} } : G.auto ? { t: `Auto on the way, ${Math.round(left2go(G.auto))} m`, wait: true, fn: () => {} } : { t: 'Signal an auto', fn: () => { P.hand = 2.6; const b = hail(P); if (b) G.toast(b.d < 25 ? 'An auto is stopping for you.' : `An auto saw you. It is ${Math.round(b.d)} m away. Wait here.`); else G.toast('No free auto right now. Try again soon.'); } }; }
  return o;
}
function talk(n) { if (n.ask && n.ask() !== false) return; const l = n.talk?.(G.who) || ['...']; n.li = ((n.li ?? -1) + 1) % l.length; G.say(n.name, l[n.li]); P.a = Math.atan2(n.x - P.x, n.z - P.z); n.wave = 0; G.snd?.voice(n); }

// ------------------------------------------------------------------ moving
export function stepPlayer(dt, t) {
  if (P.mode === 'foot') foot(dt); else if (P.mode === 'drive') wheel(dt); else if (P.mode === 'ride') { const v = G.ride.v; P.x = v.x; P.y = v.y + .2; P.z = v.z; P.a = v.a + Math.PI / 2; }
  else if (P.mode === 'sit') { const s = P.seat; P.x = s.x; P.z = s.z; P.y = s.y; P.a = s.a; }
  if (P.gestT && t > P.gestT) { P.gest = null; P.gestT = 0; } if (G.shift) shift(dt);
  const r = P.rig; if (!r) return; P.hand = Math.max(0, P.hand - dt); const m = P.mode, name = m === 'drive' ? P.v.K.pose || 'drive' : m === 'ride' ? 'sit' : m === 'sit' ? P.seat.pose || 'sit' : P.hand > 0 ? 'wave' : P.sp > 3.4 ? 'run' : P.sp > .25 ? 'walk' : P.gest || 'idle';
  pose(r, name, t, P.ph, dt); if (m === 'foot' || m === 'sit') { r.mesh.position.set(P.x, P.y, P.z); r.mesh.rotation.y = P.a; }
}
// Unni's job: sit down once to start, then three minutes inside the office bring ₹200, again and again
export const SHIFT = 180, PAY = 200, OFFICE = ['Manager: "Unni, the Kochi client loved your work. Do it again, but different."', 'Your computer: "Update 1 of 214."', 'Employee: "Unni, tea? I am buying. ... You are buying."', 'Phone, Anand: "Eda, are you working or sleeping? I am sleeping."', 'Employee: "Somebody printed two hundred pages of cat photos."', 'Manager: "Meeting about too many meetings, at four."', 'You finished one full file. The next file is bigger.'];
const paid = () => G.hour >= 9 && G.hour < 18, atWork = () => Math.abs(P.x - 26) < 7.6 && Math.abs(P.z + 52) < 11.6;
function clockIn() { if (!paid()) return G.toast('The office pays only from 9 in the morning to 6 in the evening.'); if (!G.shift) { G.shift = { t: 0, away: 0, say: 28, n: 0 }; G.toast('Work started. Stay in the office for 3 minutes and you get ₹200.'); } }
function shift(dt) {
  const s = G.shift; if (G.who !== 'poor') { G.shift = null; return; } s.out = !atWork(); if (s.out) { if ((s.away += dt) > 40) { G.shift = null; G.toast('You left the office. Work stopped.'); } return; } s.away = 0; if (!paid()) { G.shift = null; G.toast('Office time is over. Go home, or meet your friends for the evening walk.'); return; }
  s.t += dt; if ((s.say -= dt) < 0 && s.t < SHIFT - 7) { s.say = 38; const [a, b] = OFFICE[s.n++ % OFFICE.length].split(/: "|"$/); G.say(b ? a : '', b || a); } if (s.t >= SHIFT) { s.t = 0; G.money += PAY; G.snd?.cash(); G.say('Manager', ['Good, Unni. ₹200, as promised.', 'Three minutes, one file, ₹200. I like you.', '₹200. Do not show Anand.'][Math.floor(Math.random() * 3)]); G.toast('3 minutes of work done. ₹200 earned. Stay for the next ₹200.'); }
}
let stepAt = 0;
function foot(dt) {
  const f = (K.f || 0) - (K.b || 0), s = (K.r || 0) - (K.l || 0), go = (f || s) && P.hand <= 0, want = go ? K.run ? P.boost > 0 ? 7.4 : 6.1 : 2.35 : 0; P.sp += (want - P.sp) * (1 - Math.exp(-dt * (want ? 9 : 13)));
  if (go) { const a = look.yaw + Math.atan2(-s, f); P.a = turnTo(P.a, a, 1 - Math.exp(-dt * 11)); } const n = Math.max(1, Math.ceil(P.sp * dt / .2)), ox = P.x, oz = P.z;
  for (let i = 0; i < n; i++) { P.x += Math.sin(P.a) * P.sp * dt / n; P.z += Math.cos(P.a) * P.sp * dt / n; push(P, .29, P.y + .56, P.y + 1.65); for (const v of G.vehicles) if (!v.gone && Math.abs(v.x - P.x) < 7 && Math.abs(v.z - P.z) < 7 && P.y < v.y + 1.2) out(v); for (const q of people) if (!q.seated && !q.follow && !q.chase && q.pose !== 'climb') { const dx = P.x - q.x, dz = P.z - q.z, d = Math.hypot(dx, dz); if (d < .46 && d > .01 && Math.abs(P.y - q.y) < 1) { P.x += dx / d * (.46 - d); P.z += dz / d * (.46 - d); } } }
  const g = floorAt(P.x, P.z, P.y); if (P.air) { P.vy -= 11.5 * dt; P.y += P.vy * dt; if (P.y <= g && P.vy <= 0) { P.y = g; P.air = false; P.vy = 0; G.snd?.step(.9); } } else if (g < P.y - .6) { P.air = true; P.vy = 0; } else P.y += (g - P.y) * (1 - Math.exp(-dt * 16));
  if (K.jump && !P.air) { P.air = true; P.vy = 4.1; } const m = Math.hypot(P.x - ox, P.z - oz); if (m < P.sp * dt * .25) P.sp *= .8; P.ph += m * (P.sp > 3.4 ? 2.35 : 4.05); const k = Math.floor(P.ph / Math.PI); if (k !== stepAt && P.sp > .4 && !P.air) { stepAt = k; G.snd?.step(P.sp > 3.4 ? .8 : .4); }
}
function out(v) { const c = Math.cos(v.a), s = Math.sin(v.a), dx = P.x - v.x, dz = P.z - v.z, l = dx * c - dz * s, w = dx * s + dz * c, a = v.K.L + .27 - Math.abs(l), b = v.K.Wd + .27 - Math.abs(w); if (a <= 0 || b <= 0) return; let L = l, X = w; if (b < a) X += b * (w < 0 ? -1 : 1); else L += a * (l < 0 ? -1 : 1); P.x = v.x + L * c + X * s; P.z = v.z - L * s + X * c; }
function wheel(dt) {
  const v = P.v, k = v.K, th = (K.f || 0) - (K.b || 0), s = (K.l || 0) - (K.r || 0), sp = Math.abs(v.v); let a = 0;
  if (th > 0) a = v.v < -.4 ? 13 : k.acc * (1 - v.v / k.max); else if (th < 0) a = v.v > .6 ? -13 : -k.acc * .6 * (1 + v.v / 5.5); v.load = th > 0 ? 1 : 0; v.v += a * dt; if (!th) v.v -= Math.sign(v.v) * Math.min(sp, (1.5 + sp * .12) * dt); if (K.jump) v.v -= Math.sign(v.v) * Math.min(Math.abs(v.v), 16 * dt);
  const lim = k.turn / (1 + sp * sp * .013), st = s * lim; v.st += clamp(st - v.st, -dt * 2.6, dt * 2.6); v.a += v.v * Math.tan(v.st) / k.base * dt * (K.jump && sp > 5 ? 1.5 : 1); if (k.lean) v.lean = (v.lean || 0) + (clamp(-v.st * v.v * .16, -.5, .5) - (v.lean || 0)) * (1 - Math.exp(-dt * 8)); else v.lean = 0;
  const hit = move(v, dt); if (hit > 3) { G.snd?.crash(Math.min(1, hit / 14)); look.shake = Math.min(.3, hit * .02); } P.x = v.x; P.y = v.y; P.z = v.z; const [hx, hz] = nose(v, k.L + 7); W.headlamp = W.mo.dark ? (W.hl ||= new THREE.Vector3()).set(hx, 1.6, hz) : null;
}

// ------------------------------------------------------------------ camera
const eye = new THREE.Vector3(), piv = new THREE.Vector3(), way = new THREE.Vector3();
export function stepCam(dt) {
  look.idle += dt; const m = P.mode, car = m === 'drive' || m === 'ride', v = m === 'drive' ? P.v : m === 'ride' ? G.ride.v : null, ins = W.indoor = under(P.x, P.z, P.y); if (K.lu || K.ld || K.ll || K.lr) { look.yaw += ((K.ll || 0) - (K.lr || 0)) * dt * 2; look.pitch = clamp(look.pitch + ((K.lu || 0) - (K.ld || 0)) * dt * 1.4, -1.2, .62); look.idle = 0; }
  // swing back behind you when the mouse is left alone
  if (look.idle > 1.1) { if (v && Math.abs(v.v) > 1) { look.yaw = turnTo(look.yaw, v.a + Math.PI / 2 + (v.v < -1 ? Math.PI : 0) * 0, 1 - Math.exp(-dt * 2.6)); look.pitch += (-.2 - look.pitch) * (1 - Math.exp(-dt * 1.5)); } else if (m === 'foot' && P.sp > 1 && !K.b) look.yaw = turnTo(look.yaw, P.a, 1 - Math.exp(-dt * .9)); }
  const big = v ? v.K.L > 1.6 ? 6.6 : 4.9 : ins ? 2.5 : m === 'sit' ? 2.7 : 3.9, want = big * (ins && !v ? Math.min(1, look.zoom) : look.zoom), k = 1 - Math.exp(-dt * (car ? 14 : 16)); look.px += (P.x - look.px) * (car ? 1 : k); look.pz += (P.z - look.pz) * (car ? 1 : k); look.py += (P.y - look.py) * (1 - Math.exp(-dt * 9));
  const cp = Math.cos(look.pitch), side = car ? 0 : .34, sy = Math.sin(look.yaw), cy = Math.cos(look.yaw), h = car ? v.K.L > 1.6 ? 1.75 : 1.5 : m === 'sit' ? 1.18 : 1.58; piv.set(look.px - cy * side, look.py + h, look.pz + sy * side); { const q = { x: P.x, y: piv.y, z: P.z }, c = clearView(q, piv); if (c < 1) piv.lerpVectors(q, piv, Math.max(0, c - .2)); }
  way.set(sy * cp, Math.sin(look.pitch), cy * cp); eye.copy(piv).addScaledVector(way, -want); const c = clearView(piv, eye), d = Math.max(.35, want * c); look.d = d < look.d ? d : look.d + (d - look.d) * (1 - Math.exp(-dt * 4)); eye.copy(piv).addScaledVector(way, -look.d); const gy = floorAt(eye.x, eye.z, eye.y, .1) + .22; if (eye.y < gy) eye.y = gy;
  if (look.shake > .002) { eye.y += (Math.random() - .5) * look.shake; eye.x += (Math.random() - .5) * look.shake; look.shake *= Math.exp(-dt * 7); } cam.position.copy(eye); cam.lookAt(way.multiplyScalar(6).add(piv)); if (P.rig && !car) P.rig.mesh.visible = look.d > .75; const fov = 58 + (v && m === 'drive' ? Math.abs(v.v) * .55 : 0); if (Math.abs(cam.fov - fov) > .1) { cam.fov += (fov - cam.fov) * .1; cam.updateProjectionMatrix(); }
}
export { money, lerp, moodFor, seatDriver, E };
