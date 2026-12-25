// Menus, keyboard, clock, map, graphics level and the game loop.
import * as THREE from 'three';
import { G, clamp, money, blocked, floorAt } from './core.js';
import { roomLight, buildWorld, setMood, moodFor, setLevel, stepWorld, W, PLACES, ARMS, LEVELS } from './world.js';
import { setupTraffic, stepTraffic, resetVehicles, sig } from './traffic.js';
import { setupActors, stepActors, resetPolice, fatherTo, E } from './actors.js';
import { P, K, look, START, SHIFT, PAY, setupPlayer, become, stepPlayer, stepCam, options, dropOut } from './player.js';
import { setupFriends, resetFriends, stepFriends, F, current } from './friends.js';
import { setupFamily, resetFamily, stepFamily } from './family.js';
import { setupMarker, clearMark, markAt, stepMark, drawRoute } from './marker.js';
import { stepDoors, stepScreens } from './site.js';
import { startSound, stepSound, setVolume } from './sound.js';
import { buildStage, stepMenu, stepStory, startStory, endStory, telling, hideStage, faces, O } from './intro.js';

const $ = id => document.getElementById(id), canvas = $('view'), tick = async p => { $('bar').style.width = Math.round(p * 100) + '%'; await new Promise(r => setTimeout(r)); };
const SET = { level: 'low', vol: 70, sound: true, weather: 'auto', keys: true }; try { Object.assign(SET, JSON.parse(localStorage.getItem('gta-kerelam') || '{}')); } catch { /* storage can be blocked */ } if (!LEVELS[SET.level]) SET.level = 'low'; const save = () => { try { localStorage.setItem('gta-kerelam', JSON.stringify(SET)); } catch { /* fine */ } };

let renderer; try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); } catch { $('loadmsg').textContent = 'This browser has 3D graphics turned off, so the game cannot start. Open it in Chrome or Edge.'; throw new Error('no webgl'); }
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(58, 1, .1, 1400), load = f => document.fonts.load('700 40px "Baloo Chettan 2"', f);
const fonts = document.fonts ? Promise.race([Promise.all([load('പോലീസ്'), load('POLICE')]), new Promise(r => setTimeout(r, 3500))]) : 0;
await buildWorld({ scene, cam, renderer, fonts }, tick); setupTraffic(scene); setupActors(scene); setupPlayer(cam, scene); setupFriends(); setupFamily(scene); setupMarker(scene, P); const everyone = () => { resetFriends(G.hour); resetFamily(G.hour); }; G.day = 1; G.hour = 9; await tick(.95);

// ------------------------------------------------------------------ messages
let sayT = 0, toastT = 0, fading = false; const text = (id, s) => { const e = $(id); if (e.textContent !== s) e.textContent = s; };
G.say = (who, s) => { text('who', who ? who + ':' : ''); text('words', s); $('say').hidden = false; sayT = 2.6 + s.length * .05; };
G.toast = s => { text('toast', s); $('toast').hidden = false; toastT = 3 + s.length * .035; };
G.fade = (fn, title = '', sub = '') => { if (fading) return false; fading = true; for (const k in K) K[k] = 0; text('ftitle', title); text('fsub', sub); $('fade').classList.add('on'); setTimeout(() => { try { fn(); } finally { setTimeout(() => { $('fade').classList.remove('on'); fading = false; }, title ? 1900 : 250); } }, 420); };
let ask = null; G.menu = (title, items, close) => { ask = { items, close }; text('atitle', title); $('alist').replaceChildren(...items.map((q, i) => { const b = document.createElement('button'); b.type = 'button'; b.disabled = !!q.no; b.innerHTML = '<kbd></kbd><span></span><em></em>'; b.children[0].textContent = i < 9 ? i + 1 : i === 9 ? 0 : i === 10 ? '-' : ''; b.children[1].textContent = q.t; b.children[2].textContent = q.s || ''; b.onclick = () => choose(i); return b; })); $('ask').hidden = false; unlock(); $('alist').querySelector('button:not(:disabled)')?.focus(); };
function choose(i) { const q = ask?.items[i]; if (!q || q.no) return; closeAsk(); q.fn?.(); lock(); }
function closeAsk(run) { const a = ask; ask = null; $('ask').hidden = true; if (run) a?.close?.(); }
$('aclose').onclick = () => { closeAsk(true); lock(); };

