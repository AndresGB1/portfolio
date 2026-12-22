// Une todo: la cámara baja por la calle con el scroll, se prende la luz de cada parada y los botones mueven la ciudad.
import * as THREE from 'three';
import { buildCity, cityMaterial, uni } from './city.js';
import { buildLife } from './life.js';

const $ = s => document.querySelector(s), root = document.documentElement;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// --- idioma y correo: funcionan aunque no haya 3D
const cv = () => document.querySelectorAll('.cv').forEach(a => a.href = a.href.replace(/-(ES|EN)\.pdf/, `-${root.lang.toUpperCase()}.pdf`)); cv();
$('#lang').onclick = () => { root.lang = root.lang === 'es' ? 'en' : 'es'; cv(); try { localStorage.setItem('lang', root.lang); } catch {} };
$('#copy').onclick = async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText('a.galvisbolivar@gmail.com'); b.setAttribute('aria-pressed', 'true'); setTimeout(() => b.setAttribute('aria-pressed', 'false'), 1800); } catch { getSelection().selectAllChildren($('.mail')); } };

const secs = [...document.querySelectorAll('main > section')], links = [...document.querySelectorAll('nav a')], cab = $('#cab');
let centers = [], navX = [];
const measure = () => { centers = secs.map((s, i) => { const h = innerHeight, m = i === 0 ? 0 : i === secs.length - 1 ? document.documentElement.scrollHeight - h : s.offsetTop + s.offsetHeight / 2 - h / 2 + (innerWidth < 900 ? s.offsetHeight * .13 : 0); return Math.max(0, m); }); navX = links.map(a => a.offsetLeft + a.offsetWidth / 2); };
const where = () => { const y = scrollY; let i = 0; while (i < centers.length - 2 && y > centers[i + 1]) i++; return i + clamp((y - centers[i]) / (centers[i + 1] - centers[i])); };

// los enlaces llevan justo al punto donde la ciudad queda encuadrada
document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const i = secs.findIndex(s => '#' + s.id === a.getAttribute('href')); if (i < 0) return; e.preventDefault(); measure(); scrollTo({ top: centers[i], behavior: calm ? 'instant' : 'smooth' }); history.replaceState(null, '', a.getAttribute('href')); }));

// --- siempre es de noche: de dónde viene la luna en cada parada, cuánto alumbra y cuánta luz queda en la sombra
const SKY = [[-.5, 1.1, .8, .7, 1.12], [-.5, 1.1, .8, 1.05, 1.3], [-.4, 1.1, .8, 1.05, 1.3], [-.2, 1.1, .85, 1.05, 1.3], [.1, 1.1, .85, 1.05, 1.3], [.3, 1.1, .85, 1.05, 1.3], [0, 1.1, .8, 1.05, 1.3], [-.5, 1.1, .8, .7, 1.12]]
  .map(([x, y, z, moon, shade]) => ({ d: new THREE.Vector3(x, y, z).normalize(), moon, shade }));
// a dónde mira la cámara en cada parada: x, z, alto visible, ancho mínimo; y lo mismo en angosto
const CAM = [[26, 9, 54, 80, 37], [-1, -7, 13, 23, 9.5], [11.6, -1.2, 14.5, 25, 11.5], [16, 8.8, 19.6, 30, 11], [28.4, 14.6, 22.5, 35, 12.5], [32.6, 29.6, 14.5, 25, 12], [46.6, 34, 17, 28, 15], [49.15, 36.75, 4.5, 7.2, 4]];
// encuadres propios para pantallas angostas, donde la tarjeta tapa la mitad de abajo
const SLIM = { 3: [13.6, 6.6, 17, 26, 15], 4: [28.8, 11, 22, 28, 16.5], 5: [32.8, 31.4, 14.5, 25, 17.5], 7: [49.2, 36.8, 3.6, 7.2, 3.1] };

// el foco cálido de cada parada: x, alto, z, fuerza y alcance
const SPOT = [[49.7, 1.75, 38, 9, 7], [1.6, 3.6, -2.6, 36, 15], [11.5, 4, -1.4, 46, 16], [18.5, 5, 14.4, 76, 19], [29.5, 6.5, 19, 80, 19], [34.6, 4.2, 30.6, 50, 17], [46.8, 5.5, 36.4, 50, 16], [49.7, 1.75, 38, 9, 7]];

