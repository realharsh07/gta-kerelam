// Vehicles, boats, the train and people. Every vehicle faces +x.
import { M, kit, tint, v3, bodyShape, sign } from './kit.js';
import { rr } from './tex.js';

// tyre with rounded shoulders and tread, then a rim: alloy, plain steel or wire spokes
const wheel = (k, x, z, r, w = .2, rim = 'steel', out = 0) => {
  const h = w / 2, tyre = tint(M.dark, '#ffffff'), q = r * (rim === 'wire' ? .78 : .64); k.loft(tyre, [[-h, q], [-h, r * .86], [-h * .78, r * .97], [-h * .4, r], [h * .4, r], [h * .78, r * .97], [h, r * .86], [h, q]], 26, x, r, z, Math.PI / 2);
  for (const u of [-.28, .28]) k.loft(tint(M.dark, '#4a4a4a'), [[-.006, r * 1.001], [0, r * 1.006], [.006, r * 1.001]], 26, x, r, z + u * w, Math.PI / 2);
  const al = tint(M.metal, rim === 'dark' ? '#5c5f63' : '#ffffff'), faces = out ? [out] : [1, -1];
  if (rim === 'wire') { k.loft(al, [[-h * .7, q * .9], [-h * .8, q * 1.02], [h * .8, q * 1.02], [h * .7, q * .9]], 24, x, r, z, Math.PI / 2); for (let i = 0; i < 14; i++) { const t = i / 14 * 6.283, c = Math.cos(t), n = Math.sin(t), f = i % 2 ? 1 : -1; k.rod(al, v3(x + c * r * .12, r + n * r * .12, z + f * h * .7), v3(x + c * q * .95, r + n * q * .95, z), .0045, .0045, 3); } k.cyl(al, r * .13, r * .13, w * 1.1, x, r - w * .55, z, 10, Math.PI / 2); return; }
  k.cyl(M.dark, q * 1.02, q * 1.02, w * .72, x, r - w * .36, z, 18, Math.PI / 2);
  for (const f of faces) { const zf = z + f * (h - .012); k.loft(al, [[-.012, q * .92], [-.006, q * 1.03], [.01, q * 1.03], [.012, q * .92]], 22, x, r, zf, Math.PI / 2);
    if (rim === 'steel') { k.loft(al, [[-.02 * f, q * .9], [.012 * f, q * .55], [.03 * f, q * .32], [.04 * f, 0]], 16, x, r, zf - f * .02, Math.PI / 2); for (let i = 0; i < 6; i++) { const t = i * 1.047; k.cyl(M.dark, q * .1, q * .1, .02, x + Math.cos(t) * q * .7, r - .01 + Math.sin(t) * q * .7, zf - f * .004, 7, Math.PI / 2); } }
    else for (let i = 0; i < 5; i++) { const t = i / 5 * 6.283 + .3; for (const d of [-.13, .13]) k.rod(al, v3(x + Math.cos(t) * q * .16, r + Math.sin(t) * q * .16, zf), v3(x + Math.cos(t + d) * q * .98, r + Math.sin(t + d) * q * .98, zf), q * .075, q * .06, 5); }
    k.cyl(al, q * .22, q * .24, .03, x, r - .015, zf + f * .01, 12, Math.PI / 2); k.cyl(M.dark, q * .12, q * .12, .034, x, r - .017, zf + f * .012, 10, Math.PI / 2); }
};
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

// two mirrored panels with a thin dark gap round them
const seam = (k, x, y0, y1, z) => both(s => k.box(M.dark, .012, y1 - y0, .008, x, y0, s * z));
const garland = (k, a, b, dip, n = 15, r = .02, lean = 0) => { for (let i = 0; i <= n; i++) { const t = i / n; k.ball(tint(M.matte, i % 3 === 1 ? '#fff4d8' : i % 3 ? '#f28a12' : '#ffc21c'), r, a.x + (b.x - a.x) * t + Math.sin(t * Math.PI) * dip * lean, a.y + (b.y - a.y) * t - Math.sin(t * Math.PI) * dip, a.z + (b.z - a.z) * t, 1, 1, 1, 5); } };

