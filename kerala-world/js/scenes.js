// Short films in the real places of the game: Unni at the office, Anand's long night, Ravi's newspaper.
// Each shot says how long it lasts, what is said, where the camera is and what the people do.
import * as THREE from 'three';
import { M, ROOM, kit, tint, v3 } from './kit.js';
import { makePerson, pose, detail, LOOKS } from './people.js';
import { G, lerp, clamp } from './core.js';
import { W, setMood, roomLight } from './world.js';
import { P } from './player.js';

const H = Math.PI / 2, mt = c => tint(M.matte, c), cl = c => tint(M.cloth, c), ease = u => u * u * (3 - 2 * u), part = (u, a, b) => clamp((u - a) / (b - a), 0, 1);
let root, on = null, S = null, A = {}, T = 0, shake = 0, items = [], sheets = null, paper = null, cup = null, hid = [];
export const showing = () => on;
export function setupScenes(scene) { root = new THREE.Group(); scene.add(root); }

// ------------------------------------------------------------------ props
function page(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
const lines = (g, x, y, w, n, s = 9, c = '#4a463e') => { g.fillStyle = c; for (let i = 0; i < n; i++) g.fillRect(x, y + i * s, w * (i === n - 1 ? .55 : .9 + (i * 7 % 3) * .05), 3); };
// a sheet of office paper; forty of them fly in one draw call
function makeSheets() {
  const t = page(128, 180, g => { g.fillStyle = '#fbfaf4'; g.fillRect(0, 0, 128, 180); g.fillStyle = '#1d6b43'; g.fillRect(12, 12, 60, 8); lines(g, 12, 34, 104, 14, 9, '#8d928c'); g.strokeStyle = '#c23a2c'; g.lineWidth = 2; g.strokeRect(78, 146, 38, 18); });
  const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(.21, .297), new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide }), 44); m.frustumCulled = false; m.count = 0; m.p = []; const c = new THREE.Color(); for (let i = 0; i < 44; i++) m.setColorAt(i, c.setScalar(.74 + (i * 7 % 10) * .028)); return m;
}
const D = new THREE.Object3D();
function throwSheets(n, x, y, z, vy, spread) { const [wx, wz] = S.W(x, z); for (let i = 0; i < n && sheets.p.length < 44; i++) { const a = Math.random() * 6.283, r = (.35 + Math.random()) * spread; sheets.p.push({ x: wx + Math.sin(a) * .15, y: y + Math.random() * .3, z: wz + Math.cos(a) * .15, vx: Math.sin(a) * r, vz: Math.cos(a) * r, vy: vy * (.6 + Math.random() * .6), a, b: Math.random() * 6, w: 3 + Math.random() * 5, o: Math.random() * 6 }); } sheets.count = sheets.p.length; }
function stepSheets(dt) {
  if (!sheets?.count) return; sheets.p.forEach((q, i) => {
    if (!q.rest) { q.vy = Math.max(-1.15, q.vy - 7 * dt); const k = Math.exp(-dt * 1.6); q.vx *= k; q.vz *= k; const fall = q.vy < 0 ? 1 : .2; q.x += (q.vx + Math.sin(T * 2.6 + q.o) * .7 * fall) * dt; q.z += (q.vz + Math.cos(T * 2.2 + q.o) * .7 * fall) * dt; q.y += q.vy * dt; q.b += q.w * dt; const g = S.top?.(q.x, q.z) ?? S.fy; if (q.y < g + .012) { q.y = g + .012 + i * .0004; q.rest = 1; q.b = -H; } if (q.y > S.fy + 2.85) { q.y = S.fy + 2.85; q.vy = -.3; } }
    D.position.set(q.x, q.y, q.z); D.rotation.set(q.rest ? -H : q.b, q.rest ? 0 : q.a, q.rest ? q.a : 0, 'YXZ'); if (q.rest) D.rotation.set(-H, 0, q.a); D.updateMatrix(); sheets.setMatrixAt(i, D.matrix);
  }); sheets.instanceMatrix.needsUpdate = true;
}
const THING = {
  file: k => { k.box(cl('#f2c418'), .24, .05, .32, 0, -.025, 0); k.box(mt('#fbfaf4'), .22, .03, .3, .01, -.012, 0); }, mug: k => { k.cyl(tint(M.paint, '#c23a2c'), .04, .036, .09, 0, -.045, 0, 14); k.rod(tint(M.paint, '#c23a2c'), v3(.04, .02, 0), v3(.065, 0, 0), .008); k.rod(tint(M.paint, '#c23a2c'), v3(.065, 0, 0), v3(.04, -.025, 0), .008); },
  keys: k => { k.box(M.dark, .44, .025, .15, 0, -.012, 0); for (let i = 0; i < 3; i++) k.box(mt('#4a4d52'), .4, .008, .03, 0, .013, -.045 + i * .042); }, folder: k => { k.box(cl('#2f6d8c'), .23, .06, .31, 0, -.03, 0); }, box: k => { k.box(mt('#c9a273'), .3, .16, .22, 0, -.08, 0); }
};
function toss(id, x, y, z, vx, vy, vz) { const k = kit(); THING[id](k); const m = k.build(!!S.room), [wx, wz] = S.W(x, z), c = Math.cos(S.ry), s = Math.sin(S.ry); m.position.set(wx, y, wz); root.add(m); items.push({ m, vx: vx * c + vz * s, vy, vz: -vx * s + vz * c, sx: 4 + Math.random() * 6, sz: 3 + Math.random() * 6, h: id === 'mug' ? .04 : .03 }); }
function stepItems(dt) { for (const q of items) { if (q.rest) continue; const p = q.m.position; q.vy -= 9.8 * dt; p.x += q.vx * dt; p.y += q.vy * dt; p.z += q.vz * dt; q.m.rotation.x += q.sx * dt; q.m.rotation.z += q.sz * dt; const g = (S.top?.(p.x, p.z) ?? S.fy) + q.h; if (p.y < g && q.vy < 0) { p.y = g; if (q.vy < -1.6) { G.snd?.thud(clamp(-q.vy / 7, .2, .8)); q.vy *= -.3; q.vx *= .55; q.vz *= .55; } else { q.rest = 1; q.m.rotation.x = 0; q.m.rotation.z = q.h > .035 ? H : 0; } } } }

