// La ciudad quieta: calles, cerros, casas y edificios. Todo es código, sin modelos ni imágenes.
import * as THREE from 'three';

export const Q = Math.SQRT2;
export const COL = {
  brick: '#b8532e', brick2: '#9d4427', brick3: '#c96c41', concrete: '#ece4d3', roof: '#b3ab9a', asphalt: '#46514f',
  walk: '#ddd6c4', grass: '#9fc865', tree: '#2f6f45', tree2: '#4d8f48', tree3: '#6da24a', trunk: '#6a4a33', tile: '#c9673d',
  white: '#fbf7ee', glass: '#2e4a55', wood: '#7a4527', taxi: '#ffc400', dark: '#22302d', red: '#d8432f', blue: '#2b6f94',
};
let sd = 11;
export const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
const pick = a => a[Math.floor(rnd() * a.length)];

// Junta muchas piezas en una sola malla. tipo: 0 liso, 1 ladrillo, 2 teja, 3 ventana, 4 pasto, 5 luz de noche, 6 se deja ver de noche, 7 camisa a cuadros, 8 como 6 pero suave
export class Kit {
  constructor() { this.P = []; this.N = []; this.C = []; this.F = []; this.m = new THREE.Matrix4(); }
  at(x = 0, y = 0, z = 0, ry = 0) { this.m.makeRotationY(ry).setPosition(x, y, z); return this; }
  geo(g, color, kind = 0, seed = 0, local) {
    g = g.index ? g.toNonIndexed() : g.clone();
    const raw = typeof color === 'function' && g.attributes.position.array.slice(); // color según el punto: (x, y, z) => THREE.Color
    if (local) g.applyMatrix4(local);
    g.applyMatrix4(this.m);
    const p = g.attributes.position.array, n = g.attributes.normal.array, one = raw ? null : new THREE.Color(color);
    for (let i = 0; i < p.length; i += 3) {
      const c = one || color(raw[i], raw[i + 1], raw[i + 2]);
      this.P.push(p[i], p[i + 1], p[i + 2]); this.N.push(n[i], n[i + 1], n[i + 2]);
      this.C.push(c.r, c.g, c.b); this.F.push(kind, seed, 0, 0);
    }
    return this;
  }
  box(x, y, z, w, h, d, color, kind = 0, seed = 0) {
    return this.geo(new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z), color, kind, seed);
  }
  cyl(x, y, z, r, h, color, r2 = r, n = 18, kind = 0) {
    return this.geo(new THREE.CylinderGeometry(r2, r, h, n).translate(x, y + h / 2, z), color, kind);
  }
  ball(x, y, z, r, color, sy = 1) {
    return this.geo(new THREE.IcosahedronGeometry(r, 3), color, 0, 0, new THREE.Matrix4().makeScale(1, sy, 1).setPosition(x, y, z));
  }
  face(pts, color, kind = 0, seed = 0) {           // cara de 3 o 4 puntos, en sentido antihorario
    const v = pts.map(p => new THREE.Vector3(...p).applyMatrix4(this.m)), c = new THREE.Color(color);
    const n = v[1].clone().sub(v[0]).cross(v[2].clone().sub(v[0])).normalize();
    const uv = [[0, 0], [1, 0], [1, 1], [0, 1]];
    for (const t of pts.length === 4 ? [[0, 1, 2], [0, 2, 3]] : [[0, 1, 2]]) for (const i of t) {
      this.P.push(v[i].x, v[i].y, v[i].z); this.N.push(n.x, n.y, n.z); this.C.push(c.r, c.g, c.b); this.F.push(kind, seed, ...uv[i]);
    }
    return this;
  }
  win(f, a, y, off, w, h, color = COL.glass, kind = 3) { // ventana en la cara z (a = x) o x (a = z)
    const s = rnd(), o = off + .012;
    return f === 'z'
      ? this.face([[a - w / 2, y, o], [a + w / 2, y, o], [a + w / 2, y + h, o], [a - w / 2, y + h, o]], color, kind, s)
      : this.face([[o, y, a + w / 2], [o, y, a - w / 2], [o, y + h, a - w / 2], [o, y + h, a + w / 2]], color, kind, s);
  }
  hip(x, y, z, w, d, h, color = COL.tile) {         // techo a cuatro aguas
    const W = w / 2, D = d / 2, r = Math.max(0, W - D), q = Math.max(0, D - W);
    const a = [x - W, y, z - D], b = [x + W, y, z - D], c = [x + W, y, z + D], e = [x - W, y, z + D];
    const p1 = [x - r, y + h, z - q], p2 = [x + r, y + h, z + q];
    if (r >= q) { this.face([e, c, p2, p1], color, 2); this.face([c, b, p2], color, 2); this.face([b, a, p1, p2], color, 2); this.face([a, e, p1], color, 2); }
    else { this.face([e, c, p2], color, 2); this.face([c, b, p1, p2], color, 2); this.face([b, a, p1], color, 2); this.face([a, e, p2, p1], color, 2); }
    return this;
  }
  build() {
    const g = new THREE.BufferGeometry(), f = (a, n) => new THREE.Float32BufferAttribute(a, n);
    g.setAttribute('position', f(this.P, 3)); g.setAttribute('normal', f(this.N, 3));
    g.setAttribute('color', f(this.C, 3)); g.setAttribute('fx', f(this.F, 4));
    return g;
  }
}

