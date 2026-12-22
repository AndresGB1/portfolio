// Lo que se mueve: taxis (peticiones), portería, bodega, archivo, grúa y taller.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Kit, COL, ROAD, sign, uni } from './city.js';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t), back = t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;
const M = new THREE.Matrix4(), O = new THREE.Object3D(), C = new THREE.Color();

// Convierte puntos en un recorrido con esquinas redondas, medido por distancia
function route(pts, R = 1.15) {
  const s = [];
  const add = (x, z, a) => { const p = s[s.length - 1], d = p ? p.d + Math.hypot(x - p.x, z - p.z) : 0; if (!p || d > p.d) s.push({ x, z, a, d }); };
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1], l = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / l, dz = (bz - az) / l, a = Math.atan2(dx, dz);
    add(ax + (i ? dx * R : 0), az + (i ? dz * R : 0), a);
    if (i === pts.length - 2) { add(bx, bz, a); break; }
    add(bx - dx * R, bz - dz * R, a);
    const [cx, cz] = pts[i + 2], m = Math.hypot(cx - bx, cz - bz), ex = (cx - bx) / m, ez = (cz - bz) / m, b = Math.atan2(ex, ez);
    for (let j = 1; j < 9; j++) { const t = j / 9, q = 1 - t; add(q * q * (bx - dx * R) + 2 * q * t * bx + t * t * (bx + ex * R), q * q * (bz - dz * R) + 2 * q * t * bz + t * t * (bz + ez * R), mix(a, b, ease(t))); }
  }
  return measure(s);
}
function measure(s) {
  return {
    len: s[s.length - 1].d,
    at(d) { let a = 0, b = s.length - 1; while (b - a > 1) { const m = (a + b) >> 1; s[m].d <= d ? a = m : b = m; } const p = s[a], q = s[b], t = clamp((d - p.d) / (q.d - p.d)); return [mix(p.x, q.x, t), mix(p.z, q.z, t), mix(p.a, q.a, t)]; },
    near(x, z) { let best = 1e9, r = 0; for (let d = 0; d < this.len; d += .05) { const [a, b] = this.at(d), e = (a - x) ** 2 + (b - z) ** 2; if (e < best) { best = e; r = d; } } return r; },
  };
}
const L = .62;
const lane = route(ROAD.map(([x, z], i) => { const prev = ROAD[i - 1], next = ROAD[i + 1], vert = (a, b) => a && b && a[0] === b[0]; const p = [x, z]; if (vert(prev, ROAD[i]) || vert(ROAD[i], next)) p[0] -= L; if ((prev && !vert(prev, ROAD[i])) || (next && !vert(ROAD[i], next))) p[1] += L; return p; }));
const exit = (() => { const s = []; let d = 0; const add = (x, z, a) => { const p = s[s.length - 1]; if (p) d += Math.hypot(x - p.x, z - p.z); s.push({ x, z, a, d }); }; add(-L, -7.4, 0); for (let i = 1; i <= 12; i++) { const f = i / 12 * Math.PI; add(-L * Math.cos(f), -7.4 + .5 * Math.sin(f), f); } add(L, -17.4, Math.PI); return measure(s); })();

function carGeo(color, taxi) {
  const k = new Kit(), rb = (w, h, d, r, x, y, z, c, kind) => k.geo(new RoundedBoxGeometry(w, h, d, 3, r).translate(x, y + h / 2, z), c, kind);
  rb(.6, .27, 1.16, .1, 0, .12, 0, color, 6); rb(.53, .27, .66, .09, 0, .33, -.08, COL.glass); rb(.5, .07, .52, .03, 0, .57, -.09, color, 6);
  for (const x of [-.255, .255]) { k.box(x, .36, -.09, .03, .22, .05, color); k.box(x, .3, .23, .03, .16, .04, color); k.box(x, .3, -.38, .03, .18, .05, color); }
  for (const [x, z] of [[-.27, .36], [.27, .36], [-.27, -.36], [.27, -.36]]) { const w = new THREE.CylinderGeometry(.125, .125, .1, 14).rotateZ(Math.PI / 2).translate(x, .125, z); k.geo(w, '#1b2322'); k.geo(new THREE.CylinderGeometry(.06, .06, .11, 10).rotateZ(Math.PI / 2).translate(x, .125, z), '#cfd3cd'); }
  for (const x of [-.19, .19]) { k.box(x, .22, .565, .13, .08, .04, '#fff3c4', 5); k.box(x, .22, -.565, .13, .07, .04, '#e2331f', 5); }
  if (taxi) { k.box(0, .63, -.09, .24, .1, .1, '#fffbe8', 5); for (const s of [-1, 1]) for (let i = 0; i < 7; i++) if (i % 2) k.box(s * .3, .27, -.36 + i * .12, .012, .05, .12, COL.dark); }
  return k.build();
}