// ------------------------------------------------------------------ main menu
buildStage(scene); let sel = 'poor', told = false;
function show(id) { for (const k of ['menu', 'pause', 'load', 'help']) $(k).hidden = k !== id; $('hud').hidden = G.mode !== 'play'; }
function pickLife(w) { sel = w; const S = START[w]; document.querySelectorAll('[data-life]').forEach(b => b.setAttribute('aria-pressed', b.dataset.life === w)); text('go', `Play as ${S.name}`); }
function toMenu() { closeAsk(); setBig(false); clearMark(); G.shift = null; if (P.rig) { dropOut(); P.rig.mesh.visible = false; } G.mode = 'menu'; everyone(); resetPolice(); G.hour = 9; fatherTo(10); $('say').hidden = $('toast').hidden = true; weather(true); show('menu'); pickLife(G.who || sel); unlock(); $('go').focus(); }
function caption(s, title) { text('caption', title ? 'GTA KERELAM' : s); $('caption').classList.toggle('big', !!title); }
function tell(then) { startSound(); G.fade(() => { G.mode = 'story'; told = true; show('none'); $('cap').hidden = false; cam.clearViewOffset(); weather(true); startStory(() => { $('cap').hidden = true; then(); }); }); }
function begin(w) { startSound(); if (!told && G.mode === 'menu') return tell(() => begin(w)); lock(); G.fade(() => { hideStage(); dropOut2(); G.npcs = G.npcs.filter(n => { if (n.temp && n.rig) scene.remove(n.rig.mesh); return !n.temp; }); resetVehicles(); resetPolice(); cam.clearViewOffset(); become(w); G.day = 1; G.shift = null; G.gave = null; setBig(false); clearMark(); rainPlan(); fatherTo(G.hour); G.mode = 'play'; everyone(); show('none'); weather(true); if (START[w].mark) { const [name, x, z] = START[w].mark; G.mark({ name, x, z }); } G.toast(START[w].goal); toastT = 11; canvas.focus?.(); lock(); }); }
const dropOut2 = () => { if (P.mode !== 'foot') dropOut(); };
G.caught = () => { const cost = Math.round(G.money * .1); return G.fade(() => { dropOut2(); G.npcs = G.npcs.filter(n => { if (n.temp && n.rig) scene.remove(n.rig.mesh); return !n.temp; }); resetVehicles(); resetPolice(); G.money -= cost; G.shift = null; for (const k in F) if (F[k].fled) F[k].fled = 2; const night = G.hour >= 20; if (night) { G.hour = 7; G.day++; } else G.hour += 2; G.place(19, -10.4, 0, 0); weather(true); G.toast(`${night ? 'The police kept you overnight. Released in the morning' : 'Released from the police station'}. Fine paid: ${money(cost)}.`); G.newDay?.(true); }, 'CAUGHT', 'The police took you to the station.'); };

// ------------------------------------------------------------------ clock and weather
let rains = {}; function rainPlan() { rains = {}; for (let h = 12; h < 24; h += 3) rains[h] = Math.random() < .28; for (let h = 0; h < 12; h += 3) rains[h] = G.day > 1 && Math.random() < .2; } rainPlan(); G.newDay = all => { rainPlan(); if (all) { fatherTo(G.hour); everyone(); } };
const wet = () => SET.weather === 'rain' || SET.weather === 'auto' && G.mode !== 'menu' && rains[Math.floor(G.hour / 3) * 3];
let turning = false; function weather(now) { const m = moodFor(G.hour, wet()); if (m === W.mood && W.mo || turning) return; if (now) return setMood(m); turning = true; $('veil').classList.add('on'); setTimeout(() => { setMood(moodFor(G.hour, wet())); turning = false; $('veil').classList.remove('on'); }, 380); }
const clockText = h => { const m = Math.floor(h % 1 * 60), q = Math.floor(h); return `${(q + 11) % 12 + 1}:${String(m).padStart(2, '0')} ${q < 12 ? 'am' : 'pm'}`; };