export function auto({ driver = true } = {}) {
  const k = kit(), blk = tint(M.paint, '#141516'), yel = tint(M.paint, '#f2b90d'), grn = tint(M.paint, '#1d6b3a'), red = tint(M.paint, '#c2201f'), ch = tint(M.metal, '#ffffff'), rub = tint(M.dark, '#ffffff');
  k.box(blk, 2.05, .1, 1.18, .02, .28); k.box(tint(M.dark, '#8a8a8a'), 1.0, .012, 1.06, .18, .38); for (let i = 0; i < 6; i++) k.box(ch, .9, .004, .012, .18, .392, -.4 + i * .16);
  // rear box, engine cover with slots, wheel arches
  k.prof(blk, [[-1.24, .3], [-.36, .3], [-.36, .62], [-.6, .66], [-.6, .98], [-1.22, .98]], 1.3, .07); for (let i = 0; i < 5; i++) k.box(rub, .012, .016, .62, -1.262, .56 + i * .045); k.box(ch, .02, .03, 1.16, -1.265, .86);
  both(s => { k.prof(blk, [[-1.1, .34], [-1.04, .46], [-.93, .53], [-.71, .53], [-.6, .46], [-.54, .34], [-.58, .34], [-.65, .43], [-.73, .48], [-.91, .48], [-.99, .43], [-1.06, .34]], .1, .02, 0, 0, s * .66); });
  // nose
  k.prof(blk, [[.6, .3], [.98, .3], [1.16, .4], [1.25, .54], [1.28, .7], [1.25, .86], [1.14, 1.0], [1.04, 1.05], [.74, 1.04], [.86, .6], [.6, .4]], 1.1, .13); k.box(red, .012, .03, .7, 1.286, .93); both(s => k.box(yel, .012, .028, .3, 1.282, .47, s * .2));
  // canopy with ribs and stitched hem
  k.prof(yel, [[-1.24, .96], [-1.31, 1.3], [-1.27, 1.5], [-1.18, 1.65], [-1.02, 1.74], [-.8, 1.79], [-.3, 1.81], [.3, 1.79], [.6, 1.73], [.8, 1.62], [.74, 1.57], [.45, 1.69], [-.3, 1.73], [-.86, 1.7], [-1.11, 1.57], [-1.21, 1.3], [-1.15, .96]], 1.34, .025);
  for (const x of [-.75, -.2, .3]) k.box(tint(M.paint, '#d99e06'), .03, .02, 1.33, x, 1.79 - Math.abs(x + .2) * .03); both(s => { k.rod(rub, v3(-1.0, 1.73, s * .672), v3(.6, 1.72, s * .672), .012); k.rod(rub, v3(.6, 1.72, s * .672), v3(.8, 1.6, s * .66), .012); });
  side(k, yel, [[-1.2, .96], [-.72, .96], [-.6, 1.72], [-1.1, 1.62]], .645); side(k, tint(M.glass, '#ffffff'), [[-1.1, 1.18], [-.78, 1.18], [-.72, 1.46], [-1.06, 1.46]], .652); side(k, grn, [[-1.21, .9], [-.36, .9], [-.36, .95], [-1.21, .95]], .656); side(k, red, [[-1.21, .84], [-.36, .84], [-.36, .87], [-1.21, .87]], .656);
  k.mesh(sign(.9, .3, '#f2b90d', [['അമ്മ', .36, .62, '#a5161b'], ['MOTHER\'S BLESSING', .8, .26, '#14502c']]), -1.318, 1.32, 0, -Math.PI / 2);
  // windscreen, wiper, sun strip and flowers
  k.quad(M.glass, v3(1.04, 1.03, .5), v3(1.04, 1.03, -.5), v3(.76, 1.6, -.52), v3(.76, 1.6, .52)); k.quad(red, v3(.834, 1.475, .5), v3(.834, 1.475, -.5), v3(.78, 1.585, -.51), v3(.78, 1.585, .51)); k.rod(rub, v3(1.05, 1.06, .02), v3(.92, 1.33, .2), .008); garland(k, v3(.85, 1.49, .47), v3(.85, 1.49, -.47), .13, 19, .018, .52);
  k.rod(blk, v3(1.05, 1.02, -.52), v3(1.05, 1.02, .52), .022); k.rod(blk, v3(.76, 1.62, -.55), v3(.76, 1.62, .55), .022);
  both(s => { k.rod(blk, v3(1.05, 1.0, s * .52), v3(.75, 1.63, s * .57), .025); k.rod(ch, v3(-.62, .62, s * .6), v3(-.6, 1.72, s * .62), .016); k.rod(ch, v3(-.36, .7, s * .62), v3(-.6, .95, s * .63), .014);
    k.cyl(M.head, .045, .045, .04, 1.2, .55, s * .42, 10, 0, Math.PI / 2); k.ball(tint(M.lamp, '#ff9a20'), .032, 1.2, .8, s * .44, .7, 1, 1, 7); k.cyl(M.tail, .05, .05, .04, -1.27, .7, s * .5, 10, 0, Math.PI / 2); k.cyl(tint(M.lamp, '#ff9a20'), .036, .036, .04, -1.27, .59, s * .5, 9, 0, Math.PI / 2);
    k.rod(ch, v3(1.0, 1.1, s * .52), v3(1.02, 1.22, s * .68), .009); k.ball(rub, .06, 1.02, 1.24, s * .7, .4, 1.2, 1, 9); k.ball(M.glass, .05, 1.005, 1.24, s * .7, .3, 1.15, .95, 8); k.rod(rub, v3(-1.18, .22, s * .52), v3(-1.0, .34, s * .54), .01); k.box(rub, .02, .16, .16, -1.14, .12, s * .54);
    k.rod(red, v3(-.5, 1.66, s * .655), v3(.5, 1.665, s * .655), .035, .035, 7); });
  // headlamp, front fork, mudguard
  k.cyl(ch, .085, .105, .07, 1.28, .725, 0, 20, 0, Math.PI / 2); k.cyl(M.head, .088, .088, .02, 1.312, .75, 0, 20, 0, Math.PI / 2); k.box(ch, .012, .012, .17, 1.324, .754); k.rod(ch, v3(1.08, .22, -.09), v3(1.0, .62, -.07), .022); k.rod(ch, v3(1.08, .22, .09), v3(1.0, .62, .07), .022);
  wheel(k, 1.08, 0, .21, .11, 'steel'); k.prof(blk, [[.82, .3], [.86, .41], [.96, .485], [1.08, .51], [1.2, .485], [1.3, .41], [1.34, .3], [1.3, .3], [1.25, .39], [1.17, .44], [1.08, .46], [.99, .44], [.91, .39], [.87, .3]], .2, .02);
  both(s => wheel(k, -.82, s * .54, .22, .11, 'steel', s)); k.rod(ch, v3(-1.3, .32, -.5), v3(-1.3, .32, .5), .022);
  // seats, handlebar, dash, fare meter
  const seat = tint(M.matte, '#7a1f24'), pipe = tint(M.matte, '#f0c02a'); k.box(seat, .42, .2, 1.1, -.62, .52); k.prof(seat, [[-.98, .7], [-.84, .7], [-.92, 1.2], [-1.04, 1.2]], 1.1, .03); for (let i = -2; i < 3; i++) k.box(pipe, .43, .008, .012, -.62, .722, i * .22); k.prof(seat, [[.12, .58], [.44, .58], [.42, .7], [.14, .71]], .5, .03); k.prof(seat, [[.08, .72], [.14, .72], [.1, 1.0], [.05, 1.0]], .44, .02);
  k.rod(ch, v3(.92, .8, 0), v3(.66, 1.0, 0), .024); k.rod(rub, v3(.62, 1.02, -.3), v3(.62, 1.02, .3), .016); both(s => k.rod(rub, v3(.62, 1.02, s * .2), v3(.6, 1.02, s * .32), .024)); k.box(rub, .1, .14, .8, .94, .92); k.cyl(M.lamp, .045, .045, .015, .885, .99, 0, 12, 0, Math.PI / 2); k.box(yel, .1, .16, .12, .8, 1.05, .34); k.box(M.red, .004, .05, .08, .748, 1.12, .34); k.box(rub, .06, .1, .06, .86, 1.06, -.26);
  const n = sign(.42, .12, '#f2c211', [['KL 00 A 2026', .54, .7, '#111']]); k.mesh(n, -1.275, .4, 0, -Math.PI / 2); k.mesh(sign(.36, .1, '#f2c211', [['KL 00 A 2026', .54, .7, '#111']]), 1.3, .6, 0, Math.PI / 2);
  if (driver) k.mesh(person({ top: '#b59a63', bottom: '#5c5546', pose: 'sit' }), .3, .36, 0, Math.PI / 2);
  k.ao(2.2, 1, 0, 0, .35); return k.build();
}

