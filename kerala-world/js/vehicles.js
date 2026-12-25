// Vehicles, boats, the train and people. Every vehicle faces +x.
import { M, kit, tint, v3, bodyShape, sign } from './kit.js';
import { rr } from './tex.js';

const wheel = (k, x, z, r, w = .2) => { k.cyl(M.dark, r, r, w, x, r - w / 2, z, 18, Math.PI / 2); k.cyl(M.metal, r * .58, r * .58, w + .03, x, r - (w + .03) / 2, z, 14, Math.PI / 2); k.cyl(M.dark, r * .2, r * .2, w + .05, x, r - (w + .05) / 2, z, 8, Math.PI / 2); };
const both = f => { f(1); f(-1); };
const side = (k, mt, pts, z) => both(s => { const p = pts.map(q => v3(q[0], q[1], s * z)); s > 0 ? k.quad(mt, ...p) : k.quad(mt, p[1], p[0], p[3], p[2]); });

export function person({ skin = '#8a5a3c', hair = '#15100d', top = '#e9e4d6', bottom = '#f4efe2', lungi = false, pose = 'stand', cap, trim } = {}) {
  const k = kit(), S = tint(M.skin, skin), Tp = tint(M.cloth, top), B = tint(M.cloth, bottom), sit = pose === 'sit', y0 = sit ? -.42 : 0;
  k.push(0, y0, 0);
  k.loft(Tp, [[.9, .165, .115], [1.0, .16, .112], [1.15, .165, .11], [1.32, .19, .118], [1.42, .188, .105], [1.475, .12, .08], [1.5, .06, .06]], 14);
  k.loft(S, [[1.46, .056, .056], [1.56, .05, .052]], 8);
  k.ball(S, .1, 0, 1.645, .01, .88, 1.2, 1.02, 14); k.ball(S, .02, 0, 1.63, .115, .8, 1.3, 1, 6);
  k.ball(tint(M.cloth, hair), .107, 0, 1.678, -.018, .95, 1.1, 1.02, 14);
  if (cap) { k.cyl(tint(M.cloth, cap), .118, .108, .08, 0, 1.71, 0, 14); k.box(tint(M.dark, '#fff'), .15, .012, .09, 0, 1.71, .11); }
  both(s => {
    const a = v3(s * .19, 1.4, 0), e = sit ? v3(s * .25, 1.16, .08) : v3(s * .245, 1.15, -.01), h = sit ? v3(s * .18, 1.1, .32) : v3(s * .235, .9, .07);
    k.rod(Tp, a, e, .056, .05, 8); k.rod(S, e, h, .036, .028, 8); k.ball(S, .042, h.x, h.y - .03, h.z, .7, 1.2, .9, 8); k.ball(Tp, .064, s * .178, 1.4, 0, 1, 1, 1, 8);
  });
  if (sit) both(s => { k.rod(B, v3(s * .09, .93, 0), v3(s * .11, .9, .42), .085, .065, 8); k.rod(lungi ? S : B, v3(s * .11, .9, .42), v3(s * .11, .5, .44), .055, .045, 8); k.box(M.dark, .08, .05, .22, s * .11, .44, .5); });
  else {
    if (lungi) { k.loft(B, [[.32, .185, .15], [.5, .19, .155], [.75, .178, .14], [.95, .165, .118], [1.0, .16, .113]], 16); if (trim) k.loft(tint(M.cloth, trim), [[.318, .188, .153], [.36, .191, .156]], 16); }
    both(s => { if (!lungi) k.loft(B, [[.08, .056, .062, s * .1], [.45, .062, .07, s * .098], [.75, .08, .092, s * .09], [.96, .088, .108, s * .075]], 10); else k.rod(S, v3(s * .085, .36, 0), v3(s * .09, .06, 0), .042, .034, 8); k.box(tint(M.dark, '#ffffff'), .085, .055, .25, s * .095, 0, .05); });
  }
  k.pop(); return k.build();
}

