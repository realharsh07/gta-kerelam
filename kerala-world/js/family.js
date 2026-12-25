// Families: Ravi's wife Lakshmi with Appu and Ammu, and Anand's mother and his always angry father.
import { G, dist, floorAt, money, turnTo } from './core.js';
import { LOOKS } from './people.js';
import { M, tint, kit } from './kit.js';
import { W } from './world.js';
import { person, step, E, unseen } from './actors.js';
import { P } from './player.js';
import { N, F, one, rand, go, put, walk, converse, talking, current, follow, drop } from './friends.js';
import { HOME, FATHER, AMMA } from './talk.js';

const H = Math.PI / 2, R = (x, z, y = .6) => ({ x: 98 + x, z: -44.4 + z, y }); let L, S, D, T = 0; const K = {}; // L Lakshmi, S Appu, D Ammu
const SP = {
  wKit: ['kitS', { ...R(7.6, -2.95), a: Math.PI, pose: 'work' }], wEat: ['din', { ...R(8.4, 6.35), a: 0, pose: 'eat', seated: 1 }], wSofa: ['g', { ...R(4.55, 7.8), a: -H, pose: 'phone2', seated: 1 }], wVer: ['ver', { ...R(1.9, 11.3), a: 0, pose: 'hips' }], wBed: ['hall', { hidden: 1 }],
  sEat: ['din2', { ...R(8.4, 8.05), a: Math.PI, pose: 'eat', seated: 1 }], dEat: ['din2', { ...R(10.4, 8.05), a: Math.PI, pose: 'eat', seated: 1 }], sTv: ['g2', { ...R(-3.6, 7.6), a: .2, pose: 'cheer' }], dTv: ['g2', { ...R(-2.6, 7.9), a: -.5, pose: 'idle' }], kBed: ['hall', { hidden: 1 }], yard: ['yd', {}]
};
for (const k in SP) SP[k][1].k = k;
const wifePlan = h => h < 6 || h >= 22 ? SP.wBed : h < 7.8 ? SP.wKit : h < 8.7 ? SP.wEat : h < 9.6 ? SP.wVer : h < 12.3 ? SP.wSofa : h < 13.8 ? SP.wEat : h < 15.6 ? SP.wSofa : h < 18.2 ? SP.wVer : h < 19.8 ? SP.wKit : h < 20.8 ? SP.wEat : SP.wSofa;
const kidPlan = (h, s) => h < 7.2 || h >= 21 ? SP.kBed : h < 8.6 ? s ? SP.sEat : SP.dEat : h < 12.3 ? SP.yard : h < 13.6 ? s ? SP.sEat : SP.dEat : h < 14.6 ? s ? SP.sTv : SP.dTv : h < 18.6 ? SP.yard : h < 19.8 ? s ? SP.sTv : SP.dTv : h < 20.6 ? s ? SP.sEat : SP.dEat : s ? SP.sTv : SP.dTv;
const RUN = [[88.6, -20.4], [93.6, -20.2], [95.4, -25.6], [91.2, -28.8], [88.6, -26.4]];

export function setupFamily(scene) {
  const f = { fam: 1, indoor: W.homes.rich }; L = E.wife = person({ look: LOOKS.wife, name: 'Lakshmi', her: 1, speed: 1.3, ...f, ask: () => wife() });
  S = E.son = person({ look: LOOKS.son, name: 'Appu', size: .68, kid: 1, speed: 1.6, ...f, ask: () => kid(S) }); D = E.daughter = person({ look: LOOKS.daughter, name: 'Ammu', her: 1, size: .58, kid: 1, speed: 1.5, ...f, ask: () => kid(D) });
  E.father.ask = () => dad(true); Object.assign(K, { L, S, D });
  // tender coconuts that fall while he works
  const g = (() => { const k = kit(); k.ball(tint(M.matte, '#7a9a35'), .13, 0, 0, 0, .92, 1.12, .92, 9); k.ball(tint(M.matte, '#5a4a2c'), .05, 0, .135, 0, 1, .5, 1, 6); return k.build(); })();
  for (let i = 0; i < 6; i++) { const m = i ? g.clone() : g; m.visible = false; scene.add(m); const n = { m, vy: 0, vx: 0, vz: 0, live: false, a: null }; n.a = { x: 0, y: -99, z: 0, r: 1.4, label: () => G.who === 'average' ? 'Pick up the coconut for Acha' : G.who === 'rich' ? 'Drink the tender coconut' : 'Take the coconut', fn: () => pick(n) }; G.acts.push(n.a); nuts.push(n); }
}
export function resetFamily(h) {
  const play = G.mode === 'play'; for (const n of [L, S, D]) { Object.assign(n, { follow: false, car: null, act: null, eye: null, seated: 0, pose: null, chase: 0, hugT: T + 4, talkT: T + 5, off: !play, hidden: play ? 0 : 1 }); if (play) { const [id, s] = n === L ? wifePlan(h) : kidPlan(h, n === S); put(n, id, s); } }
  const f = E.father; f.short = G.who === 'average' ? 'Acha' : 'Sukumaran'; Object.assign(f, { lead: null, busy: false, act: null, eye: null, scoldT: T + (h < 7.4 ? 3 : 1), met: 0, seen: 0, rest: 0 }); for (const n of nuts) { n.live = false; n.m.visible = false; n.a.y = -99; } got = 0; ammaT = -1e9;
}
const cast = l => l.map(([c, s, p]) => [c === 'R' ? G.who === 'rich' ? P : F.rich : K[c], s, p]);