export function jeep() {
  const k = kit(), w = tint(M.paint, '#f0f2f1'), L = 4.1, r = .37, rub = tint(M.dark, '#ffffff'), ch = tint(M.metal, '#ffffff'), red = tint(M.paint, '#c01622'), blu = tint(M.paint, '#173a96'), amb = tint(M.lamp, '#ff9a20');
  k.prof(w, bodyShape(-2.02, 2.02, .46, [-1.25, 1.28], .45, [[2.05, .72], [2.05, .98], [2.0, 1.08], [1.86, 1.15], [1.3, 1.2], [.82, 1.21], [-2.02, 1.2]]), 1.72, .05);
  k.prof(w, [[-2.0, 1.15], [.88, 1.15], [.52, 1.8], [.42, 1.87], [.2, 1.9], [-1.86, 1.92], [-1.96, 1.88], [-2.0, 1.8]], 1.6, .06); k.box(M.dark, 3.7, .24, 1.5, 0, .32);
  // window frames first, glass on top
  side(k, rub, [[-.16, 1.19], [.74, 1.19], [.41, 1.78], [-.16, 1.78]], .803); side(k, rub, [[-1.04, 1.19], [-.16, 1.19], [-.16, 1.78], [-1.04, 1.78]], .803); side(k, rub, [[-1.89, 1.21], [-1.08, 1.21], [-1.08, 1.78], [-1.89, 1.78]], .803);
  side(k, M.glass, [[-.12, 1.22], [.68, 1.22], [.4, 1.74], [-.12, 1.74]], .809); side(k, M.glass, [[-1.0, 1.22], [-.2, 1.22], [-.2, 1.74], [-1.0, 1.74]], .809); side(k, M.glass, [[-1.85, 1.24], [-1.12, 1.24], [-1.12, 1.74], [-1.85, 1.74]], .809);
  k.quad(M.glass, v3(.885, 1.2, .7), v3(.885, 1.2, -.7), v3(.55, 1.8, -.66), v3(.55, 1.8, .66)); k.quad(M.glass, v3(-2.006, 1.26, -.62), v3(-2.006, 1.26, .62), v3(-2.006, 1.74, .6), v3(-2.006, 1.74, -.6)); both(s => k.rod(rub, v3(.89, 1.225, s * .32), v3(.72, 1.53, s * .02), .009));
  side(k, red, [[-1.98, .95], [1.98, .95], [1.98, 1.02], [-1.98, 1.02]], .866); side(k, blu, [[-1.98, .85], [1.98, .85], [1.98, .93], [-1.98, .93]], .866); for (const x of [.74, -.18, -1.08]) seam(k, x, .52, 1.2, .864);
  both(s => { const e = sign(1.3, .26, '#eceeed', [['പോലീസ് POLICE', .55, .8, '#173a96']]); k.mesh(e, -.4, .7, s * .872, s > 0 ? 0 : Math.PI);
    k.cyl(ch, .135, .135, .05, 2.03, .68, s * .6, 18, 0, Math.PI / 2); k.cyl(M.head, .11, .11, .05, 2.055, .705, s * .6, 16, 0, Math.PI / 2); k.box(amb, .04, .1, .06, 2.04, .78, s * .78); k.cyl(M.head, .06, .06, .05, 2.17, .56, s * .42, 12, 0, Math.PI / 2); k.box(M.tail, .03, .16, .1, -2.04, .92, s * .74); k.box(amb, .03, .08, .1, -2.04, .82, s * .74); k.box(M.head, .03, .06, .1, -2.04, .75, s * .74);
    k.rod(rub, v3(.76, 1.24, s * .8), v3(.8, 1.27, s * .92), .014); k.box(rub, .12, .2, .1, .8, 1.2, s * .96); k.box(M.glass, .01, .17, .08, .735, 1.215, s * .96); for (const x of [-.04, -.94]) k.box(rub, .16, .03, .03, x, 1.08, s * .872);
    wheel(k, -1.25, s * .74, r, .22, 'dark', s); wheel(k, 1.28, s * .74, r, .22, 'dark', s); for (const x of [-1.25, 1.28]) k.prof(rub, [[x - .52, .44], [x - .4, .74], [x - .22, .86], [x + .22, .86], [x + .4, .74], [x + .52, .44], [x + .45, .44], [x + .36, .69], [x + .19, .8], [x - .19, .8], [x - .36, .69], [x - .45, .44]], .07, .01, 0, 0, s * .885);
    k.rod(rub, v3(-.72, .36, s * .95), v3(.74, .36, s * .95), .035); for (const x of [-.6, .62]) k.rod(rub, v3(x, .36, s * .95), v3(x, .44, s * .7), .018); k.box(rub, .02, .24, .24, -1.72, .2, s * .74); k.rod(ch, v3(-1.8, 1.96, s * .7), v3(.2, 1.95, s * .7), .018); for (const x of [-1.7, -.8, .1]) k.rod(ch, v3(x, 1.9, s * .7), v3(x, 1.96, s * .7), .012); });
  // grille, bull bar, bumpers
  k.box(M.dark, .05, .3, .84, 2.03, .68); for (let i = -3; i < 4; i++) k.box(ch, .03, .26, .05, 2.06, .7, i * .11); k.box(M.dark, .16, .2, 1.7, 2.08, .42); k.box(M.dark, .14, .18, 1.7, -2.08, .44); for (const y of [.72, .92]) k.rod(ch, v3(2.2, y, -.42), v3(2.2, y, .42), .024); both(s => k.rod(ch, v3(2.18, .46, s * .42), v3(2.2, .94, s * .42), .026));
  k.box(M.metal, .24, .05, 1.16, .02, 1.91); k.box(M.red, .22, .13, .5, .02, 1.95, -.31); k.box(M.blue, .22, .13, .5, .02, 1.95, .31); k.box(ch, .2, .15, .1, .02, 1.95, 0);
  k.loft(rub, [[-.1, .2], [-.1, .33], [-.06, .36], [.06, .36], [.1, .33], [.1, 0]], 20, -2.15, .82, 0, 0, 0, Math.PI / 2); k.cyl(ch, .1, .1, .03, -2.27, .81, 0, 12, 0, Math.PI / 2); k.rod(M.dark, v3(.7, 1.2, .78), v3(.6, 2.5, .8), .008); k.rod(ch, v3(-1.98, 1.3, -.6), v3(-1.9, 1.96, -.6), .012);
  k.mesh(sign(.7, .16, '#fff', [['POLICE', .55, .9, '#c01622']]), 2.062, 1.05, 0, Math.PI / 2); k.mesh(sign(.44, .11, '#fff', [['KL 00 P 100', .55, .8, '#111']]), 2.17, .5, 0, Math.PI / 2); k.mesh(sign(.44, .11, '#fff', [['KL 00 P 100', .55, .8, '#111']]), -2.16, .52, .6, -Math.PI / 2);
  k.ao(L * .92, 1.4, 0, 0, .4); return k.build();
}

