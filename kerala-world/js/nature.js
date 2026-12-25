// Land, water, sky and plants.
import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rnd, rr } from './tex.js';
import { M, X, U, HAZE, std } from './kit.js';

const cl = THREE.MathUtils.clamp, ss = THREE.MathUtils.smoothstep;
export const WATER_Y = -.7;
export const RAIL_Z = -132;
export const bankN = x => 98 + 1.2 * Math.sin(x * .05) + .7 * Math.sin(x * .13 + 1);
export const bankS = x => 168 + 1.8 * Math.sin(x * .043 + 2) + 1 * Math.sin(x * .11);

// The town is flat. Hills close it on the west, north and east, the backwater on the south.
export function groundY(x, z) {
  const n = bankN(x), s = bankS(x);
  if (z > n - 1) {
    if (z < 133) return -2.2 * ss(z, n - 1, n + 4);
    if (z < s + 3) return -2.2 + 2.6 * ss(z, s - 4, s + 1.5);
    return .4 - .75 * ss(z, s + 4.5, s + 7);
  }
  const ax = Math.abs(x), far = Math.max(ss(ax, 150, 270), ss(-z, 150, 290));
  if (ax < 150 && z > -121) return 0;
  const r = .55 * (1 - ss(Math.abs(z - RAIL_Z), 5, 10));
  return r + 26 * Math.pow(far, 1.25) * (.75 + .25 * Math.sin(x * .03 + z * .02)) * ss(Math.abs(z - RAIL_Z), 10, 34) * (1 - ss(z, 70, 96));
}

// what is painted on the ground (metres): soil = laterite, green = paddy
function splat(paint) {
  const n = 1024, c = document.createElement('canvas'); c.width = c.height = n;
  const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, n, n);
  g.scale(n / 400, n / 400); g.translate(200, 200); paint(g);
  const t = new THREE.CanvasTexture(c); t.flipY = false; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; return t;
}

export function terrain(paint) {
  const xs = [], zs = []; for (let x = -340; x <= 340; x += 5) xs.push(x);
  for (let z = -340; z < -146; z += 9) zs.push(z); for (let z = -146; z < -118; z += 1.8) zs.push(z); for (let z = -118; z < 92; z += 10) zs.push(z);
  for (let z = 92; z < 106; z += .8) zs.push(z); for (let z = 106; z < 160; z += 9) zs.push(z); for (let z = 160; z < 180; z += 1) zs.push(z); for (let z = 180; z <= 340; z += 12) zs.push(z);
  const p = [], ix = [], w = xs.length;
  zs.forEach((z, j) => xs.forEach((x, i) => { p.push(x, groundY(x, z), z); if (i && j) { const a = (j - 1) * w + i - 1; ix.push(a, a + w, a + 1, a + w, a + w + 1, a + 1); } }));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals();
  const m = std('ground', { roughness: .96 }, {
    vh: 'varying vec3 vW;\n', v: 'vW=(modelMatrix*vec4(position,1.)).xyz;',
    fh: 'varying vec3 vW; uniform sampler2D tSp,tG,tS,tSN,tNo; float kS;\n',
    u: { tSp: { value: splat(paint) }, tG: { value: X.grass.map }, tS: { value: X.soil.map }, tSN: { value: X.soil.normalMap }, tNo: { value: X.noise.map } },
    f: [['#include <map_fragment>', `
      vec4 sp=texture2D(tSp,vW.xz/400.+.5); vec3 n1=texture2D(tNo,vW.xz*.09).rgb; vec3 n2=texture2D(tNo,vW.xz*.013).rgb;
      vec3 gr=mix(texture2D(tG,vW.xz*.31).rgb,texture2D(tG,mat2(.8,.6,-.6,.8)*vW.xz*.127).rgb,.5)*mix(.7,1.4,n2.r)*mix(.8,1.2,n1.g)*vec3(1.18,1.08,.95); gr=mix(gr,gr*vec3(1.35,1.12,.7),smoothstep(.45,.9,n2.g)*.7);
      vec3 so=mix(texture2D(tS,vW.xz*.3).rgb,texture2D(tS,vW.zx*.083).rgb,.35)*mix(.82,1.16,n2.g);
      kS=smoothstep(.3,.72,sp.r+(n1.r-.5)*.62);
      float bank=smoothstep(-.12,-.55,vW.y)*step(92.,vW.z)*step(vW.z,175.); kS=max(kS,bank);
      vec3 pad=vec3(.115,.23,.028)*mix(.72,1.3,n1.r)*(.82+.18*sin(vW.z*9.+n1.g*3.)); pad=mix(pad,vec3(.24,.3,.05),smoothstep(.5,.95,n2.r)*.5);
      vec3 co=mix(mix(gr,so,kS),pad,smoothstep(.4,.6,sp.g));
      co*=mix(1.,.45,bank); co*=mix(1.,mix(.72,.5,kS),uWet); diffuseColor.rgb=co;`],
    ['#include <roughnessmap_fragment>', 'float roughnessFactor=mix(roughness,mix(.7,.22,kS*smoothstep(.42,.62,n1.r)),uWet);'],
    ['#include <normal_fragment_maps>', 'vec3 tn=texture2D(tSN,vW.xz*.3).xyz*2.-1.; normal=normalize(normal+mat3(viewMatrix)*vec3(tn.x,0.,tn.y)*(.35+.6*kS)*(1.-uWet*.6));']]
  });
  const e = new THREE.Mesh(g, m); e.receiveShadow = true; return e;
}

