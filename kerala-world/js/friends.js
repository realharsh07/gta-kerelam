// Unni, Anand and Ravi grew up together. The two you are not playing live their own day here:
// they work, laze about, meet in the evening, gossip, beg for money, steal bananas and get caught.
import { G, dist, turnTo, floorAt, push, clearView, money } from './core.js';
import { LOOKS } from './people.js';
import { sig } from './traffic.js';
import { person, step, around, crime, E } from './actors.js';
import { P, look, START } from './player.js';
import { GOSSIP, MEMORY, GREET, SHUSH, ASKS, RAVI_SAYS, WALKTALK, IDLE } from './talk.js';

let T = 0; export const rand = (a, b) => a + Math.random() * (b - a), now = () => T;
// goes through a list in random order without repeating
const bags = new Map(); export const one = l => { let b = bags.get(l); if (!b?.length) { b = l.map((_, i) => i).sort(() => Math.random() - .5); bags.set(l, b); } return l[b.pop()]; };
export const NAME = { poor: 'Unni', average: 'Anand', rich: 'Ravi' }, ALL = ['poor', 'average', 'rich']; export const F = {};
const L2 = { U: 'poor', A: 'average', R: 'rich' };

// ------------------------------------------------------------------ paths people know: pavements, gates, doors and rooms
export const N = {}; const node = (id, x, z, y = 0) => { N[id] = { id, x, z, y, to: [] }; }, link = (...l) => { for (let i = 1; i < l.length; i++) { N[l[i - 1]].to.push(l[i]); N[l[i]].to.push(l[i - 1]); } };
function net() {
  const pv = { E: (u, s) => [u, s * 6.3], W: (u, s) => [-u, s * 6.3], N: (u, s) => [s * 6.3, -u], S: (u, s) => [s * 6.3, u] };
  const line = { 'E-': [['pol', 19], ['est', 54], ['man', 98]], 'E+': [], 'W-': [['mall', 34], ['ann', 84.3]], 'W+': [['veg', 21.6], ['tea', 34.4]], 'N-': [], 'N+': [['off', 52]], 'S-': [['unn', 66.35]], 'S+': [['fes', 68]] };
  for (const k in line) { const s = k[1] === '-' ? -1 : 1; node('c' + k, ...pv[k[0]](8.9, s)); let q = 'c' + k; for (const [id, u] of line[k]) { node(id, ...pv[k[0]](u, s)); link(q, id); q = id; } } link('cW-', 'cN-', 'cN+', 'cE-', 'cE+', 'cS+', 'cS-', 'cW+', 'cW-');
  const put = (l, ...chain) => { for (const [id, x, z, y] of l) node(id, x, z, y); for (const c of chain) link(...c); };
  put([['annG', -84.3, -11], ['annV', -84.3, -16, .5], ['annD', -84.3, -18.8, .5], ['annB', -81.6, -19.8, .5], ['annR', -79.9, -19.9, .5], ['annK', -84.6, -23.6, .5]], ['ann', 'annG', 'annV', 'annD', 'annB', 'annR'], ['annD', 'annK']);
  put([['unnY', -10.4, 66.35], ['unnV', -15.6, 66.35, .32]], ['unn', 'unnY', 'unnV']); put([['offF', 15, -52, .3], ['offD', 19.4, -52, .3]], ['off', 'offF', 'offD']); put([['mallF', -34, -13.2]], ['mall', 'mallF']); put([['vegF', -21.6, 7.8]], ['veg', 'vegF']); put([['teaF', -34.4, 7.9]], ['tea', 'teaF']);
  put([['f1', 13.5, 74], ['f2', 17, 83], ['fesF', 19.2, 86.8], ['j1', 9.6, 84.6], ['j2', 2.2, 93.6], ['jetF', .6, 97, .36]], ['fes', 'f1', 'f2', 'fesF'], ['fes', 'j1', 'j2', 'jetF']); put([['polF', 19, -11.4]], ['pol', 'polF']); put([['estG', 54, -10.4], ['estF', 51.5, -15.4]], ['est', 'estG', 'estF']);
  // the mansion, room by room
  const m = (id, x, z, y = .6) => node(id, 98 + x, -44.4 + z, y); m('manG', 0, 32, 0); m('manM', 0, 20.4, 0); m('manS', 0, 14.6, 0); m('ver', 0, 11.2); m('hall', 0, 8.6); m('g', 3.1, 6.5); m('din', 6.7, 6.95); m('mid', 0, 4.1); m('cor', 0, 3.3); m('corE', 4, 3.3); m('corK', 4, 0); m('kit', 6.4, 0); m('kitS', 7.4, -2.4); m('g2', -4.2, 7.2); m('offi', -7, 7.2); m('yd', -7.2, 20.4, 0); m('crs', 7.4, 18.6, 0); m('din2', 7.0, 8.9);
  link('man', 'manG', 'manM', 'manS', 'ver', 'hall', 'mid', 'cor', 'corE', 'corK', 'kit', 'kitS'); link('hall', 'g', 'din', 'din2'); link('hall', 'g2', 'offi'); link('manM', 'yd'); link('manM', 'crs'); link('manS', 'yd'); link('manS', 'crs');
}
function route(a, b) { // shortest way between two known points
  const d = { [a]: 0 }, prev = {}, open = new Set([a]); while (open.size) { let u = null; for (const q of open) if (u === null || d[q] < d[u]) u = q; if (u === b) break; open.delete(u); for (const v of N[u].to) { const c = d[u] + dist(N[u], N[v]); if (c < (d[v] ?? 1e9)) { d[v] = c; prev[v] = u; open.add(v); } } }
  const out = []; for (let u = b; u; u = prev[u]) out.unshift(N[u]); return out;
}
const nearest = n => { let b = null, bd = 1e9; for (const id in N) { const q = N[id], d = dist(n, q) + Math.abs((n.y || 0) - q.y) * 6; if (d < bd && (d < 3 || clearView({ x: n.x, y: (n.y || 0) + 1.1, z: n.z }, { x: q.x, y: q.y + 1.1, z: q.z }) === 1)) { bd = d; b = id; } } return b || Object.keys(N).reduce((a, c) => dist(n, N[c]) < dist(n, N[a]) ? c : a); };
export const crossing = (a, b) => a[0] === 'c' && b[0] === 'c' && a[1] === b[1] && a.length === 3 && b.length === 3;
// s: where exactly to end up { x, z, y, a, pose, seated, hidden }
export function go(n, id, s = {}) {
  const key = id + '|' + (s.k || ''); if (n.dest === key) return; n.dest = key; n.spot = s; n.here = false; n.pose = null; n.seated = 0; if (n.hidden && !n.car) { n.hidden = 0; if (n.node) { const q = N[n.node]; n.x = q.x; n.z = q.z; n.y = q.y; n.free = false; } }
  const from = n.free || !n.node ? nearest(n) : n.node, r = route(from, id); n.free = false; n.route = r.map((q, i) => ({ x: q.x, z: q.z, y: q.y, id: q.id, wait: i && crossing(r[i - 1].id, q.id) })); if (n.route.length > 1 && dist(n, n.route[1]) < dist(n.route[0], n.route[1])) n.route.shift(); if (s.x !== undefined) n.route.push({ x: s.x, z: s.z, y: s.y ?? N[id].y, id });
}
export function put(n, id, s = {}) { n.dest = null; n.hidden = 0; n.car = null; const q = N[id]; Object.assign(n, { x: q.x, z: q.z, y: q.y, node: id, free: false, v: 0 }); go(n, id, s); n.route = []; arrive(n); }
function arrive(n) { const s = n.spot || {}; n.here = true; n.v = 0; if (s.x !== undefined) { n.x = s.x; n.z = s.z; } n.y = s.y ?? n.y; if (s.a !== undefined) n.a = n.face = s.a; n.pose = s.pose || null; n.seated = s.seated || 0; if (s.hidden) n.hidden = 1; s.on?.(n); }
export function walk(n, dt) {
  const q = n.route?.[0]; if (!q) { if (!n.here) arrive(n); n.v = 0; return true; } if (q.wait && n.on && !n.hurry && !n.cross) { if (!sig.walk && (n.waitT = (n.waitT || 0) + dt) < 30) { n.v = 0; n.a = turnTo(n.a, Math.atan2(q.x - n.x, q.z - n.z), dt * 4); return false; } n.cross = true; }
  const d = step(n, q.x, q.z, (n.hurry || (q.wait ? Math.max(2.2, n.speed) : n.speed)) * (n.on ? 1 : 2.6), dt); if (n.on) { const ax = n.x, az = n.z; if (!(n.ghostT > T)) around(n); if (Math.hypot(n.x - ax, n.z - az) > n.speed * dt * .6) { if ((n.slow = (n.slow || 0) + dt) > 1.6) { n.slow = 0; n.ghostT = T + 4; } } else n.slow = Math.max(0, (n.slow || 0) - dt * .5); n.y = floorAt(n.x, n.z, n.y + .1); for (const k of G.doors) if (!k.open && !k.locked && Math.abs(k.x - n.x) < 1.3 && Math.abs(k.z - n.z) < 1.3) { k.set(true); shut.push([k, T + 3.5]); } } else n.y = q.y; if (d < .3) { n.node = q.id; n.route.shift(); n.waitT = 0; n.cross = false; } return false;
}
const shut = []; // doors people opened are closed behind them
export const stand = n => { n.v = 0; };

