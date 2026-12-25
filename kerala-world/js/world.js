// The town: land, roads, buildings, plants, sky, weather and light.
import * as THREE from 'three';
import { rnd, rr } from './tex.js';
import { M, X, U, HAZE, ROOM, makeMaterials, signs, sign, v3, glow, kit, tint } from './kit.js';
import * as N from './nature.js';
import * as V from './vehicles.js';
import * as B from './buildings.js';
import { G, addBox, addFloor, clamp, lerp } from './core.js';
import { site, furnish, pl, wd } from './site.js';
import { poorHouse, avgHouse, nalukettu, fence } from './homes.js';
import { office, mall, workshop, vegShop } from './civic.js';
import { provisionStore, openStalls } from './stalls.js';
import { LOOKS, randomLook } from './people.js';

export const ARMS = { E: { d: [1, 0], L: 130 }, N: { d: [0, -1], L: 90 }, W: { d: [-1, 0], L: 130 }, S: { d: [0, 1], L: 83 } };
export const MOODS = {
  morning: { el: 38, sun: [1, .92, .78], I: 3.7, zen: [.065, .2, .54], fog: [.52, .67, .8], sf: [.95, .86, .7], den: .0014, cl: [1.2, 1.16, 1.08], cd: [.5, .56, .66], cov: .47, soft: .26, body: [.03, .046, .03], ex: .8, hill: 1.2, disc: 18, rip: .8 },
  sunset: { el: 13, sun: [1, .56, .26], I: 3.5, zen: [.085, .13, .29], fog: [.6, .31, .21], sf: [1.7, .72, .22], den: .0026, cl: [1.6, .64, .3], cd: [.2, .165, .27], cov: .42, soft: .32, body: [.03, .026, .02], ex: .95, hill: .5, disc: 5, rip: .6, lamp: 1, win: .5 },
  monsoon: { el: 58, sun: [.84, .92, 1], I: .6, zen: [.24, .28, .32], fog: [.31, .355, .375], sf: [.32, .365, .385], den: .0065, cl: [.42, .47, .5], cd: [.2, .235, .26], cov: .3, soft: .5, body: [.05, .052, .032], ex: 1.2, hill: .7, disc: 0, rip: 1.7, rain: 1, wet: 1, lamp: .6, win: .5 },
  night: { el: 40, sun: [.5, .66, 1], I: .7, zen: [.008, .015, .038], fog: [.02, .031, .055], sf: [.04, .055, .085], den: .0045, cl: [.05, .065, .1], cd: [.008, .012, .022], cov: .48, soft: .3, body: [.003, .005, .006], ex: 1.35, hill: .1, disc: 6, star: 1.1, rip: .5, lamp: 1.6, win: 1.5, dark: 1 },
  wetnight: { el: 40, sun: [.5, .66, 1], I: .5, zen: [.01, .014, .024], fog: [.022, .03, .042], sf: [.03, .04, .055], den: .008, cl: [.03, .037, .05], cd: [.012, .016, .024], cov: .3, soft: .5, body: [.003, .005, .006], ex: 1.4, hill: .1, disc: 0, rip: 1.6, rain: 1, wet: 1, lamp: 1.6, win: 1.5, dark: 1 }
};
export const PLACES = [
  { id: 'mall', name: 'Kaveri Mall', x: -34, z: -5 }, { id: 'office', name: 'Kayal Tech Park (office)', x: 5, z: -52 }, { id: 'rich', name: 'Chempakassery mansion', x: 98, z: -5 }, { id: 'plant', name: 'Coconut plantation', x: 54, z: -5 },
  { id: 'average', name: "Anand's house", x: -84, z: -5 }, { id: 'poor', name: "Unni's house", x: -5, z: 66 }, { id: 'veg', name: 'Vegetable shop', x: -22, z: 5 }, { id: 'stalls', name: 'Market street', x: -45, z: 5 }, { id: 'work', name: 'Jayan Auto Workshop', x: -116, z: -5 }, { id: 'police', name: 'Police station', x: 19, z: -5 }, { id: 'jetty', name: 'Boat jetty', x: 5, z: 80 }
];
export const W = { homes: {}, wt: {}, lamps: B.lamps, mood: 'morning', heads: {} };
let scene, sky, hills, mirror, calm, glowPts, rain, sun, siren, bulbs, renderer, cam, mo = MOODS.morning; const greens = [], S = [];