// arms: {E,N,W,S} lengths to the centre of each turning circle; h = half width; R = circle radius
export function roads(h, R, { E, N, W, S }) {
  const g = [], strip = (w, d, x, z) => { const q = new THREE.PlaneGeometry(w, d); q.rotateX(-Math.PI / 2); q.translate(x, 0, z); g.push(q); };
  strip(E + W, h * 2 + 3, (E - W) / 2, 0); strip(h * 2 + 3, N - h - 1.5, 0, -(N + h + 1.5) / 2); strip(h * 2 + 3, S - h - 1.5, 0, (S + h + 1.5) / 2);
  for (const [x, z] of [[E, 0], [-W, 0], [0, -N], [0, S]]) { const q = new THREE.CircleGeometry(R + 1.4, 28); q.rotateX(-Math.PI / 2); q.translate(x, .004, z); g.push(q); }
  const f = n => n.toFixed(2);
  const m = std('roads', { ...X.asphalt, roughness: .93, transparent: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }, {
    vh: 'varying vec3 vW;\n', v: 'vW=(modelMatrix*vec4(position,1.)).xyz;', fh: 'varying vec3 vW; uniform sampler2D tNo;\n', u: { tNo: { value: X.noise.map } },
    f: [['#include <map_fragment>', `
      vec2 r=vW.xz,a=abs(r); diffuseColor.rgb=texture2D(map,r*.25).rgb; vec3 n1=texture2D(tNo,r*.07).rgb; float n2=texture2D(tNo,r*.021).g;
      float al=max(a.x,a.y),ac=min(a.x,a.y),L=a.x>a.y?(r.x>0.?${f(E)}:${f(W)}):(r.y>0.?${f(S)}:${f(N)});
      float e=al<L?${f(h)}-ac:-9.; e=max(e,${f(R)}-length(vec2(al-L,ac)));
      if(max(a.x,a.y)<${f(h + 3.2)}) e=max(e,length(vec2(${f(h + 3.2)})-a)-3.2); // rounded corners
      float inb=a.x>a.y?sign(r.x)*r.y:-sign(r.y)*r.x, on=step(11.,al)*step(al,L-${f(R)});
      float ln=on*(step(fract(al/6.),.45)*smoothstep(.085,.065,ac)+smoothstep(.07,.05,abs(ac-${f(h - .35)}))*.8);
      ln=max(ln,step(10.7,al)*step(al,11.05)*step(0.15,inb)*step(inb,${f(h - .4)}));
      ln=max(ln,step(7.6,al)*step(al,10.1)*step(fract(ac+.25),.5)*step(ac,${f(h - .3)}));
      float patchy=smoothstep(.6,.64,n2); diffuseColor.rgb*=mix(.86,1.14,n1.r)*(1.-.26*patchy);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.66,.65,.6),clamp(ln,0.,1.)*smoothstep(.16,.5,n1.r+n1.b*.2)*.9);
      e+=(n1.r-.5)*.8; diffuseColor.rgb=mix(vec3(.21,.095,.045),diffuseColor.rgb,smoothstep(-.1,.7,e)); diffuseColor.a=smoothstep(-.15,.15,e); diffuseColor.rgb*=1.-.45*uWet;`],
    ['#include <roughnessmap_fragment>', 'float roughnessFactor=mix(roughness,mix(.46,.1,smoothstep(.52,.72,n1.g)),uWet);'],
    ['#include <normal_fragment_maps>', `
      #ifdef USE_NORMALMAP_TANGENTSPACE
        vec3 tn=texture2D(normalMap,vW.xz*.25).xyz*2.-1.; normal=normalize(normal+mat3(viewMatrix)*vec3(tn.x,0.,tn.y)*.5*(1.-uWet*smoothstep(.52,.72,n1.g)));
      #endif`]]
  });
  const o = new THREE.Mesh(mergeGeometries(g), m); o.position.y = .035; o.receiveShadow = true; o.renderOrder = 1; return o;
}

