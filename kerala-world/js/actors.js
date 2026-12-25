// Everyone who is not you: people indoors, pedestrians, the father's working day, estate guards, the police.
import { G, clamp, dist, turnTo, floorAt, push, clearView } from './core.js';
import { makePerson, pose, detail, randomLook, LOOKS } from './people.js';
import { W, ARMS, rnd, rr } from './world.js';
import { sig, place, nose, kerb } from './traffic.js';

let scene; const E = {}; export { E };
export const person = o => { const n = { a: 0, y: 0, speed: 1.25, ph: rnd() * 6, i: 0, v: 0, out: true, ...o }; G.npcs.push(n); return n; };

export function setupActors(sc) {
  scene = sc; const TALK = [['Namaskaram!', 'Hot day, no?'], ['Bus or auto? Auto is faster.'], ['The mall is new. My father sold that land.'], ['Careful on the road, chetta.'], ['Did you eat?'], ['Sadya at the temple tomorrow. Come.']];
  // pedestrians walk loops on the pavements and use the crossings only when the lights let them
  const p = 6.3, c = 8.9, loops = [
    [[60, -p], [c, -p], [c, p, 1], [42, p], [c, p], [c, -p, 1]], [[-60, -p], [-c, -p], [-c, p, 1], [-46, p], [-c, p], [-c, -p, 1]], [[p, -64], [p, -c], [-p, -c, 1], [-p, -64], [-p, -c], [p, -c, 1]], [[p, 32], [p, c], [-p, c, 1], [-p, 32], [-p, c], [p, c, 1]],
    [[-46, -p], [-c, -p], [-p, -c], [-p, -60], [-p, -c], [-c, -p]], [[p, -46], [p, -c], [c, -p], [62, -p], [c, -p], [p, -c]], [[-34, -8], [-34, -14], [-46, -13], [-20, -13]], [[-p, 33], [-p, c], [-c, p], [-44, p], [-c, p], [-p, c]]
  ];
  for (let i = 0; i < 14; i++) { const l = loops[i % loops.length], n = person({ look: randomLook(), name: 'Passer-by', path: i > 7 ? [...l].reverse().map((q, j, a) => [q[0], q[1], a[(j + a.length - 1) % a.length][2] && l.length ? a[(j + a.length - 1) % a.length][2] : 0]) : l, loop: 1, speed: rr(1.1, 1.5), talk: () => TALK[i % TALK.length], ped: 1 }); n.i = 1 + (i % (l.length - 1)); const a = n.path[n.i - 1], b = n.path[n.i], t = rnd() * (b[2] ? 0 : .8); n.x = a[0] + (b[0] - a[0]) * t; n.z = a[1] + (b[1] - a[1]) * t; }
  const R = W.homes.rich, w = (x, z) => R.W(x, z), at = (x, z) => { const [a, b] = w(x, z); return { x: a, z: b }; };
  E.guard = person({ look: LOOKS.guard, name: 'Security guard', ...at(3.0, 37.6), a: 0, post: at(3.0, 37.6), guard: 1, talk: q => q === 'rich' ? ['Good morning, sir. All quiet at the gate.', 'Shall I call the driver, sir?'] : ['Ravi sir said his friends can come in till ten at night.', 'You three were in school together? Sir never told me!', 'After ten at night nobody goes in. Not even friends.'] });
  E.guard2 = person({ look: { ...LOOKS.guard, skin: '#6e452d' }, name: 'Security guard', ...at(4.6, 30.6), a: .4, post: at(4.6, 30.6), talk: q => q === 'rich' ? ['Cars are washed, sir.'] : ['Look at the cars, but do not touch. They have more insurance than me.'] });
  person({ look: { skin: '#6e452d', top: '#8a5a48', bottom: '#5b6f86', mundu: 1 }, name: 'Gardener', ...at(-12, 20), pose: 'work', a: 2, talk: q => q === 'rich' ? ['The hibiscus is flowering well, sir.'] : ['Appu broke three flower pots today. I counted.'] });
  E.father = person({ look: LOOKS.father, name: 'Sukumaran (climber)', x: -80.4, z: -13, a: 0, speed: 1.55, father: 1, talk: q => q === 'average' ? E.father.up ? ['Stay back, mone! Coconuts coming down!'] : ['Mone, I am at the estate till five. Help your mother.', 'Forty palms today. My father did sixty.', 'One day you will climb something better than a coconut tree.'] : q === 'rich' ? ['Good crop this month, sir.'] : ['Fresh coconut? Ask at the estate gate.'] });
  person({ look: { skin: '#7f5237', top: '#c98a1e', bottom: '#8c2f2f', mundu: 1, female: 1, bun: 1, pallu: '#8c2f2f' }, name: 'Estate worker', x: 48.8, z: -21, a: -1.6, pose: 'work', talk: () => ['Three hundred nuts in this pile. I counted twice.'] }); person({ look: { skin: '#6e452d', top: '#e4e0d4', bottom: '#4f7d5a', mundu: 1 }, name: 'Estate worker', x: 60, z: -44, a: .6, pose: 'work', talk: () => ['Sukumaran is the best climber in Punnakkadavu.'] });
  person({ look: { skin: '#7f5237', top: '#7d6a58', bottom: '#5b6f86', mundu: 1 }, name: 'Fisherman', x: 2.6, z: 98.6, y: .36, a: 0, talk: () => ['Karimeen are biting today.', 'That houseboat costs more than my whole street.', 'Water is deep here. Stay on the jetty.'] });
  person({ look: { skin: '#8d5e40', top: '#5a7fa8', bottom: '#2f3440' }, name: 'Neighbour', x: -11, z: 73.8, a: 1.6, talk: q => q === 'poor' ? ['Unni! Office today also?', 'The office auto fare went up again.'] : [G.hour >= 8 && G.hour < 16 ? 'Looking for Unni? He is at the office.' : 'Unni? Evening he walks with that lazy friend of his.'] });
  E.cop = person({ look: LOOKS.police, name: 'Police officer', x: 0, z: 0, hidden: 1, cop: 1, speed: 5.9, talk: () => ['Move along.'] });
}