// ------------------------------------------------------------------ input
const KEY = { KeyW: 'f', KeyS: 'b', KeyA: 'l', KeyD: 'r', ShiftLeft: 'run', ShiftRight: 'run', Space: 'jump', ArrowUp: 'lu', ArrowDown: 'ld', ArrowLeft: 'll', ArrowRight: 'lr' }; let locked = false, mine = false, opt = { E: null, F: null }, big = false;
const lock = () => { if (G.mode !== 'play' || ask || big) return; try { canvas.requestPointerLock?.()?.catch?.(() => {}); } catch { /* dragging still works */ } }, unlock = () => { if (document.pointerLockElement) { mine = true; document.exitPointerLock(); } };
document.addEventListener('pointerlockchange', () => { const was = locked; locked = document.pointerLockElement === canvas; if (was && !locked && !mine && G.mode === 'play' && !ask) pause(); mine = false; });
canvas.addEventListener('click', () => { if (G.mode === 'play') { if (big) setBig(false); lock(); } else if (G.mode === 'story' && !fading) endStory(); }); let drag = null; canvas.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY]; }); addEventListener('pointerup', () => drag = null);
addEventListener('pointermove', e => { if (G.mode !== 'play' || ask) return; let dx, dy; if (locked) { dx = e.movementX; dy = e.movementY; } else if (drag && e.buttons) { dx = (e.clientX - drag[0]) * 1.6; dy = (e.clientY - drag[1]) * 1.6; drag = [e.clientX, e.clientY]; } else return; if (Math.abs(dx) > 250 || Math.abs(dy) > 250) return; look.yaw -= dx * .0026; look.pitch = clamp(look.pitch - dy * .0022, -1.2, .62); look.idle = 0; });
canvas.addEventListener('wheel', e => { if (G.mode === 'play') look.zoom = clamp(look.zoom * (e.deltaY > 0 ? 1.12 : .89), .55, 1.9); }, { passive: true });
function setBig(v) { if (v === big) return; big = v; $('map').classList.toggle('big', v); $('mapkey').hidden = !v; drawn = 0; if (v) unlock(); else lock(); }
function press(code) {
  if (code === 'KeyE' && opt.E) opt.E.fn(); else if (code === 'KeyF' && opt.F) opt.F.fn(); else if (code === 'KeyH' && (P.mode === 'drive')) G.snd?.horn(P.v, 1); else if (code === 'KeyM') setBig(!big); else if (code === 'KeyK') { SET.keys = !SET.keys; $('keys').hidden = !SET.keys; save(); } else if (code === 'KeyC') look.zoom = look.zoom > 1.25 ? .7 : look.zoom > .9 ? 1.5 : 1;
}
addEventListener('keydown', e => {
  if (G.mode === 'story') { if (!fading && !e.repeat) endStory(); return; }
  if (ask) { const n = e.code.startsWith('Digit') ? (+e.code[5] || 10) - 1 : e.code === 'Minus' ? 10 : -1; if (n >= 0) choose(n); else if (e.code === 'Escape') { closeAsk(true); lock(); } else if (e.code === 'ArrowDown' || e.code === 'ArrowUp') { const l = [...$('alist').querySelectorAll('button:not(:disabled)')], i = l.indexOf(document.activeElement); l[(i + (e.code === 'ArrowDown' ? 1 : l.length - 1)) % l.length]?.focus(); e.preventDefault(); } return; }
  if (G.mode === 'pause') { if (e.code === 'Escape' || e.code === 'KeyP') resume(); return; } if (G.mode !== 'play') { const l = Object.keys(START), i = l.indexOf(sel); if (!$('help').hidden) { if (e.code === 'Escape') back(); return; } if (e.code === 'ArrowRight' || e.code === 'ArrowLeft') pickLife(l[(i + (e.code === 'ArrowRight' ? 1 : 2)) % 3]); return; }
  if (e.ctrlKey || e.metaKey || e.altKey) return; const k = KEY[e.code]; if (k) { K[k] = 1; e.preventDefault(); } if (e.repeat || fading) return; if (e.code === 'Escape' && big) return setBig(false); if (e.code === 'Escape' || e.code === 'KeyP') return pause(); press(e.code);
});
addEventListener('keyup', e => { const k = KEY[e.code]; if (k) K[k] = 0; }); addEventListener('blur', () => { for (const k in K) K[k] = 0; });
function pause() { if (G.mode !== 'play') return; setBig(false); G.mode = 'pause'; for (const k in K) K[k] = 0; unlock(); text('pgoal', START[G.who].goal); show('pause'); setVolume(0, false); $('resume').focus(); } function resume() { G.mode = 'play'; show('none'); sound(); lock(); }
document.addEventListener('visibilitychange', () => { if (document.hidden && G.mode === 'play' && !window.__test) pause(); });