// ------------------------------------------------------------------ husband and wife
const ASKME = [
  ['What day is it today, Ravi?', [['Our anniversary!', 'You remembered! ... It is next week. But good, very good.', 'cheer'], ['Tuesday?', 'You will sleep in the car tonight. Choose any one of the four.', 'scold'], ['The day my wife looks beautiful', 'Hmm. Smooth. Wash your hands, food is ready.', 'talk']]],
  ['Where did the five thousand rupees in the cupboard go?', [['I gave it to Unni and Anand', 'I knew it. At least you told the truth. They are good boys. Expensive, but good.', 'hips'], ['What cupboard?', 'The cupboard you are standing in front of, Ravi!', 'scold'], ['It is for your gift. A surprise.', 'Oh! Now you really must buy one. I will wait.', 'cheer']]],
  ['You missed Ammu\'s dance practice today.', [['I am sorry. I will come tomorrow.', 'Tell her, not me. She waited at the gate for you.', 'talk'], ['I had work at the estate', 'The coconuts will be there next year, Ravi. She will not be six again.', 'scold'], ['I will take both of them out this evening', 'Ice cream also. Everybody heard you say it.', 'cheer']]],
  ['Do I look different today?', [['New saree. It suits you.', 'He noticed! Somebody write down the date!', 'cheer'], ['Did you cut your hair?', 'Last month, Ravi. Last month!', 'scold'], ['You always look the same', 'That is not the answer. Try again tomorrow.', 'hips']]]
];
function wife(again) {
  const w = G.who, gf = again !== 1 ? G.gifts(L, w === 'rich' ? 'wife' : 'host') : []; if (w !== 'rich') { if (gf.length) return G.menu('Lakshmi', [...gf, { t: 'Just talk', fn: () => wife(1) }]); if (F.rich.here && dist(F.rich, L) < 6 && Math.random() < .4) return converse(cast(one(HOME.couple))); converse([[L, one(HOME.wifeTo[w])], [P, one(w === 'average' ? ['Coming, Lakshmi chechi!', 'You are the only one in this house who understands me.'] : ['I ate already, chechi. Really.', 'Thank you, chechi. Next time, promise.'])]], { end: () => { if (Math.random() < .4) { G.snd?.eat(); G.toast('Lakshmi gave you a plate of unniyappam.'); } } }); return; }
  G.menu('Lakshmi', [...gf,
    { t: 'Talk with her', fn: () => converse(cast(one(HOME.couple))) },
    { t: 'Ask how her day is going', fn: () => { const [q, l] = one(ASKME); converse([[P, one(['How is your day going?', 'All good at home?', 'You are quiet today.'])], [L, q, 'hips']], { end: () => G.menu(`Lakshmi: "${q}"`, l.map(([a, r, p]) => ({ t: a, fn: () => converse([[P, a + (/[.!?]$/.test(a) ? '' : '.')], [L, r, p]]) }))) }); } },
    { t: 'Give money for shopping', s: '₹2,000', no: G.money < 2000, fn: () => { G.money -= 2000; G.snd?.cash(); converse([[P, 'Take the children shopping. Onam is coming.'], [L, one(['Two thousand? With two children? Ravi, have you ever been inside a shop?', 'Thank you. I will buy you a shirt also. A normal one.']), 'cheer']]); } },
    { t: 'Talk about the children', fn: () => converse([[P, 'How are the little ones?'], [L, one(['Appu fought with the tuition teacher. He won.', 'Ammu told the whole class that her father talks to coconuts.', 'They miss you, Ravi. Go and play with them. They are in the yard.'])]]) },
    L.follow ? { t: 'Let us go back home', fn: () => home() } : { t: 'Come out with me', fn: () => converse([[P, 'Come, let us go out. Leave everything.'], [L, one(['With you? In the daytime? Is everything all right?', 'Wait, my slippers. ... Okay, go, go, before you change your mind!']), 'cheer']], { end: () => { L.follow = true; L.talkT = T + 14; G.toast('Lakshmi is coming with you. Take a car from the shed.'); } }) }
  ]);
}
const home = () => { for (const n of [L, S, D]) if (n.follow) drop(n); };