export async function buildWorld(ctx, tick) {
  ({ scene, renderer, cam } = ctx); W.scene = scene;
  sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.bias = -.0005; sun.shadow.normalBias = .06; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { near: 1, far: 230 }); scene.add(sun, sun.target); W.sun = sun;
  bulbs = [0, 1].map(() => { const l = new THREE.PointLight(0xffc27a, 0, 26, 1.7); l.visible = false; scene.add(l); return l; }); siren = new THREE.PointLight(0xff2030, 0, 34, 1.6); siren.visible = false; scene.add(siren); W.bulbs = bulbs; W.siren = siren;
  await makeMaterials(tick); await ctx.fonts; await tick(.56);

  // ---------------------------------------------------------------- land and roads
  const rect = (g, a, b, c, d) => g.fillRect(a, c, b - a, d - c);
  scene.add(N.terrain(g => {
    g.fillStyle = '#f00'; rect(g, -142, 142, -7.6, 7.6); rect(g, -7.6, 7.6, -101, 94); for (const a of Object.values(ARMS)) { g.beginPath(); g.arc(a.d[0] * a.L, a.d[1] * a.L, 13, 0, 7); g.fill(); }
    rect(g, 8, 32, -26, -7); rect(g, 7, 16, -66, -38); rect(g, 94, 102, -32, -7); rect(g, 98, 127, -34, -22); rect(g, 50, 58, -74, -7); rect(g, -52, -16, -14, -6); rect(g, -87, -82, -15, -7); g.beginPath(); g.ellipse(-83, -13, 8, 4, 0, 0, 7); g.fill(); rect(g, -126, -106, -13, -7);
    rect(g, -28, -16, 7, 16); rect(g, -41, -30, 7, 15); rect(g, -13, -7, 58, 72); g.beginPath(); g.ellipse(-15, 66, 6, 9, 0, 0, 7); g.fill(); rect(g, -14, -7, 38, 46); rect(g, 7, 14, 48, 56); rect(g, -9.5, -7, -62, -43); rect(g, 10, 30, 6, 11); rect(g, 21, 26, 7, 14); rect(g, -86, -80, 7, 14); rect(g, -61, -55, 7, 13); rect(g, -115, -109, 7, 13);
    g.fillStyle = 'rgba(255,0,0,.8)'; rect(g, -200, 200, -141, -124); rect(g, -146, 146, 91.5, 94.5); for (const x of [44, 76, 109, 142]) rect(g, x - .8, x + .8, 22, 90); for (const z of [22, 45, 68, 90]) rect(g, 43, 143, z - .7, z + .7);
    g.fillStyle = '#0f0'; for (const [a, b] of [[44.8, 75.2], [76.8, 108.2], [109.8, 141.2]]) for (const [c, d] of [[22.8, 44.3], [45.8, 67.3], [68.8, 89.3]]) rect(g, a, b, c, d); rect(g, -200, 200, 174, 200);
  }));
  scene.add(N.roads(3.7, 9, { E: 130, N: 90, W: 130, S: 83 })); hills = N.hills(); scene.add(hills); sky = N.skyMaker(renderer); await tick(.6);

  const st = kit(), slab = (x0, x1, z0, z1) => { st.box(M.paver, x1 - x0, .13, z1 - z0, (x0 + x1) / 2, 0, (z0 + z1) / 2); addFloor(x0, x1, z0, z1, .13); st.box(tint(M.stone, '#e8e2d4'), x1 - x0 < 3 ? .16 : x1 - x0, .16, x1 - x0 < 3 ? z1 - z0 : .16, x1 - x0 < 3 ? (Math.abs(x0) < Math.abs(x1) ? x0 : x1) : (x0 + x1) / 2, 0, x1 - x0 < 3 ? (z0 + z1) / 2 : (Math.abs(z0) < Math.abs(z1) ? z0 : z1)); };
  slab(8.4, 66, -7, -5.6); slab(8.4, 44, 5.6, 7); slab(-66, -8.4, -7, -5.6); slab(-48, -8.4, 5.6, 7); slab(5.6, 7, -68, -8.4); slab(-7, -5.6, -68, -8.4); slab(5.6, 7, 8.4, 34); slab(-7, -5.6, 8.4, 34);
  // turning circles: planted island and road-closed barrier behind
  for (const [k, a] of Object.entries(ARMS)) {
    const x = a.d[0] * a.L, z = a.d[1] * a.L; st.cyl(tint(M.stone, '#d8d0c0'), 2.5, 2.6, .28, x, 0, z, 22); st.cyl(tint(M.matte, '#5c3a22'), 2.2, 2.2, .3, x, 0, z, 18); addBox(x - 2.1, x + 2.1, z - 2.1, z + 2.1, 0, .9, { noCam: 1 });
    if (k === 'S') continue; const [dx, dz] = a.d, t = dx ? Math.PI / 2 : 0, bx = x + dx * 13.2, bz = z + dz * 13.2; st.push(bx, 0, bz, t); for (const s of [-1, 0, 1]) { for (const q of [-.8, .8]) st.box(tint(M.paint, '#e5b915'), .09, 1.1, .09, s * 2.3 + q, 0, 0); for (let i = 0; i < 6; i++) st.box(tint(M.paint, i % 2 ? '#c8202c' : '#f4f0e6'), .36, .3, .06, s * 2.3 - .9 + i * .36, .72, 0); } st.pop();
    const sg = sign(3.4, 1.1, '#e5b915', [['റോഡ് അടച്ചിരിക്കുന്നു', .34, .36, '#111'], [k === 'N' ? 'RAILWAY WORK - ROAD CLOSED' : 'HILL ROAD CLOSED', .74, .3, '#111']]); st.mesh(sg, bx - dx * .3, 1.9, bz - dz * .3, dx ? -dx * Math.PI / 2 : 0); st.push(bx, 0, bz, t); for (const q of [-1.5, 1.5]) st.box(M.metal, .08, 2.4, .08, q, 0, 0); st.pop();
  }
  // the map edge: laterite walls west and east, railway fence north, canal wall south
  const lat = tint(M.laterite, '#efe6de'); fence({ solid: addBox }, st, -145.8, -107.6, -145.8, 95, 1.35, lat); fence({ solid: addBox }, st, 145.8, -107.6, 145.8, 95, 1.35, lat); fence({ solid: addBox }, st, -145.8, -107.8, 145.8, -107.8, 1.35, lat);
  for (const [a, b] of [[-145.8, -4.4], [4.4, 145.8]]) fence({ solid: addBox }, st, a, 95, b, 95, .62, tint(M.stone, '#c9bfae'), '#b9ae9c');
  addFloor(-4.6, 4.6, 95.4, 100.9, .36);
  scene.add(st.build()); await tick(.63);

  // ---------------------------------------------------------------- buildings
  const own = (s, k) => { s.done(scene); S.push(s); if (k) W.homes[k] = s; return s; };
  own(poorHouse('poor', -18, 66, 1), 'poor'); own(avgHouse('average', -82, -22, 0), 'average'); own(nalukettu('rich', 98, -44.4, 0), 'rich'); await tick(.67);
  own(office('office', 26, -52, 3), 'office'); own(mall('mall', -34, -30, 0), 'mall'); await tick(.72); own(workshop('workshop', -116, -19, 0), 'work'); own(vegShop('veg', -22, 12.6, 2), 'veg'); own(provisionStore('store', -29.85, 12.4, 2), 'store'); own(openStalls('stalls', -45.6, 10.4, 2), 'stalls');
  own(poorHouse('house', -58, 16, 2, 1)); own(poorHouse('house', -112, 17, 2, 1)); own(poorHouse('house', -18, 42, 1, 1)); own(poorHouse('house', 18, 52, 3, 1)); own(avgHouse('house', -83, 24.4, 2, 1)); own(avgHouse('house', 23.4, 24.4, 2, 1)); own(avgHouse('house', 22.5, -80, 3, 1)); own(avgHouse('house', -24.5, -78, 1, 1)); await tick(.77);
  const shell = (name, g, x, z, rot, f) => { const s = site(name, x, z, rot, { near: 45, range: 240 }); s.root.add(g); f?.(s); return own(s); };
  shell('police', B.policeStation(), 19, -20, 0, s => { s.solid(-7.6, 7.6, -4.1, 4.1, 0, 5); s.floor(-3.2, 3.2, 3.8, 7, .5); s.floor(-1.8, 1.8, 6.98, 7.4, .34); s.floor(-1.8, 1.8, 7.3, 7.8, .17); for (const x of [-2.9, -1.1, 1.1, 2.9]) s.solid(x - .2, x + .2, 6.5, 6.9, 0, 3.4, { noCam: 1 }); s.solid(-6.8, -6, 8.6, 9.4, 0, 2, { noCam: 1 }); s.act(0, .5, 4.5, 1.8, 'Talk at the police desk', () => G.policeDesk?.());
    s.npc({ look: LOOKS.police, name: 'Constable', x: -3.9, z: 8.4, y: 0, a: .3, talk: () => ['Wear a helmet when you ride.', 'We go wherever the control room sends us. Usually the mansion.', 'Take a vehicle that is not yours and I will be behind you.'] }); s.npc({ look: LOOKS.police, name: 'Constable', x: 1.9, z: 5.6, y: .5, a: .1, talk: () => ['Station is open all night.'] }); });
  shell('shops', B.shops(), -12.6, -52, 1, s => { s.solid(-7.8, 7.8, -3.8, 2.6, 0, 7); s.floor(-7.8, 7.8, -3.8, 3.8, .35); for (let i = 0; i < 4; i++) s.act(-5.6 + i * 3.74, .4, 3.1, 1.5, ['Buy at Sree Bakery', 'Look at Mobile Care', 'Buy vegetables', 'Look at the medical shop'][i], [() => G.shop('bakery'), () => G.shop('mobile'), () => G.shop('stall'), () => G.say('', 'The shutter is half down. Back at four, says the board.')][i]);
    s.npc({ look: { female: 1, bun: 1, skin: '#8d5e40', top: '#d9b24a', bottom: '#7d2f4a', mundu: 1, pallu: '#7d2f4a' }, name: 'Shopper', x: -3, z: 4.6, y: 0, a: Math.PI, talk: () => ['Which auto goes to the jetty?', 'This bakery has the best puffs.'] }); });
  shell('tea', B.teaShop(), -36, 11.8, 2, s => { s.solid(-2.8, 2.8, -2, -1.8, 0, 3); s.solid(-2.8, -2.6, -2, .7, 0, 3); s.solid(2.6, 2.8, -2, .7, 0, 3); s.solid(-2.6, 1.2, .4, 1.1, 0, 1.3, { noCam: 1 }); s.floor(-3.1, 3.1, -2.3, 2.3, .22); s.act(-.4, .3, 1.7, 1.5, 'Chaya and snacks', () => G.shop('tea'));
    s.npc({ look: { skin: '#7f5237', top: '#e4e0d4', bottom: '#e8dfc8', mundu: 1 }, name: 'Tea maker', x: -.6, z: -.2, y: .22, pose: 'work', ask: () => G.loot ? G.sellLoot('Tea maker') : false, talk: () => ['Chaya? Kattan? Pazhampori is just out of the oil.'] }); s.npc({ look: { skin: '#8d5e40', top: '#d8cfb8', bottom: '#f3eedf', mundu: 1, hair: '#6a645c' }, name: 'Old man', x: 1.5, z: 2.75, y: .16, pose: 'sit', a: 0, talk: () => ['In my time this junction had one bullock cart. Now look at it.', 'Rain by evening. My knee says so.', 'The estate owner? I knew his grandfather.'] }); s.npc({ look: { skin: '#6e452d', top: '#4f7d5a', bottom: '#8a5a48', mundu: 1 }, name: 'Load worker', x: -2.2, z: 3.4, y: 0, a: 2.6, talk: () => ['No lifting without the union, chetta.'] }); });
  for (const [x, z, r] of [[-60, -8.4, 0], [66, 8.4, 2]]) shell('bus stop', B.busStop(), x, z, r, s => { s.solid(-2.5, 2.5, -1.1, -.9, 0, 2.8); s.solid(-2.5, -2.3, -1, 1, 0, 2.8); s.solid(2.3, 2.5, -1, 1, 0, 2.8); s.floor(-2.5, 2.5, -1.1, 1.1, .22); s.act(0, .3, -.4, 1.3, 'Sit at the bus stop', () => { const [a, b] = s.W(0, -.55); G.seat({ x: a, z: b, y: .2, a: s.ry }); }); s.npc({ look: randomLook(), name: 'Passenger', x: 1.2, z: .5, y: .22, a: -.5, talk: () => ['The bus is late. The bus is always late.', 'If you want an auto, stand by the road and raise your hand.'] }); });
  const jt = B.jetty(); jt.position.set(0, 0, 98); scene.add(jt); const station = B.station(); station.position.z = N.RAIL_Z + 68; scene.add(station);
  // auto stand
  const as = kit(); as.box(tint(M.paint, '#26282c'), .1, 2.7, .1, 11, 0, 7.6); as.mesh(sign(2.2, .7, '#f2c211', [['ഓട്ടോ സ്റ്റാൻഡ്', .35, .46, '#111'], ['AUTO STAND', .78, .3, '#111']], { glow: 1 }), 11, 2.6, 7.53, Math.PI); as.mesh(sign(2.2, .7, '#f2c211', [['ഓട്ടോ സ്റ്റാൻഡ്', .35, .46, '#111'], ['AUTO STAND', .78, .3, '#111']], { glow: 1 }), 11, 2.6, 7.66, 0);
  // direction boards on the four arms
  for (const [x, z, a, l] of [[-14.5, -7.9, -Math.PI / 2, [['↑ മാൻഷൻ  Mansion', .2, .15, '#fff'], ['← ഓഫീസ്  Office', .5, .15, '#fff'], ['→ ജെട്ടി  Jetty', .8, .15, '#fff']]], [14.5, 7.9, Math.PI / 2, [['↑ മാൾ  Mall', .2, .15, '#fff'], ['→ ഓഫീസ്  Office', .5, .15, '#fff'], ['← ജെട്ടി  Jetty', .8, .15, '#fff']]], [-7.9, 14.5, 0, [['↑ ഓഫീസ്  Office', .2, .15, '#fff'], ['← മാൾ  Mall', .5, .15, '#fff'], ['→ പോലീസ്  Police', .8, .15, '#fff']]], [7.9, -14.5, Math.PI, [['↑ ജെട്ടി  Jetty', .2, .15, '#fff'], ['→ മാൾ  Mall', .5, .15, '#fff'], ['← മാൻഷൻ  Mansion', .8, .15, '#fff']]]]) { as.push(x, 0, z, a); as.box(M.metal, .09, 3.4, .09, 0, 0, -.07); as.mesh(sign(2.5, 1.5, '#0c5c38', l, { border: '#fff' }), 0, 2.6, 0); as.pop(); addBox(x - .1, x + .1, z - .1, z + .1, 0, 3, { noCam: 1 }); }
  // hoardings
  for (const [x, z, a, bg, l] of [[36, -9.4, 0, '#8c1d2c', [['ഓണം ഓഫർ', .3, .34, '#ffd84a'], ['KAVERI MALL ONAM OFFERS', .68, .17, '#fff']]], [-66, 10.5, Math.PI, '#0f5c9c', [['നാടൻ വെളിച്ചെണ്ണ', .32, .28, '#fff'], ['PURE COCONUT OIL', .7, .2, '#ffe27a']]]]) { as.push(x, 0, z, a); for (const q of [-2, 2]) as.box(M.metal, .14, 5.6, .14, q, 0, -.1); as.box(M.dark, 6.2, 3, .1, 0, 2.7, -.08); as.mesh(sign(6, 2.8, bg, l, { glow: 1 }), 0, 4.2, 0); as.pop(); addBox(x - 2.2, x + 2.2, z - .15, z + .15, 0, 5.6, { noCam: 1 }); }
  scene.add(as.build());

  // coconut plantation beside the mansion, fenced with posts and wire
  const pk = kit(), P0 = [38, 69.4, -76, -9], post = (x, z) => pk.box(pl('#c9c4b8'), .11, 1.35, .11, x, 0, z), wire = (x0, z0, x1, z1) => { const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / 3); for (let i = 0; i <= n; i++) post(lerp(x0, x1, i / n), lerp(z0, z1, i / n)); for (const y of [.4, .8, 1.2]) pk.rod(M.metal, v3(x0, y, z0), v3(x1, y, z1), .012, .012, 3); addBox(Math.min(x0, x1) - .1, Math.max(x0, x1) + .1, Math.min(z0, z1) - .1, Math.max(z0, z1) + .1, 0, 1.4, { noCam: 1 }); };
  wire(P0[0], P0[3], 51.6, P0[3]); wire(56.4, P0[3], P0[1], P0[3]); wire(P0[0], P0[2], P0[0], P0[3]); wire(P0[1], P0[2], P0[1], P0[3]); wire(P0[0], P0[2], P0[1], P0[2]);
  for (const x of [51.6, 56.4]) { pk.box(pl('#f4eee0'), .4, 2.5, .4, x, 0, P0[3]); addBox(x - .2, x + .2, P0[3] - .2, P0[3] + .2, 0, 2.5, { noCam: 1 }); } pk.rod(M.metal, v3(51.6, 2.5, P0[3]), v3(56.4, 2.5, P0[3]), .05); pk.mesh(sign(4, .75, '#1d5a34', [['ചെമ്പകശ്ശേരി തെങ്ങിൻതോപ്പ്', .36, .42, '#ffe27a'], ['CHEMPAKASSERY COCONUT ESTATE', .78, .26, '#fff']]), 54, 2.95, P0[3] + .06);
  for (const [x, z] of [[47, -20], [61, -42]]) { for (let i = 0; i < 26; i++) { const a = i * 2.4, r = .28 * Math.sqrt(i % 13); pk.ball(tint(M.matte, i % 3 ? '#7f9a3a' : '#a8743a'), .14, x + Math.cos(a) * r * 1.5, .13 + (i > 12 ? .22 : 0) + (i > 21 ? .2 : 0), z + Math.sin(a) * r * 1.5, 1, 1.15, 1, 7); } addBox(x - 1, x + 1, z - 1, z + 1, 0, .6, { noCam: 1 }); } pk.box(wd('#7a5a3c'), 1.9, .08, 1.2, 62, .55, -14); for (const s of [-1, 1]) pk.cyl(M.dark, .4, .4, .08, 62, .4, -14 + s * .7, 16, Math.PI / 2); addBox(61, 63, -14.8, -13.2, 0, .8, { noCam: 1 });
  scene.add(pk.build()); await tick(.8);

  // electric poles with streetlights
  const L = [16, 44, 72, 100]; scene.add(B.poles([L.map(x => [x, 5.1, 0, -1]), L.map(x => [-x, -5.1, 0, 1]), [18, 44, 70].map(z => [5.1, -z, -1, 0]), [18, 44, 70].map(z => [-5.1, z, 1, 0])])); for (const l of [L.map(x => [x, 5.1]), L.map(x => [-x, -5.1]), [18, 44, 70].map(z => [5.1, -z]), [18, 44, 70].map(z => [-5.1, z])]) for (const [x, z] of l) addBox(x - .12, x + .12, z - .12, z + .12, 0, 7, { noCam: 1 });
  signals(); await tick(.83); plant(); await tick(.93);
  W.train = V.train(); W.train.position.set(-400, 0, N.RAIL_Z); scene.add(W.train);
  W.boats = [[V.houseboat(), -34, 116, Math.PI + .1], [V.houseboat(), 62, 142, -.12], [V.canoe(), -11, 99.5, .12], [V.canoe(), 12, 100.4, .35], [V.canoe(), -70, 128, -.2]].map(([b, x, z, a], i) => { b.position.set(x, N.WATER_Y - (i < 2 ? .38 : .12), z); b.rotation.y = a; b.userData.x = x; scene.add(b); return b; });
  calm = N.calmWater(sky); mirror = N.water([...greens.filter(g => g.userData.fine)]); scene.add(calm, mirror); weatherBits();
}