// the village newspaper; the outside pages face away from the reader
const HEAD = ['Coconut price falls again. Coconuts not informed.', 'Two banana thieves escape in Punnakkadavu market. Police say they know both mothers.', 'Kaveri Mall escalator still a staircase.', 'Temple elephant Kuttan turns 48, refuses cake.', 'Rain expected. Rain also expected tomorrow.', 'Houseboat owner says engine noise is part of nature.'];
export const news = () => HEAD[Math.floor(Math.random() * HEAD.length)];
export function newspaper() {
  const F = '"Baloo Chettan 2", sans-serif', tree = (g, x, y, s) => { g.strokeStyle = '#5a564c'; g.lineWidth = 4 * s; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 6 * s, y - 30 * s, x + 2 * s, y - 56 * s); g.stroke(); g.lineWidth = 3 * s; for (let i = 0; i < 7; i++) { const a = -2.9 + i * .45; g.beginPath(); g.moveTo(x + 2 * s, y - 56 * s); g.quadraticCurveTo(x + Math.cos(a) * 18 * s, y - 56 * s + Math.sin(a) * 20 * s, x + Math.cos(a) * 32 * s, y - 56 * s + Math.sin(a) * 14 * s + 8 * s); g.stroke(); } }, man = (g, x, y, s, curly) => { g.fillStyle = '#3a362f'; g.beginPath(); g.arc(x, y - 30 * s, 9 * s, 0, 7); g.fill(); if (curly) for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(x - 9 * s + i * 3 * s, y - 38 * s - Math.sin(i / 6 * 3.14) * 4 * s, 4 * s, 0, 7); g.fill(); } g.fillRect(x - 11 * s, y - 20 * s, 22 * s, 26 * s); };
  const front = page(1024, 720, (g, w, h) => {
    g.fillStyle = '#efe8d6'; g.fillRect(0, 0, w, h); g.fillStyle = '#20201c'; g.textAlign = 'center'; g.font = `800 74px ${F}`; g.fillText('പുന്നക്കടവ് വാർത്ത', 768, 82); g.font = `700 22px ${F}`; g.fillText('PUNNAKKADAVU NEWS   ·   ₹6   ·   ALL THE GOSSIP, MOST OF THE FACTS', 768, 114); g.fillRect(532, 124, 472, 4);
    g.font = `800 44px ${F}`; g.fillText('BANANA THIEVES', 768, 176); g.fillText('STRIKE AGAIN', 768, 218); g.fillStyle = '#cfc6b0'; g.fillRect(540, 238, 260, 190); g.fillStyle = '#b9b09a'; g.fillRect(540, 388, 260, 40); man(g, 630, 400, 1.7, 1); man(g, 706, 404, 1.6); g.fillStyle = '#e0b81c'; for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(660 + i * 6, 380 + i * 3, 14, 4, .5 + i * .2, 0, 7); g.fill(); } lines(g, 816, 244, 186, 20); lines(g, 540, 446, 460, 9); g.textAlign = 'left'; g.fillStyle = '#20201c'; g.font = `800 30px ${F}`; g.fillText('Kuttan the elephant is 48', 540, 562); lines(g, 540, 578, 460, 13);
    g.textAlign = 'center'; g.fillStyle = '#9c1c22'; g.fillRect(20, 20, 472, 210); g.fillStyle = '#ffe27a'; g.font = `800 62px ${F}`; g.fillText('ഓണം ഓഫർ', 256, 104); g.font = `800 40px ${F}`; g.fillText('KAVERI MALL', 256, 160); g.font = `600 24px ${F}`; g.fillText('SAREES, GOLD, TOYS', 256, 200); g.fillStyle = '#d8cfb8'; g.fillRect(20, 250, 472, 200); tree(g, 110, 446, 2.2); tree(g, 260, 440, 2.6); tree(g, 400, 446, 2); lines(g, 20, 470, 226, 25); lines(g, 266, 470, 226, 25); g.fillStyle = '#00000018'; g.fillRect(508, 0, 8, h);
  });
  const back = page(1024, 720, (g, w, h) => { g.fillStyle = '#efe8d6'; g.fillRect(0, 0, w, h); g.fillStyle = '#20201c'; g.font = `800 40px ${F}`; g.fillText('Coconut price falls again', 24, 60); g.fillText('Boat race on Sunday', 540, 60); lines(g, 24, 84, 226, 34); lines(g, 266, 84, 226, 14); g.fillStyle = '#d8cfb8'; g.fillRect(266, 226, 226, 170); tree(g, 330, 390, 1.8); tree(g, 430, 392, 1.6); lines(g, 24, 414, 468, 30); g.fillStyle = '#c9d2d0'; g.fillRect(540, 84, 460, 200); g.fillStyle = '#7a2c22'; g.beginPath(); g.moveTo(560, 230); g.quadraticCurveTo(760, 268, 970, 226); g.lineTo(988, 176); g.lineTo(950, 214); g.lineTo(560, 220); g.fill(); for (let i = 0; i < 12; i++) man(g, 600 + i * 28, 220, .8); lines(g, 540, 304, 226, 42); lines(g, 784, 304, 216, 24); g.strokeStyle = '#20201c'; g.lineWidth = 2; for (let i = 0; i < 8; i++) for (let j = 0; j < 7; j++) { g.strokeRect(784 + i * 27, 530 + j * 26, 27, 26); if ((i * 5 + j * 3) % 4 === 0) g.fillRect(784 + i * 27, 530 + j * 26, 27, 26); } g.fillStyle = '#00000018'; g.fillRect(508, 0, 8, h); });
  const g = new THREE.Group(), mk = (t, s, side) => { const q = new THREE.PlaneGeometry(.36, .52), u = q.attributes.uv; for (let i = 0; i < 4; i++) u.setX(i, u.getX(i) * .5 + (side > 0 ? .5 : 0)); const m = new THREE.Mesh(q, new THREE.MeshStandardMaterial({ map: t, roughness: .95 })); m.castShadow = true; m.position.x = .18; if (s < 0) { m.rotation.y = Math.PI; } return m; };
  // seen from outside the front page is on the right; seen from the reader's chair the inner pages read left to right
  for (const s of [1, -1]) { const h = new THREE.Group(); h.rotation.y = s > 0 ? .22 : Math.PI - .22; h.add(mk(front, s, s)); const b = mk(back, -s, -s); b.position.z = -.003 * s; h.add(b); g.add(h); } g.position.set(0, .98, .4); g.rotation.x = -.16; return g;
}

