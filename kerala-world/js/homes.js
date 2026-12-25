// The three family homes, all enterable. Local space: front faces +z, origin at the centre of the house.
import * as THREE from 'three';
import { M, tint, v3, sign } from './kit.js';
import { G, money } from './core.js';
import { site, furnish, wd, pl } from './site.js';
import { hip, gable, wall as yardWall, pot } from './buildings.js';
import { LOOKS } from './people.js';

const both = f => { f(1); f(-1); }, mt = c => tint(M.matte, c), pt = c => tint(M.paint, c), cl = c => tint(M.cloth, c);
const fence = (S, k, x0, z0, x1, z1, h, m, cap) => { yardWall(k, x0, z0, x1, z1, h, m, cap); S.solid(Math.min(x0, x1) - .14, Math.max(x0, x1) + .14, Math.min(z0, z1) - .14, Math.max(z0, z1) + .14, 0, h + .1, { noCam: h < 1.5 }); };

// what beds, chairs, food and TVs do; the same everywhere
export function useBed(S, x, z, y) { S.act(x, y + .5, z, 1.6, 'Sleep until morning', () => G.sleep()); }
export function useSeat(S, x, z, y, a, label = 'Sit down', o = {}) { S.act(x, y + .5, z, 1.25, label, () => G.seat({ x: S.W(x, z)[0], z: S.W(x, z)[1], y, a: a + S.ry, ...o })); }
export function useScreen(S, m, x, z, y, r, name) { S.act(x, y + .9, z, r, () => m.userData.on ? `Switch off the ${name}` : `Switch on the ${name}`, () => { m.userData.set(!m.userData.on); G.snd?.click(); }); }
export function useFood(S, x, z, y, label, text) { S.act(x, y + 1, z, 1.4, label, () => { G.say('', text); G.snd?.eat(); }); }