// ------------------------------------------------------------------ traffic lights: one mast per arm
function signals() {
  const k = kit(), ball = new THREE.SphereGeometry(.125, 10, 8);
  for (const [n, a] of Object.entries(ARMS)) {
    const [dx, dz] = a.d, lx = dz, lz = -dx, x = dx * 11.2 - lx * 4.9, z = dz * 11.2 - lz * 4.9, ry = Math.atan2(dx, dz), heads = W.heads[n] = { R: [], Y: [], G: [] }; // faces the traffic coming in
    addBox(x - .1, x + .1, z - .1, z + .1, 0, 4, { noCam: 1 }); k.push(x, 0, z, ry); k.cyl(M.metal, .06, .08, 4.6, 0, 0, 0, 10); k.pop();
    const side = [[0, 2.9, 0], [1.9, 4.5, 0]]; k.push(x, 0, z, ry); k.rod(M.metal, v3(0, 4.55, 0), v3(2.2, 4.75, 0), .05); for (const [px, py] of side) { k.box(tint(M.dark, '#ffffff'), .36, 1.06, .2, px, py - .53, .12); for (let i = 0; i < 3; i++) k.box(M.dark, .3, .03, .2, px, py + .3 - i * .33 + .15, .3); } k.pop();
    for (const [px, py] of side) ['R', 'Y', 'G'].forEach((c, i) => { const m = new THREE.Mesh(ball, M['sig' + c + '0']); m.scale.z = .5; m.position.set(x + Math.cos(ry) * px + Math.sin(ry) * .23, py + .3 - i * .33, z - Math.sin(ry) * px + Math.cos(ry) * .23); m.rotation.y = ry; scene.add(m); heads[c].push(m); });
  }
  scene.add(k.build());
}
export function setSignal(arm, c) { const h = W.heads[arm]; if (h.now === c) return; h.now = c; for (const q of 'RYG') for (const m of h[q]) m.material = M['sig' + q + (q === c ? '' : '0')]; }