// ------------------------------------------------------------------ people in a scene; places are in the building's own coordinates
function put(r, x, z, y, a, name = 'idle', o = {}) { r.to = [x, z, y, a, name, o]; }
function draw(r, dt) {
  if (!r.to) { r.mesh.visible = false; return; } const [x, z, y, a, name, o] = r.to, [wx, wz] = S.W(x, z), m = r.mesh, d = Math.hypot(wx - m.position.x, wz - m.position.z), far = d > 1.5 || r.cut; r.cut = false; if (far) r.ph = 0; else r.ph += d * (d / (dt || 1) > 3 ? 2.35 : 4.05); m.visible = true;
  const mv = !far && dt && d / dt > .15; m.position.set(wx, y, wz); m.rotation.order = 'YXZ'; m.rotation.set(o.lie ? -H : 0, (o.lie ? a + Math.PI : a) + S.ry, 0); r.blob.visible = !o.lie; pose(r, mv && !o.keep ? name === 'serve' ? 'carry' : d / dt > 3 ? 'run' : 'walk' : name, T + (r.off || 0), r.ph, far ? 9 : dt || .001); detail(r, 1);
}
const line = (r, x0, z0, x1, z1, u, y, name, a1) => { const w = u < 1; put(r, lerp(x0, x1, u), lerp(z0, z1, u), y, w || a1 === undefined ? Math.atan2(x1 - x0, z1 - z0) : a1, name); };

