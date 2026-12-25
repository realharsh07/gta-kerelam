// Shared game state, and a small collision system: boxes that block, floors and ramps that carry.
import { groundY } from './nature.js';

export const G = {
  mode: 'menu', who: null, money: 0, hour: 7.5, scene: null, player: null,
  acts: [], doors: [], vehicles: [], npcs: [], sites: [], ticks: [], wanted: null,
  toast() {}, say() {}, fade() {}, snd: null
};
export const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
export const lerp = (a, b, t) => a + (b - a) * t;
export const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const turnTo = (a, b, t) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return a + d * t; };

// playable area; the jetty is the only place that reaches over the water
export const EDGE = { x0: -145.4, x1: 145.4, z0: -107.4, z1: 94.6 };

const C = 8, boxes = new Map(), floors = new Map(), key = (i, j) => (i + 512) * 1024 + j + 512;
function put(m, o) {
  for (let i = Math.floor(o.x0 / C); i <= Math.floor(o.x1 / C); i++) for (let j = Math.floor(o.z0 / C); j <= Math.floor(o.z1 / C); j++) { const k = key(i, j); if (!m.has(k)) m.set(k, []); m.get(k).push(o); }
  return o;
}
export const addBox = (x0, x1, z0, z1, y0, y1, o) => put(boxes, { x0, x1, z0, z1, y0, y1, on: true, ...o });
// ramp: {ax,az,dx,dz,y1} climbs from y at (ax,az) to y1 one unit along (dx,dz)
export const addFloor = (x0, x1, z0, z1, y, ramp) => put(floors, { x0, x1, z0, z1, y, ramp });

export function floorAt(x, z, y, step = .55) {
  let g = groundY(x, z); const l = floors.get(key(Math.floor(x / C), Math.floor(z / C)));
  if (l) for (const f of l) {
    if (x < f.x0 || x > f.x1 || z < f.z0 || z > f.z1) continue;
    const h = f.ramp ? lerp(f.y, f.ramp.y1, clamp((x - f.ramp.ax) * f.ramp.dx + (z - f.ramp.az) * f.ramp.dz, 0, 1)) : f.y;
    if (h <= y + step && h > g) g = h;
  }
  return g;
}

// push a circle out of every box it touches between heights ya and yb
export function push(p, r, ya, yb, veh) {
  let hit = null;
  for (let n = 0; n < 2; n++) for (let i = Math.floor((p.x - r) / C); i <= Math.floor((p.x + r) / C); i++) for (let j = Math.floor((p.z - r) / C); j <= Math.floor((p.z + r) / C); j++) {
    const l = boxes.get(key(i, j)); if (!l) continue;
    for (const b of l) {
      if (!b.on || b.y0 >= yb || b.y1 <= ya || b.camOnly) continue;
      const cx = clamp(p.x, b.x0, b.x1), cz = clamp(p.z, b.z0, b.z1), dx = p.x - cx, dz = p.z - cz, d2 = dx * dx + dz * dz;
      if (d2 >= r * r) continue; hit = { x: dx, z: dz, b };
      if (d2 > 1e-8) { const d = Math.sqrt(d2); p.x = cx + dx / d * r; p.z = cz + dz / d * r; }
      else { const a = [p.x - b.x0, b.x1 - p.x, p.z - b.z0, b.z1 - p.z], m = Math.min(...a); if (m === a[0]) p.x = b.x0 - r; else if (m === a[1]) p.x = b.x1 + r; else if (m === a[2]) p.z = b.z0 - r; else p.z = b.z1 + r; }
    }
  }
  const e = EDGE, jet = !veh && Math.abs(p.x) < 4.1 && p.z > 92; // the jetty
  const x0 = jet ? -4 : e.x0, x1 = jet ? 4 : e.x1, z1 = jet || (!veh && Math.abs(p.x) < 4 && p.z > e.z1 - .5) ? 100.7 : e.z1;
  if (p.x < x0 + r) { p.x = x0 + r; hit ||= {}; } if (p.x > x1 - r) { p.x = x1 - r; hit ||= {}; } if (p.z < e.z0 + r) { p.z = e.z0 + r; hit ||= {}; } if (p.z > z1 - r) { p.z = z1 - r; hit ||= {}; }
  return hit;
}

// how far along a->b (0..1) the view is clear
export function clearView(a, b) {
  const L = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z), n = Math.ceil(L / .22);
  for (let i = 1; i <= n; i++) {
    const t = i / n, x = lerp(a.x, b.x, t), y = lerp(a.y, b.y, t), z = lerp(a.z, b.z, t), l = boxes.get(key(Math.floor(x / C), Math.floor(z / C)));
    if (l) for (const q of l) if (q.on && !q.noCam && x > q.x0 - .14 && x < q.x1 + .14 && z > q.z0 - .14 && z < q.z1 + .14 && y > q.y0 - .1 && y < q.y1 + .1) return Math.max(0, (i - 1.4) / n);
  }
  return 1;
}
export function blocked(x, z, r, ya = .3, yb = 1.5) { const p = { x, z }; return !!push(p, r, ya, yb); }
export const money = n => '₹' + Math.round(n).toLocaleString('en-IN');
