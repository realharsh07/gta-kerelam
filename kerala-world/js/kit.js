// Shared materials (with one common haze model) and a small modelling kit that merges parts per material.
import * as THREE from 'three';
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { recipes, foliage } from './tex.js';

export const M = {}, X = {};
// glow colour of windows, lamps, head/tail lights and the police beacon, shared by every merged model
const GLOW = ['', 'win', 'lamp', 'head', 'tail', 'red', 'blue'], EM = { value: GLOW.map(() => new THREE.Vector3()) };
export const glow = (n, i) => { const c = M[n].emissive; EM.value[GLOW.indexOf(n)].set(c.r * i, c.g * i, c.b * i); };
export const U = { uT: { value: 0 }, uDen: { value: .003 }, uWet: { value: 0 }, uSun: { value: new THREE.Vector3(0, 1, 0) }, uFog: { value: new THREE.Color() }, uSunFog: { value: new THREE.Color() } };
export const HAZE = `
uniform float uT,uDen,uWet; uniform vec3 uSun,uFog,uSunFog;
vec3 haze(vec3 d){ return mix(uFog,uSunFog,pow(max(dot(d,uSun),0.),6.)*.75); }
vec3 applyHaze(vec3 c, vec3 d, float dist){ float f=1.-exp(-pow(uDen*dist,1.35)); return mix(c,haze(d),f); }
`;

// p: {vh,v} vertex head/body, {fh} fragment head, {f:[[find,replace]]}, {u} extra uniforms
export function std(name, opts, p = {}) {
  const m = new THREE.MeshStandardMaterial(opts);
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, p.u || {});
    s.vertexShader = 'uniform float uT;\n' + (p.vh || '') + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (p.v || ''));
    let f = HAZE + (p.fh || '') + s.fragmentShader;
    for (const [a, b] of p.f || []) f = f.replace(a, b);
    s.fragmentShader = f.replace('#include <opaque_fragment>', `#include <opaque_fragment>
      gl_FragColor.rgb=applyHaze(gl_FragColor.rgb, normalize((vec4(-vViewPosition,0.)*viewMatrix).xyz), length(vViewPosition));`).replace('#include <fog_fragment>', '');
  };
  m.customProgramCacheKey = () => name;
  return m;
}

const LEAF_LIGHT = ['#include <lights_fragment_begin>', `#include <lights_fragment_begin>
  reflectedLight.directDiffuse += directLight.color*diffuseColor.rgb*vec3(.34,.42,.12)*saturate(dot(-geometryNormal,directLight.direction));`];
const leafAlpha = (w, h) => ['#include <alphatest_fragment>', `
  { vec2 q=vMapUv*vec2(${w}.,${h}.); vec2 a=dFdx(q),b=dFdy(q); float lod=max(0.,.5*log2(max(dot(a,a),dot(b,b)))); diffuseColor.a*=1.+lod*.32; }
  #include <alphatest_fragment>`];