// ------------------------------------------------------------------ Unni: file number 214
const Y1 = 3.9, SEAT = [-1, 1.93], SIDE = [-2.2, 1.75], BOSS = [-.25, .72, -2.45];
const desk = {
  site: 'office', room: 1, fy: Y1, cast: { U: () => LOOKS.poor, M: () => LOOKS.manager }, hide: n => n.name === 'Manager' || n.path, at: [-2.2, 1.4],
  top: (x, z) => { const s = W.homes.office, dx = x - s.ox, dz = z - s.oz, c = Math.cos(s.ry), n = Math.sin(s.ry), lx = dx * c - dz * n, lz = dx * n + dz * c; for (const px of [-4, -1, 2, 5]) for (const pz of [-1.6, 2.6]) if (Math.abs(lx - px) < .66 && Math.abs(lz - pz) < .32) return Y1 + .755; return Y1; },
  begin() { S.pc?.userData.set(true); if (S.file) S.file.visible = true; }, end() { S.pc?.userData.set(false); },
  shots: [
    { d: 4.6, who: '', say: '11:40 in the morning. Floor 1. File number 214 of 900.', cam: u => [[lerp(4.2, 2.9, ease(u)), Y1 + 2.05, lerp(-.9, -.35, u)], [-.9, Y1 + .85, 2.2], 46], act() { put(A.U, ...SEAT, Y1, 0, 'asleep'); } },
    { d: 4.4, who: 'Unni', say: 'Copy... paste... yes Amma, I paid the current bill... paste...', cam: u => [[-1.95 + u * .1, Y1 + 1.22, 3.1 - u * .16], [-1.05, Y1 + .86, 2.25], 34], act() { put(A.U, ...SEAT, Y1, 0, 'asleep'); } },
    { d: 3.8, who: 'Manager', say: 'Unni! Is the Kochi file rea...', cam: u => [[-2.9, Y1 + 1.35, .15], [2.2, Y1 + 1.2, .75], 42], act(u) { put(A.U, ...SEAT, Y1, 0, 'asleep'); line(A.M, 5.4, .62, BOSS[0], BOSS[1], Math.min(1, u * 1.12), Y1, 'idle', BOSS[2] + .5); } },
    { d: 2.6, who: 'Manager', say: '...', cam: u => [[1.15 - u * .12, Y1 + 1.5, 3.3], [-.75, Y1 + 1.02, 1.3], 40], act() { put(A.U, ...SEAT, Y1, 0, 'asleep'); put(A.M, ...BOSS.slice(0, 2), Y1, -.75, 'hips'); } },
    { d: 2.3, who: 'Manager', say: 'UNNI!!!', voice: 2, cam: u => [[-1.9, Y1 + 1.3, 3.35], [-.8, Y1 + 1.1, 1.3], 40], in() { shake = .07; G.snd?.thud(1); G.snd?.crash(.3); }, act(u) { put(A.U, ...SEAT, Y1, 0, u < .06 ? 'asleep' : 'shock'); put(A.M, ...BOSS.slice(0, 2), Y1, -.75, 'scold'); } },
    { d: 4.4, who: 'Manager', say: 'Sleeping! In office time! Is this your grandmother\'s house?', cam: u => [[-2.0, Y1 + 1.56, 2.95 - u * .1], [-.62, Y1 + 1.36, .85], 36], act(u) { put(A.U, ...SIDE, Y1, 2.2, 'held'); put(A.M, ...BOSS, 'scold'); A.M.to[2] = Y1; A.M.to[3] = -1.05; } },
    { d: 4.2, who: 'Unni', say: 'Sir... I finished the last file at four in the morning...', cam: u => [[-.35, Y1 + 1.52, .75 + u * .1], [-2.2, Y1 + 1.36, 1.78], 34], act() { put(A.U, ...SIDE, Y1, 2.1, 'held'); } },
    { d: 4.8, who: 'Manager', say: 'That was yesterday\'s file. This is today\'s. Same table, same salary!', cam: u => [[-1.55, Y1 + 1.5, 2.3], [-.3, Y1 + 1.4, .75], 32 - u * 2], act() { put(A.U, ...SIDE, Y1, 2.2, 'held'); put(A.M, BOSS[0], BOSS[1], Y1, -1.05, 'scold'); } },
    { d: 4.0, who: 'Unni', say: 'Same table... same salary... same cold tea...', cam: u => [[lerp(-.9, -1.35, u), Y1 + 1.56, lerp(1.15, 1.4, u)], [-2.2, Y1 + 1.5, 1.76], 31], act(u) { put(A.U, ...SIDE, Y1, 2.05, u < .72 ? 'held' : 'idle'); } },
    { d: 3.6, who: 'Unni', say: 'ENOUGH!', voice: 3, cam: u => [[.95, Y1 + 1.45, 4.35 - u * .25], [-1.55, Y1 + 1.35, 1.6], 50], in() { S.k = 0; }, act(u) { put(A.U, -2.0, 2.15, Y1, 1.2, u < .16 ? 'grab' : 'fling'); if (u > .17 && !S.k) { S.k = 1; shake = .05; if (S.file) S.file.visible = false; G.snd?.paper(1); throwSheets(26, -1.75, Y1 + 1.5, 2.1, 3.6, 1.5); toss('file', -1.7, Y1 + 1.6, 2.1, 1.4, 3.4, -1.7); toss('mug', -1.6, Y1 + 1.3, 2.3, 2.6, 2.4, -.7); } put(A.M, u < .3 ? BOSS[0] : lerp(BOSS[0], .55, part(u, .3, .6)), BOSS[1], Y1, -1.05, u < .24 ? 'scold' : 'duck', { keep: 1 }); } },
    { d: 4.4, who: 'Unni', say: 'Nine years! Nine! Take your file! Take ALL the files!', cam: u => [[-3.5, Y1 + 1.3, .35], [-1.2, Y1 + 1.25, 1.75], 50], in() { S.k = 0; }, act(u) { const n = Math.floor(u * 3.4), q = u * 3.4 % 1; put(A.U, -2.0, 2.1, Y1, 1.45, q < .42 ? 'grab' : 'fling'); if (n < 3 && q > .42 && S.k <= n) { S.k = n + 1; G.snd?.paper(.8); throwSheets(6, -1.7, Y1 + 1.5, 2.1, 3, 1.3); toss(['keys', 'folder', 'box'][n], -1.7, Y1 + 1.6, 2.0, 2.2 + n * .3, 2.6, -1.3 + n * .7); } put(A.M, .75, .55, Y1, -1.1, 'duck'); } },
    { d: 4.2, who: '', say: 'Nobody types. Even the printer is quiet.', cam: u => [[lerp(.6, 1.6, u), Y1 + 2.75, lerp(4.5, 4.9, u)], [-1.3, Y1 + .6, 1.5], 52], act() { put(A.U, -2.0, 1.85, Y1, .9, 'fling'); put(A.M, .75, .55, Y1, -1.1, 'duck'); } },
    { d: 5.4, who: 'Manager', say: '...Unni. Go down. Drink a tea. Or sit and do the work. I saw nothing.', cam: u => [[-1.5, Y1 + 1.5, 2.3], [.72, Y1 + 1.42, .55], 33], act(u) { put(A.U, -2.3, 1.7, Y1, 1.6, 'hips'); put(A.M, .75, .55, Y1, -.95, u < .12 ? 'duck' : 'beg'); } }
  ]
};