// ------------------------------------------------------------------ small laterite house
export function poorHouse(name, ox, oz, rot, locked) {
  const S = site(name, ox, oz, rot), k = S.k, lat = tint(M.laterite, '#ffffff'), old = tint(M.tile, '#a89a8c'), y = .32;
  k.box(mt('#8a5a3c'), 7, y, 5.6); S.floor(-3.5, 3.5, -2.8, 2.8, y); k.box(mt('#7a4a34'), 2.8, .16, 3, 4.35, 0, -.5); S.floor(2.9, 5.75, -2, 1, .16);
  S.wall(k, lat, -2.9, 1.7, 2.9, 1.7, y, 2.35, [{ at: 2.55, w: .95, h: 1.9 }, { at: 4.65, w: .8, y: .8, h: .8, win: 1, frame: '#43505a' }]);
  S.wall(k, lat, -2.9, -2.3, 2.9, -2.3, y, 2.35, [{ at: 1.5, w: .8, y: .9, h: .8, win: 1, frame: '#43505a' }]); S.wall(k, lat, -2.9, -2.2, -2.9, 1.6, y, 2.35, [{ at: 2.2, w: .7, y: .9, h: .8, win: 1, frame: '#43505a' }]);
  S.wall(k, lat, 2.9, -2.2, 2.9, 1.6, y, 2.35, locked ? [] : [{ at: 1.6, w: .9, h: 1.9 }]);
  gable(k, old, 6, 4.9, 1.55, 0, 2.62, 0, 0, { ov: .6, wall: lat }); for (const x of [-2.9, .9, 2.9]) { k.rod(wd('#6b5038'), v3(x, y, 2.65), v3(x, 2.32, 2.65), .06); S.solid(x - .07, x + .07, 2.58, 2.72, 0, 2.3, { noCam: 1 }); }
  k.box(tint(M.thatch, '#b8a184'), 2.6, 2.0, .08, 4.35, .1, .9); k.box(tint(M.thatch, '#a89274'), 2.6, 2.0, .08, 4.35, .1, -1.9); k.box(tint(M.thatch, '#a89274'), .08, 2.0, 2.8, 5.65, .1, -.5); S.solid(3, 5.7, .84, .96, 0, 2.2); S.solid(3, 5.7, -1.96, -1.84, 0, 2.2); S.solid(5.58, 5.72, -1.9, .9, 0, 2.2);
  k.push(4.35, 0, -.5); k.box(M.tin, 3.1, .04, 3.6, .05, 2.12, .1, 0, .07, -.08); k.pop();
  const sl = Math.atan2(1.55, 2.45); k.push(1.35, 3.42, 1.32, 0, sl); k.box(mt('#1c5a9e'), 2.7, .035, 2.3, 0, .05, 0); for (const [a, b] of [[-1.1, .8], [1, .9], [.1, -.8], [1.1, -.6]]) k.ball(mt('#7d6a5a'), .12, a, .13, b, 1.2, .7, 1, 7); k.pop();
  // yard
  const a = v3(-7.2, 1.9, 3.6), b = v3(-3.6, 1.95, 4.6), c = ['#b8433a', '#e3dcc8', '#3a6d8c', '#d9a53a']; k.rod(wd('#7a6048'), a.clone().setY(0), a, .045); k.rod(wd('#7a6048'), b.clone().setY(0), b, .045); k.rod(M.dark, a, b, .008); c.forEach((q, i) => { const p = a.clone().lerp(b, .12 + i * .22), r = a.clone().lerp(b, .29 + i * .22), h = .8 + (i % 2) * .4; k.quad(cl(q), v3(p.x, p.y - h, p.z), v3(r.x, r.y - h, r.z), r, p); });
  pot(k, 2.5, y, 2.3, 1.5, tint(M.metal, '#ffffff')); pot(k, 2.7, 0, 3.3, 1.4, pt('#b0342c')); k.cyl(pt('#2866a8'), .2, .16, .36, 3.4, 0, 3.1); for (let i = 0; i < 12; i++) k.cyl(wd('#7a5c42'), .05, .055, 1.1, 4.1 + (i % 4) * .13, -.44 + Math.floor(i / 4) * .11, 2.2, 7, Math.PI / 2);
  k.cyl(tint(M.laterite, '#d9cfc4'), .85, .9, .8, -5.8, 0, -.4, 18); k.cyl(M.dark, .68, .68, .02, -5.8, .8, -.4, 18); S.solid(-6.6, -5, -1.2, .4, 0, .9, { noCam: 1 }); both(s => k.rod(wd('#5a4636'), v3(-5.8 + s * .85, .7, -.4), v3(-5.8 + s * .8, 2.1, -.4), .05)); k.rod(wd('#5a4636'), v3(-6.65, 2.08, -.4), v3(-4.95, 2.08, -.4), .05);
  k.ao(7, 5.6, 0, 0, 1.2); k.ao(2.8, 3, 4.35, -.4, .7);
  S.paint = '#c9d9c6'; if (!locked) S.interior = (q, F0) => {
    const F = F0(q, y); q.box(mt('#7a4636'), 5.7, .012, 3.8, 0, y, -.3); q.box(mt('#d8cdb8'), 5.6, .04, 3.8, 0, y + 2.3, -.3); S.solid(-2.9, 2.9, -2.3, 1.7, y + 2.3, y + 2.4, { camOnly: true });
    S.wall(q, mt('#b9d0c4'), .75, -2.2, .75, 1.6, y, 2.28, [{ at: 2.9, w: .95, h: 1.95 }], .1);
    F.bed(1.95, -1.15, Math.PI / 2, '#7a5a8c', 1.1); F.cupboard(2.55, 1.05, -Math.PI / 2, .8, 1.6, '#5c6f7a', .4); F.frame(1.6, 1.3, -2.18, 0, '#d9a53a', .4, .5);
    F.table(-2.15, -1.6, 0, 1, .6); F.chair(-2.15, -.95, Math.PI, '#c23a2c'); F.chair(-1.2, -1.7, -.6, '#c23a2c'); F.light(-1, -.3, 2.25); F.frame(-1.5, 1.35, -2.18, 0, '#3a6d8c', .42, .55); const tv = F.tv(-2.62, .55, Math.PI / 2, .55); F.rug(-1.1, .3, 1.5, 1.1, '#6b7a3a');
    const K = F0(q, .16); K.kitchen(4.5, -1.5, 0, 2); pot(q, 5.2, .16, .4, 1.4, tint(M.metal, '#ffffff'));
    S.door(-.35, 1.7, y, .95, 1.9, 'x', { color: '#5a4636', name: 'front door', into: S.inner });
    useBed(S, 1.95, -1.1, y); useSeat(S, -2.15, -.95, y, Math.PI, 'Sit at the table'); useFood(S, 4.3, -1.1, .16, 'Eat kanji and payar', 'Rice gruel, green gram and pappadam. Simple and filling.'); useScreen(S, tv, -2.2, .6, y, 1.2, 'TV');
  }; else S.act(-.35, y, 1.9, 1.7, 'Knock on the door', () => { G.snd?.knock(); G.say('', 'Nobody answers. The door is locked.'); });
  return S;
}