// ------------------------------------------------------------------ plants
function plant() {
  const P = N.plants(), L = { palmA: [], palmB: [], palmFar: [], treeA: [], treeB: [], treeFar: [], banana: [], hib: [], shrub: [], pads: [] };
  const yards = [[7, 34, -34, 0], [7, 36, -67, -37], [70, 129.5, -76.5, 0], [37, 70, -77, 0], [7, 37, -92, -69], [-53, -15, -45, 0], [-93, -71, -30, 0], [-126, -106, -26, 0], [-18, 0, -61, -43], [-33, 0, -90, -67], [-53.5, -16, 0, 17], [-67, -50, 0, 22], [-94, -72, 0, 33], [-121, -103, 0, 23], [-23, 0, 57, 75], [-23, 0, 34, 50], [0, 24, 45, 59], [12, 35, 0, 33], [61, 71, 0, 12], [-65, -55, -12, 0], [42, 144, 20, 92], [-5, 5, 80, 102], [-71, -61, 0, 13], [12.6, 44, 77, 95]];
  const road = (x, z, m) => Math.abs(z) < 7.6 + m && Math.abs(x) < 142 || Math.abs(x) < 7.6 + m && z > -100 && z < 95 || Object.values(ARMS).some(a => Math.hypot(x - a.d[0] * a.L, z - a.d[1] * a.L) < 11 + m);
  const inY = (x, z, m) => yards.some(r => x > r[0] - m && x < r[1] + m && z > r[2] - m && z < r[3] + m), free = (x, z, m = 0) => Math.abs(x) < 144.6 && z > -106.6 && z < 93.6 && !road(x, z, m) && !inY(x, z, m);
  const trunk = { palmA: .2, palmB: .2, treeA: .26, treeB: .22, banana: .14 }, add = (k, x, z, s = 1, ry = rnd() * 6.283, y = N.groundY(x, z)) => { L[k].push([x, y, z, ry, s]); if (trunk[k] && Math.abs(x) < 145 && z > -107 && z < 95) addBox(x - trunk[k], x + trunk[k], z - trunk[k], z + trunk[k], 0, 6, { noCam: 1 }); };
  const near = [], clear = (x, z, d) => { if (near.some(p => Math.hypot(p[0] - x, p[1] - z) < d)) return false; near.push([x, z]); return true; };
  const sow = (n, x0, x1, z0, z1, m, d, f) => { for (let i = 0; i < n; i++) { const x = rr(x0, x1), z = rr(z0, z1); if (free(x, z, m) && (!d || clear(x, z, d))) f(x, z); } };
  // estate rows, which the climbers work through
  W.palms = []; for (let i = 0; i < 4; i++) for (let j = 0; j < 8; j++) { const x = 42.5 + i * 7.6 + rr(-.4, .4), z = -16 - j * 7.7 + rr(-.4, .4); if (Math.hypot(x - 47, z + 20) < 2 || Math.hypot(x - 61, z + 42) < 2 || Math.hypot(x - 62, z + 14) < 2) continue; add('palmA', x, z, 1, rr(0, 6.28)); W.palms.push([x, z]); near.push([x, z]); }
  // roadside trees and palms
  for (const [x, z, k] of [[-11, 30, 'treeA'], [-10, 86, 'palmB'], [10, 40, 'palmA'], [11, 66, 'treeB'], [10, 76, 'palmB'], [40, 10.5, 'treeA'], [52, 11, 'palmA'], [60, 13, 'palmA'], [78, 11, 'treeB'], [92, 11.5, 'palmA'], [106, 10.5, 'treeA'], [118, 12, 'palmA'], [-56, 12, 'treeA'], [-70, 14, 'palmA'], [-98, 11, 'treeB'], [-100, -10.5, 'treeA'], [-68, -11, 'palmA'], [-55, -16, 'treeB'], [-128, 12, 'palmA'], [134, -13, 'palmB'], [135, -20, 'treeA'], [-130, -12, 'palmA'], [-10.5, -30, 'treeA'], [36, -36, 'palmA'], [-11, -64, 'palmA'], [11, -36, 'palmA'], [11, -68.5, 'treeB'], [40, -80, 'treeA'], [9.5, 32, 'palmA'], [38, 16, 'palmA']]) { add(k, x, z, rr(.9, 1.1)); near.push([x, z]); }
  // groves: south-west, north-west, north-east
  sow(150, -144, -26, 26, 93, 1, 5, (x, z) => add(rnd() < .55 ? 'palmA' : rnd() < .5 ? 'palmB' : 'treeA', x, z, rr(.8, 1.15))); sow(120, -144, -20, -106, -30, 1, 5.5, (x, z) => add(rnd() < .4 ? 'treeA' : rnd() < .5 ? 'treeB' : 'palmA', x, z, rr(.8, 1.2))); sow(110, 37, 144, -106, -77, 1, 5, (x, z) => add(rnd() < .5 ? 'palmA' : 'treeB', x, z, rr(.8, 1.2))); sow(30, 129, 144, -76, -8, .5, 5, (x, z) => add('treeA', x, z, rr(.8, 1.1))); sow(26, 8, 42, 32, 92, 1, 5, (x, z) => add('palmA', x, z, rr(.85, 1.1)));
  for (const x of [44, 76, 109, 142]) for (const z of [22, 45, 68]) add('palmA', x + rr(-.3, .3), z + rr(-.3, .3), rr(.75, .95));
  sow(70, -143, 143, -105, 92, .4, 0, (x, z) => add('banana', x, z, rr(.8, 1.3))); sow(190, -143, 143, -105, 92, .1, 0, (x, z) => add(rnd() < .3 ? 'hib' : 'shrub', x, z, rr(.6, 1.3)));
  // gardens
  for (const [x, z] of [[-89.4, -11], [-75, -11], [-74, -15.5], [-90, -17], [73, -14], [73, -24], [76, -12], [82, -11.5], [88, -11.5], [107, -11], [116, -11], [124, -11], [126, -20], [73, -40], [-13.6, 73.6], [-13, 60.6]]) add('hib', x, z, rr(.8, 1.15)); for (const [x, z] of [[78, -18], [87, -20], [75, -50], [124, -48], [76, -68], [122, -70], [100, -71], [-90, -27], [-73, -27]]) add(rnd() < .5 ? 'palmA' : 'treeB', x, z, rr(.8, 1)); for (const [k, x, z, s, a] of [['palmB', 31, 80.4, 1, -1.9], ['palmA', 36.4, 83, 1.05, 1], ['palmA', 40.4, 80, 1, 2], ['palmB', 41.6, 92.6, .95, 2.4], ['palmA', 27.2, 78.4, .95, .4], ['palmB', 38.6, 94, .9, 1.4], ['palmB', 21.4, 80, .9, -2.2], ['banana', 27.6, 82.6, 1.25, 3.0], ['banana', 29.8, 83.6, 1.35, 3.4], ['banana', 32.4, 84.4, 1.2, 2.6], ['banana', 25.2, 81.4, 1.15, 3.9], ['banana', 30.4, 93.6, 1.2, 3.6], ['banana', 33.4, 93.9, 1.1, 2.7], ['banana', 28.3, 80.6, 1.1, 1], ['hib', 24.2, 83.4, 1.05, 0], ['hib', 27.8, 93.9, .9, 0], ['hib', 35.8, 86.6, 1, 2]]) add(k, x, z, s, a); for (const [x, z] of [[-23.5, 74.5], [-24.5, 58.5], [-74, -20.5], [-90, -20.5], [82, -73], [90, -73]]) add('banana', x, z, rr(1, 1.3));
  add('palmA', 92.0, -16.7, .95, 1.2); // the palm by Ravi's drive
  for (const a of Object.values(ARMS)) { const x = a.d[0] * a.L, z = a.d[1] * a.L; for (let i = 0; i < 5; i++) L.hib.push([x + Math.cos(i * 1.26) * 1.2, .25, z + Math.sin(i * 1.26) * 1.2, i, .7]); }
  // beyond the edge: forest on the hills, palms across the water
  for (let x = -220; x < 220; x += rr(4, 7.5)) add(rnd() < .6 ? 'palmB' : 'palmA', x, N.bankS(x) + rr(2, 4), rr(.85, 1.15), Math.PI / 2 + rr(-.6, .6));
  for (const s of [-1, 1]) for (let i = 0; i < 190; i++) { const x = s * (147.5 + Math.pow(rnd(), 1.5) * 120), z = rr(-150, 92); if (Math.abs(z - N.RAIL_Z) > 7) add(rnd() < .6 ? 'treeFar' : 'palmFar', x, z, rr(.8, 1.35)); } for (let i = 0; i < 240; i++) add(rnd() < .6 ? 'treeFar' : 'palmFar', rr(-260, 260), -rr(142, 240), rr(.8, 1.3)); for (let i = 0; i < 60; i++) { const x = rr(-146, 146); if (Math.abs(x) > 16) add('shrub', x, rr(-120, -109), rr(.8, 1.7)); } for (let i = 0; i < 130; i++) add(rnd() < .35 ? 'treeFar' : 'palmFar', rr(-300, 300), rr(200, 262), rr(.85, 1.3));
  for (let i = 0; i < 70; i++) { const x = rr(-130, 130), z = rnd() < .6 ? N.bankN(x) + rr(2.6, 5.2) : N.bankS(x) - rr(3, 7); if (Math.abs(x) > 16) add('pads', x, z, rr(.6, 1.5), rnd() * 6, N.WATER_Y + .01); }
  const rg = { palmA: 260, palmB: 260, treeA: 230, treeB: 230, palmFar: 999, treeFar: 999, banana: 95, hib: 85, shrub: 85, pads: 110 };
  for (const k in L) { const g = N.scatter(P[k], L[k], { cast: !/pads|Far/.test(k), cell: k.endsWith('Far') ? 110 : 58 }); g.userData = { range: rg[k], fine: k === 'pads' }; greens.push(g); scene.add(g); }
  const T = [], gr = (x, z, s) => T.push([x, N.groundY(x, z) - .03, z, rnd() * 6.283, s]), lawn = [[70, 128, -76, -8.4]];
  for (let i = 0; i < 5200; i++) { const a = rnd() < .62, s = rnd() < .5 ? -1 : 1, u = (a ? 143 : 92) * (rnd() * 2 - 1), w = s * (7.3 + Math.pow(rnd(), 1.7) * 9), x = a ? u : w, z = a ? w : u; if (!road(x, z, -.4) && !inY(x, z, -.6)) gr(x, z, rr(.22, .55)); }
  for (let i = 0; i < 2600; i++) { const x = rr(-143, 143), z = rr(-105, 93); if (free(x, z, -.3)) gr(x, z, rr(.3, .7)); } for (let i = 0; i < 700; i++) { const [a, b, c, d] = lawn[0], x = rr(a, b), z = rr(c, d); if (!(x > 83 && x < 113 && z < -30 && z > -55) && !(x > 93.6 && x < 102.4 && z > -34) && !(x > 98 && z > -37 && z < -21)) gr(x, z, rr(.12, .24)); } for (let i = 0; i < 500; i++) gr(rr(38.5, 69), rr(-75, -10), rr(.2, .5));
  const grass = N.scatter(P.tuft, T, { cell: 26, cast: false, vary: .3 }); grass.userData = { range: 46, fine: true, grass: true }; greens.push(grass); scene.add(grass);
  const rice = []; for (const [a, b] of [[44.8, 75.2], [76.8, 108.2], [109.8, 141.2]]) for (const [c, d] of [[22.8, 44.3], [45.8, 67.3], [68.8, 89.3]]) for (let i = 0; i < 520; i++) rice.push([rr(a, b), -.04, rr(c, d), rnd() * 6.28, rr(.6, .95)]); const paddy = N.scatter(P.tuft, rice, { cell: 33, cast: false }); paddy.userData = { range: 90, fine: true, grass: true }; greens.push(paddy); scene.add(paddy);
}