export function car({ paint = '#0d0e10', suv = true, taxi } = {}) {
  const k = kit(), p = tint(M.paint, paint), h = suv ? 0 : -.16, r = suv ? .38 : .31, rub = tint(M.dark, '#ffffff'), ch = tint(M.metal, '#ffffff'), amb = tint(M.lamp, '#ff9a20'), Z = .931;
  k.prof(p, bodyShape(-2.25, 2.25, .36, [-1.38, 1.42], r + .07, [[2.31, .46], [2.33, .6], [2.31, .76 + h * .6], [2.25, .87 + h * .8], [2.1, .97 + h], [1.8, 1.04 + h], [1.4, 1.09 + h], [1.05, 1.115 + h], [-2.0, 1.13 + h], [-2.2, 1.09 + h], [-2.3, .97 + h], [-2.33, .75 + h * .5], [-2.31, .5]]), 1.86, .1);
  k.prof(p, [[-2.14, 1.05 + h], [1.14, 1.05 + h], [.76, 1.37 + h], [.46, 1.59 + h], [.26, 1.68 + h], [0, 1.72 + h], [-.8, 1.745 + h], [-1.5, 1.72 + h], [-1.82, 1.65 + h], [-2.0, 1.52 + h]], 1.62, .12); k.box(M.dark, 4.1, .2, 1.6, 0, .26);
  // black window line, then glass, then a chrome strip
  side(k, rub, [[-2.0, 1.11 + h], [1.0, 1.11 + h], [.36, 1.6 + h], [-1.72, 1.63 + h]], .8115);
  side(k, M.glass, [[-.3, 1.135 + h], [.9, 1.135 + h], [.35, 1.56 + h], [-.3, 1.6 + h]], .8165); side(k, M.glass, [[-1.3, 1.135 + h], [-.38, 1.135 + h], [-.38, 1.6 + h], [-1.3, 1.6 + h]], .8165); side(k, M.glass, [[-1.92, 1.15 + h], [-1.38, 1.135 + h], [-1.38, 1.59 + h], [-1.7, 1.57 + h]], .8165);
  k.quad(M.glass, v3(1.11, 1.105 + h, .7), v3(1.11, 1.105 + h, -.7), v3(.46, 1.62 + h, -.64), v3(.46, 1.62 + h, .64)); k.quad(M.glass, v3(-2.15, 1.14 + h, -.66), v3(-2.15, 1.14 + h, .66), v3(-2.02, 1.54 + h, .62), v3(-2.02, 1.54 + h, -.62)); both(s => k.rod(rub, v3(1.1, 1.13 + h, s * .3 + .1), v3(.86, 1.33 + h, s * .3 - .2), .009));
  // doors: gaps, handles, sills, arches
  for (const x of [1.0, -.34, -1.0]) seam(k, x, x < -.9 ? .86 + h * .5 : .44, 1.06 + h, Z); both(s => {
    k.box(rub, 1.96, .012, .008, .02, .45, s * Z); k.prof(p, [[-2.1, .86 + h * .7], [2.0, .8 + h * .7], [2.0, .83 + h * .7], [-2.1, .9 + h * .7]], .03, .008, 0, 0, s * Z); for (const x of [-.18, -.86]) { k.box(ch, .17, .028, .03, x, .93 + h * .8, s * .945); k.box(rub, .1, .02, .01, x, .915 + h * .8, s * .934); }
    k.box(suv ? rub : p, 1.95, .1, .06, .02, .32, s * .93); if (suv) for (const x of [-1.38, 1.42]) { const q = r + .07, a = [], b = []; for (let i = 0; i <= 10; i++) { const t = i / 10 * Math.PI; a.push([x + Math.cos(t) * (q + .06), .36 + Math.sin(t) * (q + .06)]); b.unshift([x + Math.cos(t) * q, .36 + Math.sin(t) * q]); } k.prof(rub, [...a, ...b], .03, .006, 0, 0, s * .938); }
    k.box(ch, 2.9, .022, .014, -.5, 1.09 + h, s * .82);
    // lights: dark housing, bright lens, daytime strip, indicator
    k.box(rub, .1, .15, .44, 2.285, .72 + h * .6, s * .63); k.cyl(M.head, .055, .055, .03, 2.338, .745 + h * .6, s * .74, 14, 0, Math.PI / 2); k.cyl(M.head, .045, .045, .03, 2.338, .755 + h * .6, s * .58, 14, 0, Math.PI / 2); k.box(M.head, .04, .018, .42, 2.32, .725 + h * .6, s * .63); k.box(amb, .1, .05, .03, 2.19, .78 + h * .6, s * .905); k.cyl(rub, .06, .06, .03, 2.325, .44, s * .66, 14, 0, Math.PI / 2); k.cyl(M.head, .045, .045, .03, 2.338, .455, s * .66, 12, 0, Math.PI / 2);
    k.box(rub, .07, .17, .42, -2.3, .78 + h, s * .64); k.box(M.tail, .04, .05, .4, -2.33, .88 + h, s * .64); k.box(M.tail, .04, .05, .2, -2.33, .8 + h, s * .74); k.box(amb, .04, .05, .18, -2.33, .8 + h, s * .54); k.box(M.red, .02, .04, .16, -2.34, .47, s * .7);
    k.rod(rub, v3(.88, 1.13 + h, s * .8), v3(.9, 1.15 + h, s * .94), .02); k.prof(p, [[.82, 1.1 + h], [.95, 1.12 + h], [.97, 1.2 + h], [.84, 1.24 + h]], .16, .03, 0, 0, s * 1.0); k.box(M.glass, .008, .1, .13, .812, 1.115 + h, s * 1.0); k.box(amb, .04, .012, .1, .95, 1.17 + h, s * 1.02);
    wheel(k, -1.38, s * .82, r, .23, suv ? 'alloy' : 'steel', s); wheel(k, 1.42, s * .82, r, .23, suv ? 'alloy' : 'steel', s); k.cyl(ch, .035, .035, .16, -2.3, .3, s * .56, 10, 0, Math.PI / 2); if (suv) { k.rod(ch, v3(-1.6, 1.79 + h, s * .68), v3(.1, 1.78 + h, s * .68), .02); for (const x of [-1.5, -.7, .05]) k.box(rub, .1, .06, .04, x, 1.72 + h, s * .68); } });
  // grille, badge, bumper, bonnet and boot lines
  k.box(rub, .07, .2, .8, 2.305, .56 + h * .3); for (let i = 0; i < 5; i++) k.box(ch, .02, .012, .76, 2.338, .58 + h * .3 + i * .038); k.box(ch, .03, .02, .84, 2.332, .76 + h * .3); k.cyl(ch, .05, .05, .02, 2.355, .66 + h * .3, 0, 14, 0, Math.PI / 2); k.box(rub, .06, .09, 1.2, 2.3, .38); k.box(rub, .01, .008, 1.3, -2.3, 1.02 + h); k.box(ch, .02, .025, .5, -2.335, .98 + h); k.box(rub, .1, .16, 1.5, -2.27, .34);
  k.prof(p, [[-1.5, 1.73 + h], [-1.32, 1.73 + h], [-1.48, 1.81 + h]], .03, .008); if (suv) k.quad(M.glass, v3(-.1, 1.728 + h, .5), v3(-.1, 1.728 + h, -.5), v3(-1.1, 1.752 + h, -.5), v3(-1.1, 1.752 + h, .5)); void taxi;
  k.mesh(sign(.5, .11, '#fff', [['KL 00 R 1', .55, .8, '#111']]), 2.352, .47, 0, Math.PI / 2); k.mesh(sign(.5, .11, '#fff', [['KL 00 R 1', .55, .8, '#111']]), -2.352, .7 + h * .4, 0, -Math.PI / 2);
  k.ao(4.3, 1.5, 0, 0, .4); return k.build();
}

