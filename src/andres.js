// Andrés en muñequito, sentado en el muro como en su foto de GitHub: escribe, saluda, parpadea y mira al cursor.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Kit, COL } from './city.js';

const v3 = (x, y, z) => new THREE.Vector3(x, y, z), DOWN = v3(0, -1, 0), { sin, cos, abs, max, min, exp, sqrt, PI } = Math;
export const mix = (a, b, t) => a + (b - a) * t;
export const step = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const SKIN = '#dca47f', SHADE = '#c48462', HAIR = '#241c1a', SHIRT = '#2f6db8', PANTS = '#232733', SHOE = '#dcd9d2', DARK = '#15181d';
const FLAT = 8, PLAID = 7;

// Esfera moldeada: cada dirección se lleva al punto que diga la función
export function mold(fn, w, h) {
  const g = new THREE.SphereGeometry(1, w, h).rotateY(-PI / 2), p = g.attributes.position, d = v3();
  for (let i = 0; i < p.count; i++) { d.fromBufferAttribute(p, i).normalize(); p.setXYZ(i, ...fn(d)); }
  g.computeVertexNormals(); return g;
}
const [FW, UP, LOW, FD] = [.109, .134, .141, .114];                                                  // medidas de la cara: ancho, arriba, abajo y fondo
const jaw = low => 1 - .24 * low ** 1.8, deep = low => 1 - .06 * low;
const skull = d => { const low = max(0, -d.y); return [d.x * FW * jaw(low), d.y * (d.y < 0 ? LOW : UP), d.z * FD * deep(low) + .012 * low * max(0, d.z)]; };
const faceZ = (x, y) => { const e = y / (y < 0 ? LOW : UP), low = max(0, -e), a = x / (FW * jaw(low)), c = sqrt(max(0, 1 - a * a - e * e)); return c * FD * deep(low) + .012 * low * c; };
const skinC = new THREE.Color(SKIN), blush = new THREE.Color('#dd8266'), face = (x, y, z) => skinC.clone().lerp(blush, z > 0 ? .5 * exp(-(((abs(x) - .06) / .021) ** 2 + ((y + .036) / .017) ** 2)) : 0);
// dónde termina el pelo según el ángulo: frente, patilla, detrás de la oreja y nuca
const LINE = [[0, .6], [.45, .6], [.85, .5], [1.08, .16], [1.22, -.1], [1.4, -.16], [1.6, .04], [1.95, -.3], [2.4, -.5], [3.2, -.58]];
const hairline = f => { let i = 0; while (i < LINE.length - 2 && f > LINE[i + 1][0]) i++; const [a, b] = [LINE[i], LINE[i + 1]]; return mix(a[1], b[1], step(a[0], b[0], f)); };
const hair = d => { // corto a los lados, con el copete peinado hacia un lado
  const f = Math.atan2(abs(d.x), d.z), b = hairline(f) - d.x * .1 * exp(-((f / .8) ** 2)), m = step(b - .045, b + .045, d.y), top = step(.2, .95, d.y);
  const front = exp(-((f / .95) ** 2)) * step(.45, .72, d.y) * step(.12, .5, Math.hypot(d.x, d.z)), comb = sin((d.x * 1.15 - d.z * .55 + d.y * .3) * 24) * .5 + sin((d.x * 1.1 - d.z * .6) * 47 + 1) * .25;
  const r = mix(.94, 1.05 + top * .05 + front * .1 * (1 + d.x * .5) + comb * .017 * (.4 + top), m), p = skull(d);
  return [p[0] * r + front * m * .01, p[1] * r, p[2] * r + front * m * .008];
};

