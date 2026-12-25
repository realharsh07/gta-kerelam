// Procedural textures: every surface is computed here, no image files.
import * as THREE from 'three';

let seed = 20261;
export const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
export const rr = (a, b) => a + (b - a) * rnd();
export const pick = a => a[Math.floor(rnd() * a.length)];

const T = new Float32Array(65536).map(() => rnd());
const hash = (x, y, p, s) => T[((((x % p) + p) % p) * 37471 + (((y % p) + p) % p) * 6689 + s * 12741) & 65535];

// tileable value noise, p = lattice period
function vn(x, y, p, s) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(xi, yi, p, s), b = hash(xi + 1, yi, p, s), c = hash(xi, yi + 1, p, s), d = hash(xi + 1, yi + 1, p, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(u, v, p, oct, s) {
  let a = .5, t = 0;
  for (let i = 0; i < oct; i++) { t += a * vn(u * p, v * p, p, s + i); p *= 2; a *= .5; }
  return t;
}
const W = { d1: 0, d2: 0, id: 0 };
function wor(u, v, p, s) {
  const x = u * p, y = v * p, xi = Math.floor(x), yi = Math.floor(y);
  let d1 = 9, d2 = 9, id = 0;
  for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) {
    const a = hash(xi + i, yi + j, p, s), b = hash(xi + i, yi + j, p, s + 7);
    const dx = xi + i + a - x, dy = yi + j + b - y, d = dx * dx + dy * dy;
    if (d < d1) { d2 = d1; d1 = d; id = (a + b) / 2; } else if (d < d2) d2 = d;
  }
  W.d1 = Math.sqrt(d1); W.d2 = Math.sqrt(d2); W.id = id;
}
const cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
const ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };

function tex(data, w, h, srgb, m) {
  const t = new THREE.DataTexture(data, w, h);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true; t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (m) t.repeat.set(1 / (m[0] || m), 1 / (m[1] || m));
  t.needsUpdate = true;
  return t;
}

// fn(u,v,o) writes o = [r,g,b (0-255), height 0-1]
function bake(n, metres, fn, bump = 2) {
  const c = new Uint8ClampedArray(n * n * 4), h = new Float32Array(n * n), o = [0, 0, 0, 0];
  for (let y = 0, i = 0; y < n; y++) for (let x = 0; x < n; x++, i++) {
    fn((x + .5) / n, (y + .5) / n, o);
    c[i * 4] = o[0]; c[i * 4 + 1] = o[1]; c[i * 4 + 2] = o[2]; c[i * 4 + 3] = 255; h[i] = o[3];
  }
  const map = tex(c, n, n, true, metres);
  if (!bump) return { map };
  const m = new Uint8ClampedArray(n * n * 4);
  for (let y = 0, i = 0; y < n; y++) for (let x = 0; x < n; x++, i++) {
    const nx = (h[y * n + (x + n - 1) % n] - h[y * n + (x + 1) % n]) * bump;
    const ny = (h[((y + n - 1) % n) * n + x] - h[((y + 1) % n) * n + x]) * bump;
    const l = 127.5 / Math.sqrt(nx * nx + ny * ny + 1);
    m[i * 4] = 127.5 + nx * l; m[i * 4 + 1] = 127.5 + ny * l; m[i * 4 + 2] = 127.5 + l; m[i * 4 + 3] = 255;
  }
  return { map, normalMap: tex(m, n, n, false, metres) };
}

// Mangalore roof tiles in any clay or slate colour
const tiles = (R, G, B, a, b, c) => bake(512, [2, 2], (u, v, o) => {
  const cu = u * 8, cv = v * 6, ci = Math.floor(cu), ri = Math.floor(cv), fu = cu - ci, fv = cv - ri;
  const r = hash(ci, ri, 64, 41), r2 = hash(ci, ri, 64, 47), m = fbm(u, v, 5, 5, 42), f = vn(u * 120, v * 120, 120, 43);
  const rib = Math.max(Math.pow(Math.abs(Math.sin(fu * Math.PI * 2)), 1.5) * .7, fu < .1 || fu > .93 ? 1 : 0);
  const edge = ss(.86, .99, fv), moss = ss(.48, .78, m + r2 * .06 + (f - .5) * .1) * .8;
  const k = (.74 + r * .36 + (f - .5) * .16) * (1 - edge * .62) * (.86 + rib * .16);
  o[0] = (R - moss * a) * k; o[1] = (G - moss * b) * k; o[2] = (B - moss * c) * k; o[3] = (1 - fv) * .7 + rib * .42 + f * .05;
}, 3.4);