export function bus() {
  const k = kit(), red = tint(M.paint, '#b3191c'), yel = tint(M.paint, '#f0bd1c'), rub = tint(M.dark, '#ffffff'), ch = tint(M.metal, '#ffffff'), wh = tint(M.paint, '#f4f0e4'), amb = tint(M.lamp, '#ff9a20');
  k.prof(red, bodyShape(-5.4, 5.4, .5, [-3.0, 3.6], .58, [[5.42, 1.5], [-5.42, 1.5]]), 2.5, .08); k.prof(yel, [[-5.42, 1.5], [5.42, 1.5], [5.4, 1.72], [-5.42, 1.72]], 2.5, .03); k.prof(red, [[-5.42, 1.7], [5.4, 1.7], [5.3, 2.95], [5.18, 3.08], [5.0, 3.15], [-5.1, 3.15], [-5.3, 3.08], [-5.42, 2.95]], 2.46, .16);
  for (let i = 0; i < 9; i++) { const x = -5.0 + i * 1.04; side(k, rub, [[x - .03, 1.79], [x + .93, 1.79], [x + .93, 2.65], [x - .03, 2.65]], 1.234); side(k, M.win, [[x, 1.82], [x + .9, 1.82], [x + .9, 2.62], [x, 2.62]], 1.238); for (const y of [2.0, 2.2, 2.4]) both(s => k.rod(ch, v3(x, y, s * 1.25), v3(x + .9, y, s * 1.25), .012)); both(s => { k.box(tint(M.cloth, '#2f6d4a'), .86, .1, .02, x + .45, 2.54, s * 1.248); k.box(rub, .012, .92, .008, x - .06, .56, s * 1.252); }); }
  side(k, M.dark, [[4.5, .7], [5.16, .7], [5.16, 2.6], [4.5, 2.6]], 1.255); side(k, M.glass, [[4.56, 1.5], [5.1, 1.5], [5.1, 2.5], [4.56, 2.5]], 1.262); both(s => { k.rod(ch, v3(4.52, 1.0, s * 1.29), v3(4.52, 2.2, s * 1.29), .02); k.box(ch, .66, .04, .2, 4.83, .62, s * 1.2); });
  side(k, yel, [[-5.3, 1.0], [-3.8, 1.0], [-2.0, 1.36], [-5.3, 1.36]], 1.256); side(k, wh, [[-5.3, .9], [4.4, .9], [4.4, .96], [-5.3, .96]], 1.256); both(s => k.mesh(sign(3.4, .5, '#b3191c', [['കേരള പ്രൈഡ് KERALA PRIDE', .55, .7, '#ffe27a']]), 1.0, 1.24, s * 1.262, s > 0 ? 0 : Math.PI));
  // front: two-piece windscreen, sun strip, grille, lamps, wipers, flowers
  k.quad(M.glass, v3(5.42, 1.62, 1.08), v3(5.42, 1.62, -1.08), v3(5.34, 2.56, -1.06), v3(5.34, 2.56, 1.06)); k.box(red, .04, .96, .05, 5.4, 1.61); both(s => k.rod(rub, v3(5.45, 1.64, s * .3), v3(5.41, 2.2, s * .72), .014)); k.quad(tint(M.paint, '#1d6b3a'), v3(5.362, 2.4, 1.07), v3(5.362, 2.4, -1.07), v3(5.35, 2.57, -1.07), v3(5.35, 2.57, 1.07)); garland(k, v3(5.42, 2.42, 1.0), v3(5.42, 2.42, -1.0), .3, 28, .035, .12);
  k.box(rub, .05, .36, 1.2, 5.43, .72); for (let i = 0; i < 6; i++) k.box(ch, .03, .025, 1.16, 5.47, .75 + i * .055); k.cyl(ch, .1, .1, .03, 5.48, 1.2, 0, 16, 0, Math.PI / 2);
  k.mesh(sign(1.7, .34, '#111', [['ആലപ്പുഴ ALAPPUZHA', .55, .72, '#ffd84a']], { glow: 1 }), 5.37, 2.78, 0, Math.PI / 2); k.mesh(sign(.6, .13, '#f2c211', [['KL 00 B 77', .55, .8, '#111']]), 5.55, .48, 0, Math.PI / 2);
  both(s => { k.cyl(ch, .17, .17, .05, 5.42, .89, s * .9, 18, 0, Math.PI / 2); k.cyl(M.head, .14, .14, .06, 5.44, .92, s * .9, 16, 0, Math.PI / 2); k.cyl(amb, .06, .06, .05, 5.44, 1.2, s * 1.02, 10, 0, Math.PI / 2); k.box(M.tail, .05, .2, .16, -5.44, 1.1, s * 1.05); k.box(amb, .05, .12, .16, -5.44, .96, s * 1.05); wheel(k, -3.0, s * 1.08, .5, .3, 'steel', s); wheel(k, 3.6, s * 1.08, .5, .3, 'steel', s); k.rod(M.dark, v3(5.35, 2.5, s * 1.2), v3(5.6, 2.3, s * 1.42), .02); k.box(M.dark, .06, .36, .2, 5.6, 1.98, s * 1.42); k.box(M.glass, .01, .32, .17, 5.565, 2.0, s * 1.42); k.box(rub, .03, .34, .36, -3.75, .22, s * 1.06); for (const x of [-4.6, -1, 2.2]) k.box(amb, .1, .04, .02, x, 1.42, s * 1.262); });
  k.box(M.dark, .16, .26, 2.4, 5.46, .42); k.box(M.dark, .14, .24, 2.4, -5.46, .42); k.box(yel, .03, .1, 2.2, 5.44, 1.36); k.quad(M.glass, v3(-5.45, 1.85, -.9), v3(-5.45, 1.85, .9), v3(-5.44, 2.55, .88), v3(-5.44, 2.55, -.88)); for (const z of [.62, .98]) k.rod(ch, v3(-5.5, .7, z), v3(-5.5, 3.2, z), .022); for (let i = 0; i < 8; i++) k.rod(ch, v3(-5.5, .85 + i * .3, .62), v3(-5.5, .85 + i * .3, .98), .016);
  // roof rack with luggage
  k.box(ch, 5, .04, 1.7, -1.6, 3.2); for (let i = 0; i < 6; i++) k.box(ch, .04, .1, 1.7, -4 + i, 3.13); both(s => k.rod(ch, v3(-4.1, 3.42, s * .85), v3(.9, 3.42, s * .85), .02)); k.box(tint(M.matte, '#7a5a3c'), .9, .34, .6, -3.2, 3.24, .2); k.box(tint(M.matte, '#2f5a7a'), .7, .3, .8, -2.2, 3.24, -.2); k.ball(tint(M.matte, '#c9a86a'), .3, -1.2, 3.42, .2, 1.3, .7, 1, 9);
  k.ao(10.6, 2.1, 0, 0, .6); return k.build();
}