// ------------------------------------------------------------------ walking
export function step(n, tx, tz, sp, dt) {
  const dx = tx - n.x, dz = tz - n.z, d = Math.hypot(dx, dz); if (d < .08) { n.v = 0; return d; } const m = Math.min(d, sp * dt); n.x += dx / d * m; n.z += dz / d * m; n.a = turnTo(n.a, Math.atan2(dx, dz), 1 - Math.exp(-dt * 7)); n.v = sp; n.ph += m * (sp > 3 ? 2.35 : 4.1); return d;
}
// keep people out of parked vehicles
export function around(n) { for (const v of G.vehicles) { if (v.gone || v.ai || Math.abs(v.x - n.x) > 6 || Math.abs(v.z - n.z) > 6) continue; const c = Math.cos(v.a), s = Math.sin(v.a), dx = n.x - v.x, dz = n.z - v.z, l = dx * c - dz * s, w = dx * s + dz * c, a = v.K.L + .25 - Math.abs(l), b = v.K.Wd + .25 - Math.abs(w); if (a <= 0 || b <= 0) continue; if (b < a) { const X = b * (w < 0 ? -1 : 1), g = .02 * (l < 0 ? -1 : 1); n.x += X * s + g * c; n.z += X * c - g * s; } else { const L = a * (l < 0 ? -1 : 1), g = .03 * (w < 0 ? -1 : 1); n.x += L * c + g * s; n.z += -L * s + g * c; } } }
function walker(n, dt, P) {
  const q = n.path[n.i]; if (n.ped && q[2] && !n.crossing) { n.v = 0; const near = dist(n, { x: q[0], z: q[1] }); if (near < .3) { n.i = (n.i + 1) % n.path.length; return; } n.a = turnTo(n.a, Math.atan2(q[0] - n.x, q[1] - n.z), dt * 4); if (!sig.walk) return; n.crossing = true; }
  if (n.pause > 0) { n.pause -= dt; n.v = 0; return; } if (P.mode === 'foot' && Math.abs(P.y - n.y) < 1 && dist(P, n) < .85) { // stop for a moment, then walk around you
    const ux = q[0] - n.x, uz = q[1] - n.z, l = Math.hypot(ux, uz) || 1, px = P.x - n.x, pz = P.z - n.z; if (px * ux + pz * uz > 0) { if ((n.bump = (n.bump || 0) + dt) < .9) { n.v = 0; return; } const s = px * uz - pz * ux > 0 ? -1 : 1; step(n, n.x + ux / l * .3 + uz / l * s, n.z + uz / l * .3 - ux / l * s, n.speed, dt); return; } } else n.bump = Math.max(0, (n.bump || 0) - dt * .3);
  const d = step(n, q[0], q[1], n.crossing ? Math.max(1.9, n.speed) : n.speed, dt); if (n.ped) { if (n.on) around(n); n.y = floorAt(n.x, n.z, .3); } else if (q[2]) n.y = q[2]; if (d < .25) { n.crossing = false; n.i = (n.i + 1) % n.path.length; if (rnd() < .25) n.pause = rr(1, 4); }
}