export const uni = { uNight: { value: 0 }, uLit: { value: 0 } };
export function cityMaterial(extra = {}) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, ...extra });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, uni);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec4 fx; varying vec4 vFx; varying vec3 vOP; varying vec3 vON; varying vec3 vWP; varying vec3 vWN;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      vFx = fx; vOP = position; vON = normal; vec4 q4 = vec4(transformed, 1.); vec3 qn = objectNormal;
      #ifdef USE_INSTANCING
        q4 = instanceMatrix * q4; qn = mat3(instanceMatrix) * qn;
      #endif
      vWP = (modelMatrix * q4).xyz; vWN = normalize(mat3(modelMatrix) * qn);`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec4 vFx; varying vec3 vOP; varying vec3 vON; varying vec3 vWP; varying vec3 vWN; uniform float uNight, uLit; vec3 glow;
      float h1(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
        return mix(mix(h1(i),h1(i+vec2(1,0)),f.x), mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x), f.y); }
      float ln(float x, float w){ float d = abs(fract(x - .5) - .5), a = fwidth(x); return 1. - smoothstep(w, w + a * 1.2, d); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      glow = vec3(0.); int k = int(vFx.x + .5); vec3 an = abs(vWN); float side = an.x > an.z ? vWP.z : vWP.x;
      if (k == 1 && an.y < .5) {
        float r = vWP.y / .15, row = floor(r), b = side / .44 + .5 * mod(row, 2.);
        float fade = 1. - smoothstep(.25, .7, fwidth(r));
        diffuseColor.rgb *= 1. + (h1(vec2(row, floor(b))) - .5) * .26 * fade;
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.32 + .05, max(ln(r, .06), ln(b, .025)) * .5 * fade);
      } else if (k == 2) {
        float t = side / .2; float fade = 1. - smoothstep(.3, .8, fwidth(t));
        float sl = (an.x > an.z ? vWP.x : vWP.z) / .34;
        diffuseColor.rgb *= 1. + (sin(t * 6.2832) * .17 - ln(sl, .05) * .16 + (h1(floor(vec2(t, sl))) - .5) * .12) * fade;
      } else if (k == 3) {
        vec2 p = vFx.zw, w = fwidth(p) * 1.2; float s = vFx.y;
        float fr = 1. - smoothstep(.08, .08 + w.x, min(p.x, 1. - p.x)) * smoothstep(.06, .06 + w.y, min(p.y, 1. - p.y)) * smoothstep(.02, .02 + w.x, abs(p.x - .5));
        vec3 gl = mix(diffuseColor.rgb, vec3(.42, .62, .68), .15 + .5 * p.y * (.5 + .5 * s)) * (1. - .45 * smoothstep(.74, .8, p.y));
        float on = step(s, uLit);
        glow = on * uNight * mix(vec3(1., .62, .22), vec3(1., .82, .5), fract(s * 17.)) * (1. - fr * .75) * (.75 + .35 * fract(s * 7.));
        diffuseColor.rgb = mix(gl, vec3(.86, .82, .74), fr);
      } else if (k == 4) {
        float n = vn(vWP.xz * .16) * .7 + vn(vWP.xz * .5) * .3;
        float c = n * 11.; float line = ln(c, .012) * (1. - smoothstep(.2, .6, fwidth(c)));
        diffuseColor.rgb *= .97 + n * .09; diffuseColor.rgb *= mix(vec3(1.), vec3(.74, .84, 1.08), uNight); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * .86, line * .6);
      } else if (k == 5) glow = diffuseColor.rgb * (.12 + uNight * 1.1); else if (k == 6) glow = diffuseColor.rgb * uNight * .42;
      else if (k == 8) glow = diffuseColor.rgb * uNight * .17;
      else if (k == 7) {                                  // la camisa a cuadros
        vec3 ln8 = abs(vON); vec2 q = vec2(ln8.x > ln8.z ? vOP.z + .05 : vOP.x + .022, vOP.y) * 6.6; vec2 f = fract(q);
        vec2 w = step(f, vec2(.27)) + step(vec2(.36), f) * step(f, vec2(.42)) + step(vec2(.49), f) * step(f, vec2(.55)), d = step(vec2(.64), f) * step(f, vec2(.9));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.9, .92, .93), (w.x + w.y) * .46); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.02, .06, .17), (d.x + d.y) * .36); glow = diffuseColor.rgb * uNight * .17;
      }
      if (an.y < .5 && k != 4) diffuseColor.rgb *= mix(.74, 1., smoothstep(0., 1.3, vWP.y));`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += glow;');
  };
  return m;
}