export function auto({ driver = true } = {}) {
  const k = kit(), blk = tint(M.paint, '#141516'), yel = tint(M.paint, '#eeb50c'), grn = tint(M.paint, '#1d6b3a');
  k.box(blk, 2.05, .1, 1.18, .02, .28);
  k.prof(blk, [[-1.24, .3], [-.36, .3], [-.36, .62], [-.6, .66], [-.6, .98], [-1.22, .98]], 1.3, .07);
  k.prof(blk, [[.6, .3], [.98, .3], [1.24, .52], [1.27, .78], [1.12, 1.02], [.74, 1.04], [.86, .6], [.6, .4]], 1.1, .13);
  k.prof(yel, [[-1.24, .96], [-1.31, 1.3], [-1.2, 1.62], [-.9, 1.76], [-.3, 1.8], [.5, 1.76], [.78, 1.62], [.73, 1.57], [.45, 1.69], [-.3, 1.72], [-.86, 1.68], [-1.11, 1.56], [-1.21, 1.3], [-1.15, .96]], 1.32, .02);
  side(k, yel, [[-1.2, .96], [-.72, .96], [-.6, 1.72], [-1.1, 1.58]], .645); side(k, grn, [[-1.21, .9], [-.36, .9], [-.36, .95], [-1.21, .95]], .656);
  k.quad(M.glass, v3(1.04, 1.03, .5), v3(1.04, 1.03, -.5), v3(.76, 1.6, -.52), v3(.76, 1.6, .52));
  both(s => { k.rod(blk, v3(1.05, 1.0, s * .52), v3(.75, 1.63, s * .57), .025); k.rod(M.metal, v3(-.62, .62, s * .6), v3(-.6, 1.72, s * .62), .016); k.ball(M.head, .05, 1.17, .62, s * .4); k.box(M.tail, .03, .1, .08, -1.25, .55, s * .5); k.rod(M.metal, v3(1.0, 1.1, s * .52), v3(1.02, 1.22, s * .68), .009); k.ball(M.dark, .05, 1.02, 1.24, s * .7, .4, 1.2, 1, 8); });
  k.cyl(M.head, .1, .1, .06, 1.27, .74, 0, 16, 0, Math.PI / 2); k.cyl(M.metal, .115, .115, .04, 1.25, .75, 0, 16, 0, Math.PI / 2);
  wheel(k, 1.08, 0, .21, .11); k.prof(blk, [[.82, .3], [.9, .44], [1.08, .49], [1.26, .44], [1.34, .3], [1.3, .3], [1.22, .4], [1.08, .44], [.94, .4], [.87, .3]], .2, .02);
  both(s => wheel(k, -.82, s * .54, .22, .11));
  const seat = tint(M.matte, '#5e1a1c'); k.box(seat, .42, .2, 1.1, -.62, .52); k.box(seat, .12, .5, 1.1, -.9, .7, 0, 0, 0, .12); k.box(seat, .3, .14, .5, .28, .58);
  k.rod(M.metal, v3(.92, .8, 0), v3(.66, 1.0, 0), .02); k.rod(M.dark, v3(.62, 1.02, -.3), v3(.62, 1.02, .3), .018);
  const n = sign(.42, .12, '#f2c211', [['KL 00 A 2026', .54, .7, '#111']]); k.mesh(n, -1.262, .4, 0, -Math.PI / 2);
  if (driver) k.mesh(person({ top: '#b59a63', bottom: '#5c5546', pose: 'sit' }), .3, .36, 0, Math.PI / 2);
  k.ao(2.2, 1, 0, 0, .35); return k.build();
}