// ------------------------------------------------------------------ conversations: one line after another, with gestures
let C = null; export const talking = n => C && (!n || C.who.includes(n));
export function converse(lines, o = {}) { stopTalk(); C = { lines, i: -1, t: 0, far: 12, ...o, who: [...new Set(lines.map(l => l[0]).filter(n => n !== P && !n.ghost))] }; for (const n of C.who) n.v = 0; next(); }
function clear() { for (const n of C.who) { n.act = null; n.eye = null; if (n.friend) n.hiT = Math.max(n.hiT, T + 80); } P.gest = null; }
export function stopTalk() { if (C) { clear(); C = null; } }
export function next() { if (!C) return; if (++C.i >= C.lines.length) { const e = C.end; stopTalk(); e?.(); return; } const [n, s, p] = C.lines[C.i]; C.t = 1.5 + s.length * .052; const other = C.lines.find(l => l[0] !== n)?.[0] || P; for (const q of C.who) { q.act = q === n ? p || 'talk' : null; q.eye = q === n ? other : n; } P.gest = n === P ? p || 'talk' : null; if (n === P && P.mode === 'foot' && P.sp < .5) P.a = Math.atan2(other.x - P.x, other.z - P.z); G.say(n === P ? NAME[G.who] : n.short || n.name, s); G.snd?.voice(n === P ? { look: LOOKS[G.who], x: P.x, z: P.z } : n); }
function stepTalk(dt) { if (!C) return; if ((C.t -= dt) <= 0) return next(); const n = C.who[0]; if (n && (dist(P, n) > C.far || n.hidden && !n.car)) stopTalk(); }
G.inTalk = () => C && C.lines.some(l => l[0] === P) ? next : null;
// letters U A R stand for the three friends
export const cast = l => l.map(([c, s, p]) => [L2[c] === G.who ? P : L2[c] ? F[L2[c]] : c, s, p]);

