// El gato siamés, sentado en el muro al lado de Andrés: mueve la cola y las orejas, parpadea despacio y persigue el cursor.
import * as THREE from 'three';
import { Kit } from './city.js';
import { mold, mix, step } from './andres.js';

const { sin, cos, max, abs, hypot, PI } = Math, FLAT = 8;
const CREAM = new THREE.Color('#ecdfc6'), TAN = new THREE.Color('#b08d6e'), POINT = new THREE.Color('#33241f');
// del crema al café oscuro, pasando por un canela
const fur = t => t < .5 ? CREAM.clone().lerp(TAN, t * 2) : TAN.clone().lerp(POINT, t * 2 - 1);

export function buildGato(scene, mat) {
  const cat = new THREE.Group(); cat.position.set(49.74, .58, 36.86); cat.rotation.y = .62; cat.scale.setScalar(1.18); scene.add(cat);
  const part = (g, f) => { const k = new Kit(); f(k); const m = new THREE.Mesh(k.build(), mat); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  const group = (g, x, y, z) => { const q = new THREE.Group(); q.position.set(x, y, z); g.add(q); return q; };
  const at = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z);
  const oval = (k, x, y, z, a, b, c, col, kind = FLAT) => k.geo(new THREE.SphereGeometry(1, 24, 16).scale(a, b, c), col, kind, 0, at(x, y, z));

  // cuerpo sentado: ancho abajo, angosto en el cuello
  const body = group(cat, 0, 0, 0);
  part(body, k => {
    k.geo(mold(d => { const u = (d.y + 1) / 2, a = mix(.148, .07, step(.1, 1, u)); return [d.x * a, .205 + d.y * .205, mix(-.055, .04, u) + d.z * a * mix(1.15, 1, u)]; }, 40, 32), (x, y, z) => fur(.3 * step(.02, -.16, z) * step(.3, .05, y)), FLAT);
    for (const s of [-1, 1]) {
      k.geo(mold(d => [d.x * .062, d.y * .088, d.z * .112], 28, 20), (x, y, z) => fur(.55 * step(-.01, -.08, y)), FLAT, 0, at(s * .098, .088, -.03));
      oval(k, s * .108, .019, .086, .028, .019, .052, POINT);
      // patas de adelante, oscuras de la mitad para abajo
      k.geo(mold(d => { const u = (d.y + 1) / 2, a = mix(.0235, .036, u * u); return [s * mix(.036, .044, u) + d.x * a, .013 + u * .27, mix(.118, .06, u) + d.z * a]; }, 24, 30), (x, y) => fur(1 - step(.05, .17, y)), FLAT);
      oval(k, s * .036, .018, .136, .027, .018, .038, POINT); for (const j of [-1, 0, 1]) oval(k, s * .036 + j * .013, .014, .165, .0095, .012, .0125, POINT);
    }
  });

  // cola: una cadena de tramos cortos que ondula
  const tail = []; let q = group(cat, .05, .034, -.15); q.rotation.y = -.35;
  for (let i = 0; i < 13; i++) { const r = mix(.027, .017, i / 12), l = .044; part(q, k => k.geo(new THREE.CapsuleGeometry(r, l, 6, 14).rotateZ(PI / 2).translate(l / 2, 0, 0), fur(step(-1, 4, i)), FLAT)); tail.push(q); q = group(q, l, 0, 0); }

  // cabeza en cuña, con la máscara oscura en el centro de la cara
  const head = group(cat, 0, .452, .045), skull = d => { const low = max(0, -d.y), f = max(0, d.z); return [d.x * .104 * (1 - .24 * low) * (1 - .2 * f * f), d.y * .087, d.z * .094 + .016 * f * f * step(.5, -.4, d.y)]; };
  const zAt = (x, y) => { const e = y / .087, a = x / (.104 * (1 - .24 * max(0, -e))), c = Math.sqrt(max(0, 1 - a * a - e * e)); return c * .094 + .016 * c * c * step(.5, -.4, e); };
  part(head, k => {
    k.geo(mold(skull, 56, 42), (x, y, z) => fur(step(.106, .046, hypot(x * .92, (y + .012) * (y > 0 ? .95 : 1.1), (z - .1) * .55))), FLAT);
    for (const s of [-1, 1]) {
      oval(k, s * .0165, -.036, zAt(.0165, -.036) - .002, .0215, .0165, .017, '#4a352d');
      for (let i = 0; i < 3; i++) k.geo(new THREE.CylinderGeometry(.0006, .0014, .1, 5).rotateZ(-s * PI / 2).translate(s * .05, 0, 0), '#fffaf0', 6, 0, new THREE.Matrix4().makeRotationZ(s * (.2 - i * .19)).setPosition(s * .026, -.034 - i * .005, .098));
    }
    oval(k, 0, -.053, zAt(0, -.05) - .004, .014, .01, .012, '#4a352d');
    k.geo(new THREE.SphereGeometry(1, 16, 12).scale(.0105, .0068, .007), '#1a1110', FLAT, 0, at(0, -.0205, zAt(0, -.02) + .003));
  });
  const ears = [-1, 1].map(s => {
    const e = group(head, s * .06, .05, -.01); e.rotation.set(-.06, s * .3, -s * .3);
    part(e, k => { k.geo(new THREE.CylinderGeometry(.006, .052, .118, 28, 6).scale(1, 1, .42), (x, y) => fur(.55 + .45 * step(-.06, -.01, y)), FLAT, 0, at(0, .05, 0)); k.geo(new THREE.CylinderGeometry(.004, .034, .086, 24).scale(1, 1, .3), '#8a5f55', FLAT, 0, at(0, .042, .0135)); });
    return e;
  });
  const eyes = [-1, 1].map(s => {
    const x = s * .041, e = group(head, x, .007, zAt(x, .007) - .001); e.rotation.set(-.05, s * .42, s * .2);
    part(e, k => { oval(k, 0, 0, -.002, .0238, .0188, .007, '#120c0b'); oval(k, 0, 0, .0012, .0205, .0158, .0068, '#55b4f7', 6); oval(k, 0, 0, .0052, .0056, .0135, .0042, '#0a0a10'); oval(k, .0062, .0066, .0082, .0038, .0038, .002, '#ffffff', 5); }); return e;
  });

  const look = { x: 0, y: 0, on: false };
  return {
    head, look(x, y, on) { look.x = x; look.y = y; look.on = on; },
    draw(t) {
      // sin cursor, mira al frente y de vez en cuando a Andrés
      const side = step(5, 5.6, t % 11) * (1 - step(8.4, 9, t % 11)), x = look.on ? look.x * .95 : -.85 * side + sin(t * .4) * .08, y = look.on ? look.y * .5 : -.1 - side * .22;
      head.rotation.y += (x - head.rotation.y) * .09; head.rotation.x += (-.16 + y - head.rotation.x) * .09; head.rotation.z = sin(t * .7) * .03 - side * .08;
      body.scale.set(1 + sin(t * 2.1) * .008, 1, 1 + sin(t * 2.1) * .014);
      tail.forEach((g, i) => { if (i) { const u = i / 12; g.rotation.y = -.2 + sin(t * 1.5 - i * .42) * .1 * u; g.rotation.z = (i > 7 ? .2 : 0) + sin(t * 1.5 - i * .5) * .11 * max(0, u - .45) * 2; } });
      const c = t % 6.3, blink = c < .5 ? abs(c - .25) / .25 : 1; for (const e of eyes) e.scale.y = .08 + .92 * blink;          // parpadea despacio
      ears.forEach((e, i) => { const w = (t + i * 2.3) % 5.1; e.rotation.y = (i ? 1 : -1) * (.3 + (w < .45 ? sin(w / .45 * PI * 3) * .3 : 0)); });
    },
  };
}