// ------------------------------------------------------------------ father and children, and the two uncles
function quiz(n) { const a = 3 + Math.floor(Math.random() * 9), b = 4 + Math.floor(Math.random() * 8), r = a * b, l = [r, r + (Math.random() < .5 ? a : -b), r + (Math.random() < .5 ? 2 : -2)].sort(() => Math.random() - .5); G.menu(`${n.name}: "What is ${a} times ${b}?"`, l.map(x => ({ t: String(x), fn: () => converse(x === r ? [[P, `${x}.`], [n, one(['Correct! You are a genius!', 'Yes! Now do my whole homework book!']), 'cheer']] : [[P, `${x}.`], [n, `Wrong! It is ${r}! Even Ammu knows that!`, 'cheer'], [P, 'I was testing you.']]) }))); }
function kid(n) {
  const w = G.who, me = w === 'rich' ? 'Acha' : w === 'average' ? 'Anand uncle' : 'Unni uncle'; if (n.chase > T) return caughtKid(n);
  G.menu(n.name, [...G.gifts(n, n === S ? 'son' : 'daughter'),
    { t: 'Talk', fn: () => { if (w === 'rich') return converse(cast(one(HOME.kids))); const [c, s, p] = one(HOME.uncle[w]); converse([[K[c], s, p], [P, one(w === 'average' ? ['Shh! Do not tell your father!', 'Grown-up? Me? Never.', 'Level forty-one, my friend.'] : ['After you finish your homework.', 'Ask your father. No... ask me.', 'That is a long story. With mangoes.'])]]); } },
    { t: 'Help with maths', fn: () => quiz(n) }, { t: 'Play catch', no: P.y > .4, fn: () => { n.chase = T + 32; n.tag = null; n.follow = false; n.free = true; n.dest = null; n.seated = 0; n.pose = null; G.say(n.name, `Catch me, ${me}! You cannot catch me!`); G.snd?.voice({ ...n, look: { female: 1 } }); G.toast(`Run and catch ${n.name}. Get close and touch ${n.her ? 'her' : 'him'}.`); } },
    { t: 'Give pocket money', s: '₹50', no: G.money < 50, fn: () => { G.money -= 50; G.snd?.cash(); converse([[P, 'For sweets. Only one packet!'], [n, one([`Thank you, ${me}! You are my favourite today!`, 'Fifty? Things cost more now, you know.', 'I will save it. In my stomach.']), 'cheer']]); } },
    ...(w === 'rich' ? [n.follow ? { t: 'Go home to Amma', fn: () => converse([[P, 'Go to Amma now.'], [n, 'Okay... five more minutes?']], { end: () => drop(n) }) } : { t: 'Come with me', fn: () => converse([[P, 'Come, we go for a round!'], [n, one(['Can I press the horn?', 'Yes! In the red car! The RED car!']), 'cheer']], { end: () => { for (const q of [S, D]) if (q === n || dist(q, n) < 12) { q.follow = true; q.talkT = T + 15; } G.toast('The children are coming with you.'); } }) }] : [])
  ]);
}
function caughtKid(n) { n.chase = 0; n.free = true; n.dest = null; converse([[P, 'Caught you!', 'cheer'], [n, one(['Not fair! You have long legs!', 'I let you win, because you are old.', 'Again! Again!']), 'cheer']]); }
function playYard(dt) { // Ammu runs after Appu, round and round
  const q = K.play ||= { i: 0, wait: 0, chase: 1 }; if (S.dest !== 'yd|yard' || D.dest !== 'yd|yard' || !S.here || !D.here) return; const near = dist(P, S) < 60; if (!near || talking(S) || talking(D) || S.chase > T || D.chase > T) return;
  if (q.wait > T) { S.v = D.v = 0; S.act = q.p; D.act = q.p2; S.eye = D; D.eye = S; return; } S.act = D.act = S.eye = D.eye = null; const [x, z] = RUN[q.i]; if (step(S, x, z, 2.9, dt) < .5) q.i = (q.i + 1 + (Math.random() < .3 ? 1 : 0)) % RUN.length; S.y = floorAt(S.x, S.z, .3);
  if (dist(S, D) > 1.0) step(D, S.x - Math.sin(S.a) * .6, S.z - Math.cos(S.a) * .6, 2.75, dt); D.y = floorAt(D.x, D.z, .3); q.t = (q.t || 0) + dt; if (q.t > 11) { q.t = 0; q.wait = T + 4.5; S.v = D.v = 0; q.p = one(['cheer', 'hips', 'talk']); q.p2 = one(['cheer', 'stop', 'cheer']); if (dist(P, S) < 15 && !current()) converse(cast(one(HOME.play)), { far: 18 }); }
}
function runAway(n, dt) { // your turn to catch them
  if (talking(n)) return; const d = dist(P, n); if (d < 1.15) return caughtKid(n); if (n.v < .1) { n.tag = null; } if (!n.tag || dist(n, { x: n.tag[0], z: n.tag[1] }) < .6 || d < 2.6 && T > (n.turnT || 0)) { n.turnT = T + .9; n.tag = [...RUN, [101, -24], [104.5, -27.5], [98, -16]].filter(q => dist(n, { x: q[0], z: q[1] }) > 1.2).sort((a, b) => sc(b) - sc(a))[Math.floor(Math.random() * 2)]; } function sc(q) { return Math.hypot(q[0] - P.x, q[1] - P.z) - Math.hypot(q[0] - n.x, q[1] - n.z) * .55; }
  step(n, n.tag[0], n.tag[1], d < 3.5 ? 4.9 : 3.4, dt); n.y = floorAt(n.x, n.z, n.y + .3);
}