export function jeep() {
  const k = kit(), w = tint(M.paint, '#eceeed'), L = 4.1, r = .37;
  k.prof(w, bodyShape(-2.02, 2.02, .46, [-1.25, 1.28], .45, [[2.05, .72], [2.04, 1.02], [1.9, 1.12], [.82, 1.18], [-2.02, 1.18]]), 1.72, .05);
  k.prof(w, [[-2.0, 1.15], [.86, 1.15], [.5, 1.82], [.36, 1.88], [-1.9, 1.9], [-2.0, 1.82]], 1.6, .06);
  k.box(M.dark, 3.7, .24, 1.5, 0, .32);
  side(k, M.glass, [[-.12, 1.22], [.68, 1.22], [.4, 1.74], [-.12, 1.74]], .806); side(k, M.glass, [[-1.0, 1.22], [-.2, 1.22], [-.2, 1.74], [-1.0, 1.74]], .806); side(k, M.glass, [[-1.85, 1.24], [-1.12, 1.24], [-1.12, 1.74], [-1.85, 1.74]], .806);
  k.quad(M.glass, v3(.868, 1.2, .7), v3(.868, 1.2, -.7), v3(.54, 1.8, -.66), v3(.54, 1.8, .66)); k.quad(M.glass, v3(-2.006, 1.26, -.62), v3(-2.006, 1.26, .62), v3(-2.006, 1.74, .6), v3(-2.006, 1.74, -.6));
  side(k, tint(M.paint, '#c01622'), [[-1.98, .93], [1.98, .93], [1.98, 1.0], [-1.98, 1.0]], .866); side(k, tint(M.paint, '#173a96'), [[-1.98, .84], [1.98, .84], [1.98, .92], [-1.98, .92]], .866);
  both(s => { const e = sign(1.3, .26, '#eceeed', [['പോലീസ് POLICE', .55, .8, '#173a96']]); k.mesh(e, -.4, .66, s * .87, s > 0 ? 0 : Math.PI);
    k.cyl(M.head, .11, .11, .05, 2.05, .81, s * .6, 16, 0, Math.PI / 2); k.box(M.tail, .03, .26, .1, -2.04, .8, s * .74); k.box(M.dark, .14, .12, .1, .8, 1.22, s * .92); wheel(k, -1.25, s * .74, r, .22); wheel(k, 1.28, s * .74, r, .22); side; });
  k.box(M.dark, .05, .3, .84, 2.03, .68); for (let i = -3; i < 4; i++) k.box(M.metal, .03, .26, .05, 2.06, .7, i * .11);
  k.box(M.dark, .16, .2, 1.7, 2.08, .42); k.box(M.dark, .14, .18, 1.7, -2.08, .44);
  k.box(tint(M.metal, '#ffffff'), .24, .05, 1.16, .02, 1.89); k.box(M.red, .22, .13, .5, .02, 1.93, -.31); k.box(M.blue, .22, .13, .5, .02, 1.93, .31);
  k.cyl(M.dark, .36, .36, .2, -2.14, .75, 0, 18, 0, Math.PI / 2); k.rod(M.dark, v3(.7, 1.2, .78), v3(.6, 2.5, .8), .008);
  const b = sign(.7, .16, '#fff', [['POLICE', .55, .9, '#c01622']]); k.mesh(b, 2.055, 1.05, 0, Math.PI / 2);
  k.ao(L * .92, 1.4, 0, 0, .4); return k.build();
}

export function car({ paint = '#0d0e10', suv = true, taxi } = {}) {
  const k = kit(), p = tint(M.paint, paint), h = suv ? 0 : -.16, r = suv ? .38 : .31;
  k.prof(p, bodyShape(-2.25, 2.25, .36, [-1.38, 1.42], r + .07, [[2.32, .52], [2.3, .78 + h * .6], [2.05, .98 + h], [1.05, 1.1 + h], [-2.1, 1.12 + h], [-2.3, .95 + h], [-2.32, .55]]), 1.86, .1);
  k.prof(p, [[-2.12, 1.05 + h], [1.12, 1.05 + h], [.42, 1.6 + h], [.05, 1.7 + h], [-1.6, 1.7 + h], [-2.0, 1.52 + h]], 1.62, .12);
  k.box(M.dark, 4.1, .2, 1.6, 0, .26);
  side(k, M.glass, [[-.3, 1.13 + h], [.88, 1.13 + h], [.34, 1.55 + h], [-.3, 1.6 + h]], .812); side(k, M.glass, [[-1.3, 1.13 + h], [-.38, 1.13 + h], [-.38, 1.6 + h], [-1.3, 1.6 + h]], .812); side(k, M.glass, [[-1.94, 1.15 + h], [-1.38, 1.13 + h], [-1.38, 1.58 + h], [-1.78, 1.52 + h]], .812);
  k.quad(M.glass, v3(1.09, 1.1 + h, .68), v3(1.09, 1.1 + h, -.68), v3(.44, 1.61 + h, -.62), v3(.44, 1.61 + h, .62)); k.quad(M.glass, v3(-2.13, 1.14 + h, -.64), v3(-2.13, 1.14 + h, .64), v3(-2.02, 1.52 + h, .6), v3(-2.02, 1.52 + h, -.6));
  both(s => { k.box(M.head, .1, .11, .42, 2.24, .74 + h * .6, s * .64); k.box(M.tail, .08, .13, .4, -2.28, .82 + h, s * .66); k.box(p, .12, .1, .14, .9, 1.12 + h, s * .98); wheel(k, -1.38, s * .82, r, .23); wheel(k, 1.42, s * .82, r, .23); k.box(M.metal, 3.0, .025, .02, -.4, 1.1 + h, s * .82); });
  k.box(M.dark, .06, .24, .82, 2.29, .5); k.box(M.metal, .04, .03, .84, 2.325, .74 + h * .6);
  k.mesh(sign(.5, .11, '#fff', [['KL 00 R 1', .55, .8, '#111']]), 2.335, .44, 0, Math.PI / 2);
  k.ao(4.3, 1.5, 0, 0, .4); return k.build();
}