// ------------------------------------------------------------------ settings and buttons
const sound = () => setVolume(SET.vol / 100 * .9, SET.sound && G.mode !== 'pause'); let q = 1;
function sync() { document.querySelectorAll('[data-level]').forEach(b => b.setAttribute('aria-pressed', b.dataset.level === SET.level)); document.querySelectorAll('[data-weather]').forEach(b => b.setAttribute('aria-pressed', b.dataset.weather === SET.weather)); document.querySelectorAll('[data-sound]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.sound === 'on') === SET.sound)); $('vol').value = SET.vol; $('keys').hidden = !SET.keys; }
function level(l) { SET.level = l; setLevel(l); q = 1; size(); renderer.shadowMap.needsUpdate = true; sync(); save(); }
const back = () => show(G.mode === 'pause' ? 'pause' : 'menu');
document.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.life) pickLife(d.life); if (d.level) level(d.level); if (d.weather) { SET.weather = d.weather; weather(true); sync(); save(); } if (d.sound) { SET.sound = d.sound === 'on'; sound(); sync(); save(); } if (d.do === 'play') begin(sel); if (d.do === 'resume') resume(); if (d.do === 'restart') begin(G.who); if (d.do === 'menu') G.fade(toMenu); if (d.do === 'story') tell(() => G.fade(toMenu)); if (d.do === 'help') show('help'); if (d.do === 'back') back(); });
document.addEventListener('dblclick', e => { if (e.target.closest('[data-life]')) begin(sel); }); $('vol').addEventListener('input', () => { SET.vol = +$('vol').value; sound(); save(); });