// ------------------------------------------------------------------ a normal day
const rw = (x, z) => ({ x: 98 + x, z: -44.4 + z, y: .6 }), H = Math.PI / 2;
const SPOTS = {
  sleepU: ['unnV', { hidden: 1 }], verU: ['unnV', { x: -15.7, z: 67.8, y: .32, a: H, pose: 'phone' }], deskU: ['offD', { hidden: 1, on: n => n.desk = T + 2.5 }],
  sleepA: ['annD', { hidden: 1 }], pcA: ['annR', { x: -79.3, z: -19.25, y: .5, a: 0, pose: 'type', seated: 1 }], sofaA: ['annD', { x: -85.1, z: -21.55, y: .5, a: 0, pose: 'phone2', seated: 1 }],
  sleepR: ['hall', { hidden: 1 }], dineR: ['din2', { ...rw(9.4, 8.05), a: Math.PI, pose: 'eat', seated: 1 }], deskR: ['offi', { ...rw(-10.5, 6), a: Math.PI, pose: 'type', seated: 1 }], sofaR: ['g', { ...rw(1.0, 5.8), a: 0, pose: 'sit', seated: 1 }], verR: ['ver', { ...rw(-1.9, 11.3), a: 0, pose: 'hips' }], yardR: ['crs', { ...rw(7.4, 17.2), y: 0, a: 2.4, pose: 'hips' }], fieldR: ['estF', { x: 52.6, z: -15.8, y: 0, a: -2.2, pose: 'hips' }]
};
const meet = { tea: ['teaF', [[-33.9, 8.5, -1.1], [-35.2, 8.2, 1.2], [-34.6, 7.3, 0]]], fes: ['fesF', [[19.9, 86.2, .8], [19.3, 87.7, 1.7], [20.6, 85.2, .2]]], veg: ['vegF', [[-21.2, 8.2, -1.4], [-22.5, 8.0, 1.4], [-21.9, 7.1, 0]]], jet: ['jetF', [[1.6, 98.2, -1.4], [-.4, 98.5, 1.4], [.6, 97, 0]]], mall: ['mallF', [[-33, -13, -1], [-34.6, -13.4, 1], [-35.5, -12.6, 1.3]]] };
const at = (m, w) => { const [id, l] = meet[m], [x, z, a] = l[ALL.indexOf(w)]; return [id, { k: m, x, z, a, pose: w === 'average' ? 'phone' : null }]; };
for (const k in SPOTS) SPOTS[k][1].k = k; const stroll = w => at(G.day % 2 ? 'fes' : 'jet', w);
function plan(w, h) {
  if (w === 'poor') return h < 6.8 || h >= 22 ? SPOTS.sleepU : h < 8 ? SPOTS.verU : h < 16 ? SPOTS.deskU : h < 17.9 ? at('tea', w) : h < 18.9 ? at('veg', w) : h < 20.4 ? stroll(w) : SPOTS.verU;
  if (w === 'average') return h < 8.8 || h >= 23 ? SPOTS.sleepA : h < 11.5 ? SPOTS.pcA : h < 13 ? at('mall', w) : h < 14.5 ? SPOTS.sofaA : h < 16 ? SPOTS.pcA : h < 17.9 ? at('tea', w) : h < 18.9 ? at('veg', w) : h < 20.4 ? stroll(w) : SPOTS.pcA;
  return h < 6.5 || h >= 21.6 ? SPOTS.sleepR : h < 8.6 ? SPOTS.dineR : h < 10.4 ? SPOTS.fieldR : h < 12.4 ? SPOTS.deskR : h < 13.8 ? SPOTS.dineR : h < 15.4 ? SPOTS.sofaR : h < 16.2 ? SPOTS.yardR : h < 18.2 ? at('tea', w) : h < 19.8 ? SPOTS.verR : SPOTS.dineR;
}
const DESK = { x: 24.22, z: -53, y: 3.9, a: -H };

export function setupFriends() {
  net(); for (const w of ALL) F[w] = person({ look: LOOKS[w], name: NAME[w], who: w, x: 0, z: 0, speed: 1.5, friend: 1, ask: () => menu(F[w]) });
  E.beat = person({ look: { ...LOOKS.police, skin: '#7f5237' }, name: 'Constable Shaji', x: 0, z: 0, hidden: 1, speed: 5.3, talk: () => ['Bananas. I joined the police for bananas.'] });
}
// put everyone where they would be at this hour
export function resetFriends(h) {
  stopTalk(); TH = null; shut.length = 0; G.pass = 0; G.loot = 0; for (const w of ALL) { const n = F[w]; Object.assign(n, { follow: false, beg: null, jail: 0, act: null, eye: null, hurry: 0, car: null, desk: 0, askT: T + 6, hiT: T + 3, moneyDay: 0, wants: 0, label: null, inv: 0, seated: 0, pose: null, wait: 0, fleeT: 0, ti: 0, tempt: 0, cross: false }); if (w === G.who || G.mode !== 'play') { n.hidden = 1; n.dest = null; n.node = null; n.off = 1; continue; } n.off = 0; const [id, s] = plan(w, h); put(n, id, s); } E.beat.hidden = 1; nextChat = T + 8;
}