export function buildLife(scene, mat, archive) {
  const inst = (geo, n, m = mat) => { const i = new THREE.InstancedMesh(geo, m, n); i.castShadow = i.receiveShadow = true; i.frustumCulled = false; i.count = 0; scene.add(i); return i; };
  const set = (mesh, i, x, y, z, ry = 0, sx = 1, sy = sx, sz = sx) => { O.position.set(x, y, z); O.rotation.set(0, ry, 0); O.scale.set(sx, sy, sz); O.updateMatrix(); mesh.setMatrixAt(i, O.matrix); };
  const kit = f => { const k = new Kit(); f(k); const m = new THREE.Mesh(k.build(), mat); m.castShadow = m.receiveShadow = true; scene.add(m); return m; };
  const stat = { passed: 0, denied: 0, queue: 0, busy: 0, opened: 0, version: 14, indexed: true };
  const events = {}; const emit = (n, v) => events[n]?.(v);
  let now = 0;

  // ---- taxis
  const taxis = inst(carGeo(COL.taxi, true), 46), pirates = inst(carGeo('#5b2a57', false), 8);
  const sGate = lane.near(-L, -7.4), sDrop = lane.near(8.4, L), sAsk = lane.near(18 - L, 11);
  let cars = [], outs = [], wait = 0, pirateNext = 0, gate = { t: 0, open: 0, bad: 0 }, barrier = 0;
  const step = dt => {
    now += dt; wait -= dt;
    const last = cars[cars.length - 1];
    if (wait <= 0 && cars.length < 44 && (!last || last.s > 1.7)) { const p = pirateNext > 0; if (p) pirateNext--; cars.push({ s: 0, v: 2, bad: p, g: 0, a: 0 }); wait = 1.7 + (cars.length * 7919 % 10) / 14; }
    for (let i = 0; i < cars.length; i++) {
      const c = cars[i], lead = cars[i - 1]; let d = lead ? lead.s - c.s - 1.5 : 99, stop = '';
      if (!c.g && sGate - c.s < d) { d = sGate - c.s; stop = 'g'; }
      if (c.g && !c.a && sAsk - c.s < d) { d = sAsk - c.s; stop = 'a'; }
      const want = Math.min(3.3, Math.sqrt(9 * Math.max(0, d - .02)));
      c.v += clamp(want - c.v, -14 * dt, 4.5 * dt); const before = c.s; c.s += Math.min(Math.max(0, c.v * dt), Math.max(0, d));
      if (before < sDrop && c.s >= sDrop) { const [x, z] = lane.at(c.s); addParcel(x, .8, z); }
      if (d < .07 && stop === 'g') {
        c.t = (c.t || 0) + dt;
        if (c.bad) { if (!c.told) { c.told = 1; gate.bad = now + 1.7; stat.denied++; emit('denied', [-L, 1.2, -7.4]); } if (c.t > 1.25) { cars.splice(i--, 1); outs.push({ s: 0, v: 0 }); } }
        else if (c.t > .16) { c.g = 1; gate.open = now + .75; stat.passed++; }
      }
      if (d < .07 && stop === 'a') { if (!c.asked) { c.asked = 1; ask(); } else if (!search) c.a = 1; }
      if (c.s > lane.len - .1) cars.splice(i--, 1);
    }
    for (let i = 0; i < outs.length; i++) { const c = outs[i]; c.v = Math.min(2.6, c.v + 2.4 * dt); c.s += c.v * dt; if (c.s > exit.len) outs.splice(i--, 1); }
    barrier += ((now < gate.open ? 1 : 0) - barrier) * (1 - Math.exp(-dt * 11));
    stepParcels(dt); stepSearch(dt); stepCrane(dt);
  };
  const arm = kit(k => { k.box(0, 0, 0, .16, .16, .16, COL.dark); for (let i = 0; i < 6; i++) k.box(.18 + i * .27, .03, 0, .27, .1, .07, i % 2 ? COL.white : COL.red); }); arm.position.set(-1.62, .85, -6.15);
  kit(k => k.box(-1.62, .07, -6.15, .3, .85, .3, COL.dark));
  const lampMat = c => new THREE.MeshBasicMaterial({ color: c }), ball = new THREE.SphereGeometry(.17, 18, 12);
  kit(k => { k.box(-.62, 2.12, -5.84, .98, .48, .16, COL.dark); k.box(-.62, 2.6, -5.9, .08, .5, .08, COL.dark); });
  const go = new THREE.Mesh(ball, lampMat('#2fd36b')), no = new THREE.Mesh(ball, lampMat('#ff3b25')); go.position.set(-.38, 2.36, -5.76); no.position.set(-.86, 2.36, -5.76); scene.add(go, no);

  // ---- bodega: los paquetes esperan en la banda y los atienden casetas
  const box = inst((() => { const k = new Kit(); k.box(0, 0, 0, .34, .3, .34, '#c98f55'); k.box(0, .005, 0, .345, .3, .07, '#f0d7a8'); return k.build(); })(), 90);
  const booth = inst((() => { const k = new Kit(); k.box(0, 0, 0, .82, .12, .82, COL.concrete); k.box(0, .12, 0, .74, .74, .7, COL.white); k.face([[-.26, .22, .356], [.26, .22, .356], [.26, .7, .356], [-.26, .7, .356]], '#24423f'); k.box(0, .86, .05, .9, .09, .95, COL.blue); k.box(0, .7, .5, .82, .05, .2, COL.taxi); return k.build(); })(), 8);
  const bulb = inst(new THREE.SphereGeometry(.1, 14, 10), 8, new THREE.MeshBasicMaterial()); bulb.castShadow = false;
  let parcels = []; const booths = Array.from({ length: 8 }, (_, i) => ({ x: 8.9 + i * .98, h: i < 2 ? 1 : 0, t: 0, hit: 0 }));
  const addParcel = (x, y, z) => parcels.length < 84 && parcels.push({ x, y, z, fx: x, fy: y, fz: z, t: 0, st: 'fly' });
  const stepParcels = dt => {
    const line = parcels.filter(p => p.st !== 'in'), want = clamp(Math.ceil(line.length / 3), 2, 8);
    line.forEach((p, i) => {
      const tx = 15.9 - (i % 19) * .4, ty = .55 + Math.floor(i / 19) * .31, tz = -2.3;
      if (p.st === 'fly') { p.t += dt * 1.5; const t = ease(clamp(p.t)); p.x = mix(p.fx, Math.min(tx, 8.6 + (i % 5) * .3), t); p.z = mix(p.fz, tz, t); p.y = mix(p.fy, ty, t) + Math.sin(t * Math.PI) * 1.5; if (p.t >= 1) p.st = 'line'; }
      else { p.x += clamp(tx - p.x, -5 * dt, 2.6 * dt); p.y += (ty - p.y) * (1 - Math.exp(-dt * 8)); p.z = tz; }
    });
    booths.forEach((b, i) => {
      b.h += ((i < want || b.t > 0 ? 1 : 0) - b.h) * (1 - Math.exp(-dt * 7)); b.hit = Math.max(0, b.hit - dt * 3);
      if (b.t > 0) { b.t -= dt; if (b.t <= 0) b.hit = 1; return; }
      if (b.h < .93 || i >= want) return;
      let best = null; for (const p of parcels) if (p.st === 'line' && (!best || Math.abs(p.x - b.x) < Math.abs(best.x - b.x))) best = p;
      if (best && Math.abs(best.x - b.x) < 2.6) { best.st = 'in'; best.t = 0; best.b = b; best.fx = best.x; best.fy = best.y; best.fz = best.z; b.t = 1.5; }
    });
    for (let i = 0; i < parcels.length; i++) { const p = parcels[i]; if (p.st !== 'in') continue; p.t += dt * 2.2; const t = ease(clamp(p.t)); p.x = mix(p.fx, p.b.x, t); p.z = mix(p.fz, -3.75, t); p.y = mix(p.fy, .4, t) + Math.sin(t * Math.PI) * .7; if (p.t >= 1) parcels.splice(i--, 1); }
    stat.queue = line.length; stat.busy = booths.filter(b => b.t > 0).length;
  };

  // ---- archivo: 96 cajones; buscar uno por uno o ir derecho
  const drawer = inst((() => { const k = new Kit(); k.box(0, 0, -.15, .7, .74, .3, COL.wood); k.box(0, .05, .005, .6, .64, .03, '#a4643a', 6); k.box(0, .44, .03, .26, .14, .02, COL.white); k.box(0, .22, .05, .2, .06, .06, COL.taxi, 5); return k.build(); })(), 96); archive.add(drawer);
  const open = new Float32Array(96), hot = new Float32Array(96); let search = null;
  const ask = () => { const goal = stat.indexed ? Math.floor(Math.random() * 96) : 34 + Math.floor(Math.random() * 50); search = { goal, i: 0, hold: 0 }; stat.opened = 0; };
  const stepSearch = dt => {
    for (let i = 0; i < 96; i++) { open[i] = Math.max(0, open[i] - dt * (hot[i] > 0 ? .6 : 3.4)); hot[i] = Math.max(0, hot[i] - dt * 1.2); }
    if (!search) return;
    if (search.hold) { open[search.goal] = 1; hot[search.goal] = 1; if ((search.hold -= dt) <= 0) search = null; return; }
    if (stat.indexed) { stat.opened = 1; search.hold = .3; return; }
    search.i += dt * 16; const n = Math.min(search.goal, Math.floor(search.i)); for (let j = Math.max(0, n - 1); j <= n; j++) open[j] = 1; stat.opened = n + 1; if (n >= search.goal) search.hold = .35;
  };

  // ---- grúa: cada despliegue pone un piso
  const MX = 31.4, MZ = 12.6, BX = 27, BZ = 14.8, TOP = 11.2, RAD = Math.hypot(BX - MX, BZ - MZ), aB = Math.atan2(-(BZ - MZ), BX - MX), aY = aB + 1.36, YX = MX + Math.cos(aY) * RAD, YZ = MZ - Math.sin(aY) * RAD, FH = .98;
  kit(k => { k.box(MX, .08, MZ, 1.7, .3, 1.7, COL.concrete); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.box(MX + a * .28, .3, MZ + b * .28, .09, TOP - .3, .09, COL.taxi);
    for (let y = .6; y < TOP; y += .62) { for (const s of [-1, 1]) { k.box(MX, y, MZ + s * .28, .56, .05, .05, COL.taxi); k.box(MX + s * .28, y, MZ, .05, .05, .56, COL.taxi); } } k.box(YX, .08, YZ, 4.4, .06, 3.4, '#b7a87f'); });
  const jib = new THREE.Group(); scene.add(jib); jib.position.set(MX, TOP, MZ);
  { const k = new Kit(); k.box(0, 0, 0, .8, .25, .8, COL.dark); k.box(.15, .2, .62, .62, .72, .55, COL.white); k.face([[-.1, .4, .9], [.4, .4, .9], [.4, .8, .9], [-.1, .8, .9]], COL.glass); k.box(0, .2, 0, .1, 1.7, .1, COL.taxi);
    for (const z of [-.2, .2]) k.box(2.2, .3, z, 8.4, .08, .08, COL.taxi); k.box(2.2, .75, 0, 8.4, .08, .08, COL.taxi); for (let i = 0; i < 17; i++) k.box(-1.8 + i * .5, .3, 0, .05, .5, .36, COL.taxi); k.box(-2.3, -.35, 0, 1, .8, .7, COL.concrete);
    const m = new THREE.Mesh(k.build(), mat); m.castShadow = true; jib.add(m); }
  const cable = new THREE.Mesh(new THREE.BoxGeometry(.05, 1, .05).translate(0, -.5, 0), new THREE.MeshLambertMaterial({ color: COL.dark })); cable.position.set(RAD, .3, 0); jib.add(cable);
  const floorGeo = (() => { const k = new Kit(); k.box(0, 0, 0, 4.2, .12, 3.4, COL.concrete); k.box(0, .12, 0, 3.9, FH - .12, 3.1, COL.brick3, 1); for (let i = 0; i < 4; i++) k.win('z', -1.45 + i * .97, .32, 1.55, .66, .5); for (let i = 0; i < 3; i++) k.win('x', -1 + i, .32, 1.95, .66, .5); return k.build(); })();
  const floors = inst(floorGeo, 8), roofS = kit(k => { k.box(0, 0, 0, 4.2, .14, 3.4, COL.concrete); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 1], [1, 0]]) k.box(a * 1.8, .1, b * 1.4, .1, .5, .1, '#8d8c80'); });
  const lights = [0, 1, 2].map(i => { const m = new THREE.Mesh(ball, lampMat('#6b7775')); m.position.set(23 + i * .6, 1.62, 13.05); scene.add(m); return m; });
  kit(k => k.box(23.6, 1.08, 12.95, 2, .88, .12, COL.dark));
  const plate = []; const showV = () => { const old = plate.pop(); if (old) { scene.remove(old); old.material.map.dispose(); old.geometry.dispose(); } const s = sign('v' + stat.version, 1.3, .56, COL.taxi, '#1c2624'); s.position.set(23.6, .72, 13.03); plate.push(s); scene.add(s); };
  let n = 3, job = null, queueD = 0, sink = 0, puff = 0;
  const stepCrane = dt => {
    puff = Math.max(0, puff - dt * 2.4);
    if (!job && queueD) { queueD--; job = { t: 0 }; }
    if (!job) return;
    job.t += dt; const t = job.t; if (n >= 7 && !job.low) { sink = clamp(t / .9); if (sink >= 1) { n = 2; sink = 0; job.low = 1; job.t = 0; } return; }
    if (t > 4.3 && !job.done) { job.done = 1; n++; puff = 1; stat.version++; showV(); emit('version'); }
    if (t > 5.4) job = null;
  };

  // ---- taller: cuatro cosas arregladas
  const toy = [0, 1, 2, 3].map(i => { const g = new THREE.Group(); g.position.set(33, .39, 24.6 + i * 3.7); g.rotation.y = .62; scene.add(g); return g; }), lift = [0, 0, 0, 0];
  const part = (g, f, m = mat) => { const k = new Kit(); f(k); const q = new THREE.Mesh(k.build(), m); q.castShadow = q.receiveShadow = true; g.add(q); return q; };
  part(toy[0], k => k.geo(new RoundedBoxGeometry(2.3, .2, 1.25, 3, .08).translate(0, .16, 0), COL.dark));
  const keys = new THREE.InstancedMesh(new RoundedBoxGeometry(.17, .12, .19, 2, .03), new THREE.MeshLambertMaterial(), 50); keys.castShadow = true; toy[0].add(keys);
  for (let i = 0; i < 50; i++) keys.setColorAt(i, C.set(i === 13 || i === 36 ? COL.taxi : i % 10 === 9 ? COL.red : COL.white));
  part(toy[1], k => k.geo(new RoundedBoxGeometry(2.4, .14, .8, 3, .06).translate(0, .07, 0), COL.dark));
  const wins = [0, 1, 2, 3, 4].map(i => { const ghost = i === 1 || i === 3, m = part(toy[1], k => { k.box(0, 0, 0, .4, .95, .06, ghost ? '#dfe8e6' : COL.white); if (!ghost) { k.box(0, .82, .005, .4, .13, .06, [COL.blue, '', COL.red, '', '#2f8f5b'][i]); for (let j = 0; j < 4; j++) k.box(-.03, .14 + j * .15, .01, .26, .05, .06, '#c8d2cf'); } }, ghost ? cityMat(mat, .38) : mat); m.position.set(-.96 + i * .48, .14, 0); m.castShadow = !ghost; return m; });
  part(toy[2], k => { k.cyl(0, 0, 0, .5, .12, COL.concrete, .5, 24); k.cyl(0, .1, 0, .06, 1.5, COL.dark, .045, 10); k.ball(0, 1.66, 0, .13, COL.red); });
  const waves = [0, 1, 2].map(i => { const m = new THREE.Mesh(new THREE.TorusGeometry(.36 + i * .27, .055, 10, 30, 1.7), new THREE.MeshLambertMaterial({ color: COL.blue, emissive: COL.blue, emissiveIntensity: .25 })); m.rotation.z = .72; m.position.y = 1.66; m.castShadow = true; toy[2].add(m); return m; });
  part(toy[3], k => { k.geo(new RoundedBoxGeometry(1.9, 1.24, .3, 3, .06).translate(0, .72, 0), COL.white); k.face([[-.9, 1.3, .16], [0, .58, .175], [.9, 1.3, .16]], COL.blue); k.face([[-.86, .16, .156], [-.18, .74, .165], [-.86, 1.2, .156]], '#e6e0d0'); k.face([[.86, .16, .156], [.86, 1.2, .156], [.18, .74, .165]], '#e6e0d0'); k.cyl(0, 0, 0, .5, .12, COL.concrete, .5, 24); k.ball(.86, 1.34, .12, .2, COL.red); });
  let active = -1;

  // ---- Andrés, sentado en el muro de la plaza con el computador
  const me = new THREE.Group(); me.position.set(48.75, .58, 36.92); me.rotation.y = .72; me.scale.setScalar(1.12); scene.add(me);
  const SKIN = '#dfa883', HAIR = '#1f1714', JEAN = '#26324d', SHIRT = '#2a5aa6';
  const limb = (k, a, b, r, c, kind = 6) => { const p = new THREE.Vector3(...a), q = new THREE.Vector3(...b), d = q.clone().sub(p), g = new THREE.CapsuleGeometry(r, d.length(), 6, 14); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())); g.translate(...p.add(q).multiplyScalar(.5)); k.geo(g, c, kind); };
  const oval = (k, x, y, z, a, b, c, col, kind = 6) => k.geo(new THREE.SphereGeometry(1, 26, 18).scale(a, b, c).translate(x, y, z), col, kind);
  part(me, k => {
    for (const s of [-1, 1]) { limb(k, [s * .09, .09, 0], [s * .3, .1, .15], .075, JEAN); limb(k, [s * .3, .09, .15], [-s * .06, .07, .29], .062, JEAN); k.geo(new RoundedBoxGeometry(.1, .085, .2, 3, .035).rotateY(-s * 1.05).translate(-s * .14, .055, .31), '#e9e6df', 6); }
    k.geo(new RoundedBoxGeometry(.33, .4, .2, 5, .085).translate(0, .3, -.02), SHIRT, 7); oval(k, 0, .465, -.02, .185, .07, .1, SHIRT, 7);
    k.geo(new THREE.CylinderGeometry(.045, .052, .1, 14).translate(0, .53, -.01), SKIN, 6); k.face([[-.035, .515, .078], [0, .43, .09], [.035, .515, .078]], '#f4f2ec', 6);
    limb(k, [-.17, .43, -.01], [-.25, .25, .04], .052, SHIRT, 7); limb(k, [-.25, .25, .04], [-.12, .19, .2], .045, SHIRT, 7); oval(k, -.1, .19, .225, .042, .03, .045, SKIN);
    k.geo(new RoundedBoxGeometry(.32, .018, .2, 2, .008).translate(0, .165, .23), '#c9ced1', 6); k.geo(new RoundedBoxGeometry(.32, .2, .014, 2, .006).rotateX(.32).translate(0, .265, .365), '#c9ced1', 6); k.geo(new THREE.CircleGeometry(.022, 16).rotateX(.32 - 0).translate(0, .27, .376), COL.taxi, 5);
  });
  const head = new THREE.Group(); head.position.set(0, .575, 0); me.add(head);
  part(head, k => {
    oval(k, 0, .11, 0, .112, .137, .117, SKIN); for (const s of [-1, 1]) { oval(k, s * .112, .1, -.005, .018, .032, .022, SKIN); oval(k, s * .042, .118, .107, .0125, .017, .01, '#1a1412'); k.geo(new RoundedBoxGeometry(.045, .011, .014, 2, .004).rotateZ(-s * .1).translate(s * .043, .156, .108), HAIR, 6); }
    oval(k, 0, .085, .118, .014, .019, .016, '#d39a75'); k.geo(new THREE.TorusGeometry(.036, .0085, 8, 18, Math.PI).rotateZ(Math.PI).translate(0, .06, .108), '#fffaf4', 6);
    k.geo(new THREE.SphereGeometry(1, 26, 14, 0, 6.2832, 0, 1.45).scale(.121, .125, .124).rotateX(-.34).translate(0, .142, -.012), HAIR, 6); for (const [x, y, z, q] of [[-.065, .235, .062, .046], [-.018, .252, .072, .052], [.035, .25, .066, .05], [.076, .226, .045, .042], [0, .258, .01, .06], [-.05, .245, 0, .056], [.052, .245, -.005, .056]]) oval(k, x, y, z, q * 1.15, q * .8, q, HAIR);
    for (const s of [-1, 1]) k.geo(new RoundedBoxGeometry(.016, .062, .05, 2, .006).translate(s * .109, .15, .022), HAIR, 6);
  });
  const armR = new THREE.Group(); armR.position.set(.17, .43, -.01); me.add(armR);
  const fore = new THREE.Group(); fore.position.set(.13, -.08, .03); armR.add(fore);
  part(armR, k => limb(k, [0, 0, 0], [.13, -.08, .03], .052, SHIRT, 7)); part(fore, k => { limb(k, [0, 0, 0], [.03, .19, .03], .045, SHIRT, 7); oval(k, .036, .262, .036, .04, .05, .024, SKIN); for (let i = 0; i < 4; i++) limb(k, [.012 + i * .017, .29, .036], [.004 + i * .023, .335 - Math.abs(i - 1.5) * .008, .036], .0095, SKIN); limb(k, [.004, .255, .04], [-.022, .285, .044], .0105, SKIN); });

  // el farol que lo alumbra de noche
  const warm = new THREE.PointLight('#ffad62', 0, 7, 1.6); warm.position.set(49.7, 1.75, 38); scene.add(warm);

  // ---- charcos de luz para la noche
  const glowMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...uni, tint: { value: new THREE.Color('#ffb45e') } },
    vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec2 vU; uniform float uNight; uniform vec3 tint; void main(){ float d = length(vU - .5) * 2.; float a = pow(max(0., 1. - d), 1.8) * uNight * .62; gl_FragColor = vec4(tint * a, a); }' });
  const pool = (n, w, h, oz = 0) => { const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(w, h).rotateX(-Math.PI / 2).translate(0, .1, oz), glowMat, n); m.frustumCulled = false; scene.add(m); return m; };
  const beams = pool(46, 1.7, 3.2, 1.9); beams.count = 0;
  const setLamps = lamps => { const p = pool(lamps.length, 5, 5); lamps.forEach(([x, z, dx, dz], i) => set(p, i, x + dx * .5, 0, z + dz * .5)); };

  function draw(time) {
    let i = 0, j = 0; const pop = s => clamp(Math.min(s, lane.len - s) / .8 + .2);
    for (const c of cars) { const [x, z, a] = lane.at(c.s), y = .08 + Math.sin(c.s * 9) * .006; if (c.bad) set(pirates, j++, x + (c.told ? Math.sin(time * 34) * .025 : 0), y, z, a); else { set(taxis, i, x, y, z, a, pop(c.s)); set(beams, i++, x, 0, z, a); } }
    for (const c of outs) { const [x, z, a] = exit.at(c.s); set(pirates, j++, x, .08, z, a); }
    taxis.count = beams.count = i; pirates.count = j; for (const m of [taxis, pirates, beams]) m.instanceMatrix.needsUpdate = true;
    arm.rotation.z = barrier * 1.35; const bad = now < gate.bad; go.material.color.set(!bad && barrier > .3 ? '#3dea7a' : '#1f4a35'); no.material.color.set(bad ? (Math.sin(time * 22) > -.3 ? '#ff3b25' : '#7a2018') : barrier > .3 ? '#5a231c' : '#d8432f');

    parcels.forEach((p, q) => set(box, q, p.x, p.y, p.z, p.st === 'fly' ? p.t * 3 : 0, p.st === 'in' ? 1 - ease(clamp(p.t * 1.1 - .45)) * .7 : 1)); box.count = parcels.length; box.instanceMatrix.needsUpdate = true;
    booths.forEach((b, q) => { const w = b.t > 0 ? Math.sin(time * 26 + q) * .035 : 0, h = Math.max(.001, b.h); set(booth, q, b.x, .1 - (1 - h) * .3, -3.95, 0, 1 - w * .5, h * (1 + w + b.hit * .1), 1 - w * .5); set(bulb, q, b.x, .1 + h * 1.06, -3.6, 0, h); bulb.setColorAt(q, C.set(b.t > 0 ? '#ffd21f' : b.hit > 0 ? '#3dea7a' : '#6b7775')); });
    booth.count = bulb.count = 8; booth.instanceMatrix.needsUpdate = bulb.instanceMatrix.needsUpdate = bulb.instanceColor.needsUpdate = true;

    for (let q = 0; q < 96; q++) { const f = q < 48 ? 0 : 1, r = Math.floor((q % 48) / 6), c = q % 6, y = 7.62 - r * .93, a = -2.05 + c * .82, o = .13 + ease(open[q]) * .5; if (f) set(drawer, q, 15.6 + o - .1, y, 11 - a, Math.PI / 2, 1); else set(drawer, q, 13 + a, y, 13.6 + o - .1, 0, 1); drawer.setColorAt(q, C.set(hot[q] > .02 ? '#ffe28a' : '#ffffff').multiplyScalar(hot[q] > .02 ? 1.7 : 1)); }
    drawer.count = 96; drawer.instanceMatrix.needsUpdate = drawer.instanceColor.needsUpdate = true;

    let a = aB + .5, drop = 3.2, fl = null; const t = job && (n < 7 || job.low || job.done) ? job.t : 0;
    if (job && t) {
      lights.forEach((m, q) => m.material.color.set(t > .3 + q * .35 ? '#3dea7a' : t > q * .35 ? '#ffd21f' : '#6b7775'));
      const roof = .24 + (job.done ? n - 1 : n) * FH, s1 = ease(clamp((t - 1.05) / .5)), up = ease(clamp((t - 1.6) / .7)), sw = ease(clamp((t - 2.1) / 1.2)), dn = ease(clamp((t - 3.3) / 1)), bk = ease(clamp((t - 4.5) / .8));
      a = mix(mix(aB + .5, aY, ease(clamp(t / 1))), aB, sw); a = mix(a, aB + .5, bk);
      const hi = TOP - 3.2, y = mix(mix(.14, hi, up), roof, dn); drop = mix(mix(3.2, TOP + .3 - .14 - FH, s1), TOP + .3 - hi - FH, up); drop = mix(drop, TOP + .3 - roof - FH, dn); drop = mix(drop, 3.2, bk);
      if (!job.done) fl = [MX + Math.cos(a) * RAD, y, MZ - Math.sin(a) * RAD, (a - aB) * (1 - dn)];
    } else { lights.forEach(m => m.material.color.set('#3dea7a')); a = aB + .5 + Math.sin(time * .25) * .12; if (queueD === 0) fl = null; }
    jib.rotation.y = a; cable.scale.y = drop;
    let q = 0; const down = sink ? ease(sink) * 7 * FH : 0;
    for (; q < n; q++) { const w = puff * Math.sin(puff * 14) * .02; set(floors, q, BX, .24 + q * FH - down, BZ, 0, 1 + w, 1, 1 + w); }
    if (fl) set(floors, q++, ...fl); floors.count = q; floors.instanceMatrix.needsUpdate = true; roofS.position.set(BX, .24 + n * FH - down, BZ);

    { const w = Math.max(0, Math.sin(time * .9)) > .12 ? 1 : 0; fore.rotation.z = Math.sin(time * 7.5) * .3 * w - .12; head.rotation.z = Math.sin(time * 1.3) * .045; head.rotation.y = Math.sin(time * .6) * .16; }
    for (let i = 0; i < 4; i++) { lift[i] += ((i === active ? 1 : 0) - lift[i]) * .12; toy[i].position.y = .39 + lift[i] * (.32 + Math.abs(Math.sin(time * 3.4)) * .16); toy[i].rotation.y = .62 + lift[i] * Math.sin(time * 1.7) * .22; }
    for (let i = 0; i < 50; i++) { const c = i % 10, r = Math.floor(i / 10), p = Math.max(0, Math.sin(time * (active === 0 ? 7 : 1.6) - c * .7 - r * 1.3) - .72) * .3; M.makeTranslation(-1 + c * .222, .3 - p, -.46 + r * .23); keys.setMatrixAt(i, M); } keys.instanceMatrix.needsUpdate = true;
    wins.forEach((w, i) => { if (i === 1 || i === 3) { const s = active === 1 ? Math.max(.001, w.scale.y - .06) : Math.min(1, w.scale.y + .04); w.scale.y = s; w.visible = s > .02; } else { const to = active === 1 ? (i / 2 - 1) * .62 : -.96 + i * .48; w.position.x += (to - w.position.x) * .1; } });
    waves.forEach((w, i) => { const s = (time * (active === 2 ? 1.6 : .7) - i * .33) % 1; w.scale.setScalar(1 + .06 * Math.sin(s * 6.28)); w.material.emissiveIntensity = .15 + .9 * Math.max(0, Math.sin(s * 6.28)) * (active === 2 ? 1 : .4); });
  }
  showV(); for (let i = 0; i < 620; i++) step(.08);
  stat.passed = 0; stat.denied = 0;
  return { step, draw, stat, on: (n, f) => events[n] = f, setLamps, glow: glowMat, warm,
    pirate() { pirateNext++; wait = 0; const f = cars.findLast(c => !c.g && !c.bad && c.s < 6.5); if (f) { f.bad = true; pirateNext--; } },
    flood() { for (let i = 0; i < 24; i++) parcels.length < 84 && parcels.push({ x: 0, y: 9, z: 0, fx: 8 + Math.random() * 5, fy: 6 + i * .5, fz: -1.4, t: -i * .07, st: 'fly' }); },
    index(v) { stat.indexed = v; if (v && search && !search.hold) { search.i = 0; search.hold = .3; } }, deploy() { if (queueD < 2) queueD++; }, focus(i) { active = i; } };
}
function cityMat(m, o) { const c = m.clone(); c.onBeforeCompile = m.onBeforeCompile; c.transparent = true; c.opacity = o; c.depthWrite = false; return c; }