// ------------------------------------------------------------------ map
const MS = 2, base = document.createElement('canvas'); base.width = 292 * MS; base.height = 236 * MS; const mg = $('map').getContext('2d'); let drawn = 0;
{ const g = base.getContext('2d'); g.scale(MS, MS); g.translate(146, 130); const r = (c, a, b, d, e) => { g.fillStyle = c; g.fillRect(a, d, b - a, e - d); }; r('#3f7a45', -146, 146, -130, 106); r('#2c6a86', -146, 146, 96, 106); r('#8cab3e', 44, 142, 22, 90); r('#2f6236', 38, 69, -76, -9); r('#7c7468', -146, 146, -124, -120); g.fillStyle = '#5a5a60'; for (const a of Object.values(ARMS)) { const [x, z] = a.d, L = a.L; g.fillRect(Math.min(0, x * L) - (x ? 0 : 3.7), Math.min(0, z * L) - (z ? 0 : 3.7), x ? L : 7.4, z ? L : 7.4); g.beginPath(); g.arc(x * L, z * L, 9, 0, 7); g.fill(); } r('#5a5a60', -4, 4, -4, 4); for (const s of G.sites) { const key = { poor: '#ffd23c', average: '#ffd23c', rich: '#ffd23c', office: '#9fd3e6', mall: '#f08a5a', police: '#6b8fe8' }[s.name] || '#d8c9a8', d = { rich: [28, 23], office: [22, 14], mall: [34, 24], police: [15, 9], shops: [15, 7], workshop: [16, 9], average: [12, 8] }[s.name] || [7, 6], t = Math.abs(Math.sin(s.ry)) > .5, w = t ? d[1] : d[0], h = t ? d[0] : d[1]; r(key, s.ox - w / 2, s.ox + w / 2, s.oz - h / 2, s.oz + h / 2); } r('#c9b8a0', -4, 4, 95, 101);
  g.strokeStyle = '#7d9c36'; g.lineWidth = .7; for (let z = 25; z < 90; z += 4) { g.beginPath(); g.moveTo(42, z); g.lineTo(142, z); g.stroke(); } g.strokeStyle = '#ffffffb0'; g.lineWidth = .45; g.setLineDash([3, 3]); for (const a of Object.values(ARMS)) { g.beginPath(); g.moveTo(a.d[0] * 6, a.d[1] * 6); g.lineTo(a.d[0] * a.L, a.d[1] * a.L); g.stroke(); } g.setLineDash([]);
  const tree = (x, z, c, s) => { g.fillStyle = '#1f4a2a'; g.beginPath(); g.arc(x + .4, z + .4, s, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(x, z, s, 0, 7); g.fill(); }; for (const [x, z] of W.palms) tree(x, z, '#6aa84a', 2.1); for (let i = 0; i < 420; i++) { const x = ((i * 73.7) % 288) - 144, z = ((i * 41.3) % 222) - 128, busy = Math.abs(z) < 13 || Math.abs(x) < 13 && z > -100 || x > 36 && z > -80 && z < 94 || z > 93 || G.sites.some(s => Math.hypot(s.ox - x, s.oz - z) < 21); if (!busy) tree(x, z, ['#4f8f48', '#5c9c4c', '#468544'][i % 3], 1.5 + i % 3 * .35); }
  g.fillStyle = '#e0508a'; g.beginPath(); g.arc(24, 88.6, 3, 0, 7); g.fill(); g.fillStyle = '#ffd23c'; g.beginPath(); g.arc(24, 88.6, 1.7, 0, 7); g.fill(); }
{ const m = $('map'), at = e => { const b = m.getBoundingClientRect(), z = Math.min(m.clientWidth / 292, m.clientHeight / 236); return [(e.clientX - b.left - m.clientLeft - m.clientWidth / 2) / z, (e.clientY - b.top - m.clientTop - m.clientHeight / 2) / z - 12]; }; m.addEventListener('click', e => { if (big) { markAt(...at(e)); drawn = 0; } }); m.addEventListener('contextmenu', e => { e.preventDefault(); if (big) { clearMark(); drawn = 0; } }); }
let far = null; function drawMap() {
  const c = $('map'), w = c.clientWidth, h = c.clientHeight; if (c.width !== w * 2) { c.width = w * 2; c.height = h * 2; } const z = big ? Math.min(w * 2 / 292, h * 2 / 236) : 2.7, cx = big ? 0 : P.x, cz = big ? -12 : P.z, X = x => c.width / 2 + (x - cx) * z, Y = y => c.height / 2 + (y - cz) * z; mg.fillStyle = '#24402b'; mg.fillRect(0, 0, c.width, c.height); mg.drawImage(base, X(-146), Y(-130), 292 * z, 236 * z); far = drawRoute(mg, X, Y, big);
  const dot = (x, y, col, r, st = '#111') => { mg.beginPath(); mg.arc(clamp(X(x), r + 2, c.width - r - 2), clamp(Y(y), r + 2, c.height - r - 2), r, 0, 7); mg.fillStyle = col; mg.fill(); mg.lineWidth = 2; mg.strokeStyle = st; mg.stroke(); }; for (const v of G.vehicles) if (!v.gone && Math.hypot(v.x - P.x, v.z - P.z) < (big ? 400 : 90)) dot(v.x, v.z, v === G.auto ? '#fff' : v.kind === 'auto' && v.ai ? '#ffd23c' : v === G.jeep && G.wanted ? '#4a7dff' : v.owner === G.who ? '#7dff9a' : '#c9c9c9', v === G.auto || v === G.jeep && G.wanted ? 7 : 5); const hm = W.homes[G.who]; dot(hm.ox, hm.oz, '#ff5a4a', 7, '#fff'); if (G.ride?.pl?.x !== undefined) dot(G.ride.pl.x, G.ride.pl.z, '#ff8adf', 8, '#fff');
  for (const k in F) if (!F[k].off && !F[k].hidden && (big || Math.hypot(F[k].x - P.x, F[k].z - P.z) < 45)) { const c = { poor: '#7cc4ee', average: '#ffb03a', rich: '#ffe9a0' }[k]; dot(F[k].x, F[k].z, c, big ? 9 : 7, '#fff'); } if (G.marker) { const x = clamp(X(G.marker.x), 16, c.width - 16), y = clamp(Y(G.marker.z), 34, c.height - 8); mg.beginPath(); mg.moveTo(x, y); mg.bezierCurveTo(x - 20, y - 20, x - 12, y - 36, x, y - 36); mg.bezierCurveTo(x + 12, y - 36, x + 20, y - 20, x, y); mg.fillStyle = '#ff4fc0'; mg.fill(); mg.lineWidth = 3; mg.strokeStyle = '#fff'; mg.stroke(); mg.beginPath(); mg.arc(x, y - 23, 5, 0, 7); mg.fillStyle = '#fff'; mg.fill(); }
  if (big) { mg.font = '700 27px "Baloo Chettan 2",sans-serif'; mg.textAlign = 'center'; mg.lineWidth = 6; mg.strokeStyle = '#10201a'; mg.fillStyle = '#fff'; for (const p of PLACES) { const s = { mall: W.homes.mall, office: W.homes.office, rich: W.homes.rich, average: W.homes.average, poor: W.homes.poor }[p.id], x = X(clamp(s ? s.ox : p.x, -118, 118)), y = Y(s ? s.oz : p.id === 'plant' ? -66 : p.id === 'jetty' ? 90 : p.z < 0 ? -18 : p.z + 10); mg.strokeText(p.name, x, y); mg.fillText(p.name, x, y); } mg.font = '700 22px "Baloo Chettan 2",sans-serif'; const seen = []; for (const k in F) if (!F[k].off && !F[k].hidden) { mg.fillStyle = { poor: '#a8dcff', average: '#ffc46a', rich: '#fff0a8' }[k]; const x = X(F[k].x) + 14; let y = Y(F[k].z) + 8; for (const s of seen) if (Math.abs(s[0] - x) < 80 && Math.abs(s[1] - y) < 24) y = s[1] - 24; seen.push([x, y]); mg.textAlign = 'left'; mg.strokeText(F[k].name, x, y); mg.fillText(F[k].name, x, y); } }
  if (far && !big) { mg.font = '700 28px "Baloo Chettan 2",sans-serif'; mg.textAlign = 'right'; mg.lineWidth = 7; mg.strokeStyle = '#3a0c2c'; mg.fillStyle = '#ffc4ea'; const s = `${Math.round(far)} m`; mg.strokeText(s, c.width - 12, 32); mg.fillText(s, c.width - 12, 32); }
  mg.save(); mg.translate(X(P.x), Y(P.z)); mg.rotate(Math.PI - P.a); const u = big ? 1.1 : 1; mg.scale(u, u); mg.beginPath(); mg.moveTo(0, -13); mg.lineTo(9, 10); mg.lineTo(0, 5); mg.lineTo(-9, 10); mg.closePath(); mg.fillStyle = '#fff'; mg.fill(); mg.lineWidth = 3; mg.strokeStyle = '#a5161b'; mg.stroke(); mg.restore();
}

// ------------------------------------------------------------------ loop
let last = performance.now(), T = 0, frame = 0, acc = 0, cnt = 0; function size() { const w = innerWidth, h = innerHeight; renderer.setPixelRatio(Math.min(devicePixelRatio, Math.sqrt(W.lv.px * q * 1e6 / (w * h)))); // each level has a fixed budget of pixels (in millions)
  renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); drawn = 0; } addEventListener('resize', size);