function start() {
  const canvas = $('#city'), gl = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.setClearColor('#304946'); uni.uNight.value = 1; uni.uLit.value = .72;
  const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 260), eye = new THREE.Vector3(1, .9, 1).normalize().multiplyScalar(120);
  const hemi = new THREE.HemisphereLight('#4168dc', '#1f4558', 1.2), sun = new THREE.DirectionalLight('#a9bdff', 1); sun.castShadow = true;
  sun.shadow.mapSize.set(innerWidth < 900 ? 1536 : 2560, innerWidth < 900 ? 1536 : 2560); sun.shadow.bias = -.0004; sun.shadow.normalBias = .035; sun.shadow.radius = 2.5; scene.add(hemi, sun, sun.target);
  const mat = cityMaterial(), city = buildCity(scene, mat), life = buildLife(scene, mat, city.archive); life.setLamps(city.lamps);

  let W = 0, H = 0, wide = true, soft = 1, sum = 0, seen = 0;
  // si el equipo va lento baja la nitidez y las sombras; si se recupera, la sube
  const pace = s => { sum += s; if (++seen < 80) return; const ms = sum / seen * 1000; seen = sum = 0; const to = ms > 27 ? .55 : ms < 14 ? 1 : soft; if (to !== soft) { soft = to; resize(); } };
  const resize = () => { W = innerWidth; H = canvas.clientHeight; wide = W >= 900; gl.setPixelRatio(Math.max(1, Math.min(devicePixelRatio, wide ? 2 : 1.75) * soft)); gl.setSize(W, H, false); measure(); };
  resize(); addEventListener('resize', resize); { const i = secs.findIndex(s => '#' + s.id === location.hash); if (i > 0) scrollTo({ top: centers[i], behavior: 'instant' }); } new ResizeObserver(measure).observe($('main'));

  // --- botones
  const tag = $('#tag'); let tagAt = null, tagT = 0, touched = false, idx = $('#index');
  $('#pirate').onclick = () => life.pirate(); $('#flood').onclick = () => life.flood(); $('#deploy').onclick = () => life.deploy();
  const setIndex = v => { life.index(v); idx.setAttribute('aria-pressed', v); };
  idx.onclick = () => { touched = true; setIndex(!life.stat.indexed); };
  life.on('denied', p => { tag.textContent = root.lang === 'es' ? '401: no tiene permiso' : '401: not authorized'; tagAt = new THREE.Vector3(...p); tagT = performance.now() + 2100; });
  document.querySelectorAll('#taller li a').forEach((a, i) => { a.onpointerenter = a.onfocus = () => life.focus(i); a.onpointerleave = a.onblur = () => life.focus(-1); });
  const nums = { ok: () => life.stat.passed, no: () => life.stat.denied, q: () => life.stat.queue, b: () => life.stat.busy, d: () => life.stat.opened, v: () => 'v' + life.stat.version }, els = Object.keys(nums).map(k => [$('#n-' + k), nums[k]]);

  // el muñequito y el gato miran el cursor; con el dedo no hay cursor, así que miran al frente
  let mouse = null; addEventListener('pointermove', e => { mouse = e.pointerType === 'mouse' ? { x: e.clientX, y: e.clientY } : null; }); document.documentElement.addEventListener('pointerleave', () => { mouse = null; });
  let p = null, last = performance.now(), stop = -1, tick = 0, time = 0; const T = new THREE.Vector3(), v = new THREE.Vector3(), dir = new THREE.Vector3();
  function frame(t) {
    const raw = Math.min(.3, (t - last) / 1000), dt = Math.min(.05, raw); last = t; pace(raw); time += calm ? 0 : dt;
    const goal = where(); p = p === null || calm ? goal : p + (goal - p) * (1 - Math.exp(-raw * 9));
    const i = Math.min(CAM.length - 2, Math.floor(p)), f = p - i, k = clamp((f - .16) / .68), e = k * k * k * (k * (k * 6 - 15) + 10), a = (!wide && SLIM[i]) || CAM[i], b = (!wide && SLIM[i + 1]) || CAM[i + 1], A = SKY[i], B = SKY[i + 1];
    // la luna, y el foco que se apaga en un sitio y se prende en el siguiente
    dir.copy(A.d).lerp(B.d, e).normalize(); sun.intensity = mix(A.moon, B.moon, e); hemi.intensity = mix(A.shade, B.shade, e);
    { const c = e < .5 ? SPOT[i] : SPOT[i + 1], q = Math.abs(e * 2 - 1); life.warm.position.set(c[0], c[1], c[2]); life.warm.distance = c[4]; life.warm.intensity = c[3] * q * q; }
    // la cámara
    const asp = W / H, size = q => wide ? Math.max(q[2], q[3] / asp) : Math.max(q[4] / asp, q[2] * .8), h = mix(size(a), size(b), e), w = h * asp;
    const last7 = i === 6 ? e : 0, fx = wide ? mix(.7, .69, last7) : .5, fy = wide ? .5 : mix(.3, .36, last7);
    T.set(mix(a[0], b[0], e), wide ? 1.2 : .8, mix(a[1], b[1], e)); cam.position.copy(T).add(eye); cam.lookAt(T);
    cam.left = -w * fx; cam.right = w * (1 - fx); cam.top = h * fy; cam.bottom = -h * (1 - fy); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    // el archivo sale del piso al llegar, para no tapar el texto de antes
    const s3 = q => { const c = clamp(q); return c * c * (3 - 2 * c); }, pop = Math.max(1 - s3((p - .3) / .4), s3((p - 2.2) / .55)); city.archive.position.y = (pop - 1) * 11.6; city.archive.visible = pop > .001;
    // las sombras siguen a la cámara
    const r = Math.min(62, Math.hypot(w * .62, h * .95) * .62 + 6), s = sun.shadow.camera; v.set((.5 - fx) * w, 0, 0).applyQuaternion(cam.quaternion); v.y = 0; v.x += (fy - .5) * -h * 0; const cx = T.x + v.x, cz = T.z + v.z;
    sun.target.position.set(cx, 0, cz); sun.position.set(cx, 0, cz).addScaledVector(dir, 90); if (Math.abs(s.right - r) > .3) { s.left = s.bottom = -r; s.right = s.top = r; s.near = 10; s.far = 190; s.updateProjectionMatrix(); }

    const near = Math.round(p);
    if (near !== stop) { stop = near; links.forEach((l, q) => q === near - 1 ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current')); if (!touched) setIndex(near !== 3); }
    root.classList.toggle('moved', p > .45); const q = clamp(p - 1, 0, links.length - 1), qi = Math.min(links.length - 2, Math.floor(q)); cab.style.left = mix(navX[qi], navX[qi + 1], q - qi) + 'px'; cab.style.opacity = p < .5 ? 0 : 1;

    if (!calm) life.step(dt); else if (busy > 0) { busy -= dt; life.step(dt); time += dt; }
    life.draw(time); if (!(tick++ % 6)) for (const [el, g] of els) { const x = String(g()); if (el.textContent !== x) el.textContent = x; }
    if (p > 5.5) for (const who of [life.andres, life.gato]) { who.head.getWorldPosition(v).project(cam); who.look(mouse ? clamp((mouse.x / W * 2 - 1 - v.x) * 1.3, -1, 1) : 0, mouse ? clamp((mouse.y / H * 2 - 1 + v.y) * 1.3, -1, 1) : 0, !!mouse); }
    if (tagAt) { v.copy(tagAt).project(cam); tag.style.transform = `translate(calc(${(v.x + 1) / 2 * W}px - 50%), calc(${(1 - v.y) / 2 * H}px - 100% - 8px))`; tag.style.opacity = t < tagT && p > .3 && p < 1.7 ? 1 : 0; if (t > tagT + 400) tagAt = null; }
    gl.shadowMap.autoUpdate = soft === 1 || tick % 2 === 0; gl.render(scene, cam); if (!city.first) { city.first = performance.now(); canvas.classList.add('on'); }
  }
  let busy = 0; if (calm) document.querySelectorAll('.try .btn').forEach(b => b.addEventListener('click', () => busy = 8));
  gl.setAnimationLoop(t => document.hidden || frame(t));
  window.city = { first: () => city.first, go: i => scrollTo({ top: centers[i], behavior: 'instant' }), life, gl, cam, verts: city.verts, scene };
}
document.fonts.load('800 80px "Overpass Variable"').catch(() => {}).then(() => { try { start(); } catch (e) { console.error(e); root.classList.add('flat'); measure(); } });
