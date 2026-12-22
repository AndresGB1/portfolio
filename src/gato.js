// El gato siamés de Andrés, según sus fotos (robusto, máscara casi negra, lomo oscuro, pecho claro, ojos azul hielo, collar rojo).
// Sentado en el muro a su lado: mueve la cola y las orejas, parpadea despacio y persigue el cursor.
import * as THREE from 'three';
import { Kit } from './city.js';
import { mold, mix, step } from './andres.js';

const { sin, max, min, abs, hypot, PI } = Math, FLAT = 8;
const CREAM = new THREE.Color('#e3cda9'), TAN = new THREE.Color('#8d6a4c'), POINT = new THREE.Color('#231815'), RED = '#d8232f';
// del crema al café oscuro, pasando por un canela
const fur = t => t < .5 ? CREAM.clone().lerp(TAN, t * 2) : TAN.clone().lerp(POINT, t * 2 - 1);

export function buildGato(scene, mat) {
  const cat = new THREE.Group(); cat.position.set(49.74, .58, 36.86); cat.rotation.y = .16; cat.scale.setScalar(1.18); scene.add(cat);
  const part = (g, f) => { const k = new Kit(); f(k); const m = new THREE.Mesh(k.build(), mat); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  const group = (g, x, y, z) => { const q = new THREE.Group(); q.position.set(x, y, z); g.add(q); return q; };
  const at = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z);
  const oval = (k, x, y, z, a, b, c, col, kind = FLAT) => k.geo(new THREE.SphereGeometry(1, 24, 16).scale(a, b, c), col, kind, 0, at(x, y, z));

  // cuerpo sentado y robusto: el pecho claro, el lomo y los costados oscuros
  const body = group(cat, 0, 0, 0), wide = u => mix(.163, .088, step(.1, 1, u)), mid = u => mix(-.055, .03, u);
  part(body, k => {
    k.geo(mold(d => { const u = (d.y + 1) / 2, a = wide(u); return [d.x * a, .228 + d.y * .235, mid(u) + d.z * a * mix(1.12, 1, u)]; }, 48, 40), (x, y, z) => {
      const u = (y + .007) / .47, f = (z - mid(u)) / wide(u); return fur(min(.9, .88 * step(.86, .1, f + .3 * step(.26, .42, y)) + .3 * step(.2, .06, y)));
    }, FLAT);
    for (const s of [-1, 1]) {
      k.geo(mold(d => [d.x * .066, d.y * .092, d.z * .118], 28, 20), (x, y, z) => fur(.54 + .2 * step(.02, -.1, z) + .4 * step(-.02, -.085, y)), FLAT, 0, at(s * .108, .09, -.03));
      oval(k, s * .115, .02, .088, .031, .02, .054, POINT);
      // patas de adelante, casi negras
      k.geo(mold(d => { const u = (d.y + 1) / 2, a = mix(.028, .042, u * u); return [s * mix(.037, .046, u) + d.x * a, .013 + u * .28, mix(.128, .062, u) + d.z * a]; }, 24, 30), (x, y) => fur(1 - .72 * step(.07, .26, y)), FLAT);
      oval(k, s * .037, .02, .145, .031, .02, .04, POINT); for (const j of [-1, 0, 1]) oval(k, s * .037 + j * .015, .015, .176, .011, .013, .014, POINT);
    }
    k.geo(new THREE.SphereGeometry(1, 28, 20).scale(.084, .085, .082), (x, y, z) => fur(.75 * step(.03, -.05, z)), FLAT, 0, at(0, .405, .03));
    // collar rojo con sus puntas
    const neck = new THREE.Matrix4().makeRotationX(.2).setPosition(0, .374, .026);
    k.geo(new THREE.TorusGeometry(.083, .01, 12, 48).rotateX(PI / 2), RED, FLAT, 0, neck);
    for (const a of [-1.24, -.62, 0, .62, 1.24]) k.geo(new THREE.ConeGeometry(.029, .068, 20).rotateX(PI).scale(1, 1, .3).translate(0, -.034, 0).rotateX(-.5).translate(0, 0, .087).rotateY(a), a % 1.24 ? '#f04a4f' : RED, FLAT, 0, neck);
  });

  // cola gruesa y corta: una cadena de tramos que ondula
  const tail = []; let q = group(cat, .06, .042, -.15); q.rotation.y = -.35;
  for (let i = 0; i < 12; i++) { const r = mix(.038, .03, i / 11), l = .04; part(q, k => k.geo(new THREE.CapsuleGeometry(r, l, 6, 16).rotateZ(PI / 2).translate(l / 2, 0, 0), fur(step(-3, 2, i)), FLAT)); tail.push(q); q = group(q, l, 0, 0); }

  // cabeza ancha y cachetona, con la máscara casi negra; clarita solo en la coronilla
  const [HW, HH, HD] = [.121, .098, .1], cheek = (e, c) => (1 - .1 * max(0, -e)) * (1 - .1 * c * c), nose = (e, c) => .017 * c * c * step(.5, -.4, e);
  const head = group(cat, 0, .482, .042), skull = d => { const c = max(0, d.z); return [d.x * HW * cheek(d.y, c), d.y * HH, d.z * HD + nose(d.y, c)]; };
  const zAt = (x, y) => { const e = y / HH, a = x / (HW * cheek(e, .8)), c = Math.sqrt(max(0, 1 - a * a - e * e)); return c * HD + nose(e, c); };
  part(head, k => {
    k.geo(mold(skull, 60, 46), (x, y, z) => fur(step(.142, .078, hypot(x * .9, (y + .012) * (y > 0 ? 1.12 : 1), (z - .1) * .62))), FLAT);
    for (const s of [-1, 1]) {
      oval(k, s * .0175, -.04, zAt(.0175, -.04) - .003, .0235, .0175, .018, '#2b1e1a');
      for (let i = 0; i < 3; i++) k.geo(new THREE.CylinderGeometry(.0006, .0014, .105, 5).rotateZ(-s * PI / 2).translate(s * .052, 0, 0), '#fffaf0', 6, 0, new THREE.Matrix4().makeRotationZ(s * (.16 - i * .2)).setPosition(s * .028, -.039 - i * .005, .104));
    }
    oval(k, 0, -.058, zAt(0, -.056) - .005, .0155, .011, .013, '#2b1e1a');
    k.geo(new THREE.SphereGeometry(1, 16, 12).scale(.0115, .0074, .007), '#5a4640', FLAT, 0, at(0, -.023, zAt(0, -.023) + .003));
  });
  const ears = [-1, 1].map(s => {
    const e = group(head, s * .07, .062, -.012), leaf = (w, h, z) => mold(d => { const u = (d.y + 1) / 2; return [d.x * w * (1.1 - .72 * u), u * h, d.z * z * (1.1 - .72 * u)]; }, 24, 20); e.rotation.set(-.04, s * .3, -s * .34);
    part(e, k => { k.geo(leaf(.053, .11, .021), POINT, FLAT, 0, at(0, -.012, 0)); k.geo(leaf(.033, .077, .012), '#54403c', FLAT, 0, at(0, .0, .0145)); });
    return e;
  });
  const eyes = [-1, 1].map(s => {
    const x = s * .046, e = group(head, x, .008, zAt(x, .008) - .001); e.rotation.set(-.05, s * .4, s * .16);
    part(e, k => { oval(k, 0, 0, -.002, .0252, .02, .007, '#0d0908'); oval(k, 0, 0, .0012, .0212, .0166, .0068, '#6db9ee', 6); oval(k, 0, 0, .0048, .0112, .0132, .0044, '#08080c'); oval(k, .006, .0062, .009, .0038, .0038, .002, '#ffffff', 5); }); return e;
  });

  const look = { x: 0, y: 0, on: false };
  return {
    head, look(x, y, on) { look.x = x; look.y = y; look.on = on; },
    draw(t) {
      // sin cursor, mira al frente y de vez en cuando a Andrés
      const side = step(5, 5.6, t % 11) * (1 - step(8.4, 9, t % 11)), x = look.on ? look.x * .95 : -.8 * side + sin(t * .4) * .08, y = look.on ? look.y * .5 : -.1 - side * .22;
      head.rotation.y += (x + .42 - head.rotation.y) * .09; head.rotation.x += (-.16 + y - head.rotation.x) * .09; head.rotation.z = sin(t * .7) * .03 - side * .08;
      body.scale.set(1 + sin(t * 2.1) * .008, 1, 1 + sin(t * 2.1) * .014);
      tail.forEach((g, i) => { if (i) { const u = i / 11; g.rotation.y = -.22 + sin(t * 1.5 - i * .42) * .1 * u; g.rotation.z = (i > 7 ? .16 : 0) + sin(t * 1.5 - i * .5) * .11 * max(0, u - .45) * 2; } });
      const c = t % 6.3, blink = c < .5 ? abs(c - .25) / .25 : 1; for (const e of eyes) e.scale.y = .08 + .92 * blink;          // parpadea despacio
      ears.forEach((e, i) => { const w = (t + i * 2.3) % 5.1; e.rotation.y = (i ? 1 : -1) * (.3 + (w < .45 ? sin(w / .45 * PI * 3) * .3 : 0)); });
    },
  };
}