// ------------------------------------------------------------------ Anand: the last race, part nineteen
const YA = .5, BED = [4.9, 1.0], dim = { key: [.17, .2, .33], env: .34 };
const night = {
  site: 'average', room: 1, fy: YA, cast: { A: () => LOOKS.average, Q: () => LOOKS.mother }, hide: n => n.name === 'Amma', at: [2.6, 2.4], end() { S.pc?.userData.set(false); },
  shots: [
    { d: 4.6, mood: 'night', out: 1, who: '', say: '11:48 at night. The whole of Punnakkadavu is asleep. Almost.', cam: u => [[lerp(3.4, 2.4, u), 2.3, lerp(19, 16.6, u)], [.6, 2.1, 4], 46], in() { S.pc?.userData.set(true); } },
    { d: 4.2, dark: dim, who: 'Anand', say: 'One last race. Then I sleep. Promise.', cam: u => [[1.86, YA + 1.24, 3.6 - u * .08], [2.8, YA + 1.0, 2.72], 44], act() { put(A.A, 2.7, 2.78, YA, 0, 'type'); } },
    { d: 4.4, dark: dim, who: 'Anand', say: 'YES! First place! Okay... THIS is the last race.', voice: 1, cam: u => [[lerp(3.75, 3.6, u), YA + 1.62, 1.05], [2.68, YA + 1.02, 3.4], 44], act(u) { put(A.A, 2.7, 2.78, YA, 0, u < .16 || u > .62 ? 'type' : 'win'); } },
    { d: 4.4, dark: dim, who: '', say: '4:50 in the morning. The last race, part nineteen.', cam: u => [[1.88, YA + 1.12, 3.58], [2.78, YA + .98, 2.8], 40 - u * 4], act() { put(A.A, 2.7, 2.78, YA, 0, 'nod'); } },
    { d: 4.6, mood: 'morning', who: '', say: '6:10. The rooster gets up. Anand goes to bed.', cam: u => [[lerp(3.0, 3.3, u), YA + 1.75, lerp(-.02, .2, u)], [4.85, YA + .55, 1.1], 50], in() { S.pc?.userData.set(false); G.snd?.rooster(); }, act() { put(A.A, 4.85, .15, YA + .72, 0, 'lie', { lie: 1 }); } },
    { d: 4.0, who: 'Amma', say: 'ANAND! It is seven o\'clock! In the MORNING!', voice: 3, cam: u => [[5.55, YA + 1.62, 3.35], [2.2, YA + 1.05, 1.75], 50], in() { S.doors.forEach(d => d.set(true)); }, act(u) { put(A.A, 4.85, .15, YA + .72, 0, 'lie', { lie: 1 }); line(A.Q, .1, 2.2, 3.35, 1.35, Math.min(1, u * 1.7), YA, 'scold', H); } },
    { d: 3.6, who: 'Anand', say: 'Amma... five minutes... I just closed my eyes...', cam: u => [[3.0, YA + 1.3, .55], [4.35, YA + .95, 1.0], 38], act(u) { if (u < .2) put(A.A, 4.85, .15, YA + .72, 0, 'lie', { lie: 1 }); else put(A.A, 4.32, .95, YA + .14, -H, 'droop'); } },
    { d: 5.2, who: 'Amma', say: 'Closed? They were open all night! Your father climbed ten palms today. You climbed one bed!', voice: 2, cam: u => [[4.55, YA + 1.5, 2.25], [3.2, YA + 1.32, 1.25], 36], act() { put(A.A, 4.32, .95, YA + .14, -H, 'droop'); put(A.Q, 3.2, 1.2, YA, 1.7, 'scold'); } },
    { d: 3.2, who: 'Anand', say: 'I was working, Amma. Online.', cam: u => [[2.95, YA + 1.3, 1.7], [4.35, YA + .95, .95], 34], act() { put(A.A, 4.32, .95, YA + .14, -H, 'chat'); } },
    { d: 5.6, who: 'Amma', say: 'Then work OFFLINE. Take fifty rupees, go to the store and buy pappadam. Pap-pa-dam. Not chips!', voice: 2, cam: u => [[4.5, YA + 1.5, 2.4], [3.25, YA + 1.26, 1.25], 38], act(u) { put(A.A, 4.32, .95, YA + .14, -H, 'droop'); put(A.Q, 3.2, 1.2, YA, 1.75, u < .4 ? 'hips' : 'scold'); } },
    { d: 5.4, out: 1, who: 'Anand', say: 'Pappadam. One packet. Easy... Or the coconut field. Or Ravi\'s house. Who will know?', cam: u => [[lerp(-.6, -.9, u), 1.75, lerp(12.6, 12.2, u)], [-2.35, 1.42, 9.6], 40], act(u) { line(A.A, -2.3, 7.95, -2.3, 9.9, Math.min(1, u * 2.4), .0, u > .75 ? 'hips' : 'talk', .5); } }
  ]
};