export function bus() {
  const k = kit(), red = tint(M.paint, '#b3191c'), yel = tint(M.paint, '#f0bd1c');
  k.prof(red, bodyShape(-5.4, 5.4, .5, [-3.0, 3.6], .58, [[5.42, 1.5], [-5.42, 1.5]]), 2.5, .08);
  k.prof(yel, [[-5.42, 1.5], [5.42, 1.5], [5.4, 1.72], [-5.42, 1.72]], 2.5, .03);
  k.prof(red, [[-5.42, 1.7], [5.4, 1.7], [5.3, 2.95], [5.0, 3.14], [-5.1, 3.14], [-5.42, 2.95]], 2.46, .16);
  for (let i = 0; i < 9; i++) { const x = -5.0 + i * 1.04; side(k, M.win, [[x, 1.82], [x + .9, 1.82], [x + .9, 2.62], [x, 2.62]], 1.236); for (const y of [2.0, 2.2]) both(s => k.rod(M.metal, v3(x, y, s * 1.25), v3(x + .9, y, s * 1.25), .012)); }
  side(k, M.dark, [[4.5, .7], [5.16, .7], [5.16, 2.6], [4.5, 2.6]], 1.255);
  k.quad(M.glass, v3(5.4, 1.62, 1.08), v3(5.4, 1.62, -1.08), v3(5.32, 2.56, -1.06), v3(5.32, 2.56, 1.06));
  k.mesh(sign(1.7, .34, '#111', [['ആലപ്പുഴ ALAPPUZHA', .55, .72, '#ffd84a']], { glow: 1 }), 5.36, 2.78, 0, Math.PI / 2);
  both(s => { k.cyl(M.head, .13, .13, .06, 5.43, .93, s * .9, 16, 0, Math.PI / 2); k.box(M.tail, .05, .3, .16, -5.44, 1, s * 1.05); wheel(k, -3.0, s * 1.08, .5, .3); wheel(k, 3.6, s * 1.08, .5, .3); k.rod(M.dark, v3(5.35, 2.5, s * 1.2), v3(5.6, 2.3, s * 1.42), .02); k.box(M.dark, .06, .36, .2, 5.6, 1.98, s * 1.42); });
  k.box(M.dark, .16, .26, 2.4, 5.46, .42); k.box(yel, .03, .1, 2.2, 5.44, 1.2); k.box(M.metal, 5, .04, 1.7, -1.6, 3.2); for (let i = 0; i < 6; i++) k.box(M.metal, .04, .1, 1.7, -4 + i, 3.13);
  k.ao(10.6, 2.1, 0, 0, .6); return k.build();
}

export function scooter() {
  const k = kit(), p = tint(M.paint, '#a7262c'); wheel(k, -.55, 0, .22, .1); wheel(k, .62, 0, .22, .1);
  k.prof(p, [[-.86, .55], [-.72, .34], [-.15, .3], [-.05, .4], [-.1, .74], [-.82, .74]], .36, .09); k.box(p, .5, .07, .3, .15, .3); k.prof(p, [[.36, .3], [.46, .3], [.52, .88], [.4, .96]], .38, .05); k.prof(p, [[.4, .46], [.62, .5], [.86, .4], [.84, .36], [.62, .44], [.42, .4]], .16, .03);
  k.prof(M.dark, [[-.84, .75], [-.12, .75], [-.14, .83], [-.8, .85]], .28, .035); k.rod(M.metal, v3(.62, .24, 0), v3(.44, 1.0, 0), .025); k.rod(M.dark, v3(.4, 1.02, -.32), v3(.4, 1.02, .32), .02); k.ball(M.head, .07, .52, .94, 0); k.ball(M.dark, .05, .38, 1.16, .26, .3, 1, 1); k.ball(M.dark, .05, .38, 1.16, -.26, .3, 1, 1); k.box(M.tail, .03, .06, .14, -.87, .62); k.ao(1.5, .3, 0, 0, .25);
  return k.build();
}