// ------------------------------------------------------------------ rain, lamp glow, weather
function weatherBits() {
  glowPts = new THREE.Points(new THREE.BufferGeometry().setFromPoints(B.lamps), new THREE.PointsMaterial({ map: X.glow, color: 0xffc47c, size: 5.5, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); scene.add(glowPts);
  const RN = 1900, rp = new Float32Array(RN * 6), re = new Float32Array(RN * 2); for (let i = 0; i < RN; i++) { const x = rnd() * 26, y = rnd() * 14, z = rnd() * 26; rp.set([x, y, z, x, y, z], i * 6); re[i * 2 + 1] = 1; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(rp, 3)); g.setAttribute('e', new THREE.BufferAttribute(re, 1));
  rain = new THREE.LineSegments(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...U }, vertexShader: `attribute float e; uniform float uT; varying float a; void main(){ vec3 p=position; p.y=mod(p.y-uT*13.,14.); vec3 b=vec3(13.,6.,13.); vec3 q=mod(p-cameraPosition*vec3(1.,0.,1.),vec3(26.,14.,26.))-b+cameraPosition*vec3(1.,0.,1.); q.y=p.y+cameraPosition.y-6.; q+=e*vec3(.05,.52,.02); a=e*.5+.12; gl_Position=projectionMatrix*viewMatrix*vec4(q,1.); }`, fragmentShader: HAZE + 'varying float a; void main(){ gl_FragColor=vec4(uFog*1.7+.12,a*.5); }' })); rain.frustumCulled = false; scene.add(rain);
}
// people indoors are lit by the room, not by the sky
let roomEnv = null, skyEnv = null;
function makeRoomEnv() { const s = new THREE.Scene(), g = new THREE.BoxGeometry(10, 6, 10), m = c => new THREE.MeshBasicMaterial({ color: new THREE.Color(...c), side: THREE.BackSide }), w = [.62, .57, .5]; s.add(new THREE.Mesh(g, [m(w), m(w), m([1.15, 1.08, .96]), m([.3, .27, .24]), m(w), m(w)])); const p = new THREE.PMREMGenerator(renderer), r = p.fromScene(s, .03).texture; g.dispose(); return r; }
export function roomLight(on) { const e = on ? roomEnv ||= makeRoomEnv() : skyEnv; if (scene.environment !== e) scene.environment = e; scene.environmentIntensity = on ? (mo.dark ? .8 : 1.05) / mo.ex : 1; }
export function setMood(id) {
  W.mood = id; mo = MOODS[id]; W.mo = mo; const e = mo.el * Math.PI / 180, d = v3(-.72, 0, .69).normalize().multiplyScalar(Math.cos(e)); d.y = Math.sin(e);
  U.uSun.value.copy(d); U.uFog.value.setRGB(...mo.fog); U.uSunFog.value.setRGB(...mo.sf); U.uDen.value = mo.den; U.uWet.value = mo.wet || 0;
  const s = sky.u; s.uZen.value.setRGB(...mo.zen); s.uSunC.value.setRGB(...mo.sun).multiplyScalar(mo.dark ? .12 : mo.rain ? .1 : 1); s.uCl.value.setRGB(...mo.cl); s.uCd.value.setRGB(...mo.cd); s.uCov.value = mo.cov; s.uSoft.value = mo.soft; s.uStar.value = mo.star || 0; s.uDisc.value = mo.disc;
  { const b = sky.bake(); scene.background = b.background; skyEnv = b.environment; roomLight(!!W.indoor); } sun.color.setRGB(...mo.sun); sun.intensity = mo.I; renderer.toneMappingExposure = mo.ex;
  const w = mirror.material.uniforms; w.uBody.value.setRGB(...mo.body); w.uRip.value = mo.rip; w.uSunC.value.setRGB(...mo.sun).multiplyScalar(mo.I * .8); calm.material.uniforms.uBody.value.setRGB(...mo.body); hills.children.forEach(h => h.userData.hill.uniforms.uL.value = mo.hill);
  glow('win', mo.win || 0); M.curtain.emissiveIntensity = (mo.win || 0) * .55; glow('lamp', .35 + (mo.lamp || 0) * 2.2); glow('head', .2 + (mo.lamp || 0) * 2); glow('tail', .2 + (mo.lamp || 0) * 1.1); signs.forEach(m => m.emissiveIntensity = m.userData.inner ? .42 : (mo.win || 0) * m.userData.sign);
  ROOM.uEx.value = mo.ex; ROOM.uKey.value.set(...(mo.dark ? [.86, .74, .58] : mo.rain ? [.86, .84, .8] : id === 'sunset' ? [1, .85, .68] : [1, .95, .87])); ROOM.uDay.value.set(...(mo.dark ? [.03, .045, .08] : mo.rain ? [.55, .6, .63] : id === 'sunset' ? [1, .66, .42] : [.82, .93, 1.02]));
  glowPts.visible = !!mo.lamp; glowPts.material.opacity = Math.min(1, (mo.lamp || 0) * .6); bulbs.forEach(b => b.visible = !!mo.dark); siren.visible = !!mo.dark; renderer.shadowMap.needsUpdate = true;
}
// warm bulbs at the market: the two night lights move to whatever is nearest, a street lamp or a shop
let shopL = null; const shopLamps = () => shopL ||= [['store', 0, 2.2, 2.1, 15], ['stalls', -2.6, 2.7, 2.7, 26], ['stalls', 3, 2.7, 2.7, 26], ['veg', 0, 2.3, 1.9, 14], [null, -36, 2.3, 9.7, 14]].map(([h, x, y, z, k]) => { const [X, Z] = h ? W.homes[h].W(x, z) : [x, z], v = new THREE.Vector3(X, y, Z); v.k = k; return v; });
export const moodFor = (h, wet) => h < 5.6 || h >= 18.9 ? (wet ? 'wetnight' : 'night') : wet ? 'monsoon' : h >= 16.8 ? 'sunset' : 'morning';