// lime plaster with monsoon mildew; splash = red soil stain near the ground
const plaster = splash => bake(512, 6, (u, v, o) => {
    const a = fbm(u, v, 6, 5, 31), s = fbm(u, v * .12 + .3, 28, 4, 33), f = vn(u * 200, v * 200, 200, 35);
    const mil = ss(.5, .8, a * .6 + s * .55) * .3, low = splash * Math.pow(cl(1 - v * 6 / (.45 + a * .8)), 1.4) * .75;
    const g = 238 + (f - .5) * 10 + (a - .5) * 22;
    o[0] = (g - mil * 118) * (1 - low * .36); o[1] = (g - mil * 104) * (1 - low * .56); o[2] = (g - mil * 116) * (1 - low * .7);
    o[3] = f * .3 + a * .25;
}, .7);

export const recipes = {
  asphalt: () => bake(512, 4, (u, v, o) => {
    const a = fbm(u, v, 4, 5, 1), s = vn(u * 170, v * 170, 170, 2), t = vn(u * 90, v * 90, 90, 9);
    let g = 58 + a * 40 + (s - .5) * 40 + (t - .5) * 18;
    const cr = Math.abs(vn(u * 6 + fbm(u, v, 8, 3, 5) * 1.6, v * 6 + fbm(u, v, 8, 3, 6), 6, 3) - .5);
    if (cr < .007) g *= .6;
    o[0] = g * 1.03; o[1] = g; o[2] = g * .96; o[3] = s * .6 + t * .4;
  }, 1.6),
  soil: () => bake(512, 3.2, (u, v, o) => {
    const a = fbm(u, v, 4, 6, 11), b = fbm(u, v, 18, 4, 12); wor(u, v, 30, 13);
    const p = W.id > .7 ? (1 - ss(.08, .32, W.d1)) * .7 : 0;
    o[0] = 112 + a * 66 + b * 30 + p * 26; o[1] = 66 + a * 48 + b * 20 + p * 26; o[2] = 40 + a * 32 + b * 14 + p * 22;
    o[3] = a * .5 + b * .5 + p * .5;
  }, 4),
  grass: () => bake(512, 3, (u, v, o) => {
    const a = fbm(u, v, 5, 5, 21), b = vn(u * 150, v * 70, 150, 22), c = vn(u * 60, v * 130, 130, 23);
    const k = cl(a * .9 + (b + c - 1) * .32), dry = ss(.55, .75, fbm(u, v, 7, 4, 25));
    o[0] = 34 + k * 78 + dry * 34; o[1] = 52 + k * 92 + dry * 10; o[2] = 16 + k * 34 + dry * 8; o[3] = k;
  }, 3),
  plaster: () => plaster(1),
  plasterHi: () => plaster(0),
  tile: () => tiles(172, 88, 58, 92, 22, 22),
  slate: () => tiles(92, 94, 100, 26, 20, 34),
  laterite: () => bake(512, 2.4, (u, v, o) => {
    const ri = Math.floor(v * 12), fv = v * 12 - ri, x = u * 6 + (ri % 2) * .5, ci = Math.floor(x), fu = x - ci;
    const n = fbm(u, v, 9, 5, 51), q = fbm(u, v, 34, 4, 55); wor(u, v, 96, 52);
    const e = Math.min(fu * 6, (1 - fu) * 6, fv * 3, (1 - fv) * 3) + (n - .5) * .7;
    const mo = 1 - ss(.06, .24, e), pit = (1 - ss(.08, .4, W.d1)) * ss(.42, .62, q), r = hash(ci % 6, ri, 64, 53);
    const k = .66 + r * .3 + n * .32 + (q - .5) * .3 - pit * .26;
    o[0] = (164 * k) * (1 - mo) + 122 * mo; o[1] = (90 * k) * (1 - mo) + 100 * mo; o[2] = (58 * k) * (1 - mo) + 82 * mo;
    o[3] = (1 - mo) * .6 - pit * .3 + q * .5;
  }, 2.6),
  thatch: () => bake(512, 1.6, (u, v, o) => {
    const n = 13, x = (u + v) * n, y = (u - v) * n + n, i = Math.floor(x), j = Math.floor(y), a = (i + j) % 2, p = a ? x - i : y - j, q = a ? y - j : x - i;
    const r = hash(i, j, n, 61), f = vn(a ? x * 6 : x, a ? y : y * 6, a ? 6 * n : 6 * n, 62), w = fbm(u, v, 4, 4, 63);
    const h = Math.sin(p * Math.PI) * .7 + .3 * Math.sin(q * Math.PI), k = (.66 + h * .3 + (r - .5) * .2 + (f - .5) * .2) * (.7 + w * .5);
    o[0] = 190 * k; o[1] = 148 * k; o[2] = 92 * k; o[3] = h + f * .15;
  }, 2.4),
  wood: () => bake(256, 1.4, (u, v, o) => {
    const a = fbm(u, v * .1, 24, 4, 71), b = vn(u * 90, v * 5, 90, 72), pl = Math.abs((u * 7) % 1 - .5) > .47 ? .55 : 1;
    const k = (.62 + a * .5 + (b - .5) * .24) * pl;
    o[0] = 205 * k; o[1] = 182 * k; o[2] = 160 * k; o[3] = b * .4 + a * .4 + pl * .4;
  }, 1.6),
  bark: () => bake(256, 1, (u, v, o) => {
    const n = fbm(u, v, 6, 5, 81), r = Math.pow(Math.abs(Math.sin((v * 7 + n * .3) * Math.PI)), .35), s = vn(u * 40, v * 6, 40, 83);
    const li = ss(.55, .7, fbm(u, v, 4, 4, 85)), k = (.5 + r * .34 + n * .34 + (s - .5) * .2);
    o[0] = 158 * k + li * 20; o[1] = 144 * k + li * 24; o[2] = 124 * k + li * 14; o[3] = r * .8 + s * .3;
  }, 3),
  tin: () => bake(512, 2.4, (u, v, o) => {
    const c = .5 + .5 * Math.sin(u * Math.PI * 2 * 26), n = fbm(u, v * .5, 6, 5, 91), rs = ss(.5, .68, n), f = vn(u * 80, v * 80, 80, 92);
    const k = .7 + c * .24 + (f - .5) * .08;
    o[0] = (166 * (1 - rs) + 138 * rs) * k; o[1] = (170 * (1 - rs) + 76 * rs) * k; o[2] = (174 * (1 - rs) + 42 * rs) * k; o[3] = c;
  }, 2.6),
  ballast: () => bake(512, 2.4, (u, v, o) => {
    wor(u, v, 30, 101); const e = ss(0, .3, W.d2 - W.d1), n = fbm(u, v, 5, 4, 103), k = (.4 + W.id * .7) * (.35 + e * .65) * (.8 + n * .4);
    o[0] = 168 * k; o[1] = 146 * k; o[2] = 126 * k; o[3] = e * .8 + W.id * .3;
  }, 5),
  paver: () => bake(256, 1.2, (u, v, o) => {
    const ri = Math.floor(v * 8), x = u * 4 + (ri % 2) * .5, ci = Math.floor(x), fu = x - ci, fv = v * 8 - ri;
    const e = Math.min(fu * 4, (1 - fu) * 4, fv * 2, (1 - fv) * 2), m = ss(.05, .22, e), r = hash(ci % 4, ri, 64, 111), f = vn(u * 90, v * 90, 90, 112);
    const k = (.72 + r * .24 + (f - .5) * .2) * (.66 + m * .34);
    o[0] = 176 * k; o[1] = 160 * k; o[2] = 146 * k; o[3] = m + f * .1;
  }, 2.4),
  stone: () => bake(512, 2, (u, v, o) => {
    const ri = Math.floor(v * 16), sh = hash(ri, 3, 64, 121), x = u * 4 + sh, ci = Math.floor(x), fu = x - ci, fv = v * 16 - ri, r = hash(ci % 4, ri, 64, 122), n = fbm(u, v, 12, 4, 123);
    const m = ss(.02, .16, Math.min(fu * 5, (1 - fu) * 5, fv, 1 - fv)), k = (.5 + r * .5 + (n - .5) * .5) * (.3 + m * .7);
    o[0] = 168 * k; o[1] = 142 * k; o[2] = 116 * k; o[3] = m * (.4 + r * .6) + n * .2;
  }, 4),
  curtain: () => bake(512, [6, 14.4], (u, v, o) => {
    const x = u * 4, y = v * 4, ci = Math.floor(x), ri = Math.floor(y), fu = x - ci, fv = y - ri, r = hash(ci, ri, 64, 131);
    const fr = fu < .035 || fu > .965 || fv < .02, sp = fv < .2, k = .8 + r * .35;
    if (fr) { o[0] = 188; o[1] = 194; o[2] = 198; } else if (sp) { o[0] = 68; o[1] = 84; o[2] = 94; } else { o[0] = 58 * k; o[1] = 96 * k; o[2] = 118 * k; }
    o[3] = fr ? 1 : 0;
  }, 1.5),
  curtainLit: () => bake(256, [6, 14.4], (u, v, o) => {
    const x = u * 4, y = v * 4, ci = Math.floor(x), ri = Math.floor(y), fu = x - ci, fv = y - ri, on = hash(ci, ri, 64, 141) > .5 && fu > .05 && fu < .95 && fv > .22;
    const k = on ? .5 + .5 * fv : 0; o[0] = 255 * k; o[1] = 226 * k; o[2] = 170 * k;
  }, 0),
  noise: () => bake(256, 1, (u, v, o) => { o[0] = 255 * cl((fbm(u, v, 5, 5, 151) - .2) * 1.7); o[1] = 255 * cl((fbm(u, v, 9, 4, 157) - .2) * 1.7); o[2] = 255 * vn(u * 64, v * 64, 64, 159); o[3] = 0; }, 0),
  water: () => {
    const n = 512, ws = []; for (let i = 0; i < 34; i++) { const k = 2 + Math.floor(rnd() * 15), a = rnd() * 6.283; ws.push([Math.round(Math.cos(a) * k), Math.round(Math.sin(a) * k), rnd() * 6.283, 1 / (k + 2)]); }
    const H = new Float32Array(n * n);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let s = 0; for (const w of ws) s += w[3] * Math.sin((w[0] * x + w[1] * y) / n * 6.28318 + w[2]); H[y * n + x] = s; }
    const m = new Uint8ClampedArray(n * n * 4);
    for (let y = 0, i = 0; y < n; y++) for (let x = 0; x < n; x++, i++) {
      m[i * 4] = 127.5 + (H[y * n + (x + n - 1) % n] - H[y * n + (x + 1) % n]) * 560; m[i * 4 + 1] = 127.5 + (H[((y + n - 1) % n) * n + x] - H[((y + 1) % n) * n + x]) * 560; m[i * 4 + 2] = 255; m[i * 4 + 3] = 255;
    }
    return { map: tex(m, n, n, false) };
  }
};

