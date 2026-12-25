// Your map marker: a pink line along the roads on both maps, and a light column at the place itself.
import * as THREE from 'three';
import { G, clamp, dist } from './core.js';
import { ARMS, PLACES } from './world.js';

let col, P; const road = p => { let b = null; for (const k in ARMS) { const { d, L } = ARMS[k], u = clamp(p.x * d[0] + p.z * d[1], 0, L), x = d[0] * u, z = d[1] * u, q = Math.hypot(p.x - x, p.z - z); if (!b || q < b.q) b = { k, u, x, z, q }; } return b; };
export function setupMarker(scene, player) {
  P = player; const c = document.createElement('canvas'); c.width = 4; c.height = 64; const g = c.getContext('2d'), l = g.createLinearGradient(0, 0, 0, 64); l.addColorStop(0, 'rgba(255,255,255,0)'); l.addColorStop(1, 'rgba(255,255,255,.85)'); g.fillStyle = l; g.fillRect(0, 0, 4, 64);
  col = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 34, 20, 1, true).translate(0, 17, 0), new THREE.MeshBasicMaterial({ color: '#ff4fc0', map: new THREE.CanvasTexture(c), transparent: true, side: THREE.DoubleSide, depthWrite: false, fog: false, toneMapped: false })); col.visible = false; col.renderOrder = 5; scene.add(col);
}
export function clearMark() { G.marker = null; if (col) col.visible = false; }
G.unmark = () => clearMark(); G.mark = m => { G.marker = { ...m }; col.visible = true; col.position.set(m.x, 0, m.z); G.route = null; };
// a click on the big map: near a known place the marker jumps to its entrance
export function markAt(x, z) { x = clamp(x, -144, 144); z = clamp(z, -106, 99); const p = PLACES.map(p => [p, Math.hypot(p.x - x, p.z - z)]).sort((a, b) => a[1] - b[1])[0]; G.mark(p[1] < 11 ? { x: p[0].x, z: p[0].z, name: p[0].name } : { x, z, name: 'your marker' }); G.snd?.click(); }
// walled places are left and entered through their gate: x0, x1, z0, z1, gate
const GATES = [[37, 70.6, -77, -9.4, 54, -8.6], [70.6, 129, -76, -8, 98, -6.6], [-94, -70, -31, -11.5, -84.3, -9], [13, 38, -63.5, -40.5, 11, -52], [-52, -16, -43, -17, -34, -12], [12, 30, -26, -12.5, 19, -10], [-28, -12.6, 57, 75, -9, 66.4], [12.8, 44, 77, 95, 12.5, 76]];
const gate = p => { const g = GATES.find(g => p.x > g[0] && p.x < g[1] && p.z > g[2] && p.z < g[3]); return g && { x: g[4], z: g[5], g }; };
export function route() {
  const m = G.marker; if (!m) return null; const a = { x: P.x, z: P.z }, ga = gate(a), gm = gate(m), r = road(ga || a), t = road(gm || m), pts = [a]; if (dist(a, m) > 16 && !(ga && gm && ga.g === gm.g)) { if (ga) pts.push(ga); if (r.q > 2.5) pts.push(r); if (r.k !== t.k && r.u > 3 && t.u > 3) pts.push({ x: 0, z: 0 }); if (dist(pts[pts.length - 1], t) > 2) pts.push(t); if (gm) pts.push(gm); } pts.push(m); let len = 0; for (let i = 1; i < pts.length; i++) len += dist(pts[i - 1], pts[i]); return { pts, len };
}
export function stepMark(t) { const m = G.marker; if (!m) return; col.rotation.y = t; col.material.opacity = .62 + Math.sin(t * 3) * .14; if (dist(P, m) < (P.mode === 'drive' || P.mode === 'ride' ? 9 : 5)) { G.toast(`You reached ${m.name || 'your marker'}.`); G.snd?.ding(); clearMark(); } }
export function drawRoute(g, X, Y, big) {
  const r = route(); if (!r) return null; g.lineJoin = g.lineCap = 'round'; const line = () => { g.beginPath(); r.pts.forEach((p, i) => i ? g.lineTo(X(p.x), Y(p.z)) : g.moveTo(X(p.x), Y(p.z))); g.stroke(); }; g.lineWidth = big ? 14 : 13; g.strokeStyle = '#4a0f38'; line(); g.lineWidth = big ? 9 : 8; g.strokeStyle = '#ff4fc0'; line(); return r.len;
}