// ------------------------------------------------------------------ the father: home, walk, climb, walk, home
const WALK = [[-84.3, -11], [-84.3, -6.4], [-60, -6.3], [-8.9, -6.3], [-6.3, -8.9], [6.3, -8.9], [8.9, -6.3], [48, -6.4], [54, -7.2], [54, -12]];
function father(n, dt, h) {
  if (n.lead || n.busy) return;
  const work = h >= 7.4 && h < 17; n.up = false; if (work) n.home = false;
  if (work) { if (n.i < WALK.length) { if (n.dir === -1) { n.dir = 1; n.i = Math.min(n.i + 1, WALK.length - 1); } n.pose = null; n.hiddenIn = false; n.y = 0; if (step(n, ...WALK[n.i], n.speed, dt) < .2) n.i++; return; } climb(n, dt); }
  else { n.pose = null; if (n.i >= WALK.length) { n.i = WALK.length - 1; n.y = 0; n.tree = null; } n.dir = -1; if (n.i >= 0 && n.i < WALK.length && !n.home) { if (step(n, ...WALK[n.i], n.speed, dt) < .2) { n.i--; if (n.i < 0) { n.i = 0; n.home = true; } } return; } n.home = true; n.v = 0; n.x = -80.6; n.z = -16.6; n.y = .5; n.a = 0; n.pose = 'idle'; if (h > 5 && h < 7.4 || h >= 17) return; }
  if (work) n.home = false;
}
function climb(n, dt) {
  if (!n.tree) { n.k = ((n.k ?? 2) + 5) % W.palms.length; n.tree = W.palms[n.k]; n.ph2 = 0; n.y = 0; n.pose = null; }
  const [x, z] = n.tree, gx = x + .42, gz = z + .1;
  if (n.ph2 === 0) { n.y = 0; if (step(n, gx, gz, n.speed, dt) < .15) { n.ph2 = 1; n.a = -Math.PI / 2; } return; }
  n.v = 0; n.a = -Math.PI / 2; n.up = n.y > .5; const bend = u => .9 * (u / 11) ** 2; if (n.ph2 === 1) { n.pose = 'climb'; n.y = Math.min(8.6, n.y + dt * .75); if (n.y >= 8.6) { n.ph2 = 2; n.t = 0; G.nuts?.(x, z); } } else if (n.ph2 === 2) { n.pose = 'climb'; if ((n.t += dt) > 7) { n.ph2 = 3; } } else { n.pose = 'climb'; n.y = Math.max(0, n.y - dt * 1.3); if (n.y === 0) { n.tree = null; n.pose = null; return; } } n.x = x + .42; void bend;
}
export function fatherTo(h) { const n = E.father; Object.assign(n, { tree: null, y: 0, pose: null, up: false, dir: 1 }); if (h >= 9 && h < 17) { n.i = WALK.length; n.home = false; n.x = 54; n.z = -13; } else if (h >= 7.4 && h < 9) { n.i = 2; n.home = false; n.x = -70; n.z = -6.3; } else { n.i = 0; n.dir = -1; n.home = true; } }