export function bike({ paint = '#1b1d20' } = {}) {
  const k = kit(), p = tint(M.paint, paint), ch = tint(M.metal, '#ffffff');
  for (const x of [-.66, .7]) { k.cyl(M.dark, .31, .31, .1, x, .26, 0, 18, Math.PI / 2); k.cyl(ch, .2, .2, .11, x, .255, 0, 14, Math.PI / 2); }
  k.prof(p, [[-.1, .74], [.38, .78], [.44, .94], [.2, 1.0], [-.12, .86]], .28, .07); k.prof(M.dark, [[-.82, .8], [-.1, .74], [-.08, .84], [-.78, .9]], .26, .04); k.prof(p, [[-.92, .74], [-.6, .6], [-.3, .6], [-.3, .74], [-.88, .84]], .16, .03);
  k.box(tint(M.metal, '#8d9094'), .34, .34, .26, .06, .34, 0); k.box(M.dark, .3, .16, .2, .06, .66, 0); both(s => { k.rod(ch, v3(.7, .31, s * .08), v3(.42, 1.0, s * .08), .024); k.rod(M.dark, v3(-.66, .31, s * .09), v3(-.4, .74, s * .1), .02); k.ball(M.dark, .045, .36, 1.24, s * .36, .3, 1, 1.2, 7); k.rod(ch, v3(.38, 1.06, s * .26), v3(.36, 1.22, s * .35), .007); });
  k.rod(ch, v3(-.72, .36, .15), v3(.1, .32, .13), .042, .03, 8); k.rod(M.dark, v3(.38, 1.05, -.36), v3(.38, 1.05, .36), .018); k.cyl(M.head, .09, .09, .07, .52, .87, 0, 14, 0, Math.PI / 2); k.box(M.tail, .03, .07, .13, -.94, .78, 0);
  k.prof(M.dark, [[.4, .5], [.55, .64], [.72, .67], [.9, .6], [.98, .48], [.94, .46], [.86, .56], [.72, .62], [.57, .59], [.44, .48]], .13, .02); k.mesh(sign(.2, .1, '#fff', [['KL 00', .55, .8, '#111']]), -.955, .62, 0, -Math.PI / 2); k.ao(1.7, .3, 0, 0, .25); return k.build();
}

function hull(k, mt, L, W, H, rise, x = 0) {
  const n = 26, m = 10, ring = i => { const t = i / n * 2 - 1, a = Math.abs(t), hw = W / 2 * Math.pow(1 - Math.pow(a, 3.2), .8) + .035, gy = H + rise * Math.pow(a, 4.5), ky = (rise * .82 + H * .5) * Math.pow(a, 5); return { x: x + t * L / 2 + Math.sign(t) * rise * .22 * a ** 6, hw, gy, ky }; };
  const pt = (r, j) => { const a = j / m * Math.PI, c = Math.cos(a); return v3(r.x, r.ky + (r.gy - r.ky) * (1 - Math.pow(Math.sin(a), .75)), r.hw * Math.sign(c) * Math.pow(Math.abs(c), .62)); };
  for (let i = 0; i < n; i++) { const a = ring(i), b = ring(i + 1); for (let j = 0; j < m; j++) k.quad(mt, pt(a, j), pt(b, j), pt(b, j + 1), pt(a, j + 1)); for (const s of [1, -1]) k.rod(tint(M.wood, '#4a2e1b'), v3(a.x, a.gy, s * a.hw), v3(b.x, b.gy, s * b.hw), .05); }
  return ring;
}

export function canoe() { const k = kit(); hull(k, tint(M.wood, '#3a281c'), 6.4, 1.05, .48, .42); for (const x of [-1.6, 0, 1.7]) k.box(tint(M.wood, '#6b4a30'), .22, .04, .95, x, .4); k.rod(tint(M.wood, '#8c6a44'), v3(-2.2, .5, .2), v3(1.4, .56, -.25), .03); return k.build(); }