// ------------------------------------------------------------------ walking with you, also inside your vehicle
const BACK = { auto: [-.62, .25, .28, 'sit'], bike: [-.8, .44, 0, 'ride'], scooter: [-.74, .4, 0, 'sit'] };
const SLOT = [[1.1, .7], [-1.1, .8], [.55, 1.75], [-.6, 1.9], [0, 2.7]], crew = () => G.npcs.filter(q => q.follow);
function apart(n) { for (const q of G.npcs) if (q !== n && q.follow && !q.car && !q.hidden) { const dx = n.x - q.x, dz = n.z - q.z, d = Math.hypot(dx, dz); if (d < .62) { const k = d > .01 ? 1 / d : 0, a = n.ph; n.x += (k ? dx * k : Math.sin(a)) * (.64 - d) * .5; n.z += (k ? dz * k : Math.cos(a)) * (.64 - d) * .5; } } around(n); const q = { x: n.x, z: n.z }; push(q, .3, n.y + .55, n.y + 1.6); n.x = q.x; n.z = q.z; }
function near(n, d = 1.5) { const m = crew().indexOf(n) * .5; for (const [a, r] of [[2.6 - m, d], [-2.6 + m, d], [3.14, d + .4 + m], [1.5, d], [-1.5, d]]) { const x = P.x + Math.sin(P.a + a) * r, z = P.z + Math.cos(P.a + a) * r, q = { x, z }; push(q, .3, P.y + .5, P.y + 1.6); if (Math.hypot(q.x - x, q.z - z) < .05) { n.x = x; n.z = z; n.y = floorAt(x, z, P.y + .3); n.node = null; n.free = true; around(n); return true; } } n.x = P.x; n.z = P.z; n.y = P.y; n.free = true; return false; }
function follow(n, dt) {
  n.free = true; n.dest = null; n.route = null; n.here = false; const v = P.mode === 'drive' ? P.v : P.mode === 'ride' ? G.ride?.v : null, d = dist(n, P);
  if (n.car) { if (v !== n.car) { n.car = null; n.hidden = 0; n.seated = 0; n.pose = null; near(n); return; } const s = BACK[v.kind], other = G.npcs.some(q => q !== n && q.car === v && q.seated && G.npcs.indexOf(q) < G.npcs.indexOf(n)); if (!s || v.K.hide || other && v.kind !== 'auto') { n.hidden = 1; n.x = v.x; n.z = v.z; n.y = 0; return; } n.hidden = 0; const z = P.mode === 'ride' || other ? -s[2] : s[2], c = Math.cos(v.a), q = Math.sin(v.a); n.x = v.x + s[0] * c + z * q; n.z = v.z - s[0] * q + z * c; n.y = v.y + .035 + s[1]; n.a = n.face = v.a + H; n.seated = 1; n.pose = s[3]; n.v = 0; return; }
  if (v && d < 11 && Math.abs(v.v) < 7) { n.car = v; return; } if (v) { if (d > 60) drop(n, 'left'); n.v = 0; return; } n.seated = 0; n.pose = null; if (d < 2.1 || talking(n) && d < 5) { n.v = 0; apart(n); return; }
  const sp = d > 5 ? 6.2 : d > 3.2 ? 3.4 : 2.3, [sx, sz] = SLOT[Math.min(4, crew().indexOf(n))], tx = P.x - Math.sin(P.a) * sz + Math.cos(P.a) * sx, tz = P.z - Math.cos(P.a) * sz - Math.sin(P.a) * sx, bx = n.x, bz = n.z; step(n, tx, tz, sp, dt); apart(n); n.y = floorAt(n.x, n.z, n.y + .2); if (Math.hypot(n.x - bx, n.z - bz) < sp * dt * .3) { n.stuck = (n.stuck || 0) + dt; n.v = 0; } else n.stuck = Math.max(0, (n.stuck || 0) - dt);
  if ((n.stuck > 2.5 || d > 22 || Math.abs(n.y - P.y) > 2.4) && (!n.on || d > 6 || n.stuck > 5)) { n.stuck = 0; const a = look.yaw + Math.PI, x = P.x + Math.sin(a) * 6.4, z = P.z + Math.cos(a) * 6.4, y = floorAt(x, z, P.y + .4), r = { x, z }; push(r, .3, y + .5, y + 1.6); if (Math.hypot(r.x - x, r.z - z) < .05 && Math.abs(y - P.y) < .5) { n.x = x; n.z = z; n.y = y; } else near(n, 1.7); }
}
export function drop(n, why) { if (!n.follow) return; n.follow = false; n.free = true; n.hurry = 0; if (n.car) { n.car = null; n.hidden = 0; near(n); } n.seated = 0; n.pose = null; if (why === 'left') G.toast(`${n.name} could not keep up and went home.`); }