export async function makeMaterials(tick) {
  const names = Object.keys(recipes);
  for (let i = 0; i < names.length; i++) { X[names[i]] = recipes[names[i]](); await tick(i / names.length * .5); }
  for (const n in foliage) X[n] = foliage[n]();
  await tick(.55);
  const vc = { vertexColors: true }, ds = { side: THREE.DoubleSide };
  const t = (n, o) => std('tx', { ...vc, ...X[n], ...o });
  M.plaster = t('plaster', { roughness: .92 }); M.plasterHi = t('plasterHi', { roughness: .92 });
  M.tile = t('tile', { roughness: .84 }); M.slate = t('slate', { roughness: .7 }); M.laterite = t('laterite', { roughness: .96 });
  M.thatch = t('thatch', { roughness: .95, ...ds }); M.wood = t('wood', { roughness: .74, ...ds });
  M.tin = t('tin', { roughness: .55, metalness: .35, ...ds }); M.ballast = t('ballast', { roughness: .95 });
  M.paver = t('paver', { roughness: .85 }); M.stone = t('stone', { roughness: .8 });
  M.bark = t('bark', { roughness: .95 }); M.asphalt = t('asphalt', { roughness: .95 });
  M.curtain = std('cur', { ...vc, ...X.curtain, roughness: .1, metalness: .72, emissive: 0xffffff, emissiveMap: X.curtainLit.map, emissiveIntensity: 0 });
  M.paint = std('pl', { ...vc, roughness: .28, metalness: .12, ...ds }); M.matte = std('pl', { ...vc, roughness: .88, ...ds });
  M.cloth = std('pl', { ...vc, roughness: .95, ...ds }); M.skin = std('pl', { ...vc, roughness: .6 });
  M.metal = std('pl', { ...vc, roughness: .38, metalness: .9, color: 0xc4c7ca }); M.dark = std('pl', { ...vc, color: 0x17181a, roughness: .72 });
  M.glass = std('pl', { ...vc, color: 0x54666c, roughness: .05, metalness: .92, ...ds });
  M.rail = std('pl', { ...vc, color: 0xa9c4c4, roughness: .04, metalness: .3, transparent: true, opacity: .3, depthWrite: false, ...ds }); M.rail.userData.nocast = true;
  M.win = std('em', { ...vc, color: 0x5f7177, roughness: .06, metalness: .9, emissive: 0xffb566, emissiveIntensity: 0 });
  M.lamp = std('em', { ...vc, color: 0xfff3da, roughness: .4, emissive: 0xffd9a0, emissiveIntensity: .2 });
  M.head = std('em', { ...vc, color: 0xf4f6f8, roughness: .12, metalness: .3, emissive: 0xfff2d4, emissiveIntensity: .25 });
  M.tail = std('em', { ...vc, color: 0x8c1210, roughness: .25, emissive: 0xff1a10, emissiveIntensity: .25 });
  M.red = std('em', { ...vc, color: 0xa01616, roughness: .2, emissive: 0xff1020, emissiveIntensity: .3 });
  M.blue = std('em', { ...vc, color: 0x1430a0, roughness: .2, emissive: 0x1850ff, emissiveIntensity: .3 });
  M.body = std('pl', { ...vc, roughness: .78 });
  for (const [n, c] of [['sigR', 0xff0a06], ['sigY', 0xffb000], ['sigG', 0x18e060]]) { M[n] = std('em', { ...vc, color: c, emissive: c, emissiveIntensity: n === 'sigR' ? 1.15 : 1.7 }); M[n + '0'] = std('pl', { ...vc, color: new THREE.Color(c).multiplyScalar(.09), roughness: .5 }); }
  M.pool = std('pl', { ...vc, color: 0x2fa7b8, roughness: .04, metalness: .25 });
  // all plain-coloured parts of a model are drawn together: roughness, metalness and glow travel with the vertices
  M.multi = std('multi', { ...vc, ...ds }, { vh: 'attribute vec3 rme; varying vec3 vR;\n', v: 'vR=rme;', fh: 'varying vec3 vR; uniform vec3 uE[7];\n', u: { uE: EM }, f: [['#include <roughnessmap_fragment>', 'float roughnessFactor=vR.x;'], ['#include <metalnessmap_fragment>', 'float metalnessFactor=vR.y;'], ['#include <emissivemap_fragment>', 'totalEmissiveRadiance=uE[int(vR.z+.5)];']] });
  for (const n of ['paint', 'matte', 'cloth', 'skin', 'metal', 'dark', 'glass', 'pool', 'win', 'lamp', 'head', 'tail', 'red', 'blue']) M[n].userData.flat = [M[n].roughness, M[n].metalness, Math.max(0, GLOW.indexOf(n))];
  M.ao = new THREE.MeshBasicMaterial({ map: X.soft, color: 0, transparent: true, opacity: .62, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  M.ao.userData.nocast = true;
  const lf = (n, sway) => std('lf' + n, { ...vc, map: X[n], alphaTest: .42, alphaToCoverage: true, roughness: .62, ...ds }, {
    v: sway, f: [LEAF_LIGHT, leafAlpha(X[n].userData.w, X[n].userData.h)]
  });
  const palmSway = `
  #ifdef USE_INSTANCING
    { float ph=uT*.8+instanceMatrix[3].x*.21+instanceMatrix[3].z*.13; float k=pow(max(position.y,0.)*.09,2.);
      transformed.x+=sin(ph)*k*.16; transformed.z+=cos(ph*.83)*k*.12;`;
  M.trunk = std('trunk', { ...vc, ...X.bark, roughness: .95 }, { v: palmSway + '}\n#endif' });
  M.frond = lf('frond', palmSway + ' float r=uv.y*uv.y; transformed.y+=sin(uT*2.1+position.x*1.7+position.z*2.3+ph)*r*.1; }\n#endif');
  const sway = `
  #ifdef USE_INSTANCING
    transformed.xz+=vec2(sin(uT*1.6+instanceMatrix[3].x+position.y*2.),cos(uT*1.3+instanceMatrix[3].z))*max(position.y,0.)*.028;
  #endif`;
  M.cluster = lf('cluster', sway); M.hibiscus = lf('hibiscus', sway); M.banana = lf('banana', sway); M.blades = lf('blades', sway);
}

// Rooms have their own simple light: warm from above, no sun, no sky. Cheaper than the outdoor materials.
export const ROOM = { uKey: { value: new THREE.Vector3(1, .95, .87) }, uDay: { value: new THREE.Vector3(.8, .9, 1) }, uEx: { value: 1 } };
const rooms = new Map();
function roomOf(m) {
  if (rooms.has(m)) return rooms.get(m); const map = m?.map;
  const r = new THREE.ShaderMaterial({ vertexColors: true, side: THREE.DoubleSide, uniforms: { ...ROOM, uC: { value: m ? m.color : new THREE.Color(1, 1, 1) }, tM: { value: map || null } }, defines: map ? { MAP: '' } : { FLAT: '' },
    vertexShader: `varying vec3 vN,vC,vP; varying vec2 vU; varying float vK;
      #ifdef FLAT
        attribute vec3 rme;
      #endif
      void main(){ vC=color; vN=mat3(modelMatrix)*normal; vU=vec2(0.); vK=0.;
      #ifdef MAP
        vU=uv;
      #else
        vK=rme.z;
      #endif
      vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform vec3 uKey,uDay,uC; uniform float uEx; uniform sampler2D tM; varying vec3 vN,vC,vP; varying vec2 vU; varying float vK;
      void main(){ vec3 c=vC*uC; vec3 N=normalize(vN); vec3 V=normalize(cameraPosition-vP); if(dot(N,V)<0.) N=-N;
      #ifdef MAP
        c*=texture2D(tM,vU).rgb*1.35;
      #endif
      float l=.66+.2*N.y+.16*dot(N,vec3(.52,0.,.85))+.05*dot(N,vec3(-.8,0.,.6)); l=max(l,.6-.1*N.y); vec3 o=c*l*uKey*1.05+pow(max(dot(reflect(-V,N),vec3(.2,.95,.2)),0.),24.)*.06*uKey;
      if(vK>.5&&vK<1.5) o=uDay*(1.02-.12*abs(N.y)); else if(vK>1.5&&vK<2.5) o=vec3(1.25,1.15,1.);
      gl_FragColor=vec4(o/uEx,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` });
  rooms.set(m, r); return r;
}

// ---------------------------------------------------------------- modelling kit
const WHITE = new THREE.Color(1, 1, 1), E = new THREE.Euler(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3();
const mat4 = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), S.set(sx, sy, sz));
export const tint = (m, c) => ({ m, c: new THREE.Color(c) });
export const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const KEEP = new Set(['position', 'normal', 'uv', 'color']);

export function kit() {
  const parts = new Map(), extra = [], st = [new THREE.Matrix4()];
  const o = {
    push(x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) { st.push(st.at(-1).clone().multiply(mat4(x, y, z, rx, ry, rz))); return o; },
    pop() { st.pop(); return o; },
    add(mt, geo, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
      const m = mt.m || mt, c = mt.c || WHITE, g = geo.index ? geo.toNonIndexed() : geo.clone();
      g.applyMatrix4(st.at(-1).clone().multiply(mat4(x, y, z, rx, ry, rz, sx, sy, sz)));
      for (const k in g.attributes) if (!KEEP.has(k)) g.deleteAttribute(k);
      const n = g.attributes.position.count;
      if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
      if (!g.attributes.color) { const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); }
      if (!parts.has(m)) parts.set(m, []); parts.get(m).push(g); return o;
    },
    // y is the underside; UVs run in metres so textures keep their real size
    box(mt, w, h, d, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) {
      if (mt.m === M.plaster && (y > 1.6 || h > 5.5)) mt = { m: M.plasterHi, c: mt.c }; // no soil splash high up
      const g = new THREE.BoxGeometry(w, h, d), u = g.attributes.uv, s = [[d, h, 1], [d, h, 1], [w, d, 0], [w, d, 0], [w, h, 1], [w, h, 1]];
      for (let f = 0; f < 6; f++) for (let i = f * 4; i < f * 4 + 4; i++) u.setXY(i, u.getX(i) * s[f][0], u.getY(i) * s[f][1] + (s[f][2] ? y : 0));
      return o.add(mt, g, x, y + h / 2, z, rx, ry, rz);
    },
    cyl(mt, r1, r2, h, x = 0, y = 0, z = 0, seg = 14, rx = 0, rz = 0) {
      const g = new THREE.CylinderGeometry(r1, r2, h, seg), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 6.283 * r2, u.getY(i) * h);
      return o.add(mt, g, x, y + h / 2, z, rx, 0, rz);
    },
    rod(mt, a, b, r, r2 = r, seg = 6) {
      const d = b.clone().sub(a), L = d.length(), g = new THREE.CylinderGeometry(r2, r, L, seg);
      g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(v3(0, 1, 0), d.normalize()));
      const c = a.clone().add(b).multiplyScalar(.5); return o.add(mt, g, c.x, c.y, c.z);
    },
    ball(mt, r, x, y, z, sx = 1, sy = 1, sz = 1, seg = 12) { return o.add(mt, new THREE.SphereGeometry(r, seg, Math.ceil(seg * .7)), x, y, z, 0, 0, 0, sx, sy, sz); },
    // a,b,c,d counter-clockwise; uv in metres along ab / ad
    quad(mt, a, b, c, d) {
      const w = a.distanceTo(b), h = a.distanceTo(d), g = new THREE.BufferGeometry(), p = [a, b, c, a, c, d];
      const ax = b.clone().sub(a).normalize(), nn = ax.clone().cross(d.clone().sub(a)).normalize(), ay = nn.clone().cross(ax);
      g.setAttribute('position', new THREE.Float32BufferAttribute(p.flatMap(q => [q.x, q.y, q.z]), 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(p.flatMap(q => { const e = q.clone().sub(a); return [e.dot(ax), e.dot(ay)]; }), 2));
      g.computeVertexNormals(); return w && h ? o.add(mt, g) : o;
    },
    // rings: [y, rx, rz, cx, cz] stacked up the y axis
    loft(mt, rings, seg = 12, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
      const p = [], uv = [], ix = [];
      rings.forEach((r, i) => { for (let j = 0; j <= seg; j++) { const a = j / seg * 6.28318; p.push((r[3] || 0) + Math.cos(a) * r[1], r[0], (r[4] || 0) + Math.sin(a) * (r[2] ?? r[1])); uv.push(j / seg, r[0]); } if (i) for (let j = 0; j < seg; j++) { const a = (i - 1) * (seg + 1) + j, b = a + seg + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); } });
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
      return o.add(mt, g, x, y, z, rx, ry, rz);
    },
    // side profile in x/y, extruded across z
    prof(mt, shape, width, b = .05, x = 0, y = 0, z = 0) {
      const s = Array.isArray(shape) ? new THREE.Shape(shape.map(p => new THREE.Vector2(p[0], p[1]))) : shape;
      let g = new THREE.ExtrudeGeometry(s, { depth: Math.max(.001, width - 2 * b), bevelEnabled: b > 0, bevelSize: b, bevelOffset: -b, bevelThickness: b, bevelSegments: 3, curveSegments: 9 });
      g.translate(0, 0, -(width - 2 * b) / 2); g = toCreasedNormals(g, .62); return o.add(mt, g, x, y, z);
    },
    ao(w, d, x = 0, z = 0, grow = 1.2, y = .03) { return o.add(M.ao, new THREE.PlaneGeometry(w + grow * 2, d + grow * 2), x, y, z, -Math.PI / 2); },
    mesh(m, x = 0, y = 0, z = 0, ry = 0) { m.applyMatrix4(st.at(-1).clone().multiply(mat4(x, y, z, 0, ry, 0))); extra.push(m); return o; },
    // everything as one geometry, for skinned people
    geo() { return mergeGeometries([...parts.values()].flat()); },
    build(room) {
      const g = new THREE.Group(), fl = [];
      for (const [m, gs] of parts) {
        const f = m.userData.flat;
        if (f) { for (const q of gs) { const c = q.attributes.color.array, a = new Float32Array(c.length); for (let i = 0; i < c.length; i += 3) { c[i] *= m.color.r; c[i + 1] *= m.color.g; c[i + 2] *= m.color.b; a[i] = f[0]; a[i + 1] = f[1]; a[i + 2] = f[2]; } q.setAttribute('rme', new THREE.BufferAttribute(a, 3)); q.deleteAttribute('uv'); fl.push(q); } continue; }
        const e = new THREE.Mesh(mergeGeometries(gs), room && !m.transparent ? roomOf(m) : m); e.castShadow = !m.userData.nocast; e.receiveShadow = !m.userData.nocast; if (m === M.ao) e.renderOrder = 2; g.add(e); }
      if (fl.length) { const e = new THREE.Mesh(mergeGeometries(fl), room ? roomOf(null) : M.multi); e.castShadow = e.receiveShadow = true; g.add(e); }
      extra.forEach(e => g.add(e)); return g;
    }
  };
  return o;
}