// ------------------------------------------------------------------ estate security: warning, second warning, police
const inEstate = P => P.x > 71.3 && P.x < 127.8 && P.z > -75.2 && P.z < -8.4;
function security(dt, P) {
  const s = E.sec ||= { t: 0, st: 0, calm: 0 }, g = E.guard, inside = inEstate(P), open = G.hour >= 6 && G.hour < 22; if (G.who === 'rich' || open) { s.t = s.st = 0; if (dist(g, g.post) > .4) { g.pose = null; step(g, g.post.x, g.post.z, 1.8, dt); g.y = floorAt(g.x, g.z, g.y + .3); return; } g.v = 0; g.a = turnTo(g.a, 0, dt * 3); const d = dist(P, g); g.pose = d < 7 && G.who === 'rich' ? 'salute' : null; if (d < 7 && !s.hi) { s.hi = 1; G.say('Security guard', G.who === 'rich' ? 'Welcome home, sir!' : G.who === 'average' ? 'Anand! Go in, go in. Your father is also here.' : 'Good day, Unni. Ravi sir\'s friends can go in.'); } if (d > 25) s.hi = 0; return; }
  if (!inside) { s.t = Math.max(0, s.t - dt); if (s.st && (s.calm += dt) > 6) { if (s.st < 3) G.say('Security guard', 'Good. Stay out.'); s.st = 0; s.calm = 0; } if (dist(g, g.post) > .4) { g.pose = null; step(g, g.post.x, g.post.z, 1.6, dt); } else { g.v = 0; g.a = turnTo(g.a, 0, dt * 3); g.pose = dist(P, g) < 6 && P.mode !== 'ride' ? 'wave' : null; if (g.pose && !s.hi) { s.hi = 1; G.say('Security guard', 'Visiting time is over. Come after six in the morning.'); } if (dist(P, g) > 25) s.hi = 0; } return; }
  s.calm = 0; s.t += dt; if (s.st < 3 && dist(P, g) > 2.4 && P.mode !== 'drive') { g.pose = null; const bx = g.x, bz = g.z; step(g, P.x, P.z, dist(P, g) > 8 ? 5.4 : 3, dt); const q = { x: g.x, z: g.z }; push(q, .3, .5, 1.6); g.x = q.x; g.z = q.z; if (Math.hypot(g.x - bx, g.z - bz) < .004) g.v = 0; g.y = floorAt(g.x, g.z, g.y + .3); } else { g.v = 0; g.a = turnTo(g.a, Math.atan2(P.x - g.x, P.z - g.z), dt * 6); g.pose = s.st === 3 ? 'salute' : 'wave'; }
  if (s.st === 0 && s.t > .6) { s.st = 1; G.say('Security guard', 'It is after ten. Nobody can be inside now. Go home!'); G.toast('The mansion is closed to visitors from 10 pm to 6 am. Leave now.'); } else if (s.st === 1 && s.t > 8) { s.st = 2; G.say('Security guard', 'Last warning. Leave or I call the police!'); } else if (s.st === 2 && s.t > 15) { s.st = 3; G.say('Security guard', 'Hello, police station? Someone broke into the estate. Come fast!'); G.crime('Trespassing at the estate'); }
}