// ------------------------------------------------------------------ E on a friend
const me = () => NAME[G.who], third = n => NAME[ALL.find(w => w !== G.who && w !== n.who)], thirdKey = n => ALL.find(w => w !== G.who && w !== n.who), evening = () => G.hour >= 16.5 && G.hour < 20;
export const gossip = n => converse(cast(one(GOSSIP[thirdKey(n)]))); const memory = n => converse(one(MEMORY).map(([c, s, p]) => [c === 'x' ? P : n, s.replace('{3}', third(n)), p]));
function menu(n) {
  if (n.jail) return; const rich = G.who === 'rich', near3 = F[thirdKey(n)], together = !near3.hidden && dist(near3, n) < 7, l = [];
  if (n.beg) return give(n); if (G.wanted) return converse([[n, one(['Police are behind you! I do not know you!', 'Run! Do not bring them to me!', 'Who? I never saw this man, sir!']), 'stop']]);
  if (n.who === 'rich') l.push({ t: 'Ask Ravi for money', fn: () => askRavi(n) }); if (rich) l.push({ t: `Give ${n.name} some money`, fn: () => give(n) });
  l.push(together ? { t: 'Talk about school days', fn: () => memory(n) } : { t: `Talk about ${third(n)}`, fn: () => gossip(n) }); if (!together) l.push({ t: 'Talk about school days', fn: () => memory(n) }); l.push({ t: 'How is life?', fn: () => converse([[P, one(['Eda! How is life?', 'What is happening, machane?', 'All good?'])], [n, one(IDLE[n.who])]]) });
  if (n.follow) l.push({ t: `Tell ${n.name} to go home`, fn: () => converse([[P, 'Okay, I will go now. See you!'], [n, one(['Okay da. Call me!', 'Already? Fine. Bye!'])]], { end: () => drop(n) }) }); else l.push({ t: evening() ? 'Come for the evening walk' : `Ask ${n.name} to come with you`, fn: () => join(n) });
  if (n.follow && G.who !== 'rich' && n.who !== 'rich') l.push({ t: 'Plan: steal bananas at the market', fn: () => converse([[P, 'Eda... bananas. Market. Now.'], [n, n.who === 'poor' ? 'No. No! ... How many bananas?' : 'Finally, a plan I like.'], [n, 'I will talk to the seller. You take the bunch.']], { end: () => { G.mark?.({ x: -20, z: 9.2, name: 'Vegetable shop' }); G.toast('Marked the vegetable shop on your map.'); } }) });
  G.menu(n.name, l);
}
export function join(n) {
  const h = G.hour, busy = n.who === 'rich' ? h >= 8.6 && h < 12.4 : n.who === 'poor' ? h >= 8 && h < 16 : false; if (busy && Math.random() < .8) return converse([[P, 'Come, let us go out.'], [n, n.who === 'poor' ? 'Now? I am at work. Come at four, we will walk.' : 'I have work at the estate. Evening, tea shop. I will come.']]);
  converse([[P, evening() ? 'Evening walk? Come!' : 'Come, let us roam a bit.'], [n, one(n.who === 'average' ? ['Walk? Okay, but slowly.', 'Coming, coming. My legs are loading.'] : n.who === 'poor' ? ['Come, I need some air.', 'Walking is free. I like free things.'] : ['Good idea. The doctor also said walk.', 'Come. I will show you what a rich man\'s walk looks like.'])]], { end: () => { n.follow = true; n.talkT = T + 12; G.toast(`${n.name} is coming with you. He can also sit in your vehicle.`); } });
}
function askRavi(n) {
  const my = G.who; if (n.moneyDay === G.day) return converse([[P, one(ASKS[my])], [n, one(RAVI_SAYS.again), 'stop']]); n.moneyDay = G.day; const r = Math.random(), sum = r < .3 ? 500 : r < .55 ? 200 : r < .7 ? 1000 : 0;
  converse([[P, one(ASKS[my]), 'beg'], ...(sum ? [[n, one(RAVI_SAYS.yes).replace('{n}', money(sum))], [P, one(['You are a god, Ravi!', 'I will pay back. Really. One day.', 'This is why you are my best friend.']), 'cheer']] : [[n, one(RAVI_SAYS.no), 'stop'], [P, one(['Miser!', 'Four cars and no heart!', 'I will remember this, Ravi.'])]])], { end: () => { if (sum) { G.money += sum; G.snd?.cash(); G.toast(`Ravi gave you ${money(sum)}.`); } } });
}
function give(n) {
  const w = n.wants, ok = [100, 500, 2000].filter(x => x <= G.money), who = n.who; n.beg = null; n.wants = 0; n.label = null; n.askT = T + rand(150, 220); n.act = null;
  G.menu(w ? `${n.name} wants ${money(w)}` : `Give money to ${n.name}`, [...ok.map(x => ({ t: `Give ${money(x)}`, fn: () => { G.money -= x; G.snd?.cash(); G.gave = { n: n.name, x, day: G.day }; converse([[P, one(['Take. And do something useful with it.', 'Here. Do not tell Lakshmi.', 'This is the last time. I also said that last time.'])], [n, x >= 2000 ? one(['Two thousand?! Ravi, I will name my child after you!', 'You are not a friend, you are a bank with a heart!']) : x >= 500 ? one(who === 'poor' ? ['Thank you, Ravi. I will return it on salary day. I write everything down.', 'You saved my week, da.'] : ['Machane! Biriyani today!', 'King! You are a king! I always say it!']) : one(['Hundred? What is this, a bus ticket?', 'Hundred rupees... okay, tea and two parippuvada.']), x >= 500 ? 'cheer' : null]]); } })),
    { t: 'Say no', fn: () => converse([[P, one(['Not today. Work a little, no?', 'My wallet is also on a diet.', 'Do I look like a bank?']), 'stop'], [n, one(who === 'poor' ? ['Okay. I should not have asked.', 'Fine, fine. I will manage. I always do.'] : ['Miser! In school you shared even your lunch!', 'Four cars! FOUR! And no five hundred rupees!'])]]) }, { t: 'Tell him to get a job', fn: () => converse(who === 'poor' ? [[P, 'Come and work for me, Unni. I am serious.'], [n, 'Then who will be your friend? No, da. Friends first.']] : [[P, 'Come to the estate tomorrow. Your father will teach you.'], [n, 'Climb? Me? Ravi, I get dizzy on the sofa.']]) }], () => { n.askT = T + 60; });
}