// ------------------------------------------------------------------ Anand's father: scolds, walks to the field, climbs, and scolds from the top
const nuts = []; let got = 0; const YARD = { x: 92.9, z: -15.4, a: .5 };
export function dad(asked) {
  const n = E.father, w = G.who, gf = asked && asked !== 2 && !n.up ? G.gifts(n, w === 'average' ? 'father' : 'chettan') : []; if (gf.length) return G.menu(n.short, [...gf, { t: 'Just talk', fn: () => dad(2) }]); if (w === 'average') { if (n.up) { G.say('Acha', one(FATHER.up)); G.snd?.voice(n); return; } n.scoldT = T + 60; const field = n.x > 38 && n.x < 72 && n.z < -9; return converse([[n, one(field ? FATHER.work : FATHER.see), 'scold'], [P, one(FATHER.back), 'held'], [n, one(FATHER.see), 'scold']], { end: () => { if (asked && field) G.toast('Stand near the palm. When coconuts fall, press E to collect them. Acha pays ₹20 each.'); } }); }
  if (w === 'rich') return converse([[n, one(['Good crop this month, sir.', 'Twenty palms done, sir. Twenty more.', 'Sir... if you have some job for my son. Any job. Even holding a rope.'])], [P, one(['Come down carefully, Sukumaran chetta.', 'Do not call me sir. You carried me on your shoulders.', 'I asked Anand. He said he is allergic to mornings.'])]]);
  converse([[n, one(['Unni mone, going to office? Good boy. Take my son also.', 'See? Unni works. My son works only his thumbs.', 'Fresh coconut? Come to the field, I will drop one for you.'])], [P, one(['Anand is not that bad, chetta.', 'He will change, chetta. One Monday.'])]]);
}
function stepDad(dt, h) {
  const n = E.father, w = G.who, d = dist(P, n), work = h >= 7.4 && h < 16.6; n.busy = talking(n); if (n.busy) { n.v = 0; if (n.lead) n.busy = true; return; }
  // when you visit the mansion he is there first, rope in hand, about to climb
  if (work && !n.lead && n.met !== G.day && P.x > 61 && P.x < 135 && P.z < 11 && (P.x > 71 || P.z > -9) && n.home !== true && d > 24 && unseen(n.x, n.z, 32) && (unseen(YARD.x, YARD.z) || dist(P, YARD) > 29)) { n.lead = 'yard'; Object.assign(n, { x: YARD.x, z: YARD.z, y: 0, a: YARD.a, face: YARD.a, node: 'manM', free: false, pose: 'hips', v: 0, tree: null, up: false, dest: null, here: true, hidden: 0 }); }
  if (n.lead === 'yard') { n.v = 0; n.y = 0; if (!work && d > 20) return walkOff(n); if (d < 8 && P.mode === 'foot' && Math.abs(P.y - n.y) < 1.3 && !current()) { n.met = G.day; n.scoldT = T + 50;
    if (w === 'average') converse([[n, 'So! Lazy boy found the way to Ravi\'s house. For work? No. For snacks!', 'scold'], [P, one(FATHER.back), 'held'], [n, one(FATHER.see), 'scold'], [n, 'This palm I do last. Now I go to the field. Come and see how money grows. Walk!', 'talk']], { end: () => { walkOff(n); G.toast('Follow your father to the coconut field and watch him climb.'); } });
    else converse(w === 'rich' ? [[n, 'Sir! I was just going to climb. First the field, then this one.'], [P, 'Take your time, Sukumaran chetta. Is Anand working anywhere?'], [n, 'Working? Sir, he gets tired from yawning.', 'hips']] : [[n, 'Unni mone! Tell me, how did your mother make you, and what did I do wrong with mine?', 'hips'], [P, 'He is a good friend, chetta.'], [n, 'Friend, yes. Son... pending. I am going to the field now.']], { end: () => walkOff(n) }); } return; }
  if (n.lead === 'go') { if (w === 'average' && n.waits && d > 17 && d < 60 && dist(n, N.estF) > 6) { n.v = 0; n.a = n.face = turnTo(n.a, Math.atan2(P.x - n.x, P.z - n.z), dt * 5); n.pose = 'hips'; if (T > n.scoldT && d < 40) { n.scoldT = T + 14; G.say('Acha', one(['Walk faster! Even my shadow is waiting for you!', 'Your phone is heavier than my rope? Come!'])); } return; } n.pose = null; walk(n, dt); if (n.here) { const t = [...W.palms].sort((a, b) => Math.hypot(a[0] - n.x, a[1] - n.z) - Math.hypot(b[0] - n.x, b[1] - n.z))[0]; Object.assign(n, { lead: null, tree: t, ph2: 0, i: 99, home: false, dest: null, waits: 0, speed: 1.55 }); if (w === 'average' && d < 25) G.say('Acha', 'Stand there and learn. Hands, feet, rope. Like this.'); } return; }
  if (w === 'average' && P.mode !== 'ride' && T > n.scoldT && d < (n.up ? 7 : 6.5) && !current() && Math.abs(P.y - (n.up ? 0 : n.y)) < 1.6) { if (n.up) { n.scoldT = T + 28; G.say('Acha', one(FATHER.up)); G.snd?.voice(n); } else if (P.mode === 'foot' && (n.seen !== G.day || !n.v)) { n.seen = G.day; dad(); } else { n.scoldT = T + 34; G.say('Acha', one(P.mode === 'drive' ? ['Whose vehicle is that? You do not even have a cycle!', 'Driving around like a minister! Go and find work!'] : FATHER.see)); G.snd?.voice(n); } }
  // he also catches Anand when you are only watching
  if (w !== 'average' && !F.average.off && !F.average.hidden && !n.up && n.on && F.average.on && dist(n, F.average) < 4.5 && T > (n.sonT || 0) && !current() && d < 16) { n.sonT = T + 90; converse([[n, one(FATHER.see), 'scold'], [F.average, one(FATHER.back), 'held']], { far: 20 }); }
}
function walkOff(n) { n.lead = 'go'; n.pose = null; n.speed = 1.7; n.free = false; n.node = 'manM'; n.waits = 1; n.dest = null; go(n, 'estF', { k: 'dad' }); }
G.nuts = (x, z) => { let k = 0; for (const n of nuts) { if (k > 2) break; if (n.live && T - n.t < 60) continue; k++; const a = Math.random() * 6.28, r = .25 + Math.random() * .3; Object.assign(n, { live: true, t: T, wait: k * .7, vy: 0, vx: Math.cos(a) * r, vz: Math.sin(a) * r }); n.m.position.set(x + Math.cos(a) * .3, 9.1, z + Math.sin(a) * .3); n.a.y = -99; } };
function stepNuts(dt) { for (const n of nuts) { if (!n.live) continue; if ((n.wait -= dt) > 0) continue; const p = n.m.position; n.m.visible = true; if (n.a.y < -9) { n.vy -= 9.8 * dt; p.y += n.vy * dt; p.x += n.vx * dt; p.z += n.vz * dt; n.m.rotation.x += dt * 3; const g = floorAt(p.x, p.z, .3) + .13; if (p.y < g) { p.y = g; if (n.vy < -2) { n.vy *= -.28; if (dist(P, p) < 25) G.snd?.step(.9); } else { n.a.x = p.x; n.a.z = p.z; n.a.y = g; } } } if (T - n.t > 150) { n.live = false; n.m.visible = false; n.a.y = -99; } } }
function pick(n) { n.live = false; n.m.visible = false; n.a.y = -99; P.gest = 'work'; P.gestT = T + .8; G.snd?.click(); if (G.who === 'average') { got++; G.money += 20; G.snd?.cash(); if (got % 3 === 0) { G.say('Acha', one(FATHER.good)); G.toast(`${got} coconuts collected. You earned ₹${got * 20} today. Real work!`); } else G.toast('Coconut collected. ₹20 from Acha.'); } else { G.snd?.eat(); G.say('', G.who === 'rich' ? 'Cold, sweet coconut water, from your own tree.' : 'Sweet coconut water. Sukumaran chetta waves from the top: "Drink, mone!"'); } }