export function scooter() {
  const k = kit(), p = tint(M.paint, '#b3242b'), cr = tint(M.paint, '#f4ecd8'), rub = tint(M.dark, '#ffffff'), ch = tint(M.metal, '#ffffff'), amb = tint(M.lamp, '#ff9a20'); wheel(k, -.55, 0, .22, .1, 'alloy'); wheel(k, .62, 0, .22, .1, 'alloy');
  // rounded tail, floor board, leg shield, mudguard
  k.loft(p, [[-.8, .04, .05, 0, -.02], [-.72, .1, .12], [-.55, .15, .17], [-.3, .17, .175], [-.1, .15, .16], [-.03, .1, .12], [0, .06, .08]], 14, -.06, .55, 0, 0, 0, -Math.PI / 2); both(s => { k.ball(cr, .16, -.56, .5, s * .13, 1.25, .8, .42, 12); k.box(rub, .16, .012, .006, -.5, .5, s * .2); }); k.prof(p, [[-.2, .32], [.42, .32], [.42, .38], [-.2, .38]], .32, .025); for (let i = -2; i < 3; i++) k.box(rub, .5, .01, .014, .12, .383, i * .055);
  k.prof(p, [[.34, .34], [.44, .32], [.56, .62], [.53, .9], [.45, 1.0], [.4, .97], [.47, .86], [.48, .64]], .4, .05); k.prof(cr, [[.575, .5], [.6, .62], [.575, .84], [.56, .84], [.58, .62], [.56, .5]], .16, .01); k.prof(p, [[.36, .3], [.4, .42], [.5, .5], [.62, .53], [.76, .49], [.86, .38], [.83, .36], [.74, .45], [.62, .48], [.5, .45], [.42, .38], [.4, .3]], .15, .025);
  // seat, rail, handlebar, headlamp, mirrors
  k.prof(M.dark, [[-.88, .74], [-.14, .73], [-.12, .79], [-.3, .82], [-.5, .81], [-.62, .85], [-.84, .86]], .28, .04); k.rod(ch, v3(-.8, .82, -.14), v3(-1.0, .88, 0), .012); k.rod(ch, v3(-.8, .82, .14), v3(-1.0, .88, 0), .012); k.rod(ch, v3(.62, .22, .07), v3(.46, 1.0, 0), .02); k.rod(ch, v3(.4, 1.04, -.3), v3(.4, 1.04, .3), .014); k.ball(p, .1, .44, 1.0, 0, 1, .85, 1.35, 12); k.cyl(ch, .075, .075, .03, .53, .955, 0, 16, 0, Math.PI / 2); k.cyl(M.head, .062, .062, .02, .55, .97, 0, 16, 0, Math.PI / 2); k.box(rub, .05, .04, .12, .37, 1.06);
  both(s => { k.rod(rub, v3(.4, 1.04, s * .22), v3(.38, 1.04, s * .35), .022); k.rod(ch, v3(.42, 1.0, s * .2), v3(.48, 1.0, s * .33), .006); k.rod(ch, v3(.4, 1.06, s * .16), v3(.36, 1.2, s * .26), .007); k.cyl(rub, .05, .05, .02, .36, 1.17, s * .26, 12, 0, Math.PI / 2); k.cyl(M.glass, .043, .043, .022, .355, 1.177, s * .26, 12, 0, Math.PI / 2); k.ball(amb, .028, .56, .82, s * .15, .6, 1, 1, 7); k.ball(amb, .026, -.86, .62, s * .1, .6, 1, 1, 7); });
  k.box(M.tail, .04, .06, .13, -.88, .64); k.rod(ch, v3(-.75, .22, .13), v3(-.2, .24, .12), .035, .025, 9); k.rod(rub, v3(-.1, .32, .1), v3(-.02, .04, .24), .012); k.mesh(sign(.2, .09, '#fff', [['KL 00 S 5', .55, .8, '#111']]), -.9, .5, 0, -Math.PI / 2); k.ao(1.5, .3, 0, 0, .25);
  return k.build();
}