export function houseboat() {
  const k = kit(), dark = tint(M.wood, '#3b2415'), warm = tint(M.wood, '#8a5a32'), mat = tint(M.thatch, '#e6cfa6'), mat2 = tint(M.thatch, '#c9a877');
  hull(k, dark, 23, 4.2, 1.15, 1.5); k.box(warm, 17.5, .08, 3.7, -.3, 1.02);
  const arch = (x0, x1, y0, hw, ht, mt, flare = 0) => { const n = 14, sg = 6, P = (i, j) => { const t = i / sg, a = j / n * Math.PI, e = 1 + flare * Math.pow(Math.abs(t * 2 - 1), 3), c = Math.cos(a); return v3(x0 + (x1 - x0) * t, y0 + ht * e * Math.pow(Math.sin(a), .62), hw * (1 + (e - 1) * .5) * Math.sign(c) * Math.pow(Math.abs(c), .62)); };
    for (let i = 0; i < sg; i++) for (let j = 0; j < n; j++) k.quad(mt, P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1));
    for (const i of [0, sg]) for (let j = 0; j < n; j++) k.rod(warm, P(i, j), P(i, j + 1), .055); };
  arch(-7.4, 2.6, 1.08, 1.86, 2.35, mat, .03); arch(-9.6, -7.2, 1.9, 1.7, 1.25, mat2, .06); arch(2.4, 7.0, 2.35, 1.8, 1.2, mat2, .07); arch(-3.6, 1.2, 2.75, 1.3, 1.45, mat, .05);
  for (const x of [2.9, 4.8, 6.7]) both(s => k.rod(warm, v3(x, 1.08, s * 1.66), v3(x, 2.75, s * 1.62), .055));
  for (const x of [-9.3, -7.6]) both(s => k.rod(warm, v3(x, 1.08, s * 1.5), v3(x, 2.4, s * 1.5), .05));
  for (let i = 0; i < 4; i++) { const x = -6.4 + i * 2.35; both(s => { k.box(warm, 1.3, .95, .08, x, 1.62, s * 1.8); k.box(M.win, 1.08, .74, .1, x, 1.72, s * 1.81); k.box(warm, .05, .74, .12, x, 1.72, s * 1.82); k.box(tint(M.cloth, '#e9dcc0'), .26, .72, .11, x - .4, 1.73, s * 1.815); k.box(mat2, 1.5, .05, .5, x, 2.62, s * 1.95, 0, s * .5); }); }
  both(s => { k.rod(warm, v3(2.9, 1.75, s * 1.66), v3(6.7, 1.75, s * 1.66), .035); for (let i = 0; i < 12; i++) k.rod(warm, v3(3 + i * .32, 1.08, s * 1.66), v3(3 + i * .32, 1.75, s * 1.66), .015); });
  k.box(tint(M.cloth, '#9c2f2a'), 1.8, .3, .7, 4.2, 1.1, -1.05); k.box(warm, .9, .42, .7, 4.4, 1.1, .3); k.rod(M.lamp, v3(4.6, 3.3, 0), v3(4.6, 3.12, 0), .09);
  k.mesh(person({ top: '#d8d2c0', bottom: '#e8e2d0', lungi: true, trim: '#c39a35' }), -9.9, 1.1, .3, Math.PI / 2); k.rod(tint(M.wood, '#a88452'), v3(-10.2, .4, 1.2), v3(-9.6, 4.6, .7), .03);
  k.mesh(person({ top: '#3f6f8c', bottom: '#2b2f38', pose: 'sit' }), 4.2, 1.35, -1.0, 0);
  return k.build();
}