// ---- alpha-cut foliage drawn on canvas, colour bled into the clear pixels so edges stay green
function leafTex(w, h, bleed, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true }); draw(g, w, h);
  const d = g.getImageData(0, 0, w, h).data, out = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4, j = ((h - 1 - y) * w + x) * 4, a = d[i + 3] / 255;
    for (let k = 0; k < 3; k++) out[j + k] = d[i + k] * a + bleed[k] * (1 - a);
    out[j + 3] = d[i + 3];
  }
  const t = tex(out, w, h, true); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.userData = { w, h };
  return t;
}
const rgb = (r, g, b, k = 1) => `rgb(${r * k | 0},${g * k | 0},${b * k | 0})`;
function leaf(g, x, y, a, l, w, col, rib) {
  g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = col; g.beginPath(); g.moveTo(0, 0);
  g.quadraticCurveTo(l * .35, -w, l, 0); g.quadraticCurveTo(l * .35, w, 0, 0); g.fill();
  if (rib) { g.strokeStyle = rib; g.lineWidth = Math.max(1, w * .1); g.beginPath(); g.moveTo(0, 0); g.lineTo(l * .92, 0); g.stroke(); }
  g.restore();
}
export const foliage = {
  frond: () => leafTex(256, 1024, [74, 104, 34], (g, w, h) => {
    const cx = w / 2;
    for (let i = 0; i < 92; i++) for (const s of [-1, 1]) {
      const t = (i + rnd() * .7) / 92, y = h * (.985 - t * .93), l = w * .5 * Math.pow(Math.sin(Math.PI * (t * .8 + .14)), .55) * rr(.86, 1), k = rr(.72, 1.18);
      const a = s > 0 ? -.72 - t * .45 : Math.PI + .72 + t * .45;
      leaf(g, cx, y, a + rr(-.07, .07), Math.min(l / Math.cos(.72 + t * .3), w * .74), 5.6 * (1 - t * .3), rgb(86 + t * 22, 118 + t * 12, 36, k), rgb(128, 146, 66, k));
    }
    g.fillStyle = rgb(150, 146, 74); g.beginPath(); g.moveTo(cx - 6, h); g.lineTo(cx + 6, h); g.lineTo(cx + 1, h * .04); g.lineTo(cx - 1, h * .04); g.fill();
  }),
  cluster: () => leafTex(512, 512, [62, 86, 28], (g, w) => {
    for (let i = 0; i < 210; i++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()) * w * .36, k = rr(.55, 1.25); leaf(g, w / 2 + Math.cos(a) * r, w / 2 + Math.sin(a) * r, a + rr(-.9, .9), rr(44, 78), rr(10, 17), rgb(80, 108, 34, k), rgb(134, 154, 66, k)); }
  }),
  hibiscus: () => leafTex(512, 512, [52, 88, 30], (g, w) => {
    for (let i = 0; i < 230; i++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()) * w * .38, k = rr(.55, 1.25); leaf(g, w / 2 + Math.cos(a) * r, w / 2 + Math.sin(a) * r, rnd() * 6.283, rr(32, 56), rr(13, 21), rgb(60, 104, 36, k), rgb(110, 146, 66, k)); }
    for (let i = 0; i < 9; i++) { const x = rr(.18, .82) * w, y = rr(.18, .82) * w; for (let p = 0; p < 5; p++) leaf(g, x, y, p * 1.257 + rnd() * .3, 30, 17, rgb(206, 34, 40, rr(.8, 1.1))); g.fillStyle = '#f3cf52'; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); }
  }),
  banana: () => leafTex(256, 512, [92, 134, 44], (g, w, h) => {
    g.fillStyle = '#6f9c38'; g.beginPath(); g.moveTo(w / 2, h); g.bezierCurveTo(-w * .12, h * .8, w * .02, h * .12, w / 2, 0); g.bezierCurveTo(w * .98, h * .12, w * 1.12, h * .8, w / 2, h); g.fill();
    g.globalCompositeOperation = 'source-atop';
    for (let i = 0; i < 120; i++) for (const s of [-1, 1]) { const y = i / 120 * h; g.strokeStyle = rnd() < .5 ? 'rgba(48,84,22,.42)' : 'rgba(170,196,92,.34)'; g.lineWidth = rr(1, 3.4); g.beginPath(); g.moveTo(w / 2, y + 20); g.lineTo(w / 2 + s * w / 2, y - 22); g.stroke(); }
    g.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 15; i++) { const s = rnd() < .5 ? -1 : 1, y = rr(.1, .85) * h, d = rr(.12, .4) * w; g.beginPath(); g.moveTo(w / 2 + s * d, y); g.lineTo(w / 2 + s * w, y - 60); g.lineTo(w / 2 + s * w, y - 60 + rr(8, 26)); g.fill(); }
    g.globalCompositeOperation = 'source-over'; g.fillStyle = '#c3cf86'; g.beginPath(); g.moveTo(w / 2 - 6, h); g.lineTo(w / 2 + 6, h); g.lineTo(w / 2, 6); g.fill();
  }),
  blades: () => leafTex(256, 256, [104, 132, 44], (g, w, h) => {
    for (let i = 0; i < 84; i++) { const q = rr(-1, 1), x = w / 2 + q * w * .2, l = rr(.3, .97) * h * (1 - Math.abs(q) * .35), b = q * w * .3 + rr(-14, 14), k = rr(.7, 1.25), c = rnd() < .16 ? [172, 156, 84] : [112, 142, 46];
      const gr = g.createLinearGradient(0, h, 0, h - l); gr.addColorStop(0, rgb(...c, k * .6)); gr.addColorStop(1, rgb(...c, k)); g.fillStyle = gr;
      g.beginPath(); g.moveTo(x - 2.6, h); g.quadraticCurveTo(x + b * .1, h - l * .6, x + b, h - l); g.quadraticCurveTo(x + b * .1 + 5, h - l * .5, x + 2.6, h); g.fill(); }
  }),
  soft: () => leafTex(128, 128, [0, 0, 0], (g, w) => {
    const d = g.createImageData(w, w);
    for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { const e = Math.min(x, w - 1 - x) / w, f = Math.min(y, w - 1 - y) / w; d.data[(y * w + x) * 4 + 3] = 255 * ss(0, .24, e) * ss(0, .24, f); }
    g.putImageData(d, 0, 0);
  }),
  glow: () => leafTex(128, 128, [255, 255, 255], (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.12, 'rgba(255,255,255,.6)'); r.addColorStop(.4, 'rgba(255,255,255,.13)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); })
};