// ------------------------------------------------------------------ middle-class tiled house
export function avgHouse(name, ox, oz, rot, locked) {
  const S = site(name, ox, oz, rot), k = S.k, w = pl('#f0dca6'), ox1 = tint(M.matte, '#84281e'), tr = pl('#a2503a'), y = .5;
  k.box(tint(M.laterite, '#efe4dc'), 12.6, y - .02, 9); k.box(ox1, 11.7, .03, 8.1, 0, y - .025, 0); S.floor(-6.3, 6.3, -4.5, 4.5, y);
  const W = (at, wd = 1.4, sill = .95, h = 1.25, div = 3) => ({ at, w: wd, y: sill, h, win: 1, div });
  S.wall(k, w, -5.9, 4.1, 5.9, 4.1, y, 3.05, [W(1.5, 1, .85, 1.25, 2), { at: 3.6, w: 1.2, h: 2.15 }, W(5.6, 1, .85, 1.25, 2), W(9.1, 1.7)]); S.wall(k, w, -5.9, -4.1, 5.9, -4.1, y, 3.05, [W(2.5), W(9)]);
  S.wall(k, w, -5.9, -4, -5.9, 4, y, 3.05, [W(2), W(6)]); S.wall(k, w, 5.9, -4, 5.9, 4, y, 3.05, [W(2), W(6)]); k.box(tr, 11.96, .28, .03, 0, y, 4.21); both(s => k.box(tr, .03, .28, 8.3, s * 6.02, y, 0));
  hip(k, M.tile, 11.8, 8.2, 2.9, 0, 3.6, 0, .9);
  k.box(ox1, 6, y, 3.2, -2.3, 0, 5.6); S.floor(-5.3, .7, 4, 7.2, y); for (let i = 0; i < 2; i++) k.box(ox1, 2.2, .17 * (2 - i), .32, -2.3, 0, 7.35 + i * .32); S.floor(-3.4, -1.2, 7.2, 7.52, .34); S.floor(-3.4, -1.2, 7.5, 7.85, .17);
  for (const x of [-5.05, -3.6, -1, .45]) { k.box(w, .4, .75, .4, x, y, 6.95); k.box(pl('#fbf3df'), .28, 2.0, .28, x, 1.25, 6.95); k.box(tr, .42, .12, .42, x, 3.2, 6.95); S.solid(x - .2, x + .2, 6.75, 7.15, 0, 3.3, { noCam: 1 }); }
  both(s => { k.box(ox1, 1.2, .42, .36, -2.3 + s * 2.05, y, 6.95); S.solid(-2.3 + s * 2.05 - .6, -2.3 + s * 2.05 + .6, 6.77, 7.13, 0, 1.0, { noCam: 1 }); }); both(s => { k.box(ox1, .36, .42, 2.4, -2.3 + s * 2.75, y, 5.6); S.solid(-2.3 + s * 2.75 - .18, -2.3 + s * 2.75 + .18, 4.2, 7, 0, 1.0, { noCam: 1 }); });
  gable(k, M.tile, 3.4, 5.9, 2.0, -2.3, 3.45, 5.5, Math.PI / 2, { ov: .55, slats: 1, wall: wd('#6b4630') }); k.rod(M.lamp, v3(-2.3, 3.1, 5.6), v3(-2.3, 2.94, 5.6), .08);
  k.box(pl('#d9cdb4'), .95, .25, .95, 1.6, 0, 9.6); k.box(tr, .6, .75, .6, 1.6, .25, 9.6); k.box(pl('#d9cdb4'), .78, .1, .78, 1.6, 1.0, 9.6); S.solid(1.2, 2, 9.2, 10, 0, 1.1, { noCam: 1 });
  const cw = tint(M.laterite, '#f1e9e2'); fence(S, k, -9.5, 13.5, -4.4, 13.5, 1.0, cw); fence(S, k, 0, 13.5, 10, 13.5, 1.0, cw); fence(S, k, 10, 13.5, 10, -7, 1.0, cw); fence(S, k, -9.5, 13.5, -9.5, -7, 1.0, cw); fence(S, k, -9.5, -7, 10, -7, 1.0, cw);
  for (const x of [-4.4, 0]) { k.box(w, .5, 1.6, .5, x, 0, 13.5); k.box(tr, .66, .14, .66, x, 1.6, 13.5); k.ball(M.lamp, .15, x, 1.88, 13.5); S.solid(x - .28, x + .28, 13.2, 13.8, 0, 2, { noCam: 1 }); }
  k.ao(12.6, 9, 0, 0, 1.4); k.ao(6, 3.2, -2.3, 5.8, .9);
  S.paint = '#f4e6c4'; if (!locked) S.interior = (q, F0) => {
    const F = F0(q, y), iw = mt('#f6ecd2'), iw2 = mt('#b5d3da'); q.box(mt('#8a3226'), 11.7, .012, 8.1, 0, y, 0); q.box(iw, 11.6, .05, 8, 0, 3.5, 0); S.solid(-5.9, 5.9, -4.1, 4.1, 3.5, 3.7, { camOnly: true });
    S.wall(q, iw, 1, -4, 1, 4, y, 3, [{ at: 2.2, w: .95, h: 2.1 }, { at: 6.2, w: .95, h: 2.1 }], .12); S.wall(q, iw2, 1.06, -.4, 5.8, -.4, y, 3, [], .12); S.wall(q, iw, -5.8, -.3, .94, -.3, y, 3, [{ at: 4.6, w: 1.3, h: 2.2 }], .12);
    // living room
    F.rug(-3.1, 2, 2.6, 1.8); F.sofa(-3.1, .3, 0, '#7a3a34', 2); F.sofa(-5.25, 2, Math.PI / 2, '#7a3a34', 1.5); const tv = F.tv(.72, 1.3, -Math.PI / 2, 1.05); F.fan(-2.6, 1.9); F.light(-2.6, .1, 2.9); F.frame(-1.7, 1.5, -.22, 0, '#c23a2c'); F.frame(-4.4, 1.5, -.22, 0, '#2f6d8c'); F.plant(.4, 3.6);
    // kitchen and dining
    F.kitchen(-3.6, -3.7, 0, 3.2); F.fridge(-5.5, -2.1, Math.PI / 2); F.table(-1.0, -2.6, 0, 1.3, .8); F.chair(-1.0, -1.95, Math.PI); F.chair(-1.9, -2.6, Math.PI / 2); F.light(-2.6, -2.2, 2.9);
    // Anand's room with the gaming setup
    F.bed(4.9, 1.0, Math.PI, '#2c3f63', 1.3); const pc = S.pc = F.pc(2.7, 3.55, Math.PI, { game: 1 }); F.chair(2.7, 2.75, 0, '#c8202c', 1); F.cupboard(1.4, .7, Math.PI / 2, .9); F.fan(3.4, 1.8); F.light(3.4, .1, 2.9); F.rug(2.9, 1.7, 1.5, 1.2, '#26324a'); F.frame(4.6, 1.4, 3.97, Math.PI, '#111827', .9, .55); F.frame(3.7, 1.55, 3.97, Math.PI, '#7a1c3a', .4, .6);
    // parents' room
    F.bed(4.4, -2.7, Math.PI / 2, '#8c5a3a', 1.5); F.cupboard(1.7, -3.7, 0, 1.2); F.fan(3.6, -2.2); F.frame(3, 1.5, -.5, Math.PI, '#d9a53a');
    S.door(-2.3, 4.1, y, 1.2, 2.15, 'x', { name: 'front door', into: S.inner }); S.door(1, 2.2, y, .95, 2.1, 'z', { name: 'bedroom door', into: S.inner, open: true }); S.door(1, -1.8, y, .95, 2.1, 'z', { name: 'bedroom door', into: S.inner });
    useScreen(S, tv, .3, 1.3, y, 1.1, 'TV'); useSeat(S, -3.1, .45, y, 0, 'Sit on the sofa'); useBed(S, 4.4, .7, y); useBed(S, 4.4, -2.5, y); useFood(S, -3.6, -3.2, y, 'Eat puttu and kadala', 'Puttu, kadala curry and black tea. Amma made extra.');
    useSeat(S, 2.7, 2.75, y, 0, 'Play a game on the PC', { pose: 'type', on: () => { if (!pc.userData.on) pc.userData.set(true); G.toast('Playing auto racing. Press E to stop.'); }, off: () => { if (pc.userData.on) pc.userData.set(false); }, fast: 6 });
    const am = S.npc({ look: LOOKS.mother, name: 'Amma', x: -2.4, z: -2.9, y, a: Math.PI, pose: 'work', ask: () => G.amma?.(am), talk: w => w === 'average' ? ['Mone, eat something before you go out.', 'Achan is at the estate till evening. He climbs forty palms a day.', 'Always that computer game!'] : ['Hello! Anand is probably playing games again.', 'My husband works at the big estate.'] });
  }; else S.act(-2.3, y, 4.3, 1.8, 'Knock on the door', () => { G.snd?.knock(); G.say('', 'Nobody answers. The door is locked.'); });
  return S;
}