export function train() {
  const k = kit(), Y = 1.12, sect = (w, h) => { const p = [], hw = w / 2; p.push([-hw + .06, 0], [hw - .06, 0], [hw, .25], [hw, h - .75]); for (let i = 1; i < 8; i++) { const a = i / 8 * Math.PI; p.push([hw * Math.pow(Math.abs(Math.cos(a)), .6) * Math.sign(Math.cos(a)), h - .75 + .75 * Math.pow(Math.sin(a), .8)]); } p.push([-hw, h - .75], [-hw, .25]); return p; };
  const bogie = x => { k.box(M.dark, 3.2, .4, 2.2, x, .45); for (const d of [-1.2, 1.2]) both(s => k.cyl(tint(M.metal, '#6b625a'), .44, .44, .14, x + d, .37, s * .8, 16, Math.PI / 2)); };
  const body = (mt, len, w, h, x, y) => { k.push(x, y, 0, Math.PI / 2); k.prof(mt, sect(w, h), len, .05); k.pop(); };
  // electric loco
  const wht = tint(M.paint, '#e8e6df'), red = tint(M.paint, '#b01c1f'), blu = tint(M.paint, '#1f3f7d'), lb = tint(M.paint, '#8fb3d6'), grey = tint(M.matte, '#6d6f70');
  k.push(0, 0, 0); body(wht, 16.6, 3.05, 2.75, -9, Y); k.box(red, 17.6, .5, 3.1, -9, Y + .28); k.box(red, 17.4, .16, 3.09, -9, Y + 1.0);
  both(s => { const x = -9 + s * 8.3; k.prof(wht, s > 0 ? [[x, Y], [x + 1.1, Y], [x + 1.15, Y + 1.2], [x + .55, Y + 2.5], [x, Y + 2.7]] : [[x - 1.1, Y], [x, Y], [x, Y + 2.7], [x - .55, Y + 2.5], [x - 1.15, Y + 1.2]], 2.95, .1);
    k.box(red, .1, .62, 2.7, x + s * 1.12, Y + .16); for (const z of [-.68, .68]) { const a = v3(x + s * 1.165, Y + 1.3, z + .55 * s), b = v3(x + s * 1.165, Y + 1.3, z - .55 * s), c = v3(x + s * .66, Y + 2.34, z - .55 * s), d = v3(x + s * .66, Y + 2.34, z + .55 * s); k.quad(M.glass, a, b, c, d); k.cyl(M.head, .12, .12, .06, x + s * 1.16, Y + .9, z, 14, 0, Math.PI / 2); } k.cyl(M.head, .15, .15, .08, x + s * .62, Y + 2.5, 0, 14, 0, Math.PI / 2); k.box(M.dark, .3, .5, 2.8, x + s * 1.1, .35); });
  for (let i = 0; i < 7; i++) side(k, M.dark, [[-14.6 + i * 1.7, Y + 1.45], [-13.5 + i * 1.7, Y + 1.45], [-13.5 + i * 1.7, Y + 2.0], [-14.6 + i * 1.7, Y + 2.0]], 1.556);
  k.box(grey, 13, .22, 1.9, -9, Y + 2.7); k.rod(red, v3(-13, Y + 2.9, -.5), v3(-11.4, 5.5, 0), .04); k.rod(red, v3(-11.4, 5.5, 0), v3(-12.6, 6.35, 0), .035); k.rod(M.metal, v3(-12.6, 6.37, -.9), v3(-12.6, 6.37, .9), .04); bogie(-14.2); bogie(-3.8);
  // coaches
  for (let c = 0; c < 6; c++) {
    const x = -30.6 - c * 22.7; body(blu, 21.8, 3.1, 2.95, x, Y); k.box(lb, 21.6, .72, 3.12, x, Y + 1.12); k.box(tint(M.paint, '#d8dde2'), 21.6, .06, 3.125, x, Y + 1.02);
    for (let i = 0; i < 9; i++) { const w = x - 8.4 + i * 2.1; side(k, M.win, [[w - .58, Y + 1.2], [w + .58, Y + 1.2], [w + .58, Y + 1.98], [w - .58, Y + 1.98]], 1.566); both(s => { for (let b = 0; b < 4; b++) k.box(M.metal, 1.16, .022, .02, w, Y + 1.32 + b * .16, s * 1.575); k.box(M.dark, 1.3, .05, .03, w, Y + 1.98, s * 1.57); }); }
    for (const d of [-10.1, 10.1]) { side(k, M.dark, [[x + d - .42, Y + .08], [x + d + .42, Y + .08], [x + d + .42, Y + 2.05], [x + d - .42, Y + 2.05]], 1.566); both(s => { for (const q of [-.5, .5]) k.rod(tint(M.paint, '#e6c02a'), v3(x + d + q, Y + .3, s * 1.6), v3(x + d + q, Y + 1.6, s * 1.6), .02); }); }
    k.box(M.dark, 14, .5, 2.2, x, .62); k.box(M.dark, .8, .4, 1, x + 11.2, Y - .1); for (let i = 0; i < 6; i++) k.cyl(grey, .24, .26, .16, x - 8 + i * 3.2, Y + 2.92, 0, 10); bogie(x - 7.6); bogie(x + 7.6);
  }
  k.pop(); return k.build();
}
export { rr };