// ------------------------------------------------------------------ Ravi walks by: here they come for money
function beg(n, dt) {
  const b = n.beg, d = dist(n, P); b.t += dt; n.free = true; n.dest = null; n.seated = 0; n.pose = null; if (P.mode !== 'foot' || d > 24 || b.t > 40) { if (b.said) G.say(n.name, one(['Always running from us!', 'Okay, okay. Rich people are busy.'])); n.beg = null; n.wants = 0; n.label = null; n.act = null; n.askT = T + 120; return; }
  if (d > 1.9) { step(n, P.x, P.z, d > 5 ? 4.6 : 2.4, dt); const q = { x: n.x, z: n.z }; push(q, .3, n.y + .55, n.y + 1.6); n.x = q.x; n.z = q.z; n.y = floorAt(n.x, n.z, n.y + .2); return; } n.v = 0; n.act = 'beg'; n.eye = P; if (!b.said) { b.said = 1; n.wants = one([200, 500, 500, 1000]); n.label = `Answer ${n.name}`; G.say(n.name, one(ASKS[n.who]).replace('{n}', money(n.wants))); G.snd?.voice(n); }
}

// ------------------------------------------------------------------ stealing at the market
let TH = null; export const theft = () => TH;
const seller = () => G.sites.find(s => s.name === 'veg')?.npcs[0];
export function fruit() { // you, at the crates
  G.menu('Fruit crates', [{ t: 'Buy a bunch of bananas', s: '₹20', no: G.money < 20, fn: () => { G.money -= 20; G.snd?.eat(); G.say('Vegetable seller', one(['Sweet ones, chetta. From Kanthalloor.', 'Paid and everything! God bless you.'])); } }, { t: 'Steal a bunch', s: 'risky', fn: steal }]);
}
function steal() {
  const n = ALL.map(w => F[w]).find(q => q.follow && !q.hidden && dist(q, P) < 12), v = seller(), seen = Math.random() < (n ? .42 : .6); P.hand = 0; P.gest = 'work'; P.gestT = T + 1.1; if (n) G.say(n.name, one(['Chetta, how much is this pumpkin? No, THAT pumpkin...', 'Uncle, look, a snake! Behind you!']));
  setTimeout(() => { if (G.mode !== 'play') return; if (!seen) { G.loot = (G.loot || 0) + 1; G.snd?.cash(); G.toast(`Nobody saw. You have ${G.loot} stolen ${G.loot > 1 ? 'bunches' : 'bunch'} of bananas. The tea shop buys them for ₹40 each.`); if (n) converse([[n, one(['Ha! Like the headmaster\'s mango tree!', 'My heart is beating like a chenda!'])]]); return; }
    if (v) { v.act = 'stop'; v.eye = P; setTimeout(() => { v.act = null; v.eye = null; }, 9000); } G.say('Vegetable seller', one(['Kallan! Thief! Somebody call the police!', 'Eda! My bananas! POLICE!'])); crime('Stealing at the market'); if (G.wanted) G.wanted.t = Math.min(G.wanted.t, -6); if (n) { setTimeout(() => { if (G.wanted) { G.say(n.name, one(['RUN! Every man for himself!', 'I told you! RUN!'])); n.follow = false; n.free = true; n.hurry = 5; n.fled = 1; n.fleeT = T + 100; } }, 1500); } }, 1000);
}
export function sellLoot(who) { const k = G.loot || 0; if (!k) return; G.loot = 0; G.money += k * 40; G.snd?.cash(); G.say(who, `${k > 1 ? 'These bananas' : 'This bunch'}... I will not ask where from. Take ${money(k * 40)}.`); }
// Unni and Anand on their own; you can watch it happen
function startTheft(sure) { const A = F.average, U = F.poor; if (TH || A.off || U.off || !A.here || !U.here || !(sure || Math.random() < .6)) return; TH = { ph: 0, t: 0 }; for (const n of [A, U]) { n.free = true; n.dest = null; n.beg = null; n.act = null; } }
function stepTheft(dt) {
  const A = F.average, U = F.poor, c = E.beat, h = TH, see = !A.hidden && dist(P, A) < 26, say = (n, s, p, d = 26) => { if (dist(P, n) < d) { G.say(n.short || n.name, s); G.snd?.voice(n); } n.act = p; }; h.t += dt; const to = (n, x, z, sp) => { const d = step(n, x, z, sp, dt); if (n.on) n.y = floorAt(n.x, n.z, n.y + .2); return d; };
  if (h.ph === 0) { U.eye = A; if (!h.a) { h.a = 1; say(A, 'Seller is on the phone. Watch and learn.'); } if (to(A, -20.1, 9.3, 1.5) < .2) { A.a = A.face = 0; A.act = 'work'; if (!h.b) { h.b = 1; h.t = 0; say(U, 'Anand, no. Put it back. Anand!', 'stop'); A.act = 'work'; } if (h.t > 3.2) { h.ph = 1; h.t = 0; const v = seller(); if (v) { say(v, 'Kallan! Thief! My bananas!', 'stop', 34); v.eye = A; h.v = v; } G.snd?.alert(); A.act = U.act = null; Object.assign(c, { x: -4, z: 21, y: 0, hidden: 0, a: Math.PI, act: null }); } } return; }
  if (h.ph === 1) { const W1 = [[-13, 6.3], [-8.9, 6.3], [-6.4, 9.5], [-6.3, 26], [-6.3, 40]]; for (const [n, o] of [[A, 0], [U, .9]]) { const i = n.ti || 0, q = W1[Math.min(i, 4)]; if (to(n, q[0] + o * .5, q[1] + o, n === A ? 4.1 : 4.5) < 1) n.ti = i + 1; } if (h.t > .8 && !h.c) { h.c = 1; say(U, 'RUN! I told you! RUN!', null, 30); } const q = dist(c, A) < dist(c, U) ? A : U; if (h.t > 1.4) to(c, q.x, q.z, c.speed); if (h.t > 2.2 && !h.d) { h.d = 1; say(c, 'Stop! Police! I know both your mothers!', null, 34); } if (dist(c, A) < 1.7 && dist(c, U) < 3.4 || h.t > 14) { h.ph = 2; h.t = 0; A.v = U.v = c.v = 0; A.ti = U.ti = 0; if (h.v) { h.v.act = null; h.v.eye = null; } U.x = A.x + .9; U.z = A.z + .3; A.act = U.act = 'held'; c.act = 'scold'; c.eye = A; if (see) converse([[c, 'Grown men! Stealing bananas!', 'scold'], [A, 'Sir, it was a social experiment.', 'held'], [U, 'I was only watching, sir. I have office tomorrow.', 'held'], [c, 'Tell it to the inspector. Walk!', 'scold']], { far: 40, end: () => h.go = 1 }); else h.go = 1; } return; }
  if (h.ph === 2) { if (!h.go && h.t < 24) return; h.ph = 3; h.t = 0; stopTalk(); for (const [n, k] of [[A, 0], [U, 1], [c, 2]]) { n.act = n === c ? null : 'held'; n.free = true; n.dest = null; n.hurry = 0; const s = n.speed; go(n, 'polF', { k: 'jail', x: 18.4 + k * .7, z: -12.4 }); n.walkSp = s; } c.speed = 1.6; return; }
  if (h.ph === 3) { for (const n of [A, U, c]) { walk(n, dt); if (n !== c) n.act = 'held'; } if (A.here && U.here || h.t > 90) { TH = null; c.speed = 5.3; c.hidden = 1; for (const n of [A, U]) { n.jail = G.day + 1; n.hidden = 1; n.act = null; n.dest = null; n.node = 'polF'; } G.toast(G.who === 'rich' ? 'Phone: "Ravi... it is Anand. We are at the police station. Small banana matter. Please come." (Bail is ₹500.)' : 'Your friends are at the police station.'); G.snd?.ding(); } }
}
export function policeDesk() {
  const l = ALL.map(w => F[w]).filter(n => n.jail && !n.off); if (!l.length) return G.say('Sub-inspector', G.wanted ? 'You? Here? Constable, hold them!' : one(['No complaints today. Keep it that way.', 'Somebody is stealing bananas in the evenings. You know anything?', 'Lost something? Found something? No? Then move.']));
  G.menu('Your friends are in the lock-up', [{ t: 'Pay bail and take them home', s: '₹500', no: G.money < 500, fn: () => { G.money -= 500; G.snd?.cash(); l.forEach((n, i) => { n.jail = 0; put(n, 'polF', { x: 18.2 + i * 1.5, z: -11.6, a: 0 }); n.dest = null; n.free = true; n.askT = T + 200; n.wait = T + 22; }); const [a, b] = l; converse([[{ ghost: 1, name: 'Sub-inspector', look: {}, x: 19, z: -15.4 }, 'Sign here. And buy these two a banana sometime.'], [P, 'Out. Both of you. Now.', 'scold'], [a, a.who === 'average' ? 'You came! I said you would come!' : 'I am so sorry, Ravi. Never again.', 'cheer'], [b || a, 'Please do not tell my mother.', 'beg'], [P, 'Five hundred rupees for ten rupees of bananas. Geniuses.']], { far: 40 }); } }, { t: 'Let them sit there till morning', fn: () => G.say('Sub-inspector', 'Good. They are singing in there. Badly.') }]);
}