export function buildAndres(scene, mat) {
  const me = new THREE.Group(); me.position.set(48.72, .58, 36.8); me.rotation.y = .74; me.scale.setScalar(1.3); scene.add(me);
  const part = (g, f) => { const k = new Kit(); f(k); const m = new THREE.Mesh(k.build(), mat); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  const group = (g, x, y, z) => { const q = new THREE.Group(); q.position.set(x, y, z); g.add(q); return q; };
  const rb = (w, h, d, r, s = 4) => new RoundedBoxGeometry(w, h, d, s, r);
  const oval = (k, x, y, z, a, b, c, col, kind = FLAT) => k.geo(new THREE.SphereGeometry(1, 24, 16).scale(a, b, c).translate(x, y, z), col, kind);
  const tube = (k, a, b, r1, r2, c, kind = FLAT) => { // brazo o pierna: más gruesa en un extremo
    const p = v3(...a), q = v3(...b), d = q.clone().sub(p), l = d.length(), n = 12, pts = [];
    for (let i = 0; i <= n; i++) { const t = i / n * PI / 2; pts.push(new THREE.Vector2(r1 * sin(t), -r1 * cos(t))); } for (let i = 0; i <= n; i++) { const t = i / n * PI / 2; pts.push(new THREE.Vector2(max(0, r2 * cos(t)), l + r2 * sin(t))); }
    k.geo(new THREE.LatheGeometry(pts, 24).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(v3(0, 1, 0), d.normalize())).translate(...a), c, kind);
  };

  // piernas cruzadas y tenis
  part(me, k => {
    for (const s of [-1, 1]) {
      tube(k, [s * .09, .1, -.01], [s * .33, .105, .15], .092, .075, PANTS); tube(k, [s * .33, .1, .15], [-s * .06, .075, s > 0 ? .31 : .27], .073, .055, PANTS);
      const shoe = new THREE.Matrix4().makeRotationY(-s * 1.12).setPosition(-s * .155, 0, s > 0 ? .345 : .32), put = (g, c) => k.geo(g, c, FLAT, 0, shoe);
      put(rb(.09, .092, .15, .03).translate(0, .05, -.024), SHOE); put(rb(.09, .076, .115, .03).translate(0, .036, .044), SHOE); put(rb(.093, .024, .2, .012).translate(0, .013, 0), '#ffffff');
      for (let i = 0; i < 3; i++) put(rb(.05, .007, .009, .003, 2).translate(0, .094 - i * .008, .006 + i * .02), '#ffffff'); put(rb(.066, .02, .06, .009).translate(0, .096, -.06), '#8f959c');
    }
    oval(k, 0, .11, -.03, .15, .09, .12, PANTS);
  });

  // torso: camisa abierta, cuello, bolsillos y botones
  const chest = group(me, 0, .1, 0);
  part(chest, k => {
    const t = rb(.35, .4, .22, .095, 8), p = t.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), u = y / .4 + .5; p.setXYZ(i, x * mix(.86, 1.06, step(0, .8, u)), y - (u > .6 ? .55 * x * x * (u - .5) * 2 : 0), p.getZ(i) * mix(1.04, .92, u)); }
    t.computeVertexNormals(); k.geo(t.translate(0, .18, -.02), SHIRT, PLAID);
    k.geo(new THREE.CylinderGeometry(.043, .056, .13, 20).translate(0, .405, -.012), SHADE, FLAT);
    const flat = (pts, c, kind, depth = .014) => new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(q => new THREE.Vector2(...q))), { depth, bevelEnabled: true, bevelSize: .004, bevelThickness: .004, bevelSegments: 2 });
    k.geo(flat([[-.05, .385], [.05, .385], [0, .262]]).translate(0, 0, .069), DARK, FLAT);           // camiseta negra
    k.geo(new THREE.TorusGeometry(.05, .012, 10, 26).rotateX(PI / 2 + .28).translate(0, .368, .008), DARK, FLAT);
    for (const s of [-1, 1]) {
      const c = [[s * .02, .4], [s * .085, .392], [s * .108, .33], [s * .058, .292], [s * .006, .262]]; k.geo(flat(s > 0 ? c.reverse() : c, SHIRT, PLAID, .012).rotateX(-.22).translate(0, .012, .139), SHIRT, PLAID);
      k.geo(rb(.088, .075, .012, .006, 2).translate(s * .088, .185, .083), SHIRT, PLAID); k.geo(rb(.092, .026, .016, .006, 2).translate(s * .088, .222, .085), '#4b86cc', PLAID); oval(k, s * .088, .218, .095, .007, .007, .004, DARK);
    }
    k.geo(rb(.03, .27, .012, .005, 2).translate(0, .125, .087), '#dfe8f2', PLAID); for (let i = 0; i < 3; i++) oval(k, 0, .225 - i * .075, .095, .0075, .0075, .004, DARK);
  });

  // cabeza
  const head = group(me, 0, .56, -.005); head.scale.setScalar(1.16);
  const H = .12;                                                                                      // centro del cráneo
  part(head, k => {
    k.geo(mold(skull, 56, 42), face, FLAT, 0, new THREE.Matrix4().makeTranslation(0, H, 0)); k.geo(mold(hair, 110, 72).translate(0, H, 0), HAIR, FLAT);
    for (const s of [-1, 1]) {
      const e = new THREE.Matrix4().makeRotationY(s * .35).setPosition(s * .109, H - .012, -.008); k.geo(new THREE.SphereGeometry(1, 20, 14).scale(.014, .032, .022), SKIN, FLAT, 0, e); k.geo(new THREE.SphereGeometry(1, 16, 10).scale(.008, .02, .012).translate(s * .009, 0, .006), SHADE, FLAT, 0, e);
      const bx = s * .042, by = H + .046; k.geo(rb(.047, .0125, .012, .0055, 3).rotateZ(-s * .13).rotateY(s * .3).translate(bx, by, faceZ(bx, by - H) + .003), HAIR, FLAT);
    }
    k.geo(new THREE.SphereGeometry(1, 20, 14).scale(.0115, .024, .013).rotateX(-.22).translate(0, H - .012, faceZ(0, -.012) + .003), '#d59a75', FLAT); oval(k, 0, H - .027, faceZ(0, -.027) + .006, .0148, .0095, .0105, '#d59a75');
    const smile = (w, up, low, y, z, c) => { const s = new THREE.Shape(); s.moveTo(-w, 0); s.quadraticCurveTo(0, up, w, 0); s.quadraticCurveTo(0, low, -w, 0); const g = new THREE.ShapeGeometry(s, 24), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, faceZ(p.getX(i), p.getY(i) + y) + z); g.computeVertexNormals(); k.geo(g.translate(0, H + y, 0), c, FLAT); };
    smile(.04, -.015, -.06, -.063, .0035, '#8c3a34'); smile(.0345, -.0165, -.047, -.0645, .0048, '#fffaf2');
  });
  const eyes = [-1, 1].map(s => { const x = s * .041, g = group(head, x, H + .014, faceZ(x, .014)); g.rotation.y = s * .32; part(g, k => { oval(k, 0, 0, 0, .0125, .0165, .006, '#1b1210'); oval(k, .0042, .006, .0052, .0036, .0042, .002, '#ffffff', 5); }); return g; });

  // computador, con un taxi de calcomanía
  part(me, k => {
    k.geo(rb(.33, .016, .22, .006, 2).translate(0, .188, .235), '#aeb6ba', FLAT);
    const lid = new THREE.Matrix4().makeRotationX(.3).setPosition(0, .196, .345), on = (g, c, kind = FLAT) => k.geo(g, c, kind, 0, lid);
    on(rb(.33, .205, .012, .005, 2).translate(0, .1, 0), '#aeb6ba'); on(rb(.052, .02, .004, .002, 2).translate(0, .098, .008), COL.taxi, 5); on(rb(.03, .017, .004, .002, 2).translate(-.002, .113, .008), COL.taxi, 5); for (const x of [-.015, .015]) on(new THREE.CircleGeometry(.0062, 14).translate(x, .087, .0112), DARK);
  });
  // un tinto sobre el muro, con vapor
  const cup = new THREE.Group(); cup.position.set(48, .58, 37.02); cup.rotation.y = .5; cup.scale.setScalar(1.3); scene.add(cup);
  part(cup, k => { k.cyl(0, 0, 0, .05, .1, '#fbf7ee', .056, 26, FLAT); k.cyl(0, .099, 0, .048, .004, '#3a2016', .048, 26, FLAT); k.geo(new THREE.TorusGeometry(.03, .009, 10, 20).translate(-.064, .052, 0), '#fbf7ee', FLAT); });
  const steam = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(.022, 12, 8), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, depthWrite: false })); cup.add(m); return m; });

  // brazos: hombro, codo y mano, con dos posturas entre las que se mueven
  const arm = s => {
    const up = group(me, s * .17, .412, -.015), low = group(up, 0, -.205, 0);
    part(up, k => tube(k, [0, 0, 0], [0, -.205, 0], .06, .051, SHIRT, PLAID));
    part(low, k => {
      tube(k, [0, 0, 0], [0, -.14, 0], .051, .043, SHIRT, PLAID); k.geo(new THREE.CylinderGeometry(.047, .047, .034, 22).translate(0, -.158, 0), '#4b86cc', PLAID); k.geo(new THREE.CylinderGeometry(.025, .028, .05, 16).translate(0, -.185, 0), SKIN, FLAT);
      k.geo(rb(.062, .066, .032, .015).translate(0, -.226, 0), SKIN, FLAT); for (let i = 0; i < 4; i++) { const x = -.0225 + i * .015, l = [.036, .044, .042, .032][i]; tube(k, [x, -.25, 0], [x * 1.25, -.258 - l, .004], .0088, .0075, SKIN); } tube(k, [-s * .024, -.212, .004], [-s * .05, -.243, .014], .0105, .0085, SKIN);
    });
    const pose = (elbow, hand, twist) => { const a = v3(...elbow).sub(up.position).normalize(), q = new THREE.Quaternion().setFromUnitVectors(DOWN, a), b = v3(...hand).sub(v3(...elbow)).normalize().applyQuaternion(q.clone().invert()); return [q, new THREE.Quaternion().setFromUnitVectors(DOWN, b).multiply(new THREE.Quaternion().setFromAxisAngle(v3(0, 1, 0), twist))]; };
    return { up, low, pose };
  };
  const L = arm(-1), R = arm(1), typeL = L.pose([-.275, .25, .05], [-.075, .222, .22], .2), typeR = R.pose([.275, .25, .05], [.075, .222, .22], -.2), wave = R.pose([.33, .31, .05], [.42, .56, .12], 2.9);
  L.up.quaternion.copy(typeL[0]);

  const look = { x: 0, y: 0 }, tap = new THREE.Quaternion(), X = v3(1, 0, 0), Z = v3(0, 0, 1); let hi = 0;
  return {
    head, look(x, y) { look.x = x; look.y = y; },
    draw(t) {
      const c = t % 9, w = step(.4, 1, c) * (1 - step(3.6, 4.3, c)); hi = w;
      R.up.quaternion.copy(typeR[0]).slerp(wave[0], w); R.low.quaternion.copy(typeR[1]).slerp(wave[1], w).premultiply(tap.setFromAxisAngle(Z, sin(t * 9) * .28 * w)).multiply(tap.setFromAxisAngle(X, sin(t * 13) * .05 * (1 - w)));
      L.low.quaternion.copy(typeL[1]).multiply(tap.setFromAxisAngle(X, sin(t * 11 + 1) * .05));
      chest.scale.set(1, 1 + sin(t * 1.7) * .008, 1 + sin(t * 1.7) * .014);
      head.rotation.y += (look.x * .75 + sin(t * .5) * .06 - head.rotation.y) * .1; head.rotation.x += (-.2 + look.y * .35 + (1 - w) * .06 - head.rotation.x) * .1; head.rotation.z = sin(t * 1.1) * .025 + w * .07;
      const b = t % 3.7, blink = b < .16 ? abs(b - .08) / .08 : 1; for (const e of eyes) e.scale.y = .12 + .88 * blink;
      steam.forEach((m, i) => { const q = (t * .32 + i / 3) % 1; m.position.set(sin(q * 7 + i) * .014, .12 + q * .17, 0); m.scale.setScalar(.5 + q * 1.1); m.material.opacity = .26 * sin(q * PI); });
    },
  };
}