// plain water for low graphics: no mirror image, just sky colour and ripples
export function calmWater(sky) {
  const m = new THREE.ShaderMaterial({ uniforms: { ...U, tN: { value: X.water.map }, uZen: sky.u.uZen, uBody: { value: new THREE.Color() } }, vertexShader: 'varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: HAZE + `varying vec3 vW; uniform sampler2D tN; uniform vec3 uZen,uBody; void main(){ vec3 V=cameraPosition-vW; float d=length(V); V/=d; vec2 n=texture2D(tN,vW.xz*.06+uT*vec2(.012,.008)).xy+texture2D(tN,vW.xz*.023-uT*vec2(.004,.006)).xy-1.;
      vec3 N=normalize(vec3(n.x*.3,1.,n.y*.3)),R=reflect(-V,N); float F=.05+.95*pow(1.-max(dot(N,V),0.),3.6); vec3 c=mix(uBody*1.6,mix(haze(R),uZen,1.-exp(-max(R.y,0.)*3.)),clamp(F+.18,0.,1.));
      gl_FragColor=vec4(applyHaze(c,-V,d),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
  const e = new THREE.Mesh(new THREE.PlaneGeometry(680, 80), m); e.rotation.x = -Math.PI / 2; e.position.set(0, WATER_Y, 133); return e;
}

export function water(hideInMirror) {
  const shader = {
    name: 'Backwater', uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null } },
    vertexShader: `uniform mat4 textureMatrix; varying vec4 vR; varying vec3 vW; void main(){ vR=textureMatrix*vec4(position,1.); vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: HAZE + `uniform sampler2D tDiffuse,tN; uniform float uRip; uniform vec3 uBody,uSunC; varying vec4 vR; varying vec3 vW;
      void main(){ vec2 p=vW.xz; vec3 V=cameraPosition-vW; float d=length(V); V/=d;
        vec2 a=texture2D(tN,p*.11+uT*vec2(.016,.011)).xy,b=texture2D(tN,p*.031-uT*vec2(.004,.007)).xy,c=texture2D(tN,p*.31+uT*vec2(-.03,.024)).xy;
        vec2 n=(a+b*1.3+c*.6-1.45)*uRip; vec3 N=normalize(vec3(n.x*.42,1.,n.y*.42));
        vec4 r=vR; r.xy+=n*r.w*(.02+.07/(1.+d*.05)); vec3 refl=texture2DProj(tDiffuse,r).rgb;
        float F=.035+.965*pow(1.-max(dot(N,V),0.),4.2); vec3 col=mix(uBody,refl,clamp(F+.1,0.,1.)*.94);
        col+=uSunC*pow(max(dot(reflect(-V,normalize(vec3(n.x*.9,1.,n.y*.9))),uSun),0.),420.)*2.2;
        gl_FragColor=vec4(applyHaze(col,-V,d),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  };
  const w = new Reflector(new THREE.PlaneGeometry(680, 80), { textureWidth: 512, textureHeight: 320, clipBias: .02, multisample: 0, shader });
  w.rotation.x = -Math.PI / 2; w.position.set(0, WATER_Y, 133);
  const u = w.material.uniforms; Object.assign(u, U); u.tN = { value: X.water.map }; u.uRip = { value: 1 }; u.uBody = { value: new THREE.Color() }; u.uSunC = { value: new THREE.Color() };
  const mirror = w.onBeforeRender; let f = 0;
  w.onBeforeRender = (r, s, c) => { if (f++ % 2) return; const v = hideInMirror.map(o => o.visible); hideInMirror.forEach(o => o.visible = false); mirror.call(w, r, s, c); hideInMirror.forEach((o, i) => o.visible = v[i]); };
  return w;
}

// The sky is painted once per weather into a cube map, so rich clouds cost nothing per frame.
export function skyMaker(renderer) {
  const u = { uZen: { value: new THREE.Color() }, uSunC: { value: new THREE.Color() }, uCl: { value: new THREE.Color() }, uCd: { value: new THREE.Color() }, uCov: { value: .5 }, uAmt: { value: 1 }, uStar: { value: 0 }, uDisc: { value: 20 }, uSoft: { value: .28 }, ...U };
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: u, vertexShader: 'varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: HAZE + `
    varying vec3 vD; uniform vec3 uZen,uSunC,uCl,uCd; uniform float uCov,uAmt,uStar,uDisc,uSoft;
    float h(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
    float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
    float fb(vec2 p){ float a=.5,s=0.; for(int i=0;i<8;i++){ s+=a*n(p); p=mat2(1.6,1.2,-1.2,1.6)*p+7.3; a*=.5; } return s; }
    float cd(vec2 p){ float w=fb(p*.55+3.); return fb(p*.9+w*1.5); }
    void main(){ vec3 d=normalize(vD); float y=max(d.y,0.),sd=max(dot(d,uSun),0.);
      vec3 c=mix(haze(d),uZen,1.-exp(-y*4.6)); c+=uSunC*(pow(sd,5.)*.07+pow(sd,48.)*.22); c+=uSunC*smoothstep(.9996,.99985,sd)*uDisc;
      if(uStar>0.){ vec2 q=d.xz/(abs(d.y)+.3)*130.; float s=h(floor(q)); c+=vec3(.8,.9,1.)*smoothstep(.991,1.,s)*smoothstep(.26,.0,length(fract(q)-.5))*uStar*smoothstep(.05,.4,d.y); }
      if(d.y>0.){ vec2 p=d.xz/(d.y+.16)*1.25+vec2(4.1,1.7); float q=cd(p),den=smoothstep(uCov,uCov+uSoft,q),q2=cd(p+normalize(uSun.xz+1e-4)*.13);
        float lit=clamp(.55+(q-q2)*3.6-den*.22,0.,1.); vec3 k=mix(uCd,uCl,lit)+uSunC*pow(sd,9.)*.28*(1.-den*.55);
        c=mix(c,mix(k,haze(d),exp(-d.y*9.)*.8),den*smoothstep(.0,.13,d.y)*uAmt); }
      else c=mix(c,uFog*.42,smoothstep(0.,-.18,d.y));
      gl_FragColor=vec4(c,1.); }` });
  const scene = new THREE.Scene(); scene.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 24), m));
  const rt = new THREE.WebGLCubeRenderTarget(768, { type: THREE.HalfFloatType }), cam = new THREE.CubeCamera(.1, 50, rt), pm = new THREE.PMREMGenerator(renderer);
  let env;
  return { u, bake() { cam.update(renderer, scene); if (env) env.dispose(); const d = u.uDisc.value; env = pm.fromCubemap(rt.texture); u.uDisc.value = d; return { background: rt.texture, environment: env.texture }; } };
}

export function hills() {
  const g = new THREE.Group();
  [[560, 62, .30, 3], [760, 118, .2, 9], [980, 190, .11, 17]].forEach(([r, h, k, s]) => {
    const p = [], ix = [], n = 150;
    for (let i = 0; i <= n; i++) { const a = -Math.PI * 1.12 + i / n * Math.PI * 1.24, x = Math.cos(a) * r, z = Math.sin(a) * r; let y = 0; for (let o = 0; o < 6; o++) y += Math.abs(Math.sin(a * (3.1 + s * .2) * 2 ** o + s * o + 1)) / 1.75 ** o; const e = ss(i / n, 0, .16) * (1 - ss(i / n, .84, 1)); p.push(x, -8, z, x, -8 + h * (.25 + y * .42) * (.15 + .85 * e), z); if (i) { const b = i * 2; ix.push(b - 2, b - 1, b, b, b - 1, b + 1); } }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.setIndex(ix);
    const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...U, k: { value: k }, uL: { value: 1 } }, vertexShader: 'varying vec3 vW; void main(){ vW=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: HAZE + `varying vec3 vW; uniform float k,uL; void main(){ vec3 d=normalize(vW-cameraPosition); vec3 h=haze(d); float low=exp(-max(vW.y,0.)*.028); gl_FragColor=vec4(mix(mix(h,vec3(.05,.085,.06)*uL,k*2.2),h,low),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
    const e = new THREE.Mesh(q, m); e.userData.hill = m; g.add(e);
  });
  return g;
}

// ------------------------------------------------------------------ plants
class Geo {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.i = []; }
  v(p, n, u, v, k) { this.p.push(p.x, p.y, p.z); this.n.push(n.x, n.y, n.z); this.u.push(u, v); this.c.push(...k); return this.p.length / 3 - 1; }
  tube(rings, seg, col) { // rings [x,y,z,r]
    const b = this.p.length / 3; let len = 0;
    rings.forEach((r, i) => { if (i) len += Math.hypot(r[0] - rings[i - 1][0], r[1] - rings[i - 1][1], r[2] - rings[i - 1][2]); for (let j = 0; j <= seg; j++) { const a = j / seg * 6.28318, c = Math.cos(a), s = Math.sin(a); this.v({ x: r[0] + c * r[3], y: r[1], z: r[2] + s * r[3] }, { x: c, y: .05, z: s }, j / seg, len, col); if (i && j < seg) { const q = b + (i - 1) * (seg + 1) + j, w = q + seg + 1; this.i.push(q, w, q + 1, w, w + 1, q + 1); } } });
  }
  blob(x, y, z, r, col) { const s = new THREE.SphereGeometry(r, 5, 4), a = s.attributes, b = this.p.length / 3; for (let i = 0; i < a.position.count; i++) this.v({ x: a.position.getX(i) + x, y: a.position.getY(i) * 1.15 + y, z: a.position.getZ(i) + z }, { x: a.normal.getX(i), y: a.normal.getY(i), z: a.normal.getZ(i) }, a.uv.getX(i), a.uv.getY(i), col); for (const k of s.index.array) this.i.push(b + k); }
  // arched leaf with a V cross-section
  leaf(x, y, z, az, pitch, len, half, droop, segs, fold, col) {
    const ca = Math.cos(az), sa = Math.sin(az), tw = rr(-.35, .35); let r = .08, h = 0, a = pitch; const b = this.p.length / 3;
    for (let i = 0; i <= segs; i++) {
      const t = i / segs, nx = -Math.sin(a) * ca, ny = Math.cos(a), nz = -Math.sin(a) * sa;
      for (const s of [-1, 0, 1]) {
        const f = fold + tw * s, w = s * half * Math.cos(f), d = Math.abs(s) * half * Math.sin(f);
        const N = new THREE.Vector3(nx - sa * s * .55 * Math.sign(fold || 1), ny + .35, nz + ca * s * .55 * Math.sign(fold || 1)).normalize();
        this.v({ x: x + ca * r - sa * w - nx * d, y: y + h - ny * d, z: z + sa * r + ca * w - nz * d }, N, s * .5 + .5, t * .985 + .005, col.map(c => c * (.7 + .3 * Math.min(1, t * 2.5))));
      }
      if (i) for (let q = 0; q < 2; q++) { const k = b + (i - 1) * 3 + q; this.i.push(k, k + 1, k + 3, k + 1, k + 4, k + 3); }
      r += Math.cos(a) * len / segs; h += Math.sin(a) * len / segs; a -= droop / segs * (.45 + 1.1 * t);
    }
  }
  card(c, d, s, n, col) {
    const up = Math.abs(d.y) > .9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0), a = new THREE.Vector3().crossVectors(up, d).normalize(), b = new THREE.Vector3().crossVectors(d, a), r = rnd() * 6.28, A = a.clone().multiplyScalar(Math.cos(r)).addScaledVector(b, Math.sin(r)).multiplyScalar(s / 2), B = a.multiplyScalar(-Math.sin(r)).addScaledVector(b, Math.cos(r)).multiplyScalar(s / 2), k = this.p.length / 3;
    [[-1, -1, 0, 0], [1, -1, 1, 0], [1, 1, 1, 1], [-1, 1, 0, 1]].forEach(([p, q, u, v]) => this.v(c.clone().addScaledVector(A, p).addScaledVector(B, q), n, u, v, col)); this.i.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  done() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setIndex(this.i); return g; }
}

function palm(h, bend, nf, segs) {
  const t = new Geo(), f = new Geo(), rings = [];
  for (let i = 0; i <= 8; i++) { const k = i / 8; rings.push([bend * k * k, h * k - .15, bend * .12 * Math.sin(k * 3), .17 * (1 - .38 * k) + .13 * Math.pow(1 - k, 9) + (i === 8 ? .05 : 0)]); }
  t.tube(rings, 7, [1, 1, 1]); const top = rings[8], y = h - .2;
  for (let i = 0; i < 5; i++) { const a = i * 1.3, g = rnd(); t.blob(top[0] + Math.cos(a) * .27, y - .16 - (i % 3) * .13, top[2] + Math.sin(a) * .27, .125, g < .6 ? [.5, .72, .22] : [.95, .55, .16]); }
  for (let i = 0; i < nf; i++) { const k = i / nf, az = i * 2.39996 + rr(-.15, .15), p = 1.28 - k * 1.75; f.leaf(top[0], y + .1 - k * .12, top[2], az, p, rr(4, 4.9) * (k < .12 ? .72 : 1), .74, 1.05 + k * .35 + rr(-.1, .2), segs, .5 + k * .35, [1.08 - k * .16, 1.05 - k * .12, .95]); }
  for (let i = 0; i < 3; i++) f.leaf(top[0], y - .2, top[2], rnd() * 6.28, -1.05, 3.3, .5, .4, 4, 1.05, [1.7, .98, .75]);
  return [[t.done(), M.trunk], [f.done(), M.frond]];
}
function tree(h, R, cards, blobs) {
  const t = new Geo(), f = new Geo(); t.tube([[0, -.2, 0, .34], [.05, .5, 0, .24], [.12, h * .35, .06, .2], [.1, h * .62, .1, .13]], 7, [.72, .66, .6]);
  const bs = []; for (let i = 0; i < blobs; i++) { const a = i / blobs * 6.28 + rr(-.3, .3), q = i ? R * rr(.45, .75) : 0; const c = new THREE.Vector3(Math.cos(a) * q, h * rr(.6, .86) + (i ? 0 : h * .12), Math.sin(a) * q); bs.push([c, R * rr(.5, .72)]); t.tube([[.11, h * .34, .06, .13], [c.x * .5, h * .5, c.z * .5, .08], [c.x, c.y, c.z, .03]], 5, [.62, .58, .52]); }
  for (let i = 0; i < cards; i++) { const [c, r] = bs[i % blobs], d = new THREE.Vector3(rr(-1, 1), rr(-.55, 1), rr(-1, 1)).normalize(), n = d.clone(); n.y += .35; n.normalize(); const k = (.5 + .5 * (d.y * .5 + .5)) * rr(.82, 1.12); f.card(c.clone().addScaledVector(d, r * rr(.62, 1.05)), new THREE.Vector3(d.x + rr(-.7, .7), d.y + rr(-.5, .5), d.z + rr(-.7, .7)).normalize(), rr(1.25, 1.95) * (.5 + R * .15), n, [k, k, k * .95]); }
  return [[t.done(), M.trunk], [f.done(), M.cluster]];
}
function bush(mat, cards, s) { const f = new Geo(); for (let i = 0; i < cards; i++) { const d = new THREE.Vector3(rr(-1, 1), rr(0, 1), rr(-1, 1)).normalize(), k = .55 + .5 * d.y; f.card(new THREE.Vector3(d.x * .55 * s, .2 + d.y * .85 * s, d.z * .55 * s), d.clone().add(new THREE.Vector3(rr(-.5, .5), 0, rr(-.5, .5))).normalize(), rr(.75, 1.05) * s, new THREE.Vector3(d.x, d.y + .4, d.z).normalize(), [k, k, k]); } return [[f.done(), mat]]; }
function banana() { const t = new Geo(), f = new Geo(); t.tube([[0, -.1, 0, .17], [.02, .9, 0, .13], [.05, 1.9, .02, .09]], 8, [.86, 1.05, .52]); for (let i = 0; i < 9; i++) f.leaf(.05, 1.75, .02, i * 2.4 + rr(-.2, .2), 1.25 - i * .13, rr(1.7, 2.4), .36, 1.15 + i * .08, 6, -.3, i > 7 ? [1.3, 1, .6] : [1, 1, 1]);
  // the bunch: a bent stalk, tiers of fruit and the purple flower at the end
  t.tube([[.08, 1.8, .02, .035], [.3, 1.92, .1, .032], [.46, 1.7, .16, .028], [.48, 1.0, .17, .018]], 4, [1.1, 1.3, .6]);
  for (let r = 0; r < 5; r++) for (let i = 0; i < 8; i++) { const a = i * .785 + r * .4, y = 1.62 - r * .115, c = Math.cos(a), s = Math.sin(a), q = r < 2 ? [2.6, 2.0, .35] : [1.7, 2.0, .5]; t.tube([[.47 + c * .03, y, .165 + s * .03, .02], [.47 + c * .1, y + .01, .165 + s * .1, .028], [.47 + c * .125, y + .09, .165 + s * .125, .008]], 4, q); }
  t.tube([[.48, 1.02, .17, .01], [.48, .95, .17, .06], [.48, .86, .17, .055], [.48, .76, .17, .004]], 6, [1.5, .35, .7]); return [[t.done(), M.trunk], [f.done(), M.banana]]; }
function tuft() { const f = new Geo(); for (let i = 0; i < 3; i++) { const a = i * 1.05, d = new THREE.Vector3(Math.cos(a), 0, Math.sin(a)), k = f.p.length / 3, N = { x: d.z * .2, y: .97, z: -d.x * .2 }; [[-.5, 0, 0, 0, .7], [.5, 0, 1, 0, .7], [.5, .8, 1, 1, 1.15], [-.5, .8, 0, 1, 1.15]].forEach(([s, y, u, v, c]) => f.v({ x: d.x * s, y, z: d.z * s }, N, u, v, [c, c, c])); f.i.push(k, k + 1, k + 2, k, k + 2, k + 3); } return [[f.done(), M.blades]]; }
function pads() { const f = new Geo(); for (let i = 0; i < 5; i++) f.card(new THREE.Vector3(rr(-.8, .8), .05 + i * .02, rr(-.8, .8)), new THREE.Vector3(rr(-.12, .12), 1, rr(-.12, .12)).normalize(), rr(.9, 1.4), new THREE.Vector3(0, 1, 0), [1.15, 1.35, .85]); return [[f.done(), M.cluster]]; }

export const plants = () => ({
  palmA: palm(11, .9, 17, 5), palmB: palm(9.2, 3.2, 16, 5), palmFar: palm(12.5, 1.2, 12, 3),
  treeA: tree(9, 3.6, 130, 6), treeB: tree(7, 3, 100, 5), treeFar: tree(11, 5, 60, 5),
  banana: banana(), hib: bush(M.hibiscus, 34, 1), shrub: bush(M.cluster, 34, 1.1), tuft: tuft(), pads: pads()
});

// list: [x,y,z,ry,scale,tiltX?] -> instanced meshes split in cells so off-screen parts are skipped
export function scatter(parts, list, { cell = 90, cast = true, vary = .16 } = {}) {
  const g = new THREE.Group(), cells = new Map(), d = new THREE.Object3D(), c = new THREE.Color();
  for (const e of list) { const k = Math.floor(e[0] / cell) + ',' + Math.floor(e[2] / cell); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(e); }
  for (const l of cells.values()) {
    const tone = l.map(() => [rr(1 - vary, 1 + vary * .6), rr(1 - vary * .6, 1 + vary * .5)]);
    for (const [geo, mat] of parts) {
      const m = new THREE.InstancedMesh(geo, mat, l.length);
      l.forEach((e, i) => { d.position.set(e[0], e[1], e[2]); d.rotation.set(e[5] || 0, e[3], 0); d.scale.setScalar(e[4]); d.updateMatrix(); m.setMatrixAt(i, d.matrix); m.setColorAt(i, c.setRGB(tone[i][0], tone[i][1], tone[i][0] * .95)); });
      m.castShadow = cast; m.receiveShadow = true; m.computeBoundingSphere(); g.add(m);
    }
  }
  return g;
}
export { cl };