// body outline with wheel arches cut in
export function bodyShape(x0, x1, yb, wheels, r, top) {
  const s = new THREE.Shape(); s.moveTo(x0, yb);
  for (const w of wheels) { s.lineTo(w - r, yb); s.absarc(w, yb, r, Math.PI, 0, true); }
  s.lineTo(x1, yb); top.forEach(p => s.lineTo(p[0], p[1])); s.closePath(); return s;
}

const FONT = '"Baloo Chettan 2","Nirmala UI","Noto Sans Malayalam",sans-serif';
export function sign(w, h, bg, lines, { border, glow } = {}) {
  const px = 512, c = document.createElement('canvas'); c.width = px; c.height = Math.max(32, Math.round(px * h / w));
  const g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height);
  if (border) { g.strokeStyle = border; g.lineWidth = 8; g.strokeRect(9, 9, c.width - 18, c.height - 18); }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const [t, y, size, col] of lines) { let s = size * c.height; g.fillStyle = col; g.font = `700 ${s}px ${FONT}`; const m = g.measureText(t).width; if (m > c.width * .9) { s *= c.width * .9 / m; g.font = `700 ${s}px ${FONT}`; } g.fillText(t, c.width / 2, y * c.height); }
  g.globalAlpha = .1; for (let i = 0; i < 60; i++) { g.fillStyle = i % 2 ? '#3a2a18' : '#fff'; g.fillRect(Math.random() * px, Math.random() * c.height, Math.random() * 50, 2); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = std('sign', { map: t, roughness: .55, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0 }); m.userData.sign = glow ? .5 : .12; signs.push(m);
  const e = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); e.receiveShadow = true; e.userData.small = w * h < 1.1; return e;
}
export const signs = [];