// ------------------------------------------------------------------ Ravi: a hard day begins
const YR = .6, CH = [-5.6, 11.15], NW = -.02;
const paperScene = {
  site: 'rich', fy: YR, cast: { R: () => LOOKS.rich, L: () => LOOKS.wife, S: () => LOOKS.son, D: () => LOOKS.daughter }, size: { S: .68, D: .58 }, hide: n => n.fam || n.friend, at: [-4.4, 11.4],
  begin() { paper ||= newspaper(); A.R.mesh.add(paper); paper.visible = true; const k = kit(); k.cyl(tint(M.metal, '#e8b860'), .042, .034, .1, 0, 0, 0, 14); k.cyl(tint(M.metal, '#e8b860'), .062, .05, .035, 0, -.03, 0, 14); cup = k.build(); cup.visible = false; root.add(cup); }, end() { paper.removeFromParent(); cup?.removeFromParent(); cup = null; },
  shots: [
    { d: 5.0, mood: 'morning', who: '', say: 'Chempakassery house, half past eight. The richest man in Punnakkadavu begins his hard day.', cam: u => [[lerp(8, 3.4, ease(u)), lerp(5.2, 3.0, u), lerp(33, 24, ease(u))], [-1.6, 2.5, 10], 46], act() { put(A.R, ...CH, YR, NW, 'read'); hold(1.0); } },
    { d: 4.4, who: 'Ravi', say: '"Coconut price falls again." Hmm.', cam: u => [[-4.5, YR + 1.2, 14.3 - u * .25], [-5.55, YR + .98, 11.3], 28], in() { G.snd?.paper(.5); }, act(u) { put(A.R, ...CH, YR, NW, 'read'); hold(lerp(1.02, .9, part(u, .55, .75))); } },
    { d: 5.0, who: 'Ravi', say: '"Two banana thieves escape at the market. One had curly hair. The other kept saying sorry."', cam: u => [[-5.12, YR + 1.5, 10.35], [-5.62, YR + .92, 11.65], 36], in() { G.snd?.paper(.6); }, act() { put(A.R, ...CH, YR, NW, 'read'); hold(.96); } },
    { d: 4.6, who: 'Lakshmi', say: 'Your tea. You read that paper like it is an exam.', cam: u => [[-7.6, YR + 1.55, 13.6], [-4.7, YR + 1.05, 11.1], 38], act(u) { put(A.R, ...CH, YR, NW, 'read'); hold(.92); line(A.L, -.2, 10.75, -4.45, 11.0, Math.min(1, u * 1.35), YR, 'serve', -1.45); carry(u); } },
    { d: 4.0, who: 'Lakshmi', say: 'Curly hair... kept saying sorry... Ravi. Those are your friends.', cam: u => [[-5.9, YR + 1.42, 12.9], [-4.45, YR + 1.32, 11.0], 34], act(u) { put(A.R, ...CH, YR, NW, 'read'); hold(.9); put(A.L, -4.45, 11.0, YR, -1.1, u < .5 ? 'serve' : 'hips'); carry(u < .5 ? 1 : 9); } },
    { d: 3.8, who: 'Ravi', say: 'I know. The photo is quite good.', cam: u => [[-4.7, YR + 1.24, 13.2], [-5.55, YR + 1.0, 11.25], 30], act(u) { put(A.R, ...CH, YR, .12, 'read'); hold(lerp(.9, .7, part(u, .1, .35))); } },
    { d: 4.4, who: 'Appu', say: 'Acha! You promised! Catch us!', kid: 1, voice: 1, cam: u => [[-6.9, YR + 1.75, 10.6], [-3.4, .9, 17.5], 48], act(u) { put(A.R, ...CH, YR, .4, 'read'); hold(.7); const r = (q, o, x) => { const a = u * 5.4 - o, X = -4.4 + Math.sin(a) * 2.5, Z = 17.4 + Math.cos(a) * 2.1; put(q, X, Z, 0, Math.atan2(Math.cos(a) * 2.5, -Math.sin(a) * 2.1), 'run', { keep: 0 }); }; r(A.S, 0); r(A.D, .55); } },
    { d: 3.4, who: 'Ammu', say: 'He promised yesterday also!', kid: 1, voice: 1, cam: u => [[-4.3, 1.1, 19.4], [-5.0, .72, 16.3], 34], act() { put(A.D, -4.7, 16.6, 0, .25, 'hips'); put(A.S, -5.45, 16.2, 0, .3, 'cheer'); } },
    { d: 5.4, who: 'Ravi', say: 'Estate, family... or two banana thieves. What a busy man I am.', cam: u => [[lerp(-6.0, -5.6, u), YR + 1.45, 14.6], [-4.85, YR + 1.2, 11.4], 38], act(u) { if (u < .22) { put(A.R, ...CH, YR, .3, 'read'); hold(.7); } else { if (paper.visible) { paper.visible = false; G.snd?.paper(.7); } put(A.R, -4.6, 11.5, YR, .5, u < .7 ? 'talk' : 'hips'); } } }
  ]
};
const hold = y => { if (paper) paper.position.y = y; };
function carry(u) { if (!cup) return; cup.visible = u < 5; const m = A.L.mesh, a = m.rotation.y; cup.position.set(m.position.x + Math.sin(a) * .4 - Math.cos(a) * .16, m.position.y + 1.02, m.position.z + Math.cos(a) * .4 + Math.sin(a) * .16); }
// Ravi's chair on the veranda: the same newspaper, any time
G.readPaper = v => { paper ||= newspaper(); if (v) { P.rig.mesh.add(paper); paper.visible = true; hold(.95); G.say('', `Punnakkadavu News: "${news()}"`); } else paper.removeFromParent(); G.snd?.paper(.5); };
const ALL = { desk, night, paper: paperScene };