const focus = new THREE.Vector3(), eye = new THREE.Vector3();
export function update(dt) {
  T += dt; frame++; const play = G.mode === 'play';
  if (play) {
    const rate = P.mode === 'sit' ? P.seat.fast || 1 : 1; G.hour += dt * rate / 60; if (G.hour >= 24) { G.hour -= 24; G.day++; G.newDay(); } if (frame % 20 === 0) weather();
    if (!fading) stepPlayer(dt, T); stepTraffic(dt, T, P); stepCam(dt); roomLight(!!W.indoor); if (!fading) { stepFriends(dt, T); stepFamily(dt, T); stepMark(T); } stepActors(dt, T, P, cam.position, frame, cam); opt = fading || ask ? { E: null, F: null } : options(); focus.set(P.x + Math.sin(look.yaw) * 14, P.y + 1.4, P.z + Math.cos(look.yaw) * 14); if (W.indoor) focus.set(P.x, P.y + 1.4, P.z); hud(dt);
  } else {
    if (G.mode === 'menu') { stepMenu(dt, T, sel, cam); const off = innerWidth > 800 ? -213 : 0; cam.setViewOffset(innerWidth, innerHeight, off, 0, innerWidth, innerHeight); } else if (telling() && !fading) { stepStory(dt, T, cam, caption); cam.updateProjectionMatrix(); }
    P.x = O.x; P.z = O.z; P.y = 0; P.mode = 'menu'; eye.copy(cam.position); stepTraffic(dt, T, P); focus.set(O.x + 1, 1.5, O.z); W.indoor = null; roomLight(false); stepActors(dt, T, { ...P, x: eye.x, z: eye.z, mode: 'menu' }, cam.position, frame, cam);
  }
  stepDoors(dt); stepScreens(T); stepWorld(T, dt, frame, focus, G.mode === 'play' ? W.indoor : null); stepSound(dt, T, P, look, !!W.mo.rain);
}
function hud(dt) {
  if (sayT > 0 && (sayT -= dt) <= 0) $('say').hidden = true; if (toastT > 0 && (toastT -= dt) <= 0) $('toast').hidden = true; if (frame % 4) return;
  for (const k of 'EF') { const o = opt[k], e = $('p' + k); e.hidden = !o; if (o) { text('t' + k, o.t); e.classList.toggle('bad', !!o.bad); e.classList.toggle('wait', !!o.wait); } } text('cash', money(G.money)); text('clock', `Day ${G.day}, ${clockText(G.hour)}`); text('life', START[G.who].name); const v = P.mode === 'drive' ? P.v : null; { const s = G.shift; $('work').hidden = !s; if (s) { const l = Math.max(0, Math.ceil(SHIFT - s.t)); text('worktext', s.out ? 'Go back into the office, the work is waiting' : `Working: ${Math.floor(l / 60)}:${String(l % 60).padStart(2, '0')} left for ₹${PAY}`); $('workbar').style.width = s.t / SHIFT * 100 + '%'; } } $('speed').hidden = !v; if (v) text('speed', Math.round(Math.abs(v.v) * 3.6) + ' km/h'); $('wanted').hidden = !G.wanted; if (G.wanted) text('wtext', G.wanted.cool > 1 ? `Losing them, ${Math.ceil(12 - G.wanted.cool)}` : 'Police are after you'); text('ctl', P.mode === 'drive' ? 'drive' : 'walk'); $('kwalk').hidden = !!v; $('kdrive').hidden = !v; if (T - drawn > .1 || !drawn) { drawn = T || 1; drawMap(); }
}
function loop(now) {
  requestAnimationFrame(loop); const raw = (now - last) / 1000; last = now; const dt = Math.min(raw, .06); if (raw < .5) { acc += raw; cnt++; }
  if (acc > 2) { const f = cnt / acc, L = W.lv; text('fps', Math.round(f) + ' fps'); if (!document.hidden && G.mode !== 'pause') { if (f < 29 && L.px * q > L.min) { q = Math.max(L.min / L.px, q * .8); size(); } else if (f > 50 && q < 1) { q = Math.min(1, q * 1.15); size(); } } acc = cnt = 0; }
  if (G.mode === 'pause') { renderer.render(scene, cam); return; } update(dt); renderer.render(scene, cam);
}
level(SET.level); sound(); setMood('morning'); { const f = faces(renderer, scene, cam, { poor: '#7cc4ee', average: '#ffb03a', rich: '#ffd96a' }); for (const k in f) document.querySelector(`[data-life=${k}] img`).src = f[k]; } setMood('night'); cam.position.set(0, 3, 20); cam.lookAt(0, 2, 0); await tick(.97); if (renderer.compileAsync) await Promise.race([renderer.compileAsync(scene, cam), new Promise(r => setTimeout(r, 9000))]); W.mo = null; W.mood = ''; toMenu(); await tick(.99); update(.016); for (let i = 0; i < 10; i++) update(.016); renderer.render(scene, cam); show('menu'); last = performance.now(); requestAnimationFrame(loop);
window.game = { G, P, K, look, W, E, sig, cam, scene, renderer, update, begin, setMood, blocked, floorAt, THREE, options: () => opt, press, F, current, everyone, choose, ask: () => ask, get q() { return q; }, set q(v) { q = v; size(); } };