// ------------------------------------------------------------------ Amma and the rice tin
let ammaT = -1e9; const clock = () => G.day * 24 + G.hour;
G.amma = (n, again) => {
  const w = G.who, gf = again !== 1 ? G.gifts(n, w === 'average' ? 'amma' : 'aunty') : []; if (gf.length && w !== 'average') return G.menu('Amma', [...gf, { t: 'Just talk', fn: () => G.amma(n, 1) }]); if (w === 'poor') return converse([[n, one(['Unni mone! Come in. Anand is at that computer again.', 'You are thin, Unni. Sit, eat puttu.', 'Tell my son how you got the office job. Slowly, so that he understands.'])], [P, one(['Amma, you make the best puttu in Punnakkadavu.', 'He will find something, Amma.'])]]); if (w === 'rich') return converse([[n, one(['Ravi mone! Such a big man and you still come to our kitchen.', 'You three used to eat from one plate, right here.', 'Did Anand ask you for money? Do not give him!'])], [P, one(['Your fish curry is worth more than my cars, Amma.', 'He is my brother, Amma. Let him ask.'])]]);
  G.menu('Amma', [...gf,
    { t: 'Amma, I need some money', fn: () => { if (clock() - ammaT < 3) return converse([[P, 'Amma... little more?', 'beg'], [n, one(AMMA.again), 'scold']]); const s = Math.random() < .72 ? one([100, 150, 200]) : 0; ammaT = clock(); converse([[P, one(['Amma, I need some money.', 'Amma... my beautiful Amma... some money?']), 'beg'], [n, one(AMMA.scold), 'scold'], [P, one(['Last time, Amma. Promise.', 'I will return it when I am famous.', 'Amma, please, people are waiting.']), 'beg'], [n, one(AMMA.scold), 'scold'], ...(s ? [[n, one(AMMA.give).replace('{n}', money(s))]] : [[n, one(AMMA.none), 'stop']])], { end: () => { if (s) { G.money += s; G.snd?.cash(); G.toast(`Amma gave you ${money(s)} after a good scolding.`); } else G.toast('No money this time. Ask again later, or help Acha at the coconut field.'); } }); } },
    { t: 'What is there to eat?', fn: () => converse([[P, 'Amma, what is there to eat?'], [n, one(['Puttu and kadala, on the table. Wash your hands. BOTH hands.', 'For people who work: fish curry. For you: also fish curry. Go, sit.'])]]) },
    { t: 'Where is Acha?', fn: () => converse([[P, 'Where is Acha?'], [n, G.hour >= 7.4 && G.hour < 17 ? 'Where he is every day while you sleep. At Ravi\'s estate, on top of a tree. Go and help him!' : 'At home, and angry. So behave.', 'hips']], { end: () => { if (G.hour >= 7.4 && G.hour < 17) { G.mark?.({ x: 54, z: -9, name: 'Coconut field' }); G.toast('The coconut field is marked on your map.'); } } }) },
    { t: 'I will find a job tomorrow', fn: () => converse([[P, 'Amma, tomorrow I will find a job. Pakka.'], [n, one(['Yesterday also there was a tomorrow.', 'I will light a lamp. A big one.', 'Say it to the calendar. It has heard it more than me.'])]]) }
  ]);
};