// ------------------------------------------------------------------ playing them
export function startScene(id, done) {
  clearMess(); const d = ALL[id], b = W.homes[d.site]; S = { W: b.W, ry: b.ry, fy: d.fy, top: d.top, room: d.room, get pc() { return b.pc; }, get file() { return b.file; }, doors: G.doors.filter(q => Math.hypot(q.x - b.ox, q.z - b.oz) < 8 && !q.locked && d.site === 'average') }; on = { id, d, b, i: 0, t: 0, done, fresh: 1 };
  A = {}; for (const k in d.cast) { const r = A[k] = makePerson(k === 'U' && P.wearer === 'poor' ? { ...d.cast[k](), ...P.wear } : d.cast[k](), d.size?.[k] || 1); r.ph = 0; r.cut = true; r.off = Object.keys(A).length * 1.7; r.mesh.visible = false; root.add(r.mesh); }
  if (!sheets) { sheets = makeSheets(); root.add(sheets); } hid = []; hide(); const [x, z] = b.W(...d.at); P.x = x; P.z = z; P.y = d.fy; P.mode = 'scene'; if (P.rig) P.rig.mesh.visible = false; W.headlamp = null; d.begin?.();
}
// people who would be in the picture twice, or walk through it; rooms fill up a moment after we arrive
function hide() { for (const n of [...G.npcs, ...on.b.npcs]) if (on.d.hide?.(n) && !hid.some(q => q[0] === n)) { hid.push([n, n.hidden]); n.hidden = 1; if (n.rig) n.rig.mesh.visible = false; } }
export function nextShot() { if (!on) return; if (on.i + 1 >= on.d.shots.length) return skipScene(); on.i++; on.t = 0; on.fresh = 1; }
export function skipScene() { if (!on || on.over) return; on.over = 1; const f = on.done; on.done = null; f?.(); }
export function stopScene() { if (!on) return; on.d.end?.(); for (const k in A) A[k].mesh.removeFromParent(); A = {}; for (const [n, h] of hid) n.hidden = h; hid = []; const b = W.bulbs[0]; b.color.setHex(0xffc27a); on = null; P.mode = 'foot'; }
export function clearMess() { for (const q of items) q.m.removeFromParent(); items = []; if (sheets) { sheets.count = 0; sheets.p.length = 0; } const f = W.homes.office?.file; if (f) f.visible = true; }
// papers keep falling after the scene is over
export function stepMess(dt, t) { T = t; if (!items.length && !sheets?.count) return; if (on || S) { stepSheets(dt); stepItems(dt); } }
const eye = new THREE.Vector3(), at = new THREE.Vector3();
export function stepScene(dt, t, cam, caption) {
  if (!on) return; T = t; const s = on, q = s.d.shots; let c = q[s.i]; if (!s.over && (s.t += dt) > c.d) { nextShot(); c = q[s.i]; if (s.over) s.t = c.d; }
  const u = clamp(s.t / c.d, 0, 1); hide(); if (s.fresh) { s.fresh = 0; s.wait = 1; for (const k in A) { A[k].cut = true; A[k].to = null; } if (c.mood && W.mood !== c.mood) setMood(c.mood); }
  if (s.wait && dt && !s.over) { s.wait = 0; { c.in?.(); if (c.who) G.snd?.voice({ x: P.x, z: P.z, kid: c.kid, look: { female: ['Amma', 'Lakshmi'].includes(c.who) } }, c.voice); } }
  W.indoor = s.d.room && !c.out ? s.b : null; roomLight(!!W.indoor); c.act?.(u, t); for (const k in A) draw(A[k], dt);
  const [e, l, f] = c.cam(u); eye.set(...local(e)); at.set(...local(l)); if (shake > .002) { eye.x += (Math.random() - .5) * shake; eye.y += (Math.random() - .5) * shake; shake *= Math.exp(-dt * 6); } cam.position.copy(eye); cam.lookAt(at); cam.fov = f; caption(c.say, false, c.who);
}
const local = ([x, y, z]) => { const [a, b] = S.W(x, z); return [a, y, b]; };
export const place = () => on ? { x: P.x, z: P.z, y: P.y } : null;
// after the world has set its lights: a dark room lit by a game
export function lightScene(scene) {
  if (!on) return; const c = on.d.shots[on.i], k = c.dark, b = W.bulbs[0]; if (sheets?.count) sheets.material.color.setScalar(.92 / W.mo.ex); if (!k) { if (on.dim) { on.dim = 0; setMood(W.mood); } return; }
  on.dim = 1; ROOM.uKey.value.set(...k.key); scene.environmentIntensity = k.env / W.mo.ex; const [x, z] = S.W(2.7, 3.35); b.visible = true; b.position.set(x, 1.72, z); b.color.setHex([0x8fc4ff, 0x9fe0c0, 0xffd9a0][Math.floor(T * 2.3) % 3]); b.intensity = (1.5 + Math.sin(T * 9) * .3) / W.mo.ex;
}