export function bike({ paint = '#1b1d20' } = {}) {
  const k = kit(), p = tint(M.paint, paint), ch = tint(M.metal, '#ffffff'), rub = tint(M.dark, '#ffffff'), al = tint(M.metal, '#9a9da1'), gold = tint(M.paint, '#d9a21e'), amb = tint(M.lamp, '#ff9a20');
  wheel(k, -.66, 0, .31, .11, 'wire'); wheel(k, .7, 0, .31, .1, 'wire'); k.cyl(ch, .11, .11, .012, .7, .304, .066, 18, Math.PI / 2);
  // teardrop tank with gold line and knee pad, side panels, seat
  k.loft(p, [[-.3, .06, .07, 0, 0], [-.22, .1, .1], [-.05, .125, .135], [.12, .125, .14], [.24, .09, .11], [.29, .03, .04]], 16, .15, .88, 0, 0, 0, -Math.PI / 2); k.cyl(ch, .035, .035, .02, .2, 1.0, 0, 12); both(s => { k.ball(rub, .09, .06, .86, s * .118, 1.2, .72, .2, 9); k.rod(gold, v3(-.02, .945, s * .118), v3(.34, .95, s * .11), .005, .004, 4); k.prof(p, [[-.42, .56], [-.16, .56], [-.12, .72], [-.38, .74]], .05, .02, 0, 0, s * .13); });
  k.prof(M.dark, [[-.86, .8], [-.7, .77], [-.5, .75], [-.14, .77], [-.12, .84], [-.36, .85], [-.52, .9], [-.82, .93]], .27, .045); k.rod(ch, v3(-.6, .84, -.13), v3(-.94, .97, 0), .012); k.rod(ch, v3(-.6, .84, .13), v3(-.94, .97, 0), .012);
  // frame, engine with cooling fins, chain case, silencer
  k.rod(rub, v3(.42, .92, 0), v3(.3, .34, 0), .024); k.rod(rub, v3(.3, .34, 0), v3(-.36, .32, 0), .024); k.rod(rub, v3(-.36, .32, 0), v3(-.3, .78, 0), .022); k.cyl(al, .15, .15, .24, .0, .3, 0, 16, Math.PI / 2); k.cyl(ch, .1, .1, .27, .0, .285, 0, 16, Math.PI / 2); k.box(al, .24, .16, .22, .1, .34); for (let i = 0; i < 7; i++) k.box(al, .23 - (i % 2) * .03, .018, .22 - (i % 2) * .03, .1, .5 + i * .032, 0, 0, 0, -.1); k.box(ch, .16, .08, .16, .12, .72, 0, 0, 0, -.1);
  k.prof(rub, [[-.72, .26], [-.04, .28], [-.04, .36], [-.72, .37]], .03, .008, 0, 0, -.12); k.rod(ch, v3(.2, .6, .1), v3(.26, .3, .14), .022, .022, 8); k.rod(ch, v3(.26, .3, .14), v3(-.2, .26, .16), .022, .03, 8); k.rod(ch, v3(-.2, .26, .16), v3(-.95, .34, .17), .045, .04, 10); k.cyl(rub, .024, .024, .02, -.96, .325, .17, 8, 0, Math.PI / 2);
  both(s => { k.rod(ch, v3(.7, .31, s * .08), v3(.44, .98, s * .08), .021); k.rod(rub, v3(.63, .5, s * .08), v3(.5, .84, s * .08), .03); k.rod(ch, v3(-.66, .31, s * .11), v3(-.44, .74, s * .11), .014); for (let i = 0; i < 6; i++) { const t = .25 + i * .1; k.ball(rub, .026, -.66 + .22 * t, .31 + .43 * t, s * .11, 1, .5, 1, 6); } k.rod(ch, v3(.38, 1.06, s * .26), v3(.35, 1.22, s * .35), .007); k.cyl(rub, .052, .052, .018, .35, 1.2, s * .36, 12, 0, Math.PI / 2); k.cyl(M.glass, .045, .045, .02, .344, 1.207, s * .36, 12, 0, Math.PI / 2);
    k.rod(rub, v3(.38, 1.06, s * .26), v3(.35, 1.05, s * .38), .021); k.rod(ch, v3(.41, 1.04, s * .24), v3(.45, 1.03, s * .36), .006); k.ball(amb, .03, .5, .9, s * .17, .8, 1, 1, 7); k.ball(amb, .028, -.92, .76, s * .13, .8, 1, 1, 7); k.rod(rub, v3(.02, .3, s * .1), v3(.02, .3, s * .27), .018); k.rod(rub, v3(-.4, .4, s * .1), v3(-.4, .4, s * .22), .015); });
  k.rod(ch, v3(.38, 1.06, -.28), v3(.38, 1.06, .28), .014); k.cyl(ch, .1, .07, .1, .5, .85, 0, 18, 0, Math.PI / 2); k.cyl(M.head, .088, .088, .02, .56, .89, 0, 18, 0, Math.PI / 2); for (const z of [-.055, .055]) { k.cyl(rub, .045, .045, .05, .43, 1.02, z, 12, 0, -.6); k.cyl(M.lamp, .036, .036, .052, .428, 1.022, z, 12, 0, -.6); }
  // mudguards, crash guard, lamp, plate
  const guard = (x, r, a0, a1) => { const a = [], b = []; for (let i = 0; i <= 9; i++) { const t = a0 + (a1 - a0) * i / 9; a.push([x + Math.cos(t) * r, .31 + Math.sin(t) * r]); b.unshift([x + Math.cos(t) * (r - .018), .31 + Math.sin(t) * (r - .018)]); } k.prof(p, [...a, ...b], .15, .006); }; guard(.7, .36, .25, 2.75); guard(-.66, .37, .5, 3.0);
  k.rod(ch, v3(.32, .7, 0), v3(.36, .56, .24), .013); k.rod(ch, v3(.36, .56, .24), v3(.3, .34, .22), .013); k.rod(ch, v3(.3, .34, .22), v3(.28, .34, 0), .013); k.rod(ch, v3(.32, .7, 0), v3(.36, .56, -.24), .013); k.rod(ch, v3(.36, .56, -.24), v3(.3, .34, -.22), .013); k.rod(ch, v3(.3, .34, -.22), v3(.28, .34, 0), .013);
  k.cyl(M.tail, .042, .042, .04, -1.0, .66, 0, 12, 0, Math.PI / 2); k.mesh(sign(.2, .1, '#fff', [['KL 00', .55, .8, '#111']]), -1.035, .56, 0, -Math.PI / 2); k.rod(rub, v3(-.1, .3, -.12), v3(-.02, .04, -.26), .012); k.ao(1.7, .3, 0, 0, .25); return k.build();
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