// La calle, de arriba abajo de la pantalla: baja en zigzag
export const ROAD = [[0, -17], [0, 0], [18, 0], [18, 20], [36, 20], [36, 40], [64, 40]];
const legs = ROAD.slice(1).map((b, i) => [ROAD[i], b]);
const nearRoad = (x, z, m) => legs.some(([a, b]) => x > Math.min(a[0], b[0]) - m && x < Math.max(a[0], b[0]) + m && z > Math.min(a[1], b[1]) - m && z < Math.max(a[1], b[1]) + m);

function tree(k, x, z, s = 1, t = Math.floor(rnd() * 3)) {
  const c = pick([COL.tree, COL.tree2, COL.tree3, COL.tree]);
  if (t === 0) { k.cyl(x, 0, z, .09 * s, .9 * s, COL.trunk, .06 * s, 7); k.ball(x, 1.75 * s, z, .55 * s, c, 1.75); }
  else if (t === 1) {
    k.cyl(x, 0, z, .1 * s, .7 * s, COL.trunk, .07 * s, 7);
    k.ball(x, 1.15 * s, z, .62 * s, c, .9); k.ball(x + .35 * s, .95 * s, z + .2 * s, .42 * s, c, .9); k.ball(x - .25 * s, 1.0 * s, z + .34 * s, .4 * s, c, .9);
  } else k.ball(x, .3 * s, z, .42 * s, c, .8);
}
function palm(k, x, z, h = 4.2) {
  k.cyl(x, 0, z, .09, h, '#d8cfb8', .06, 8);
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * 6.283, c = Math.cos(a), s = Math.sin(a), y = h, p = (r, dy, w) => [x + c * r - s * w, y + dy, z + s * r + c * w];
    k.face([p(0, .05, -.05), p(.55, .3, -.13), p(.55, .3, .13), p(0, .05, .05)], COL.tree2); k.face([p(.55, .3, -.13), p(1.05, -.22, -.02), p(1.05, -.22, .02), p(.55, .3, .13)], COL.tree);
    k.face([p(0, .05, .05), p(.55, .3, .13), p(.55, .3, -.13), p(0, .05, -.05)], COL.tree); k.face([p(.55, .3, .13), p(1.05, -.22, .02), p(1.05, -.22, -.02), p(.55, .3, -.13)], COL.tree);
  }
}
function tower(k, x, z, w, d, fl) {
  const fh = .78, h = fl * fh + .25, c = pick([COL.brick, COL.brick2, COL.brick3, COL.brick]), bands = rnd() < .55, bal = rnd() < .5;
  k.box(x, 0, z, w, h, d, c, 1);
  k.box(x, h, z, w + .1, .14, d + .1, COL.concrete); k.box(x, h + .1, z, w - .2, .06, d - .2, COL.roof);
  const nx = Math.max(2, Math.round(w / .82)), nz = Math.max(2, Math.round(d / .82));
  for (let i = 0; i < fl; i++) {
    const y = i * fh + .3;
    if (bands) k.box(x, y - .1, z, w + .05, .06, d + .05, COL.concrete);
    for (let j = 0; j < nx; j++) {
      const a = x - w / 2 + (j + .5) * w / nx;
      if (!i && j === (nx >> 1)) { k.win('z', a, .02, z + d / 2, .4, .62, COL.wood, 0); k.box(a, .68, z + d / 2 + .14, .6, .05, .3, COL.concrete); continue; }
      k.win('z', a, y, z + d / 2, w / nx * .58, .46);
      if (bal && i && j % 2) { k.box(a, y - .1, z + d / 2 + .13, w / nx * .8, .05, .26, COL.concrete); k.box(a, y - .06, z + d / 2 + .25, w / nx * .8, .2, .02, COL.dark); }
    }
    for (let j = 0; j < nz; j++) k.win('x', z - d / 2 + (j + .5) * d / nz, y, x + w / 2, d / nz * .58, .46);
  }
  if (rnd() < .7) { k.cyl(x - w * .2, h + .14, z - d * .15, .28, .5, pick([COL.blue, COL.dark]), .28, 14); }
  k.box(x + w * .2, h + .14, z - d * .2, .7, .45, .7, c, 1);
}
const PAINT = ['#f6efe0', '#f2c14e', '#e9e2d0', '#5fa8a0', '#e58f65', '#f6efe0', '#c9dfe3', '#d96c4f'];
function house(k, x, z, w, d, h = 1.15 + rnd() * .75) {
  const c = pick(PAINT), t = pick([COL.blue, '#2f6b4f', COL.wood, '#a8372a']);
  k.box(x, 0, z, w, h, d, c); k.box(x, 0, z, w + .03, .26, d + .03, t);
  k.hip(x, h, z, w + .34, d + .34, .62);
  k.box(x, h - .05, z, w + .3, .06, d + .3, COL.wood);
  k.win('z', x - w * .24, 0, z + d / 2 + .02, .34, .72, t, 0);
  k.win('z', x + w * .2, .38, z + d / 2, .38, .46); k.win('x', z - d * .22, .38, x + w / 2, .36, .46); k.win('x', z + d * .22, .38, x + w / 2, .36, .46);
  if (h > 1.6) { k.win('z', x - w * .2, h - .68, z + d / 2, .36, .5); k.box(x - w * .2, h - .74, z + d / 2 + .14, .62, .05, .28, COL.wood); k.box(x - w * .2, h - .7, z + d / 2 + .27, .62, .22, .02, COL.wood); }
}
// Torres en abanico, como las de Salmona al lado de la plaza de toros
function fan(k, x, z, top, n, R, turn) {
  for (let i = 0; i < n; i++) {
    const a = turn + (i - (n - 1) / 2) * .2, fl = Math.max(3, Math.round(top - Math.pow(i / (n - 1), 1.25) * (top - 3))), h = fl * .78 + .2;
    k.at(x + Math.sin(a) * R, 0, z + Math.cos(a) * R, a);
    k.box(0, 0, 0, 1.24, h, 2.6, i % 2 ? COL.brick : COL.brick2, 1); k.box(0, h, 0, 1.3, .12, 2.66, COL.concrete);
    for (let f = 0; f < fl; f++) {
      k.win('z', 0, f * .78 + .28, 1.3, .84, .44);
      if (f % 2) k.box(0, f * .78 + .16, 1.44, .96, .06, .3, COL.concrete);
      for (const q of [-.7, 0, .7]) k.win('x', q, f * .78 + .28, .62, .4, .44);
    }
  }
  k.at();
}
function hill(k, cx, cz, R, H, ph, c1, c2) {
  const T = .72, L = Math.round(H / T), a = new THREE.Color(c1), b = new THREE.Color(c2), N = 150;
  for (let i = 0; i < L; i++) {
    const t = i / L, r = R * Math.pow(1 - t, .72), pts = [], x0 = cx - t * 1.2, z0 = cz - t * 1.6, y = i * T;
    for (let j = 0; j <= N; j++) {
      const g = j / N * 6.2832, q = r * (1 + .13 * Math.sin(3 * g + ph + t) + .07 * Math.sin(5 * g + ph * 2.3 - t * 2) + .02 * Math.sin(9 * g + ph));
      pts.push([x0 + Math.cos(g) * q, z0 + Math.sin(g) * q]);
    }
    const P = [], n = [], top = [], tn = [], nor = j => { const p = pts[(j - 1 + N) % N], q = pts[(j + 1) % N], l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[1] - p[1]) / l, .55, -(q[0] - p[0]) / l]; };
    for (let j = 0; j < N; j++) {
      const p = pts[j], q = pts[j + 1], u = nor(j), v = nor(j + 1);
      P.push(p[0], y, p[1], p[0], y + T, p[1], q[0], y + T, q[1], p[0], y, p[1], q[0], y + T, q[1], q[0], y, q[1]); n.push(...u, ...u, ...v, ...u, ...v, ...v);
      top.push(x0, y + T, z0, q[0], y + T, q[1], p[0], y + T, p[1]); tn.push(0, 1, 0, 0, 1, 0, 0, 1, 0);
    }
    const put = (V, W) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(W, 3)); k.geo(g, a.clone().lerp(b, Math.pow(t, .8))); };
    put(P, n); put(top, tn);
  }
}
function wallWithHole(k, x, z, w, h, d, hx, hy, r, color, kind) {
  const s = new THREE.Shape([[0, 0], [w, 0], [w, h], [0, h]].map(p => new THREE.Vector2(...p))), o = new THREE.Path();
  o.absarc(hx, hy, r, 0, 6.2832, true); s.holes.push(o);
  k.geo(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 40 }).translate(x, 0, z), color, kind);
}
export function sign(text, w, h, bg, ink) {
  const c = document.createElement('canvas'); c.height = 160; c.width = Math.round(160 * w / h);
  const x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, c.width, 160); x.fillStyle = ink;
  x.font = '800 104px "Overpass Variable", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, c.width / 2, 90, c.width * .9);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: t }));
}