// ------------------------------------------------------------------ graphics levels
export const LEVELS = {
  low: { px: .72, min: .3, sh: 1024, area: 30, every: 4, grass: .3, mirror: false, far: .72, people: 38, cars: 7 },
  medium: { px: 1.15, min: .45, sh: 1024, area: 38, every: 3, grass: .65, mirror: false, far: .9, people: 55, cars: 9 },
  high: { px: 2.1, min: .7, sh: 2048, area: 48, every: 2, grass: 1, mirror: true, far: 1.15, people: 75, cars: 10 }
};
export function setLevel(l) {
  W.lv = LEVELS[l]; W.level = l; const c = sun.shadow; if (c.mapSize.x !== W.lv.sh) { c.mapSize.set(W.lv.sh, W.lv.sh); c.map?.dispose(); c.map = null; } const a = W.lv.area; Object.assign(c.camera, { left: -a, right: a, top: a, bottom: -a }); c.camera.updateProjectionMatrix();
  for (const g of greens) if (g.userData.grass) for (const m of g.children) { m.userData.n ??= m.count; m.count = Math.ceil(m.userData.n * W.lv.grass); }
}

// ------------------------------------------------------------------ every frame
const wp = v3(0, 0, 0); let trainT = 8, beat = 0;
export function stepWorld(t, dt, frame, focus, indoor) {
  U.uT.value = t; const p = cam.position;
  if (frame % 9 === 0) {
    const f = W.lv.far; for (const g of greens) { const r = g.userData.range * (g.userData.grass ? 1 : f); for (const m of g.children) { const b = m.boundingSphere; m.visible = r > 900 || Math.hypot(b.center.x - p.x, b.center.z - p.z) - b.radius < r; } }
    for (const s of S) { const d = Math.hypot(s.ox - p.x, s.oz - p.z); s.root.visible = d - s.r < s.range * f; const near = d - s.r < s.near && (!indoor || indoor === s || d - s.r < 6); s.live = near; if (near && s.interior && !s.inner) openUp(s); if (s.inner) s.inner.visible = near; }
    scene.traverseVisible(o => { if (o.userData.small) { o.getWorldPosition(wp); o.layers.mask = wp.distanceToSquared(p) < 1100 ? 1 : 2; } });
    const m = W.lv.mirror && p.z > 52; mirror.visible = m; calm.visible = !m;
  }
  rain.visible = !!mo.rain && !indoor;
  trainT += dt; const c = trainT % 75; W.train.position.x = c < 15 ? 52 - 330 * Math.pow(1 - c / 15, 2.1) : c < 27 ? 52 : 52 + 6 * 1.35 * Math.pow(c - 27, 1.72) * .75; W.train.visible = W.train.position.x < 520; W.trainV = c < 15 ? 1 - c / 15 : c < 27 ? 0 : Math.min(1, (c - 27) / 12); W.trainC = c;
  W.boats[0].position.x = W.boats[0].userData.x + Math.sin(t * .05) * 6; W.boats[1].position.x = W.boats[1].userData.x - Math.sin(t * .04) * 12; W.boats.forEach((b, i) => { b.rotation.z = Math.sin(t * .7 + i * 2) * (i > 1 ? .02 : .005); b.rotation.x = Math.sin(t * .9 + i) * (i > 1 ? .025 : .006); });
  for (const s of S) if (s.fans && s.inner.visible) for (const f of s.fans) f.rotation.y += dt * 7;
  beat = t * 3.2 % 1 < .5 ? 1 : 0; const on = W.alarm ? mo.dark ? 7 : 4 : .15; glow('red', beat ? on : .1); glow('blue', beat ? .1 : on);
  if (mo.dark) {
    siren.intensity = W.alarm ? 24 : 0; if (W.alarm) { siren.position.set(W.alarm.x, 2.7, W.alarm.z); siren.color.setHex(beat ? 0xff1828 : 0x2050ff); }
    if (frame % 12 === 0) { const near = [...B.lamps, ...shopLamps()].sort((a, b) => a.distanceToSquared(focus) - b.distanceToSquared(focus)), put = (b, p) => { b.position.copy(p); if (!p.k) b.position.y = 5.7; b.intensity = b.userData.k = p.k || 95; }; put(bulbs[0], near[0]); if (W.headlamp) bulbs[1].intensity = bulbs[1].userData.k = 60; else put(bulbs[1], near[1]); }
    if (indoor) bulbs[0].intensity = bulbs[1].intensity = 0; else if (!bulbs[0].intensity) bulbs.forEach(b => b.intensity = b.userData.k || 0); if (W.headlamp && !indoor) bulbs[1].position.copy(W.headlamp);
  }
  const L = W.lv, snap = L.area * 2 / L.sh * 8, tx = Math.round(focus.x / snap) * snap, tz = Math.round(focus.z / snap) * snap; if (frame % L.every === 0) { sun.target.position.set(tx, 0, tz); sun.position.set(tx, 0, tz).addScaledVector(U.uSun.value, 120); renderer.shadowMap.needsUpdate = true; }
}
function openUp(s) { s.inner = new THREE.Group(); const q = kit(); s.interior(q, (k, y) => furnish(s, k, y)); s.lining(q); s.inner.add(q.build(true)); s.lit(); s.inner.traverse(o => o.castShadow = false); s.root.add(s.inner); s.inner.updateMatrixWorld(true); }
export const under = (x, z, y) => S.find(s => { if (!s.inner || !s.inner.visible) return false; const c = Math.cos(s.ry), n = Math.sin(s.ry), dx = x - s.ox, dz = z - s.oz, lx = dx * c - dz * n, lz = dx * n + dz * c, b = INSIDE[s.name]; return b && lx > b[0] && lx < b[1] && lz > b[2] && lz < b[3] && !(b[4] && lx > -3.1 && lx < 3.1 && lz > -2.5 && lz < 2.5); });
const INSIDE = { poor: [-2.9, 5.7, -2.3, 1.7], average: [-5.9, 5.9, -4.1, 4.1], rich: [-13, 13, -10, 10, 1], office: [-11, 11, -7, 7], mall: [-17, 17, -12, 12], workshop: [-8, 8, -4.5, 4.5] };
export { rnd, rr, clamp };