// ------------------------------------------------------------------ police: the jeep drives out, an officer gets down and chases on foot
export function crime(why) { if (G.wanted) { G.wanted.cool = 0; return; } G.wanted = { why, t: 0, cool: 0, hold: 0 }; G.toast(`Police are coming. ${why}. Get away or lose them.`); G.snd?.alert(); }
const JEEP = { route: [], sp: 0 };
function axis(p) { return Math.abs(p.x) >= Math.abs(p.z) ? [Math.sign(p.x), 0] : [0, Math.sign(p.z)]; }
// places the camera cannot see, so help can arrive without popping up in view
let eye = null;
export const unseen = (x, z, far = 1e9) => { if (!eye || Math.hypot(x - eye.position.x, z - eye.position.z) > far || clearView(eye.position, { x, y: 1.4, z }) < 1) return true; const dx = x - eye.position.x, dz = z - eye.position.z, d = Math.hypot(dx, dz) || 1, e = eye.matrixWorld.elements, l = Math.hypot(e[8], e[10]) || 1; return (dx * -e[8] + dz * -e[10]) / (d * l) < .3; };
function jeepNear(P, j) { // bring the jeep round by another road
  const r = roadPoint(P), ax = r.z === 0 && Math.abs(r.x) > 0; for (const k of [48, -48, 64, -64, 80, -80]) { const x = ax ? r.x + k : 0, z = ax ? 0 : r.z + k; if (Math.abs(x) > 122 || z > 78 || z < -78 || Math.hypot(x - P.x, z - P.z) < 40 || !unseen(x, z, 75)) continue; if (G.vehicles.some(v => v !== j && !v.gone && Math.hypot(v.x - x, v.z - z) < 7)) continue; j.x = x; j.z = z; j.a = Math.atan2(-(r.z - z), r.x - x); j.v = 10; j.y = 0; place(j); return true; } return false;
}
function copNear(P, c) { // the officer found another way in
  for (const d of [5.5, 4.5, 3.6, 3]) for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, x = P.x + Math.sin(a) * d, z = P.z + Math.cos(a) * d; if (!unseen(x, z)) continue; const y = floorAt(x, z, P.y + .3), q = { x, z }; if (Math.abs(y - P.y) > .4) continue; push(q, .32, y + .5, y + 1.6); if (Math.hypot(q.x - x, q.z - z) > .02 || clearView({ x: P.x, y: P.y + 1.2, z: P.z }, { x, y: y + 1.2, z }) < 1) continue; c.x = x; c.z = z; c.y = y; return true; } return false;
}
function police(dt, P) {
  const j = G.jeep, w = G.wanted, c = E.cop; W.alarm = w || JEEP.back ? w ? j : null : null; if (P.v === j) { return; }
  if (!w) { if (c.hidden) { const [hx, hz, ha] = j.home; if (Math.hypot(j.x - hx, j.z - hz) > 1 && !JEEP.parked) { chase(j, { x: hx, z: hz }, dt, 9, true); if (Math.hypot(j.x - hx, j.z - hz) < 5) { [j.x, j.z, j.a] = [hx, hz, ha]; j.v = 0; place(j); } } } else { if (step(c, j.x, j.z, 2.4, dt) < 2.4) c.hidden = 1; } return; }
  if (c.hidden && w.t > 2 && dist(P, j) > 26) { const q = dist(P, j); if (q < (w.jb ?? 1e9) - 4) { w.jb = q; w.slow = 0; } else if ((w.slow = (w.slow || 0) + dt) > 6 && (w.sent || 0) < 3) { if (jeepNear(P, j)) { w.jb = null; w.slow = 0; w.sent = (w.sent || 0) + 1; } else w.slow = 5; } } else w.slow = 0;
  if (!c.hidden && P.mode !== 'drive') { const s = Math.hypot(P.x - c.x, P.z - c.z, (P.y - c.y) * 3); if (s < (w.best ?? 1e9) - .5) { w.best = s; w.lag = 0; } else if ((w.lag = (w.lag || 0) + dt) > 6) { if (!w.pin || Math.hypot(P.x - w.pin[0], P.z - w.pin[1]) > 7) w.pin = [P.x, P.z, 0]; if (++w.pin[2] > 2) { c.x = P.x + Math.sin(P.a) * .9; c.z = P.z + Math.cos(P.a) * .9; c.y = P.y; w.best = null; w.lag = 0; G.say('Police officer', 'Nowhere to run now. Come with me!'); } else if (copNear(P, c)) { w.best = null; w.lag = 0; G.say('Police officer', 'There you are! Do not move!'); } else w.lag = 3; } } else w.best = null;
  w.t += dt; const d = dist(P, j), near = Math.min(d, c.hidden ? 1e9 : dist(P, c)), onFoot = P.mode !== 'drive';
  // lose them: out of sight for a while
  if (near > 62 && w.t > 14) { if ((w.cool += dt) > 12) { G.wanted = null; E.sec && (E.sec.st = 0); G.toast('You lost the police.'); G.snd?.ding(); return; } } else w.cool = Math.max(0, w.cool - dt * 2);
  const slow = P.mode === 'drive' ? Math.abs(P.v.v) < 2.2 : true;
  if (c.hidden) { const k = kerb(P.x, P.z), far = k.d > 9.5 && onFoot, tgt = far ? JEEP.stop ||= { x: P.x, z: P.z, k } : P; if (!far) JEEP.stop = null; if (w.t > 1.2) chase(j, far ? roadPoint(P) : { x: P.x, z: P.z }, dt, onFoot && d < 16 ? 7 : 19); if ((onFoot && d < 13 || far && dist(j, roadPoint(P)) < 9 || !onFoot && slow && d < 9) && Math.abs(j.v) < 9) { j.v *= .9; if (Math.abs(j.v) < 3) { j.v = 0; c.hidden = 0; const [x, z] = nose(j, .3, 1.7); c.x = x; c.z = z; c.y = 0; G.say('Police officer', 'Stop! Police!'); } } void tgt; }
  else { if (!onFoot && Math.abs(P.v.v) > 6 && dist(c, P) > 12) { if (step(c, j.x, j.z, 6, dt) < 2.6 || dist(c, j) > 40) c.hidden = 1; } else { const s = dist(P, c); if (s > (onFoot ? 1.0 : 2.6)) { const bx = c.x, bz = c.z; step(c, P.x, P.z, c.speed, dt); const q = { x: c.x, z: c.z }; push(q, .3, c.y + .5, c.y + 1.6); if (Math.hypot(q.x - bx, q.z - bz) < c.speed * dt * .3) { const a = Math.atan2(P.x - bx, P.z - bz) + (E.dodge ||= 1) * 1.3; q.x = bx + Math.sin(a) * c.speed * dt; q.z = bz + Math.cos(a) * c.speed * dt; push(q, .3, c.y + .5, c.y + 1.6); if (rnd() < .01) E.dodge *= -1; } c.x = q.x; c.z = q.z; c.y = floorAt(c.x, c.z, c.y + .3); } else { c.v = 0; c.a = turnTo(c.a, Math.atan2(P.x - c.x, P.z - c.z), dt * 8); } } }
  const got = !c.hidden && Math.abs(P.y - c.y) < 1.6 && dist(P, c) < (onFoot ? 1.45 : 3.1) && slow; w.hold = got ? w.hold + dt : Math.max(0, w.hold - dt); if (w.hold > (onFoot ? .55 : 1.5)) { if (G.caught() !== false) w.hold = -99; }
}
const roadPoint = P => Math.abs(P.x) > Math.abs(P.z) ? { x: clamp(P.x, -128, 128), z: 0 } : { x: 0, z: clamp(P.z, -88, 82) };
// steer towards a target, going through the junction when it is on another road
function chase(j, t, dt, vmax, home) {
  let gx = t.x, gz = t.z; const onX = Math.abs(j.z) < 9, onZ = Math.abs(j.x) < 9, d0 = Math.hypot(j.x - gx, j.z - gz), aj = axis(j), at = axis(t), same = aj[0] === at[0] && aj[1] === at[1], mid = Math.hypot(j.x, j.z);
  if (!home && Math.hypot(j.x - j.home[0], j.z - j.home[1]) < 7 && d0 > 14) { gx = 11.4; gz = -2; } else if (d0 > 16) {
    if (!onX && !onZ) { const r = roadPoint(j); gx = r.x; gz = r.z; } else { // keep to the middle of the road, turn at the junction
      const r = roadPoint(t), use = same || mid < 9 ? at : aj, goal = same || mid < 9 ? r.x * use[0] + r.z * use[1] : 0, c = j.x * use[0] + j.z * use[1], n = c + clamp(goal - c, -11, 11); gx = use[0] * n; gz = use[1] * n; if (Math.hypot(gx - j.x, gz - j.z) < 6) { gx = t.x; gz = t.z; }
    }
  }
  const want = Math.atan2(-(gz - j.z), gx - j.x); let e = (want - j.a) % (Math.PI * 2); if (e > Math.PI) e -= 2 * Math.PI; if (e < -Math.PI) e += 2 * Math.PI; const d = Math.hypot(gx - j.x, gz - j.z);
  if (JEEP.rev > 0) { JEEP.rev -= dt; j.v = -4; j.a -= clamp(e, -1, 1) * dt * 1.1; } else { const v = Math.min(vmax, 5 + d0 * .5) * (Math.abs(e) > .5 ? .4 : 1); j.v += clamp(v - j.v, -14 * dt, 6.5 * dt); j.a += clamp(e * 3, -1.5, 1.5) * Math.min(1, Math.abs(j.v) / 5) * dt; }
  const x0 = j.x, z0 = j.z; move(j, dt); if (!(JEEP.rev > 0) && Math.hypot(j.x - x0, j.z - z0) < 1.1 * dt && d0 > 9) JEEP.stuck = (JEEP.stuck || 0) + dt; else JEEP.stuck = 0; if (JEEP.stuck > .7) { JEEP.rev = 1.1; JEEP.stuck = 0; } j.load = 1; void home;
}
// move a freely driven vehicle and keep it out of walls and other vehicles; returns how hard it hit
export function move(v, dt) {
  const K = v.K, ghost = v === G.jeep && !v.drv && eye && Math.hypot(v.x - eye.position.x, v.z - eye.position.z) > 38; v.x += Math.cos(v.a) * v.v * dt; v.z -= Math.sin(v.a) * v.v * dt; let hit = 0; const n = K.L > 1.5 ? 3 : 2;
  for (let i = 0; i < n; i++) { const o = K.L > 1.5 ? (i - 1) * (K.L - K.Wd) : (i ? 1 : -1) * (K.L - K.Wd), [x, z] = nose(v, o), q = { x, z }; const h = push(q, K.Wd, v.y + .32, v.y + 1.3, true); let dx = q.x - x, dz = q.z - z;
    for (const u of G.vehicles) if (u !== v && !u.gone && !(ghost && u.ai) && Math.abs(u.x - v.x) < 9 && Math.abs(u.z - v.z) < 9) { const m = u.K.L > 3 ? 4 : u.K.L > 1.5 ? 2 : 1; for (let k = 0; k < m; k++) { const [ux, uz] = nose(u, m === 1 ? 0 : -u.K.L + u.K.Wd + k * 2 * (u.K.L - u.K.Wd) / (m - 1)), ex = x + dx - ux, ez = z + dz - uz, r = K.Wd + u.K.Wd, d = Math.hypot(ex, ez); if (d < r && d > .001) { dx += ex / d * (r - d); dz += ez / d * (r - d); if (u.ai) u.v *= .6; else if (u.K.L < 1.5 && !u.rig) { u.x -= ex / d * (r - d) * .6; u.z -= ez / d * (r - d) * .6; place(u); } hit = Math.max(hit, .3); } } }
    if (h || dx || dz) { v.x += dx; v.z += dz; const l = Math.hypot(dx, dz); if (l > 1e-4) { const f = (dx * Math.cos(v.a) - dz * Math.sin(v.a)) / l * Math.sign(v.v || 1); if (f < -.25) { hit = Math.max(hit, -f * Math.abs(v.v)); v.v *= 1 + f * .9; } else v.v *= 1 - Math.min(.5, dt * 2); if (o && f > -.8) v.a += (dx * Math.sin(v.a) + dz * Math.cos(v.a)) * (o > 0 ? -1 : 1) * .25 / K.L; } }
  }
  const [fx, fz] = nose(v, K.base / 2), [bx, bz] = nose(v, -K.base / 2), yf = floorAt(fx, fz, v.y + .1, .4), yb = floorAt(bx, bz, v.y + .1, .4), k = 1 - Math.exp(-dt * 14); v.y += ((yf + yb) / 2 - v.y) * k; v.pitch = (v.pitch || 0) + (Math.atan2(yf - yb, K.base) - (v.pitch || 0)) * k; place(v); return hit;
}
export function resetPolice() { const j = G.jeep; G.wanted = null; E.cop.hidden = 1; [j.x, j.z, j.a] = j.home; j.v = 0; j.y = 0; j.pitch = 0; place(j); JEEP.rev = 0; JEEP.stop = null; if (E.sec) Object.assign(E.sec, { t: 0, st: 0, calm: 0, hi: 0 }); Object.assign(E.guard, { ...E.guard.post, y: 0, pose: null }); W.alarm = null; }