// ------------------------------------------------------------------ every frame
export function stepFamily(dt, t) {
  T = t; if (G.mode !== 'play') return; const h = G.hour, rich = G.who === 'rich'; stepDad(dt, h); stepNuts(dt);
  for (const n of [L, S, D]) {
    if (n.follow) { follow(n, dt); if (T > n.talkT && T > (K.out || 0) && !current() && !G.wanted && (dist(n, P) < 6 || n.car)) { n.talkT = T + rand(60, 100); K.out = T + rand(32, 50); converse(cast(one(n === L ? HOME.couple : HOME.kids)).filter(l => l[0] === P || l[0].follow)); } continue; }
    if (talking(n)) { n.v = 0; continue; } if (n.chase > T) { runAway(n, dt); continue; } if (n.chase) { n.chase = 0; n.free = true; n.dest = null; G.say(n.name, 'I won! I won!'); } if (n.hug) { hug(n, dt); continue; }
    const [id, s] = n === L ? wifePlan(h) : kidPlan(h, n === S); go(n, id, s); if (!(id === 'yd' && n.here)) walk(n, dt);
  }
  playYard(dt); if (current() || P.mode !== 'foot') return; const kids = S.on && !S.hidden && !S.follow, dk = Math.min(dist(P, S), dist(P, D));
  if (rich) { // they see their father and come running
    if (kids && dk < 11 && dk > 2 && T > S.hugT && Math.abs(P.y - S.y) < .8 && !S.seated) { S.hugT = D.hugT = T + rand(100, 150); for (const n of [S, D]) { n.hug = T + 7; n.free = true; n.dest = null; n.act = null; n.eye = null; n.pose = null; } G.say('Ammu', 'Acha is here! Acha!'); }
    else if (L.on && !L.hidden && dist(P, L) < 4.5 && Math.abs(P.y - L.y) < .8 && T > L.talkT) { L.talkT = T + rand(80, 130); converse(cast(one(HOME.couple))); }
    else if (kids && L.on && L.seated === S.seated && dist(L, S) < 7 && dk < 9 && T > (K.mom || 0)) { K.mom = T + 60; converse(cast(one(HOME.mother))); }
  } else { const r = F.rich, ok = r.on && !r.hidden && !r.follow && r.v < .1;
    if (kids && dk < 6 && T > S.hugT) { S.hugT = T + rand(90, 140); const [c, s, p] = one(HOME.uncle[G.who]); converse([[K[c], s, p]]); }
    else if (ok && T > (K.over || 0) && dist(P, r) < 10) { if (L.on && dist(L, r) < 6) { K.over = T + 45; converse(cast(one(HOME.couple)), { far: 14 }); } else if (S.on && !S.hidden && dist(S, r) < 7) { K.over = T + 45; converse(cast(one(HOME.kids)), { far: 14 }); } } }
}
function hug(n, dt) { const d = dist(n, P); if (T > n.hug || d < 1.3 + (n === D ? 0 : .25)) { n.v = 0; n.act = 'cheer'; n.eye = P; if (T > n.hug - 6.2 && !current() && Math.min(dist(S, P), dist(D, P)) < 2) { S.hug = D.hug = 0; for (const q of [S, D]) { q.free = true; q.dest = null; } converse(cast(one(HOME.kids))); } if (T > n.hug) { n.hug = 0; n.act = null; n.eye = null; n.free = true; n.dest = null; } return; } step(n, P.x, P.z, 3.9, dt); n.y = floorAt(n.x, n.z, n.y + .3); }