// ------------------------------------------------------------------ nalukettu mansion around an open courtyard
export function nalukettu(name, ox, oz, rot) {
  const S = site(name, ox, oz, rot, { near: 34 }), k = S.k, w = pl('#fbf7ec'), red = tint(M.matte, '#7a2a20'), dk = wd('#5a3420'), st = tint(M.stone, '#cfc6b8'), y = .6, H = 3.2, U = 4.05;
  k.box(st, 28, y - .02, 23.6, 0, 0, 1.3); S.slab(k, red, -13.6, 13.6, -10.4, 12.7, y, [[-3.2, 3.2, -2.6, 2.6]], .05); S.floor(-3.2, 3.2, -2.6, 2.6, .25); k.box(M.paver, 6.4, .06, 5.2, 0, y - .06, 0);
  const W = (at, w = 1.3) => ({ at, w, y: .8, h: 1.5, win: 1, div: 3 }), D = (at, w = 1.1) => ({ at, w, h: 2.2 });
  // outer walls
  S.wall(k, w, -13, 10, 13, 10, y, H, [W(2), W(5), W(9.3), D(13, 2), W(16.7), W(21), W(24)]); S.wall(k, w, -13, -10, 13, -10, y, H, [W(3), W(8), W(13), W(18), W(23)]); S.wall(k, w, -13, -9.9, -13, 9.9, y, H, [W(3), W(9.9), W(16.8)]); S.wall(k, w, 13, -9.9, 13, 9.9, y, H, [W(3), W(9.9), W(16.8)]);
  // walls facing the courtyard corridor
  S.wall(k, w, -4.7, 4.1, 4.7, 4.1, y, H, [{ at: 4.7, w: 2.6, h: 2.6 }]); S.wall(k, w, -4.7, -4.1, 4.7, -4.1, y, H, [D(4.7)]); S.wall(k, w, -4.7, -4.1, -4.7, 4.1, y, H, [D(4.1)]); S.wall(k, w, 4.7, -4.1, 4.7, 4.1, y, H, [D(4.1)]);
  // carved pillars round the courtyard and along the front veranda
  const pillar = (x, z, h = 2.95) => { k.cyl(tint(M.stone, '#8d857a'), .2, .24, .4, x, y, z, 10); k.cyl(dk, .11, .14, h - .6, x, y + .4, z, 10); k.cyl(dk, .2, .12, .2, x, y + h - .2, z, 10); k.ball(dk, .15, x, y + 1.5, z, 1, .5, 1, 10); S.solid(x - .16, x + .16, z - .16, z + .16, 0, 3.4, { noCam: 1 }); };
  for (const x of [-3.2, -1.1, 1.1, 3.2]) both(s => pillar(x, s * 2.6)); both(s => pillar(s * 3.2, 0)); both(s => { k.box(dk, 6.8, .22, .22, 0, y + 2.95, s * 2.6); k.box(dk, .22, .22, 5.4, s * 3.2, y + 2.95, 0); });
  for (let i = 0; i < 10; i++) if (i !== 4 && i !== 5) pillar(-12.6 + i * 2.8, 12.4, 2.75); k.box(dk, 25.6, .2, .2, 0, y + 2.75, 12.4); both(s => { k.box(red, 9.6, .42, .34, s * 7.8, y, 12.4); S.solid(s * 7.8 - 4.8, s * 7.8 + 4.8, 12.2, 12.6, 0, 1.05, { noCam: 1 }); });
  for (let i = 0; i < 3; i++) { k.box(st, 4.4, .2 * (3 - i) - .02, .36, 0, 0, 12.9 + i * .36); S.floor(-2.2, 2.2, 12.6 + i * .36, 13.08 + i * .36, .2 * (3 - i) - .02); }
  // roofs
  const T = M.tile, G1 = { ov: .7, slats: 1, wall: w }; both(s => gable(k, T, 20, 9.4, 2.9, s * 8.5, y + H, 0, Math.PI / 2, G1)); gable(k, T, 26, 6.9, 2.2, 0, y + H, -6.55, 0, { ov: .7, wall: w });
  k.quad(T, v3(-13.9, 3.2, 13.3), v3(13.9, 3.2, 13.3), v3(13.9, 4.35, 9.9), v3(-13.9, 4.35, 9.9)); k.quad(wd('#6b4630'), v3(13.9, 3.12, 13.3), v3(-13.9, 3.12, 13.3), v3(-13.9, 4.27, 9.9), v3(13.9, 4.27, 9.9)); k.box(dk, 27.8, .16, .06, 0, 3.05, 13.3);
  both(s => { k.quad(T, v3(-3.9 * s, 3.62, 2.2), v3(3.9 * s, 3.62, 2.2), v3(3.9 * s, 4.6, 4.2), v3(-3.9 * s, 4.6, 4.2)); });
  // upper floor over the front hall, with a balcony
  S.slab(k, dk, -5.6, 5.6, 4, 10, U, [[-5.1, -.3, 4.2, 5.4]], .24); const uw = (at, w = 1.3) => ({ at, w, y: .7, h: 1.5, win: 1, div: 3 });
  S.wall(k, w, -5.6, 10, 5.6, 10, U, 2.9, [uw(2), { at: 5.6, w: 1.6, h: 2.2 }, uw(9.2)]); S.wall(k, w, -5.6, 4.1, 5.6, 4.1, U, 2.9, [uw(3), uw(8)]); S.wall(k, w, -5.6, 4.2, -5.6, 9.9, U, 2.9, [uw(3)]); S.wall(k, w, 5.6, 4.2, 5.6, 9.9, U, 2.9, [uw(3)]);
  S.slab(k, dk, -3, 3, 10.05, 12.3, U, [], .2); for (let i = 0; i <= 24; i++) k.box(dk, .06, .85, .06, -2.95 + i * .246, U, 12.25); k.box(dk, 6, .08, .12, 0, U + .85, 12.25); S.solid(-3, 3, 12.2, 12.3, U, U + 1.1, { noCam: 1 }); both(s => { k.box(dk, .1, .85, 2.2, s * 2.95, U, 11.2); S.solid(s * 2.95 - .05, s * 2.95 + .05, 10, 12.3, U, U + 1.1, { noCam: 1 }); });
  hip(k, T, 11.2, 6.2, 2.5, 0, U + 2.95, 7, .9); gable(k, T, 3.2, 5.6, 2.0, 0, U + 2.75, 10.9, Math.PI / 2, { ov: .5, slats: 1, wall: dk }); both(s => { k.rod(dk, v3(s * 2.7, U, 12.1), v3(s * 2.7, U + 2.8, 12.1), .08, .08, 8); });
  // courtyard: tulsi and brass lamp
  k.box(pl('#d9cdb4'), 1, .3, 1, 0, y - .1, 0); k.box(pl('#a2503a'), .62, .8, .62, 0, y + .2, 0); k.box(pl('#d9cdb4'), .8, .1, .8, 0, y + 1, 0); for (let i = 0; i < 14; i++) k.ball(mt(i % 2 ? '#3f7a34' : '#5a9440'), .14, Math.cos(i * 2.4) * .2, y + 1.25 + (i % 4) * .12, Math.sin(i * 2.4) * .2, 1, 1, 1, 6); S.solid(-.5, .5, -.5, .5, 0, 2, { noCam: 1 });
  // compound: wall, gate, guard cabin, car shed, drive
  const ww = pl('#f4eee0'), cap = '#7a3a2a', X0 = -27, X1 = 30, Z0 = -31, Z1 = 36.4; fence(S, k, X0, Z1, -4, Z1, 2.1, ww, cap); fence(S, k, 4, Z1, X1, Z1, 2.1, ww, cap); fence(S, k, X0, Z0, X0, Z1, 2.1, ww, cap); fence(S, k, X1, Z0, X1, Z1, 2.1, ww, cap); fence(S, k, X0, Z0, X1, Z0, 2.1, ww, cap);
  both(s => { k.box(ww, 1, 3.1, 1, s * 4.4, 0, Z1); k.box(tint(M.stone, '#b8a898'), 1.1, .5, 1.1, s * 4.4, 0, Z1); S.solid(s * 4.4 - .5, s * 4.4 + .5, Z1 - .5, Z1 + .5, 0, 3.4, { noCam: 1 }); k.ball(M.lamp, .16, s * 3.6, 2.6, Z1 + .5); });
  gable(k, T, 1.4, 9.6, 1.5, 0, 3.3, Z1, Math.PI / 2, { ov: .35, slats: 1, wall: dk }); k.box(dk, 9.4, .3, .5, 0, 3.1, Z1); k.mesh(sign(3.4, .62, '#4a2414', [['ചെമ്പകശ്ശേരി ഇല്ലം', .38, .5, '#ffd86a'], ['CHEMPAKASSERY', .8, .28, '#fff']], { glow: 1 }), 0, 2.86, Z1 + .3);
  both(s => { k.push(s * 3.85, 0, Z1 - .3, s > 0 ? Math.PI / 2 : Math.PI / 2); for (let i = 0; i < 17; i++) k.box(tint(M.dark, '#ffffff'), .05, 2.1, .04, .1 + i * .22, .12, 0); for (const h of [.2, 1.1, 2.1]) k.box(pt('#b8903a'), 3.7, .08, .05, 1.85, h, 0); k.pop(); S.solid(s * 3.85 - .06, s * 3.85 + .06, Z1 - 4, Z1 - .3, 0, 2.3, { noCam: 1 }); });
  k.box(ww, 2.4, 2.5, 2.2, 7, 0, 33.6); k.box(M.win, 1.4, .9, 2.24, 7, 1.1, 33.6); hip(k, T, 2.4, 2.2, .9, 7, 2.55, 33.6, .4); S.solid(5.8, 8.2, 32.5, 34.7, 0, 3);
  k.box(M.paver, 7, .05, 23, 0, 0, 25); k.box(M.paver, 16, .05, 7, 10, 0, 18.4); // drive and yard
  k.push(20.5, 0, 14); for (const x of [-7.5, -2.5, 2.5, 7.5]) both(s => { k.box(dk, .2, 2.7, .2, x, 0, s * 2.8); S.solid(20.5 + x - .1, 20.5 + x + .1, 14 + s * 2.8 - .1, 14 + s * 2.8 + .1, 0, 2.7, { noCam: 1 }); }); gable(k, T, 16, 6, 1.7, 0, 2.7, 0, 0, { ov: .6, wall: dk }); k.box(M.paver, 16, .05, 6.4, 0, 0, 0); k.pop();
  { const c = wd('#6b3a1f'), x = -5.6, z = 11.12; k.box(c, .62, .06, .56, x, y + .4, z); k.box(wd('#c9a05a'), .52, .03, .48, x, y + .455, z); k.box(c, .62, .62, .05, x, y + .5, z - .27, 0, -.12); both(s => { k.box(c, .06, .4, .06, x + s * .28, y, z + .24); k.box(c, .06, .4, .06, x + s * .28, y, z - .24); k.box(c, .07, .04, .56, x + s * .31, y + .64, z); k.box(c, .05, .2, .05, x + s * .31, y + .45, z + .24); }); // the reading chair and a small tea table
    k.cyl(c, .26, .26, .04, x + .72, y + .5, z + .12, 16); k.cyl(c, .035, .05, .5, x + .72, y, z + .12, 8); k.cyl(c, .17, .19, .03, x + .72, y, z + .12, 14); k.cyl(tint(M.metal, '#e8b860'), .045, .036, .1, x + .74, y + .54, z + .16, 14); S.solid(x + .5, x + .94, z - .1, z + .34, 0, 1.2, { noCam: 1 });
    useSeat(S, x, z + .03, y, -.02, 'Sit and read the newspaper', { pose: 'read', on: () => G.readPaper?.(1), off: () => G.readPaper?.(0) }); }
  k.ao(28, 23.6, 0, 1.3, 1.8);
  S.paint = '#f7ecd2'; S.mid = w => w.y > 2 ? [0, 7] : Math.abs(w.x0) < 4.8 && Math.abs(w.x1) < 4.8 && Math.abs(w.z0) < 4.2 && Math.abs(w.z1) < 4.2 ? [(w.x0 + w.x1) * 5, (w.z0 + w.z1) * 5] : [0, 0];
  S.interior = (q, F0) => {
    const F = F0(q, y), iw = mt('#f7ecd2'), cy = y + H - .06; q.box(dk, 26, .06, 5.8, 0, cy, -7.1); both(s => q.box(dk, 8.2, .06, 20, s * 8.9, cy, 0)); q.box(dk, 9.4, .06, .8, 0, cy, 3.6); q.box(dk, 9.4, .06, 1.4, 0, cy, -3.4); for (const r of [[-13, 13, -10, -4.1], [-13, -4.7, -10, 10], [4.7, 13, -10, 10]]) S.solid(...r, cy, cy + .2, { camOnly: true });
    // rooms: front hall in the middle, office left, dining right, bedroom and kitchen in the wings, bedrooms and lamp room behind
    S.wall(q, iw, -5.6, 4.2, -5.6, 9.9, y, H - .06, [D(3)], .14); S.wall(q, iw, 5.6, 4.2, 5.6, 9.9, y, H - .06, [D(3)], .14); both(s => { S.wall(q, iw, s * 12.9, 4.1, s * 4.8, 4.1, y, H - .06, [], .14); S.wall(q, iw, s * 12.9, -4.1, s * 4.8, -4.1, y, H - .06, [D(6.4)], .14); });
    S.wall(q, iw, -2.2, -9.9, -2.2, -4.2, y, H - .06, [], .14); S.wall(q, iw, 2.2, -9.9, 2.2, -4.2, y, H - .06, [], .14);
    F.rug(1.2, 7.6, 3.6, 2.4); F.sofa(1.2, 5.6, 0, '#f0e6cf', 2.4); F.sofa(4.7, 7.8, -Math.PI / 2, '#f0e6cf', 1.8); F.table(1.2, 7.4, 0, 1.2, .6, .42, '#4c2c1a'); const tv = F.tv(-4.4, 9.55, Math.PI, 1.5); F.light(1, 7.5, 2.95); F.plant(5.1, 4.6); F.frame(3.4, 1.5, 4.22, 0, '#c79a2e', .8, 1); F.frame(5.1, 1.5, 9.88, Math.PI, '#8c2f2f', .6, .8);
    F.pc(-10.5, 5.2, 0, { work: 1 }); F.chair(-10.5, 6.0, Math.PI, '#3a2416', 1); F.cupboard(-7, 4.5, 0, 1.6, 2.1, '#4c2c1a'); F.sofa(-9.4, 9.3, Math.PI, '#5a3420', 2); F.light(-9.4, 7, 2.95);
    F.table(9.4, 7.2, 0, 3, 1.1, .76, '#4c2c1a'); for (const x of [8.4, 9.4, 10.4]) { F.chair(x, 8.05, Math.PI, '#4c2c1a'); F.chair(x, 6.35, 0, '#4c2c1a'); } for (let i = 0; i < 3; i++) q.cyl(pt('#3f8a34'), .2, .2, .012, 8.4 + i, y + .765, 7.4, 12); F.cupboard(12.5, 5, -Math.PI / 2, 1.4, 1.5, '#4c2c1a'); F.light(9.4, 7, 2.95);
    F.kitchen(9.4, -3.6, 0, 4.4); F.fridge(12.4, -2.2, -Math.PI / 2); F.table(9, .4, 0, 1.6, .9); F.light(9, 0, 2.95); F.bed(-11.6, 0, Math.PI / 2, '#8c2f4a', 1.8); F.cupboard(-8.4, 3.7, Math.PI, 1.8, 2.1, '#4c2c1a'); F.fan(-8.8, 0, 3.1); F.light(-8, 0, 2.95);
    F.bed(-10, -8.7, 0, '#2f6d5a', 1.8); F.cupboard(-4.2, -9.6, 0, 1.6, 2.1, '#4c2c1a'); F.bed(10, -8.7, 0, '#b8862c', 1.8); F.cupboard(4.2, -9.6, 0, 1.6, 2.1, '#4c2c1a'); F.fan(-8, -7, 3.1); F.fan(8, -7, 3.1);
    const br = tint(M.metal, '#e8b860'); both(s => { q.cyl(br, .22, .26, .08, s * .8, y, -9.2, 16); q.cyl(br, .035, .05, 1, s * .8, y + .08, -9.2, 10); q.cyl(br, .2, .06, .07, s * .8, y + 1.05, -9.2, 16); q.ball(M.lamp, .03, s * .8, y + 1.16, -9.05, 1, 1.8, 1, 6); }); F.frame(0, 1.2, -9.86, 0, '#c23a2c', 1.1, 1.3); F.rug(0, -7.6, 1.8, 1.2, '#c7972c');
    // stairs and the upper bedroom
    S.stairs(q, dk, -5.1, -.3, 4.2, 5.4, y, U, '-x'.replace('-x', '+x')); const V = F0(q, U); V.bed(3.6, 6.2, -Math.PI / 2, '#8c2f2f', 2); V.cupboard(-4.7, 9.2, Math.PI, 1.6, 2.1, '#4c2c1a'); V.sofa(-3.6, 6.6, Math.PI / 2, '#f0e6cf', 1.8); V.rug(.6, 7.4, 2.6, 2, '#7a2a20'); V.light(1, 7, 2.75); V.pc(5.0, 9.4, Math.PI); S.rail(q, -5.1, 5.46, .3, 5.46, U, false); q.box(dk, 11, .05, 5.8, 0, U + 2.85, 7); S.solid(-5.6, 5.6, 4.1, 10, U + 2.85, U + 3, { camOnly: true }); useBed(S, 3.2, 6.2, U);
    S.door(0, 10, y, 2, 2.2, 'x', { two: 1, name: 'main door', color: '#5a2f18', into: S.inner, open: true }); S.door(0, 10, U, 1.6, 2.2, 'x', { two: 1, name: 'balcony door', into: S.inner }); both(s => S.door(s * 4.7, 0, y, 1.1, 2.2, 'z', { name: s > 0 ? 'kitchen door' : 'bedroom door', into: S.inner, open: s > 0 })); S.door(0, -4.1, y, 1.1, 2.2, 'x', { name: 'lamp room door', into: S.inner });
    useScreen(S, tv, -4.2, 8.9, y, 1.5, 'TV'); useSeat(S, 1.2, 5.8, y, 0, 'Sit on the sofa'); useSeat(S, 9.4, 8.05, y, Math.PI, 'Sit at the dining table', { pose: 'eat' }); useBed(S, -11.2, 0, y); useFood(S, 9.4, -3.1, y, 'Eat appam and stew', 'Appam, vegetable stew and a banana, on a leaf plate.'); useSeat(S, -10.5, 6, y, Math.PI, 'Check the estate accounts', { pose: 'type', on: () => G.toast('Coconuts, rubber and rent. Everything is in order. Press E to stop.'), fast: 4 });
    S.npc({ look: { female: 1, bun: 1, skin: '#a06f4e', top: '#c98a1e', bottom: '#f4ecd6', mundu: 1, trim: '#c79a2e', pallu: '#f4ecd6' }, name: 'Ammini, cook', x: 9.1, z: -3.0, y, a: Math.PI, pose: 'work', talk: w => w === 'rich' ? ['Lunch is almost ready, sir.', 'Shall I send tea to the veranda?'] : ['Friends of Ravi sir? Sit, sit. I will bring tea.', 'Lakshmi madam says nobody leaves this house hungry.'] });
  };
  return S;
}
export { fence, money, THREE };