// ------------------------------------------------------------------ every frame
let nextChat = 0, stealDay = 0;  const DAYS = { inv: 0 };
export function stepFriends(dt, t) {
  T = t; if (G.mode !== 'play') return; stepTalk(dt); for (let i = shut.length - 1; i >= 0; i--) if (T > shut[i][1]) { const k = shut[i][0]; shut.splice(i, 1); if (Math.hypot(P.x - k.x, P.z - k.z) > 1.4 && !ALL.some(w => F[w].on && Math.hypot(F[w].x - k.x, F[w].z - k.z) < 1.4)) k.set(false); else shut.push([k, T + 2]); }
  const h = G.hour, mine = G.who; if (TH) stepTheft(dt);
  for (const w of ALL) {
    const n = F[w]; if (n.off || TH && w !== 'rich') continue; if (n.jail) { if (G.day >= n.jail && h > 8) { n.jail = 0; n.node = 'polF'; n.hidden = 0; n.free = false; n.dest = null; } else continue; }
    if (n.follow) { follow(n, dt); with_(n); continue; } if (talking(n)) { n.v = 0; continue; } if (n.beg) { beg(n, dt); continue; } if (n.wait > T) { n.v = 0; continue; }
    // at the office desk
    if (n.desk) { const p = plan(w, h); if (p !== SPOTS.deskU) { n.desk = 0; n.hidden = 0; n.seated = 0; n.dest = null; n.node = 'offD'; n.free = false; n.x = N.offD.x; n.z = N.offD.z; n.y = .3; } else { if (T > n.desk) { Object.assign(n, DESK); n.hidden = 0; n.pose = 'type'; n.seated = 1; n.face = DESK.a; n.v = 0; } continue; } }
    const [id, s] = T < n.fleeT ? w === 'average' ? SPOTS.pcA : SPOTS.verU : plan(w, h); go(n, id, s); walk(n, dt); if (n.here) n.hurry = 0; if (n.hidden || !n.on) continue;
    const d = dist(n, P), here = d < 9 && Math.abs(n.y - P.y) < 1.2; if (!here || C) continue;
    if (mine === 'rich' && T > n.askT && P.mode === 'foot' && h > 6.8 && clearView({ x: P.x, y: P.y + 1.4, z: P.z }, { x: n.x, y: n.y + 1.4, z: n.z }) === 1) { const o = ALL.map(q => F[q]).find(q => q !== n && !q.off); if (!o.beg) { n.beg = { t: 0 }; continue; } }
    if (T > n.hiT && d < 6.5 && P.mode === 'foot') { n.hiT = T + rand(110, 170); if (mine !== 'rich' && w !== 'rich' && evening() && n.inv !== G.day) { n.inv = G.day; converse([[n, mine === 'poor' ? 'Unni! Office over? Come, evening walk!' : 'Anand! You are outside? In daylight? Come, evening walk!'], [P, 'Come, let us go.']], { end: () => { n.follow = true; n.talkT = T + 8; G.toast(`${n.name} walks with you. Go to the market, the festival ground or the jetty.`); } }); } else if (n.fled) { const f2 = n.fled === 2; n.fled = 0; G.say(n.name, one(f2 ? ['They caught you? I went to bring a lawyer. The lawyer was also eating.', 'How was the station? I heard the tea is good there.'] : ['You escaped? I was already home eating puttu.', 'I did not run away. I ran for help. Slowly.'])); } else { G.say(n.name, one(GREET[w][mine])); n.act = 'talk'; n.eye = P; const k = n; setTimeout(() => { if (!talking(k)) { k.act = null; k.eye = null; } }, 2600); } }
  }
  // the two you are not playing talk about you when you are near enough to overhear
  if (T > nextChat && !C && !TH) { nextChat = T + 2; const [a, b] = ALL.filter(w => w !== mine).map(w => F[w]); if (a.on && b.on && !a.hidden && !b.hidden && !a.follow && !b.follow && !a.beg && !b.beg && dist(a, b) < 5 && a.v < .1 && b.v < .1) { const d = Math.min(dist(P, a), dist(P, b)); if (d < 14 && d > 5) { nextChat = T + 32; const l = cast(one(GOSSIP[mine])); converse(l, { far: 17, about: 1 }); } } }
  if (C?.about && C.who.some(n => dist(P, n) < 4.2)) { const [a, b] = C.who; stopTalk(); const s = one(SHUSH); converse([[a, s[0].replace('{me}', me()), 'stop'], [b, s[1].replace('{me}', me()), 'cheer']]); }
  // evening: phone call, then trouble at the market
  if (mine !== 'rich' && h >= 17 && h < 17.2 && DAYS.inv !== G.day) { DAYS.inv = G.day; const n = F[mine === 'poor' ? 'average' : 'poor']; if (!n.follow && !n.jail) { G.toast(`${n.name} on the phone: "Evening walk, da! I am at the tea shop. Come fast."`); G.snd?.ding(); } }
  if (mine === 'rich' && h >= 18.2 && h < 18.85 && stealDay !== G.day && F.average.here && F.poor.here && F.average.dest?.endsWith('veg') && F.poor.dest?.endsWith('veg')) { stealDay = G.day; startTheft(G.day % 2 === 1); }
}
// things a friend says while walking beside you
function with_(n) {
  if (C || G.wanted || n.car && n.hidden && T < (n.talkT || 0) || T < (n.talkT || 0)) return; n.talkT = T + rand(26, 44); if (dist(n, P) > 7 && !n.car) return; const market = Math.hypot(P.x + 21, P.z - 8) < 15;
  if (market && n.who !== 'rich' && G.who !== 'rich' && n.tempt !== G.day) { n.tempt = G.day; return converse([[n, n.who === 'average' ? 'Eda... the seller is not looking. One bunch. Only one.' : 'Do not even think about those bananas. ... They do look sweet.'], [P, 'Shh. Act normal.']], { end: () => G.toast('Go to the crates and press E. You can buy bananas or steal them.') }); }
  const r = Math.random(); if (r < .45) gossip(n); else if (r < .72) memory(n); else converse([[n, one(WALKTALK)]]);
}
export const current = () => C; export { follow }; Object.assign(G, { fruit, policeDesk, sellLoot });