export function buildCity(scene, mat) {
  const k = new Kit(), lamps = [];
  k.geo(new THREE.PlaneGeometry(260, 260).rotateX(-Math.PI / 2).translate(24, 0, 12), COL.grass, 4);

  // calles
  for (const [[ax, az], [bx, bz]] of legs) {
    const x = (ax + bx) / 2, z = (az + bz) / 2, lx = Math.abs(bx - ax), lz = Math.abs(bz - az), W = 2.5;
    k.box(x, 0, z, lx + 4.1, .07, lz + 4.1, COL.walk); 
  }
  for (const [[ax, az], [bx, bz]] of legs) {
    const x = (ax + bx) / 2, z = (az + bz) / 2, lx = Math.abs(bx - ax), lz = Math.abs(bz - az), W = 2.5;
    k.box(x, .02, z, lx + W, .06, lz + W, COL.asphalt);
    const n = Math.floor(Math.max(lx, lz) / 1.1);
    for (let i = 2; i < n - 1; i++) { const t = i / n; k.box(ax + (bx - ax) * t, .03, az + (bz - az) * t, lx ? .55 : .06, .06, lx ? .06 : .55, COL.taxi); }
    for (let t = 2.6; t < Math.max(lx, lz) - 2; t += 4.6) for (const s of [-1, 1]) {
      const px = lx ? ax + t : ax + s * 1.75, pz = lx ? az + s * 1.75 : az + t; lamps.push([px, pz, lx ? 0 : -s, lx ? -s : 0]);
    }
  }
  lamps.push([50.9, 36.9, -1, 0]);
  for (const [x, z, dx, dz] of lamps) { k.cyl(x, .07, z, .035, 1.75, COL.dark, .03, 7); k.box(x + dx * .2, 1.78, z + dz * .2, dx ? .5 : .07, .05, dz ? .5 : .07, COL.dark); k.box(x + dx * .4, 1.72, z + dz * .4, .16, .07, .16, '#ffd98a', 5); }
  const zebra = (x, z, alongX) => { for (let i = -3; i <= 3; i++) k.box(x + (alongX ? 0 : i * .33), .03, z + (alongX ? i * .33 : 0), alongX ? .8 : .18, .062, alongX ? .18 : .8, COL.white); };
  zebra(4.4, 0, 1); zebra(18, 4.2, 0); zebra(22.6, 20, 1); zebra(36, 24.2, 0); zebra(41, 40, 1); zebra(0, -3.6, 0);

  // cerros y túnel
  hill(k, -3, -30, 14.5, 9.4, 1.2, '#8fbd59', '#d3e6b4'); hill(k, 16, -36, 13, 7.8, 4.1, '#97c25d', '#d6e8b8'); hill(k, -21, -25, 11, 5.8, 2.6, '#9ac561', '#cfe3ae'); hill(k, 31, -24, 10, 5, .4, '#9ac561', '#cfe3ae');
  k.box(0, 0, -18.6, 4.4, 2.7, 4.4, COL.concrete); k.box(0, 2.7, -18.5, 4.8, .22, 4.7, COL.brick, 1);
  { const s = new THREE.Shape(); s.moveTo(-1.35, 0); s.lineTo(-1.35, 1); s.absarc(0, 1, 1.35, Math.PI, 0, true); s.lineTo(1.35, 0); k.geo(new THREE.ShapeGeometry(s, 24).translate(0, .03, -16.38), '#101817'); }

  // 1. portería
  wallWithHole(k, -7.2, -6.5, 5, 3.3, .7, 2.3, 1.72, 1.12, COL.brick, 1); k.box(-4.7, 3.3, -6.15, 5.2, .16, .95, COL.concrete);
  k.box(2.35, 0, -6.15, .9, 3.3, .7, COL.brick, 1); k.box(2.35, 3.3, -6.15, 1.1, .16, .95, COL.concrete);
  k.box(-.2, 3.05, -6.15, 5, .3, .5, COL.concrete);
  k.box(-2.7, .07, -4.6, 1.5, 1.5, 1.5, COL.white); k.box(-2.7, .07, -4.6, 1.54, .4, 1.54, COL.blue); k.win('z', -2.7, .62, -3.85, 1.1, .7); k.win('x', -4.6, .62, -1.95, 1.1, .7); k.hip(-2.7, 1.57, -4.6, 2, 2, .5);

  // 2. bodega con techo en diente de sierra
  k.box(12, 0, -8, 9.4, 2.5, 5, COL.brick, 1); k.box(12, 2.5, -8, 9.5, .1, 5.1, COL.concrete);
  for (let i = 0; i < 4; i++) {
    const x0 = 7.4 + i * 2.32, x1 = x0 + 2.26, y = 2.6, h = 1.05, a = -10.4, b = -5.6;
    k.face([[x0, y, b], [x1, y, b], [x1, y + h, b]], COL.brick3, 1); k.face([[x0, y, b], [x1, y + h, b], [x1, y + h, a], [x0, y, a]], '#c9c6b8');
    for (let j = 0; j < 5; j++) k.win('x', b - .48 - j * .96, y + .1, x1, .84, h - .22);
  }
  for (let i = 0; i < 4; i++) { const a = 8.4 + i * 2.4; k.win('z', a, .05, -5.5, 1.5, 1.45, '#4a5a57', 0); for (let j = 0; j < 5; j++) k.box(a, .3 + j * .27, -5.47, 1.5, .03, .03, COL.concrete); }
  k.box(12.2, .05, -2.75, 10.2, .05, 5.2, COL.walk);
  k.box(12.2, .1, -2.3, 8.4, .42, .62, COL.dark); k.box(12.2, .5, -2.3, 8.4, .05, .5, '#6b7775'); for (let i = 0; i < 28; i++) k.box(8.15 + i * .3, .52, -2.3, .05, .05, .5, '#8b9693');

  // 3. archivo: un cajonero gigante (los cajones se mueven, van en life.js)
  k.box(13, 0, 11, 6.2, .24, 6.2, COL.walk);
  const a3 = new Kit(); a3.box(13, .2, 11, 5.2, 8.3, 5.2, COL.white); a3.box(13, .2, 11, 5.4, .6, 5.4, COL.brick, 1);
  a3.box(13, 8.5, 11, 5.8, .3, 5.8, COL.brick2, 1); a3.box(13, 8.8, 11, 5, .5, 5, COL.white); a3.hip(13, 9.3, 11, 5.6, 5.6, 1.5);
  const archive = new THREE.Group(), am = new THREE.Mesh(a3.build(), mat); am.castShadow = am.receiveShadow = true; archive.add(am); scene.add(archive);

  // 4. obra
  k.box(28, 0, 14.2, 11, .08, 8, '#cdbf9c'); k.box(27, .08, 14.8, 5, .16, 4.2, COL.concrete);
  for (let i = 0; i < 13; i++) if (i % 5) k.box(22.6 + i * .86, .08, 18.1, .8, .62, .05, i % 2 ? COL.taxi : COL.dark);
  k.box(23.6, .08, 11.6, 1.8, 1, 2.6, COL.blue); k.win('x', 11.6, .4, 24.5, 1.2, .5);
  for (let i = 0; i < 3; i++) { k.box(32.6, .1 + i * .22, 11, 1.5, .2, .9 - i * .2, COL.brick3, 1); }
  k.geo(new THREE.ConeGeometry(.9, .8, 14).translate(24.4, .48, 16.2), '#e2cf9e');

  // 5. taller
  k.box(31.2, 0, 30, 9, .09, 15.4, COL.walk);
  k.box(28.4, 0, 30, 3.4, 2.7, 13, COL.brick2, 1); k.box(28.4, 2.7, 30, 3.7, .18, 13.3, COL.concrete);
  for (let i = 0; i < 4; i++) { const z = 25.2 + i * 3.2; k.win('x', z, .08, 30.1, 2.2, 1.7, i % 2 ? '#3d5a66' : '#2f4a45', 0); for (let j = 0; j < 7; j++) k.box(30.12, .2 + j * .23, z, .03, .03, 2.2, '#90a19c'); k.box(30.3, 1.86, z, .5, .06, 2.4, [COL.taxi, COL.red, COL.blue, '#2f8f5b'][i]); }
  for (let i = 0; i < 3; i++) { const z = 26.4 + i * 3.7; k.box(28.2, 2.88, z, 1.5, .5, 1.9, COL.white); k.win('z', 28.2, 2.95, z + .95, 1.2, .36); k.win('x', z, 2.95, 28.95, 1.6, .36); k.box(28.2, 3.38, z, 1.62, .07, 2.02, COL.concrete); }
  k.cyl(27.6, 2.88, 24.4, .42, .8, COL.blue, .42, 18); k.cyl(29.2, 2.88, 35, .3, .5, COL.concrete); k.ball(29.2, 3.5, 35, .42, COL.tree2, .9); k.cyl(28.2, 2.88, 35.3, .24, .4, COL.concrete); k.ball(28.2, 3.36, 35.3, .32, COL.tree3, .9);
  for (let i = 0; i < 4; i++) { k.box(33, .09, 24.6 + i * 3.7, 2.5, .3, 2.5, COL.white); k.box(33, .09, 24.6 + i * 3.7, 2.6, .14, 2.6, COL.brick, 1); }

  // 6. plaza e iglesia
  k.box(47.5, 0, 33, 16, .09, 9.6, COL.walk); for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) k.box(41 + i * 1.8, .02, 34.4 - 1.6 + j * 1.2, 1.7, .09, 1.1, '#cf9a72');
  { const x = 47.4, z = 29.6; k.box(x, 0, z - 1.4, 4.4, 3.4, 5.6, '#f3ead6'); k.face([[x - 2.5, 3.4, z + 1.5], [x + 2.5, 3.4, z + 1.5], [x, 4.9, z + 1.5]], '#f3ead6');
    k.face([[x + 2.5, 3.35, z + 1.6], [x + 2.5, 3.35, z - 4.4], [x, 4.95, z - 4.4], [x, 4.95, z + 1.6]], COL.tile, 2); k.face([[x - 2.5, 3.35, z - 4.4], [x - 2.5, 3.35, z + 1.6], [x, 4.95, z + 1.6], [x, 4.95, z - 4.4]], COL.tile, 2);
    k.win('z', x, .1, z + 1.42, 1.1, 1.7, COL.wood, 0); k.geo(new THREE.CircleGeometry(.55, 24, 0, Math.PI).translate(x, 1.8, z + 1.43), COL.wood); k.geo(new THREE.CircleGeometry(.42, 24).translate(x, 3.1, z + 1.52), '#ffcf7a', 5);
    for (const s of [-1, 1]) { const tx = x + s * 2.9; k.box(tx, 0, z + .8, 1.5, 5.2, 1.5, '#f3ead6'); k.box(tx, 3.3, z + .8, 1.64, .14, 1.64, '#d9c7a4'); k.box(tx, 5.2, z + .8, 1.7, .16, 1.7, '#d9c7a4'); k.win('z', tx, 3.9, z + 1.55, .55, .95); k.win('x', z + .8, 3.9, tx + .75, .55, .95); k.win('z', tx, 1.4, z + 1.55, .5, .9);
      k.geo(new THREE.SphereGeometry(.72, 20, 10, 0, 6.2832, 0, 1.5708).translate(tx, 5.36, z + .8), COL.brick3); k.cyl(tx, 6, z + .8, .05, .5, COL.dark, .02, 6); } 
    for (let i = 0; i < 4; i++) k.win('x', z - 3.4 + i * 1.25, 1.2, x + 2.2, .5, 1.1); }
  k.cyl(43.6, .09, 35.6, .8, .25, COL.white); k.cyl(43.6, .3, 35.6, .35, .9, COL.white, .3); k.ball(43.6, 1.5, 35.6, .26, '#4f6f66', 1.5);
  // el muro con la mata detrás, donde está sentado Andrés
  k.box(48.4, .09, 36.5, 3.6, .4, 1.5, COL.brick, 1); k.box(48.4, .49, 36.5, 3.74, .09, 1.64, COL.concrete); k.box(48.4, .5, 36.12, 3.4, .1, .72, '#4a3a2c');
  for (let i = 0; i < 60; i++) { const g = rnd(); k.ball(46.85 + rnd() * 3.1, .68 + g * .42, 35.92 + rnd() * .4 - g * .06, .15 + rnd() * .1, [COL.tree, COL.tree2, COL.tree3, COL.tree][i % 4], .9); }
  palm(k, 41.2, 33.4, 4.6); palm(k, 53, 34.2, 5.2); palm(k, 54.6, 36, 4.1); palm(k, 5, -13, 5.4); palm(k, 6.4, -11.6, 4.4);

  // torres en abanico
  fan(k, 12.5, -21, 13, 9, 5.2, .72); fan(k, 47, 14, 11, 8, 5, .6);

  // el resto de la ciudad: lotes que no tapan lo importante
  const keep = [[-8, 4, -10, -3], [6, 18, -11, .5], [9.6, 16.6, 7.5, 14.5], [22, 34, 9, 19], [26, 35.5, 22, 38], [39.5, 56, 25.5, 38], [5, 20, -28, -15.5], [40, 54, 8, 21]];
  const SY = .537, CY = .843, scr = (x, z) => [(x - z) / Q, (x + z) / Q * SY];
  const guard = [[-3, 6, -8, -2.5, 3.5], [7, 17, -10, 0, 3.2], [10, 18, 8, 14, 9], [22, 34, 10, 20, 7], [27, 36, 23, 38, 2.6], [41, 56, 26, 40, 5]].map(([x0, x1, z0, z1, h]) => {
    const p = [[x0, z0], [x1, z0], [x0, z1], [x1, z1]].map(q => scr(...q)); return [Math.min(...p.map(q => q[0])), Math.max(...p.map(q => q[0])), Math.min(...p.map(q => q[1])) - h * CY * .4, Math.max(...p.map(q => q[1]))];
  });
  // nada de casas ni árboles metidos dentro de un cerro
  const inHill = (x, z, m) => [[-3, -30, 14.5], [16, -36, 13], [-21, -25, 11], [31, -24, 10]].some(([a, b, R]) => Math.hypot(x - a, z - b) < R * 1.2 + m);
  const S = 4.9;
  for (let gx = -2; gx < 20; gx++) for (let gz = -10; gz < 14; gz++) {
    const x = gx * S + 2.6, z = gz * S + .6, [u, y] = scr(x, z), half = 2;
    if (u < 6.5 || u > 37 || y < -9.5 || y > 37) continue;
    if (inHill(x, z, 2.6) || nearRoad(x, z, 2.2 + half + .1) || keep.some(([a, b, c, d]) => x > a - half && x < b + half && z > c - half && z < d + half)) continue;
    let hm = 9; const ub = half * Q, yb = y - half * Q * SY, yf = y + half * Q * SY;
    for (const [u0, u1, y0, y1] of guard) if (u + ub > u0 && u - ub < u1 && yf > y0) hm = Math.min(hm, (yb - y1) / CY);
    k.box(x, 0, z, half * 2 + .3, .07, half * 2 + .3, COL.walk);
    const r = rnd(), edge = u > 32;
    if (hm > 3.2 && r < .62 && !edge) { const w = 2.5 + rnd() * 1.2, d = 2.5 + rnd() * 1.2; tower(k, x - .2, z - .2, w, d, Math.max(3, Math.min(Math.floor(hm / .8), 4 + Math.floor(rnd() * 6)))); tree(k, x + 1.7, z + 1.7, .8); if (rnd() < .5) tree(k, x - 1.6, z + 1.8, .7); }
    else if (hm > 1.2 && r < .9) { for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) if (rnd() < .86) house(k, x + i * 1.02, z + j * 1.05, 1.75, 1.7); else tree(k, x + i, z + j, .9); }
    else { k.box(x, .02, z, half * 2, .08, half * 2, '#86b656'); for (let i = 0; i < 6; i++) tree(k, x + (rnd() - .5) * 3.4, z + (rnd() - .5) * 3.4, .7 + rnd() * .5); }
  }
  // árboles sueltos, siempre lejos de donde va el texto
  for (let i = 0; i < 900; i++) {
    const x = rnd() * 96 - 28, z = rnd() * 86 - 30, [u, y] = scr(x, z);
    if (inHill(x, z, .5) || nearRoad(x, z, 2.6) || keep.some(([a, b, c, d]) => x > a - .4 && x < b + .6 && z > c - .4 && z < d + .6)) continue;
    const left = u < -2.6 && u > -4.6 && rnd() < .5, right = u > 5.5 && u < 42 && rnd() < .3, top = y < -7.5 && u > -15 && (u > 1 || y < -12.6) && rnd() < .7;
    if ((left || right || top) && !(u > 6.5 && u < 37 && y > -9.5 && rnd() < .75)) tree(k, x, z, .6 + rnd() * .6);
  }
  const mesh = new THREE.Mesh(k.build(), mat); mesh.castShadow = mesh.receiveShadow = true; scene.add(mesh);

  const put = (t, w, h, bg, ink, x, y, z, ry, to = scene) => { const s = sign(t, w, h, bg, ink); s.position.set(x, y, z); s.rotation.y = ry; to.add(s); };
  put('PORTERÍA', 2.4, .5, COL.blue, '#fff', -4.6, 2.98, -5.78, 0); put('BODEGA', 3, .62, COL.taxi, '#1c2624', 12, 2.02, -5.47, 0);
  put('ARCHIVO', 3.2, .42, '#22302d', '#fff', 15.52, 9.06, 11, Math.PI / 2, archive); put('ARCHIVO', 3.2, .42, '#22302d', '#fff', 13, 9.06, 13.52, 0, archive);
  put('TALLER', 3.6, .62, COL.red, '#fff', 30.12, 2.3, 30, Math.PI / 2);
  // mural en la pared del taller
  { const c = document.createElement('canvas'); c.width = 680; c.height = 500; const x = c.getContext('2d'), blob = (col, ...p) => { x.fillStyle = col; x.beginPath(); x.moveTo(...p[0]); for (let i = 1; i < p.length; i += 1) x.bezierCurveTo(...p[i]); x.lineTo(680, 500); x.lineTo(0, 500); x.fill(); };
    x.fillStyle = '#f08a5d'; x.fillRect(0, 0, 680, 500); for (const [r, col] of [[190, '#f7b267'], [140, '#ffd35c'], [90, '#fff0b8']]) { x.fillStyle = col; x.beginPath(); x.arc(430, 215, r, 0, 7); x.fill(); }
    blob('#2b6f94', [0, 260], [120, 120, 210, 150, 300, 290], [400, 400, 520, 190, 680, 270]); blob('#1f5a50', [0, 360], [170, 250, 260, 420, 400, 350], [520, 290, 600, 330, 680, 390]); blob('#22302d', [0, 450], [200, 390, 420, 480, 680, 430]);
    x.fillStyle = '#ffc400'; x.beginPath(); x.roundRect(120, 385, 150, 48, 16); x.roundRect(152, 352, 84, 44, 14); x.fill(); x.fillStyle = '#22302d'; for (const q of [155, 236]) { x.beginPath(); x.arc(q, 434, 17, 0, 7); x.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const m = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.6), new THREE.MeshLambertMaterial({ map: t })); m.position.set(28.4, 1.4, 36.515); m.receiveShadow = true; scene.add(m); }
  return { lamps, archive, verts: k.P.length / 3 };
}