// ------------------------------------------------------------------ every frame
const shown = [];
export function stepActors(dt, t, P, cam, frame, view) {
  eye = view; if (P.mode !== 'menu') security(dt, P); police(dt, P); father(E.father, dt, G.hour); shown.length = 0;
  const each = (n, live) => {
    const d = Math.hypot(n.x - cam.x, n.z - cam.z), on = live && !n.hidden && d < (n.inside ? 26 : W.lv.people) && !(n.inside && Math.abs(n.y - cam.y) > 5.6); n.on = on; if (!on) { if (n.rig) n.rig.mesh.visible = false; if (n.ped && d < 110) walker(n, dt, P); return; }
    if (!n.rig) { n.rig = makePerson(n.look, n.size); scene.add(n.rig.mesh); n.rig.mesh.position.set(n.x, n.y, n.z); } n.rig.mesh.visible = true; detail(n.rig, d); shown.push(n);
    if (n.path) walker(n, dt, P); const near = dist(P, n), turn = near < 2.3 && !n.path && !n.guard && !n.cop && !n.father && !n.seated && n.pose !== 'work' && Math.abs(P.y - n.y) < 1; const a = n.eye && !n.seated ? Math.atan2(n.eye.x - n.x, n.eye.z - n.z) : turn ? Math.atan2(P.x - n.x, P.z - n.z) : n.a; n.face = turnTo(n.face ?? n.a, a, 1 - Math.exp(-dt * 6));
    // step out of the way of a car
    if (n.out && P.mode === 'drive' && Math.abs(P.v.v) > 2 && !n.cop) { const v = P.v, dx = n.x - v.x, dz = n.z - v.z, f = (dx * Math.cos(v.a) - dz * Math.sin(v.a)) * Math.sign(v.v), s = dx * Math.sin(v.a) + dz * Math.cos(v.a); if (f > -v.K.L && f < v.K.L + 3 && Math.abs(s) < v.K.Wd + .75) { const m = dt * 6 * (s >= 0 ? 1 : -1); n.x += Math.sin(v.a) * m; n.z += Math.cos(v.a) * m; if (t > (n.cry || 0)) { n.cry = t + 6; G.say(n.name, ['Ayyo! Look where you drive!', 'Eda! Are you blind?', 'Slow down, chetta!'][Math.floor(rnd() * 3)]); } } }
    const name = n.v > .1 ? n.v > (n.kid ? 2.4 : 3) ? 'run' : 'walk' : n.act && n.pose !== 'climb' && !n.car ? n.seated ? 'chat' : n.act : n.wave > t ? 'wave' : n.pose || 'idle'; pose(n.rig, name, t + (n.ph0 ??= rnd() * 9), n.ph, dt); n.rig.mesh.position.set(n.x, n.y, n.z); n.rig.mesh.rotation.y = n.path || n.v > .1 ? n.a : n.face; n.rig.blob.visible = n.pose !== 'climb' && !n.car;
  };
  for (const n of G.npcs) each(n, !n.indoor || n.y < .45 || !!n.indoor.inner?.visible); for (const s of G.sites) for (const n of s.npcs) { if (!n.rig && !s.live) continue; if (n.v === undefined) Object.assign(n, { v: 0, ph: rnd() * 6, i: 0, y: n.y || 0, speed: n.speed || 1.2, out: !s.interior }); each(n, s.live && (!s.interior || s.inner?.visible)); }
}
export const people = shown;
export { ARMS, nose };
