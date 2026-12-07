// THE CIRCUIT OF THE DAMNED (ui/Afterlife.js: Hell's own race, reached only through Hell - the burning gantry somewhere
// in its dark). A road with no ground under it: a ribbon of black asphalt winding and climbing and dropping over a sea
// of fire, bone-white ribs arching over it, spires hanging upside down from the dark, faces as big as clouds watching
// from the sky. You race your own car against the ghosts of the drivers you lost and the ones you wronged - glass-pale
// cars that pass straight through you whispering - and the dark promises that if you win, you may leave.
// You cannot win. You lead into the last lap, the line in sight; then the hands come up out of the road and take hold of
// the car, the engine dies under you, and they go by one by one, laughing. Short of the line you stop. They come back
// for you: they stand round the car laughing while the hands take it apart - the wheels, the wings, the bodywork, piece
// by piece - and pull what is left down into the road.
// Along the way: screams in the corners, one of them standing in the road, the lights going out, a ghost head-on through
// you, handprints in blood on the lens.
//   runHellRace({ R (the renderer to draw with), host (the element over which the race's HUD goes), snd (audio/
//     AfterSound.js), audio, me: { name, color, color2, team, number, helmet }, ghosts: [{ name, number, color }],
//     laps }) -> Promise<{ lost: true, skipped }>   (Esc: given up - it laughs at that too)
import * as THREE from 'three';
import { CarMesh } from '../vehicle/CarMesh.js';
import { carModel, loadCarModel } from '../vehicle/CarModel.js';
import { stalker, faceCanvas } from './HellLife.js';

const W = 16, DS = 2;   // (the road's width; the track sampled every 2 m)
const VTOP = 84, ALAT = 30;   // (top speed, m/s; the grip a corner allows: v = sqrt(ALAT / curvature))
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, rnd = (a, b) => a + Math.random() * (b - a);
const CSS = `
#hrace { position: absolute; inset: 0; z-index: 5; pointer-events: none; font-family: "Segoe UI", Roboto, Arial, sans-serif; color: #ff3b2a; }
#hrace .hud { position: absolute; left: 28px; top: 24px; text-shadow: 0 0 12px rgba(255,40,0,.8), 0 2px 4px #000; letter-spacing: .12em; }
#hrace .hud b { display: block; font: 900 64px/1 "Segoe UI", Roboto, Arial, sans-serif; letter-spacing: .02em; }
#hrace .hud small { font: 700 15px/1.4 "Segoe UI", sans-serif; color: #ffb3a8; }
#hrace .spd { position: absolute; right: 30px; bottom: 26px; font: 900 46px/1 "Segoe UI", sans-serif; text-shadow: 0 0 10px rgba(255,40,0,.7), 0 2px 4px #000; }
#hrace .spd small { font: 700 13px/1 sans-serif; color: #ffb3a8; margin-left: 6px; }
#hrace .card { position: absolute; left: 0; right: 0; top: 30%; text-align: center; color: #ff4a2a; opacity: 0; transition: opacity 1.2s; text-shadow: 0 0 30px rgba(255,30,0,.9), 0 2px 6px #000; }
#hrace .card.in { opacity: 1; }
#hrace .card b { display: block; font: 400 clamp(30px, 6vw, 64px)/1.1 Georgia, serif; letter-spacing: .25em; }
#hrace .card small { display: block; margin-top: 14px; font: italic 20px/1.4 Georgia, serif; color: #ffd0c8; letter-spacing: .08em; }
#hrace .keys { position: absolute; left: 50%; bottom: 24px; transform: translateX(-50%); font: 600 13px/1.4 system-ui, sans-serif; color: #ffd0c8; background: rgba(0,0,0,.5); padding: 8px 14px; border-radius: 8px; border: 1px solid rgba(255,80,40,.35); transition: opacity .6s; }
#hrace .keys kbd { font: 700 11px/1 system-ui; padding: 3px 6px; border-radius: 4px; border: 1px solid currentColor; margin: 0 2px; }
#hrace canvas.face { position: absolute; left: 50%; top: 50%; height: 120vh; transform: translate(-50%, -50%); opacity: 0; filter: contrast(1.7); }
#hrace canvas.face.on { opacity: 1; }
#hrace canvas.hands { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; transition: opacity 2.5s ease-in; }
#hrace canvas.hands.on { opacity: .92; transition: none; }
#hrace .flash { position: absolute; inset: 0; background: #fff; opacity: 0; }
#hrace .flash.on { animation: hrFlash .5s ease-out; }
@keyframes hrFlash { from { opacity: .85; } to { opacity: 0; } }
#hrace .vig { position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 55%, transparent 45%, rgba(60,0,0,.85) 100%); opacity: 0; }
#hrace .blk { position: absolute; inset: 0; background: #000; opacity: 0; transition: opacity 1.4s; }
#hrace .blk.in { opacity: 1; }
`;

export async function runHellRace(o = {}) {
  const R = o.R, snd = o.snd, laps = o.laps || 2;
  if (!R) return { lost: true, skipped: true };
  if (!carModel()) { try { await loadCarModel(); } catch (e) { return { lost: true, skipped: true }; } }
  if (!document.getElementById('hrace-css')) { const st = document.createElement('style'); st.id = 'hrace-css'; st.textContent = CSS; document.head.appendChild(st); }
  const own = [];   // (everything made here, freed at the end)
  const keep = (x) => { own.push(x); return x; };

  // ---- the track: a closed loop, winding (three rhythms of wiggle on its radius), climbing and dropping ------------------
  const ph = [rnd(0, 6), rnd(0, 6), rnd(0, 6), rnd(0, 6)], CP = [];
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * Math.PI * 2, r = 300 + 95 * Math.sin(3 * a + ph[0]) + 55 * Math.sin(7 * a + ph[1]) + 28 * Math.sin(12 * a + ph[2]);
    CP.push(new THREE.Vector3(Math.cos(a) * r, 30 * Math.sin(2 * a + ph[3]) + 14 * Math.sin(5 * a), Math.sin(a) * r));
  }
  const curve = new THREE.CatmullRomCurve3(CP, true, 'centripetal', 0.5), L = curve.getLength(), n = Math.floor(L / DS);
  const P = [], T = [], N = [], U = [], K = new Float32Array(n), HD = new Float32Array(n);
  for (let i = 0; i < n; i++) { const u = i / n; P.push(curve.getPointAt(u)); T.push(curve.getTangentAt(u).normalize()); HD[i] = Math.atan2(T[i].x, T[i].z); }
  for (let i = 0; i < n; i++) { let d = HD[(i + 3) % n] - HD[(i - 3 + n) % n]; d = Math.atan2(Math.sin(d), Math.cos(d)); K[i] = d / (6 * DS); }   // (curvature, signed: + a left-hander)
  for (let i = 0; i < n; i++) {
    const bank = clamp(K[i] * 9, -0.32, 0.32), up = new THREE.Vector3(0, 1, 0), left = new THREE.Vector3().crossVectors(up, T[i]).normalize();
    up.applyAxisAngle(T[i], -bank); left.applyAxisAngle(T[i], -bank); U.push(up); N.push(left);   // (banked into the corner)
  }
  const idx = (s) => ((Math.floor(s / DS) % n) + n) % n;
  const vCorner = new Float32Array(n); { for (let i = 0; i < n; i++) vCorner[i] = Math.min(VTOP, Math.sqrt(ALAT / Math.max(1e-4, Math.abs(K[i]))));
    // (braking: what the corner ahead allows, from here)
    for (let pass = 0; pass < 2; pass++) for (let i = n - 1; i >= 0; i--) { const j = (i + 1) % n; vCorner[i] = Math.min(vCorner[i], Math.sqrt(vCorner[j] * vCorner[j] + 2 * 26 * DS)); } }
  const at = (s, x, y = 0, out = new THREE.Vector3()) => { const i = idx(s), f = (((s / DS) % n) + n) % n - Math.floor((((s / DS) % n) + n) % n), j = (i + 1) % n;
    return out.copy(P[i]).lerp(P[j], f).addScaledVector(N[i], x).addScaledVector(U[i], y); };

  // ---- the scene -------------------------------------------------------------------------------------------------------
  const sc = new THREE.Scene(); sc.background = new THREE.Color(0x0c0202); sc.fog = new THREE.Fog(0x1a0303, 40, 420);
  const cam = new THREE.PerspectiveCamera(70, 1, 0.2, 2600);
  const hemi = new THREE.HemisphereLight(0xff7a4a, 0x200202, 1.0), sun = new THREE.DirectionalLight(0xff6030, 1.4); sun.position.set(200, 400, -100); sc.add(hemi, sun);
  // the road: painted asphalt, cracks of fire, kerbs of bone and blood - its glow in an emissive map
  const tx = (draw) => { const c = document.createElement('canvas'); c.width = 256; c.height = 512; draw(c.getContext('2d'), 256, 512); const t = keep(new THREE.CanvasTexture(c)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const crack = (x, w, h, col, lw) => { x.strokeStyle = col; x.lineWidth = lw; for (let k = 0; k < 7; k++) { let px = 30 + Math.random() * 196, py = Math.random() * h; x.beginPath(); x.moveTo(px, py); for (let j = 0; j < 9; j++) { px += (Math.random() - 0.5) * 30; py += 10 + Math.random() * 20; x.lineTo(px, py); } x.stroke(); } };
  const kerb = (x, w, h, a, b) => { for (let y = 0; y < h; y += 64) { x.fillStyle = (y / 64) % 2 ? a : b; x.fillRect(0, y, 14, 64); x.fillRect(w - 14, y, 14, 64); } };
  const roadMap = tx((x, w, h) => { x.fillStyle = '#161112'; x.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { const v = 14 + Math.random() * 22; x.fillStyle = `rgb(${v},${v * 0.8},${v * 0.8})`; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
    crack(x, w, h, '#2a0a04', 4); kerb(x, w, h, '#d9cfc0', '#6a0606'); x.fillStyle = 'rgba(200,190,180,.35)'; for (let y = 0; y < h; y += 128) x.fillRect(w / 2 - 2, y, 4, 60); });
  const glowMap = tx((x, w, h) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); Math.random(); crack(x, w, h, '#ff4a0a', 2); kerb(x, w, h, '#3a2e26', '#aa0a04'); });
  const road = new THREE.BufferGeometry(); keep(road);
  { const V = [], UV = [], I = [];
    for (let i = 0; i <= n; i++) { const k = i % n, l = P[k].clone().addScaledVector(N[k], W / 2), r = P[k].clone().addScaledVector(N[k], -W / 2); V.push(l.x, l.y, l.z, r.x, r.y, r.z); UV.push(0, i * DS / 16, 1, i * DS / 16); if (i < n) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    road.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); road.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); road.setIndex(I); road.computeVertexNormals(); }
  const roadM = keep(new THREE.MeshStandardMaterial({ map: roadMap, emissiveMap: glowMap, emissive: 0xffffff, emissiveIntensity: 1.3, roughness: 0.85, side: THREE.DoubleSide }));
  sc.add(new THREE.Mesh(road, roadM));
  // (its underside and edges: rock, hanging into the dark)
  const slab = keep(new THREE.BufferGeometry());
  { const V = [], I = []; for (let i = 0; i <= n; i++) { const k = i % n, d = 3 + 3 * Math.abs(Math.sin(i * 0.07));
      for (const s of [1, -1]) { const e = P[k].clone().addScaledVector(N[k], s * W / 2), b = P[k].clone().addScaledVector(N[k], s * (W / 2 - 2)).add(new THREE.Vector3(0, -d, 0)); V.push(e.x, e.y - 0.02, e.z, b.x, b.y, b.z); } }
    for (let i = 0; i < n; i++) { const a = i * 4, c = a + 4; I.push(a, a + 1, c, a + 1, c + 1, c, a + 2, c + 2, a + 3, a + 3, c + 2, c + 3, a + 1, a + 3, c + 1, a + 3, c + 3, c + 1); }
    slab.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); slab.setIndex(I); slab.computeVertexNormals(); }
  sc.add(new THREE.Mesh(slab, keep(new THREE.MeshStandardMaterial({ color: 0x140806, roughness: 1, emissive: 0x2a0400, emissiveIntensity: 0.5, side: THREE.DoubleSide }))));
  // the sea of fire under it all
  const seaM = keep(new THREE.ShaderMaterial({ uniforms: { t: { value: 0 } }, fog: false,
    vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform float t; varying vec3 vW; float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
      void main(){ vec2 p = vW.xz * 0.012; float a = n(p + t * 0.05) * 0.6 + n(p * 2.3 - t * 0.08) * 0.4; float c = smoothstep(0.45, 0.75, a);
        vec3 col = mix(vec3(0.25, 0.02, 0.0), vec3(1.0, 0.45, 0.05), c) + vec3(1.0, 0.8, 0.3) * pow(c, 6.0); float d = length(vW.xz) / 1600.0; gl_FragColor = vec4(col * (1.0 - smoothstep(0.4, 1.0, d) * 0.85), 1.0); }` }));
  const sea = new THREE.Mesh(keep(new THREE.PlaneGeometry(4000, 4000)), seaM); sea.rotation.x = -Math.PI / 2; sea.position.y = -140; sc.add(sea);
  // ribs over the road; spires hanging upside down from the dark; the faces in the sky; a red eye for a moon
  const bone = keep(new THREE.MeshStandardMaterial({ color: 0xcbbfa8, roughness: 0.7, emissive: 0x2a0a04, emissiveIntensity: 0.4 }));
  const ribG = keep(new THREE.TorusGeometry(W * 0.7, 0.55, 8, 28, Math.PI));
  for (let s = 40; s < L - 30; s += 55 + Math.random() * 45) { if (Math.random() < 0.25) continue; const i = idx(s), rib = new THREE.Mesh(ribG, bone);
    rib.position.copy(P[i]); rib.lookAt(P[i].clone().add(T[i])); rib.rotateZ((Math.random() - 0.5) * 0.25); rib.scale.set(1, 1.1 + Math.random() * 0.6, 1); sc.add(rib); }
  const rock = keep(new THREE.MeshStandardMaterial({ color: 0x1a0907, roughness: 0.95, emissive: 0x3a0500, emissiveIntensity: 0.5 }));
  const spG = keep(new THREE.ConeGeometry(1, 1, 7)), spN = 140, spires = new THREE.InstancedMesh(spG, rock, spN); const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), S3 = new THREE.Vector3(), E3 = new THREE.Euler();
  for (let k = 0; k < spN; k++) { const i = (Math.random() * n) | 0, side = Math.random() < 0.5 ? -1 : 1, off = W / 2 + 14 + Math.random() * 120, h = 30 + Math.random() * 110, r = 3 + Math.random() * 9;
    const p = P[i].clone().addScaledVector(N[i], side * off); p.y += (Math.random() < 0.6 ? 1 : -1) * (40 + Math.random() * 60);
    Q.setFromEuler(E3.set(Math.PI + (Math.random() - 0.5) * 0.3, Math.random() * 6, (Math.random() - 0.5) * 0.3)); spires.setMatrixAt(k, M4.compose(p, Q, S3.set(r, h, r))); }
  sc.add(spires);
  const faceT = keep(new THREE.CanvasTexture(faceCanvas())); faceT.colorSpace = THREE.SRGBColorSpace;
  const skyFaces = []; for (let k = 0; k < 9; k++) { const a = (k / 9) * Math.PI * 2 + Math.random() * 0.4, f = new THREE.Sprite(keep(new THREE.SpriteMaterial({ map: faceT, transparent: true, opacity: 0.3, depthWrite: false, fog: false })));
    f.position.set(Math.cos(a) * 900, 160 + Math.random() * 220, Math.sin(a) * 900); f.scale.set(260, 340, 1); sc.add(f); skyFaces.push(f); }
  const eyeT = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 10, 128, 128, 128); g.addColorStop(0, '#000'); g.addColorStop(0.22, '#120000'); g.addColorStop(0.24, '#ff3a10'); g.addColorStop(0.7, '#7a0a02'); g.addColorStop(1, 'rgba(60,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); const t = keep(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const moon = new THREE.Sprite(keep(new THREE.SpriteMaterial({ map: eyeT, transparent: true, depthWrite: false, fog: false }))); moon.position.set(-600, 520, -1200); moon.scale.setScalar(520); sc.add(moon);
  // the gantry over the line: two black pillars, a beam, five lights
  const gantry = new THREE.Group(); sc.add(gantry); const s0 = 0, gi = idx(s0);
  { const blk = keep(new THREE.MeshStandardMaterial({ color: 0x0b0808, roughness: 0.6, metalness: 0.4 }));
    for (const s of [1, -1]) { const p = new THREE.Mesh(keep(new THREE.BoxGeometry(1.4, 13, 1.4)), blk); p.position.set(s * (W / 2 + 1.2), 6.5, 0); gantry.add(p); }
    const beam = new THREE.Mesh(keep(new THREE.BoxGeometry(W + 4, 1.6, 1.2)), blk); beam.position.y = 12; gantry.add(beam);
    const chk = new THREE.Mesh(keep(new THREE.PlaneGeometry(W, 2.2)), keep(new THREE.MeshBasicMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 32; const x = c.getContext('2d'); for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) { x.fillStyle = (i + j) % 2 ? '#d8cfc0' : '#0a0606'; x.fillRect(i * 16, j * 16, 16, 16); } const t = keep(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; return t; })(), polygonOffset: true, polygonOffsetFactor: -2 })));
    chk.rotation.x = -Math.PI / 2; chk.position.y = 0.05; gantry.add(chk);
    gantry.position.copy(P[gi]); gantry.lookAt(P[gi].clone().add(T[gi])); gantry.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), 0)); }
  const lamps = []; for (let k = 0; k < 5; k++) { const m = new THREE.Mesh(keep(new THREE.SphereGeometry(0.42, 12, 8)), keep(new THREE.MeshBasicMaterial({ color: 0x220000 }))); m.position.set((k - 2) * 1.6, 12, 0.7); gantry.add(m); lamps.push(m); }
  // (them, standing by the road in the corners, heads turning as you pass)
  const watchers = []; for (let k = 0; k < 9; k++) { const s = (k + 0.5) / 9 * L, i = idx(s), m = stalker(); const side = K[i] > 0 ? -1 : 1; m.G.position.copy(P[i]).addScaledVector(N[i], side * (W / 2 + 2.5)); m.G.position.y -= 0.2; sc.add(m.G); watchers.push(m); }

  // ---- the cars --------------------------------------------------------------------------------------------------------
  const me = o.me || { name: 'You', color: '#e10600' };
  const mkCar = (d, ghost) => { let m = null; try { m = new CarMesh(d.color || '#888888', 'SOFT', { color2: d.color2, team: d.team, number: d.number, driver: d.name, helmet: d.helmet }); } catch (e) { return null; }
    m.group.traverse((x) => { x.frustumCulled = false; if (ghost && x.isMesh) x.material = GHOST; }); if (m.shadow) m.shadow.visible = !ghost; sc.add(m.group); return m; };
  const GHOST = keep(new THREE.MeshBasicMaterial({ color: 0xa8f0e0, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false }));
  const ghosts = (o.ghosts && o.ghosts.length ? o.ghosts : [{ name: 'The Hollow', number: 0 }, { name: 'The Drowned', number: 13 }, { name: 'The Burned', number: 66 }]).slice(0, 5);
  const cars = [];
  const you = { name: me.name, mesh: mkCar(me, false), s: -DS * 8 * ghosts.length - 12, x: 0, v: 0, lap: 0, steer: 0, spin: 0, ghost: false, me: true };
  cars.push(you);
  ghosts.forEach((g, k) => { const c = { name: g.name, mesh: mkCar(g, true), s: -12 - k * DS * 8, x: k % 2 ? -3 : 3, v: 0, lap: 0, steer: 0, spin: 0, ghost: true, kp: 0.86 + Math.random() * 0.06, wob: Math.random() * 6 };
    // (a wisp behind each: what is left of them)
    c.wisp = new THREE.Sprite(keep(new THREE.SpriteMaterial({ map: wispT(), color: 0x9fe8d8, transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending }))); c.wisp.scale.set(3, 2, 1); sc.add(c.wisp); cars.push(c); });
  function wispT() { if (wispT.t) return wispT.t; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); wispT.t = keep(new THREE.CanvasTexture(c)); return wispT.t; }
  const total = laps * L;   // (the race: from the line, laps of it)
  const prog = (c) => c.lap * L + c.s;

  // ---- the HUD, the overlays -----------------------------------------------------------------------------------------
  const ui = document.createElement('div'); ui.id = 'hrace';
  ui.innerHTML = '<div class="hud"><small>LAP <span class="lp">1</span>/' + laps + '</small><b class="ps">P' + cars.length + '</b></div><div class="spd"><span class="kmh">0</span><small>KM/H</small></div>'
    + '<div class="card"><b>THE CIRCUIT OF THE DAMNED</b><small>Win, and you may leave.</small></div><div class="keys"><kbd>W</kbd>/<kbd>↑</kbd> go &nbsp; <kbd>S</kbd>/<kbd>↓</kbd> brake &nbsp; <kbd>A</kbd><kbd>D</kbd> steer</div>'
    + '<canvas class="hands"></canvas><canvas class="face"></canvas><div class="vig"></div><div class="flash"></div><div class="blk"></div>';
  (o.host || document.body).appendChild(ui);
  const $ = (q) => ui.querySelector(q), lpEl = $('.lp'), psEl = $('.ps'), kmh = $('.kmh'), card = $('.card'), vig = $('.vig'), flashEl = $('.flash'), blk = $('.blk'), faceEl = $('canvas.face'), handsEl = $('canvas.hands');
  { const fc = faceCanvas(); faceEl.width = fc.width; faceEl.height = fc.height; faceEl.getContext('2d').drawImage(fc, 0, 0); }
  const flash = () => { flashEl.classList.remove('on'); void flashEl.offsetWidth; flashEl.classList.add('on'); };
  const faceFlash = (ms = 140) => { faceEl.style.filter = Math.random() < 0.4 ? 'invert(1) contrast(1.9)' : 'contrast(1.7)'; faceEl.classList.add('on'); setTimeout(() => faceEl.classList.remove('on'), ms); };
  /** handprints in blood, slapped on the lens */
  const hands = () => { const w = handsEl.width = innerWidth, h = handsEl.height = innerHeight, x = handsEl.getContext('2d'); x.clearRect(0, 0, w, h);
    for (let k = 0; k < 7; k++) { const cx = rnd(0.1, 0.9) * w, cy = rnd(0.1, 0.85) * h, s = rnd(0.6, 1.2) * Math.min(w, h) / 9, a = rnd(-0.6, 0.6); x.save(); x.translate(cx, cy); x.rotate(a); x.fillStyle = 'rgba(110,0,0,.82)';
      x.beginPath(); x.ellipse(0, 0, s * 0.55, s * 0.62, 0, 0, 7); x.fill(); for (let f = 0; f < 4; f++) { x.beginPath(); x.ellipse((f - 1.5) * s * 0.3, -s * 1.0, s * 0.11, s * 0.42, (f - 1.5) * 0.12, 0, 7); x.fill(); } x.beginPath(); x.ellipse(s * 0.62, -s * 0.15, s * 0.12, s * 0.38, 0.8, 0, 7); x.fill();
      for (let d = 0; d < 4; d++) { x.fillRect((Math.random() - 0.5) * s, s * 0.4, 3, rnd(20, 90)); } x.restore(); }
    handsEl.classList.add('on'); setTimeout(() => handsEl.classList.remove('on'), 1600); };

  // ---- the sound: your engine (the only engine here: they make no sound at all) -----------------------------------------
  const eng = (() => { const ctx = o.audio?.ready && o.audio.ctx; if (!ctx || !o.audio.out) return { set() {}, stop() {} };
    const a = ctx.createOscillator(), b = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(); a.type = 'sawtooth'; b.type = 'square'; b.detune.value = 9; f.type = 'lowpass'; f.Q.value = 3; g.gain.value = 0;
    a.connect(f); b.connect(f); f.connect(g); g.connect(o.audio.out); a.start(); b.start();
    return { set(v, thr, dead) { const t = ctx.currentTime, gear = 1 + Math.min(6, Math.floor(v / 13)), rpm = (v - (gear - 1) * 13) / 13; const hz = dead ? 22 + rpm * 6 : 95 + rpm * 160 + gear * 18;
        a.frequency.setTargetAtTime(hz, t, 0.04); b.frequency.setTargetAtTime(hz * 0.5, t, 0.04); f.frequency.setTargetAtTime(dead ? 300 : 900 + thr * 2400, t, 0.05); g.gain.setTargetAtTime(dead ? 0.02 : 0.06 + thr * 0.06, t, 0.08); },
      stop() { const t = ctx.currentTime; g.gain.setTargetAtTime(0, t, 0.2); setTimeout(() => { try { a.stop(); b.stop(); g.disconnect(); } catch (e) { /* gone */ } }, 900); } }; })();
  const say = (text, pos, o2 = {}) => snd?.voice?.(text, { kind: o2.kind || 'whisper', f0: o2.f0 || 70, rate: o2.rate || 0.6, gain: o2.gain ?? 0.45, ring: o2.ring ?? 30, dist: 0.5, pos, thru: true, hrtf: true, urgent: o2.urgent });
  const laugh = (pos, g = 0.55) => snd?.mob?.(['HA HA HA HA HA HA', 'HAHAHAHAHA', 'HEH HEH HEH HEH', 'HA. HA. HA. HA.'][(Math.random() * 4) | 0], { n: 2 + ((Math.random() * 2) | 0), f0: 120 + Math.random() * 90, rate: 1.2 + Math.random() * 0.5, gain: g, pos, thru: true });
  const LINES = (g) => { const f = String(g.name).split(' ')[0]; return [`${f}... remember ${f}?`, 'You were right behind me.', 'Why didn\'t you lift?', 'Win. Win and you can leave.', 'Faster. Faster.', 'You did this.', 'Stay. Stay with us.', 'We are so close behind you.']; };

  // ---- the keys ----------------------------------------------------------------------------------------------------------
  const keys = new Set(); let quit = false;
  const kd = (e) => { const k = e.key.toLowerCase(); if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'escape'].includes(k)) { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation?.(); } keys.add(k); if (k === 'escape') quit = true; };
  const ku = (e) => keys.delete(e.key.toLowerCase());
  window.addEventListener('keydown', kd, true); window.addEventListener('keyup', ku, true);
  const fit = () => { const w = R.domElement.clientWidth || innerWidth, h = R.domElement.clientHeight || innerHeight; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }; fit(); addEventListener('resize', fit);

  // ---- what happens on the way (each once, where the race has got to: race distance in metres) ----------------------------
  const ev = [
    { at: 0.14 * total, f: () => { snd?.shriek?.(0.8); vig.style.opacity = '0.7'; setTimeout(() => (vig.style.opacity = '0'), 600); } },
    { at: 0.26 * total, f: () => { blockerAt = prog(you) + 140; } },                         // (one of them in the road, ahead)
    { at: 0.4 * total, f: () => { dark = 2.6; say('Can you see us?', at(you.s, 0, 2).add(N[idx(you.s)].clone().multiplyScalar(2)), { kind: 'whisper', gain: 0.6 }); } },
    { at: 0.6 * total, f: () => { headOn = { t0: tt, s: you.s + 60 }; } },                    // (one coming the other way, through you)
    { at: 0.72 * total, f: () => { hands(); snd?.stinger?.(1.0); say('YOU WILL NOT WIN', at(you.s, 0, 2), { kind: 'choir', f0: 60, gain: 0.7, urgent: true }); } },
  ];
  let blockerAt = null, blocker = null, dark = 0, headOn = null, headOnCar = null, screamCool = 4, whisperAt = 6, passCool = 0;

  // ---- the end: rigged -------------------------------------------------------------------------------------------------
  const RIG = total - 430;   // (where it turns: well into the last lap, the line in sight)
  let rig = null;
  const arms = [], debris = [], figures = [];
  const skinM = keep(new THREE.MeshStandardMaterial({ color: 0x1b1210, roughness: 0.9, emissive: 0x200303, emissiveIntensity: 0.6 }));
  const capG = keep(new THREE.CapsuleGeometry(0.13, 1.7, 4, 8)), fingG = keep(new THREE.CapsuleGeometry(0.035, 0.32, 3, 6)), palmG = keep(new THREE.SphereGeometry(0.19, 10, 8));
  /** an arm up out of the road at (s, x), reaching for what it wants */
  const arm = (s, x) => { const G = new THREE.Group(), fa = new THREE.Mesh(capG, skinM); fa.position.y = 0.95; G.add(fa); const palm = new THREE.Mesh(palmG, skinM); palm.position.y = 1.95; palm.scale.set(1, 1.3, 0.55); G.add(palm);
    for (let f = 0; f < 5; f++) { const fg = new THREE.Mesh(fingG, skinM); fg.position.set((f - 2) * 0.08, 2.25, 0); fg.rotation.z = (f - 2) * 0.18 + (f === 0 ? 0.6 : 0); G.add(fg); }
    at(s, x, -2.4, G.position); G.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), U[idx(s)]); sc.add(G); const a = { G, s, x, t0: tt, y: -2.4, tilt: Math.random() * 6 }; arms.push(a); return a; };
  const chunkG = keep(new THREE.BoxGeometry(0.35, 0.12, 0.5));
  const carM = keep(new THREE.MeshStandardMaterial({ color: me.color || '#e10600', roughness: 0.4, metalness: 0.3 })), cfM = keep(new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.5 }));
  /** a piece flung off it, toward one of them */
  const fling = (obj, from, toward, spin = 6) => { const v = toward.clone().sub(from).normalize().multiplyScalar(rnd(4, 9)); v.y = rnd(4, 9); debris.push({ obj, v, w: new THREE.Vector3(rnd(-spin, spin), rnd(-spin, spin), rnd(-spin, spin)), t0: tt }); };

  // ---- the loop --------------------------------------------------------------------------------------------------------
  let tt = 0, last = performance.now(), raf = 0, start = 0, lightsOut = false, done = null, keysOff = false;
  const camP = new THREE.Vector3(), camL = new THREE.Vector3(), tmp = new THREE.Vector3(), q = new THREE.Quaternion(), M3 = new THREE.Matrix4(), fwd = new THREE.Vector3();
  const place = (c) => { if (!c.mesh) return; const i = idx(c.s); const p = at(c.s, c.x, 0, tmp); const t = T[i], u = U[i], z = new THREE.Vector3().crossVectors(t, u);
    M3.makeBasis(t, u, z); q.setFromRotationMatrix(M3); if (c.yaw) q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), c.yaw));
    c.mesh.pose(p.x, p.y, p.z, q, c.spin, c.steer, c.v, c.brake, false); if (c.wisp) { c.wisp.position.copy(p).addScaledVector(t, -3.2).addScaledVector(u, 0.8); c.wisp.material.opacity = 0.2 + 0.15 * Math.sin(tt * 7 + c.wob); } };
  cars.forEach(place);
  setTimeout(() => card.classList.add('in'), 300); setTimeout(() => card.classList.remove('in'), 4200);
  say('Win. And you may leave.', at(0, 0, 4), { kind: 'choir', f0: 55, rate: 0.5, gain: 0.7 });
  const result = new Promise((res) => { done = res; });
  // (tests: where everyone is, and a jump - everyone moved on to a fraction of the race, you just ahead, the lights out)
  window.__hellRace = { state: () => ({ tt, lights: lightsOut, rig: rig?.ph || null, you: { s: you.s, lap: you.lap, v: you.v }, pos: psEl.textContent, parts: rig?.nextPart ?? 0, figures: figures.length }),
    jump: (f) => { lightsOut = true; start = tt; const d = f * total; cars.forEach((c, k) => { const p = d - (c.me ? 0 : 12 + k * 9); c.lap = Math.floor(p / L); c.s = p - c.lap * L; c.v = 60; }); for (const e of ev) if (e.at < d) e.done = true; } };

  const tick = (now) => {
    raf = requestAnimationFrame(tick);
    const dt = Math.max(0, Math.min(window.__f1FastClock ? 0.1 : 0.05, (now - last) / 1000)); last = now; tt += dt;
    seaM.uniforms.t.value = tt; if (lightsOut && !keysOff) { keysOff = true; $('.keys').style.opacity = '0'; }
    // the lights: one by one, then out
    if (!lightsOut) { const k = Math.floor(Math.max(0, tt - 3.4) / 0.9); lamps.forEach((m, i) => m.material.color.setHex(i < k ? 0xff1a0a : 0x220000));
      if (k >= 5 && tt > 3.4 + 5 * 0.9 + 0.4 + Math.random() * 0.6) { lightsOut = true; start = tt; lamps.forEach((m) => m.material.color.setHex(0x220000)); snd?.clang?.(0.6, true); $('.keys').style.opacity = '0'; } }
    const go = lightsOut && !rig, thr = go && (keys.has('w') || keys.has('arrowup')) ? 1 : 0, brk = keys.has('s') || keys.has('arrowdown') ? 1 : 0, st = (keys.has('a') || keys.has('arrowleft') ? 1 : 0) - (keys.has('d') || keys.has('arrowright') ? 1 : 0);
    // ---- you
    { const c = you, i = idx(c.s), k = K[i];
      if (!rig) { c.v += (thr * 15 * (1 - c.v / VTOP) - brk * 34 - (thr ? 0 : 2.5)) * dt; }
      else c.v = Math.max(0, c.v - (rig.ph === 'grab' ? 9 : 22) * dt * (c.v > 1 ? 1 : 0));   // (held: the engine dead, the hands dragging it down)
      c.v = Math.max(0, c.v);
      c.steer = lerp(c.steer, st, Math.min(1, dt * 6)); c.x += c.steer * (6 + c.v * 0.1) * dt * (rig ? 0.2 : 1);
      const ex = c.v - vCorner[i] * 1.04; if (ex > 0) c.x -= Math.sign(k) * ex * 0.55 * dt;   // (too fast: carried out wide)
      const edge = W / 2 - 1.1; if (Math.abs(c.x) > edge) { c.v *= Math.exp(-1.6 * dt); c.x = Math.sign(c.x) * Math.min(Math.abs(c.x), edge + 0.6); vig.style.opacity = '0.55'; if (Math.random() < dt * 4) snd?.rattle?.(0.25, 0.2); } else if (!rig) vig.style.opacity = '0';
      c.s += c.v * dt; c.brake = brk > 0; c.spin += c.v * dt / 0.33;
      if (c.s >= L) { c.s -= L; c.lap++; }
    }
    // ---- them: close behind you, always - let you by, keep with you; at the end, by you laughing
    for (const c of cars) { if (!c.ghost || c.parked) continue; const i = idx(c.s), ahead = idx(c.s + 40);
      let want = Math.min(VTOP * c.kp, vCorner[i] * 0.97); const gap = prog(c) - prog(you);
      if (!lightsOut) want = 0; else if (!rig) { if (gap > 25) want *= 0.78; else if (gap < -70) want = Math.min(VTOP * 1.02, want * 1.12); else if (gap < -10) want = Math.min(want, you.v * 0.99 + 3); }
      else { want = rig.ph === 'pick' ? 0 : Math.max(want, you.v + 26); }
      if (c.done) want = Math.max(0, c.v - 30 * dt);
      c.v += clamp(want - c.v, -30 * dt, 16 * dt);
      const tx = -Math.sign(K[ahead]) * W * 0.26 + Math.sin(tt * 0.7 + c.wob) * 1.6; c.x = lerp(c.x, tx, Math.min(1, dt * 0.8)); c.steer = clamp(K[i] * 30, -1, 1);
      c.s += c.v * dt; c.spin += c.v * dt / 0.33; if (c.s >= L) { c.s -= L; c.lap++; }
      if (prog(c) >= total && !c.done) { c.done = true; laugh(at(c.s, c.x, 1.5), 0.5); }
      // (through you: a cold flash, their voice in your ear)
      if (Math.abs(gap) < 4 && Math.abs(c.x - you.x) < 2.2 && passCool <= 0 && lightsOut) { passCool = 2.5; flash(); say(LINES(c)[(Math.random() * 8) | 0], at(c.s, c.x, 1.2), { kind: Math.random() < 0.5 ? 'whisper' : 'glitch', gain: 0.55 }); }
    }
    passCool -= dt;
    // ---- the order
    const order = cars.filter((c) => !c.parked).sort((a, b) => prog(b) - prog(a)), pos = order.indexOf(you) + 1;
    psEl.textContent = rig ? (Math.random() < 0.3 ? `P${1 + ((Math.random() * cars.length) | 0)}` : `P${rig.ph === 'grab' ? pos : cars.length}`) : `P${pos}`; lpEl.textContent = String(clamp(you.lap + 1, 1, laps)); kmh.textContent = String(Math.round(you.v * 3.6));
    // ---- on the way
    const yp = prog(you);
    for (const e of ev) if (!e.done && yp >= e.at && !rig) { e.done = true; e.f(); }
    // (one of them standing in the road: when you reach it, at you)
    if (blockerAt != null && !blocker) { blocker = stalker(); const s = blockerAt % L; at(s, 0, 0, blocker.G.position); blocker.s = blockerAt; sc.add(blocker.G); }
    if (blocker) { blocker.update(dt, tt, cam.position); if (blocker.s - yp < 16) { snd?.stinger?.(1.2); flash(); faceFlash(160); sc.remove(blocker.G); blocker = null; blockerAt = null; } }
    // (the lights out: nothing but the fire below and them)
    if (dark > 0) { dark -= dt; hemi.intensity = 0.04; sun.intensity = 0; roadM.emissiveIntensity = 0.25; if (dark <= 0) { faceFlash(120); snd?.shriek?.(0.9); } } else { hemi.intensity = 1.0; sun.intensity = 1.4; roadM.emissiveIntensity = 1.3; }
    // (one of them coming the other way, through you)
    if (headOn) { if (!headOnCar) { headOnCar = { mesh: mkCar(ghosts[0] || { color: '#fff' }, true), s: headOn.s, x: you.x, v: 70, spin: 0, steer: 0, yaw: Math.PI, ghost: true }; }
      headOnCar.s -= 70 * dt; place(headOnCar); if (headOnCar.s - you.s < 2 && !headOn.hit) { headOn.hit = true; snd?.stinger?.(1.3); flash(); faceFlash(100); }
      if (headOnCar.s < you.s - 40) { sc.remove(headOnCar.mesh.group); headOnCar.mesh.dispose(); headOnCar = null; headOn = null; } }
    // (screams in the corners; their voices round you)
    screamCool -= dt; if (lightsOut && !rig && screamCool <= 0 && Math.abs(K[idx(you.s + 30)]) > 0.02 && you.v > 30) { screamCool = 7 + Math.random() * 6; const side = Math.random() < 0.5 ? 1 : -1; snd?.voice?.('AAAAAAAAAAH', { kind: 'shriek', urgent: true, f0: 200 + Math.random() * 140, gain: 0.6, pos: at(you.s + 25, side * 14, 3), thru: true, hrtf: true }); }
    whisperAt -= dt; if (lightsOut && !rig && whisperAt <= 0) { whisperAt = 5 + Math.random() * 5; const g = cars.filter((c) => c.ghost)[(Math.random() * ghosts.length) | 0]; if (g) say(LINES(g)[(Math.random() * 8) | 0], at(g.s, g.x, 1.4)); }
    // ---- the end
    if (!rig && yp >= RIG && lightsOut) {
      rig = { ph: 'grab', t0: tt }; snd?.stinger?.(1.3); flash(); vig.style.opacity = '0.8'; eng.set(0, 0, true);
      for (let k = 0; k < 6; k++) arm(you.s + rnd(-3, 4), (k % 2 ? 1 : -1) * rnd(1.3, 2.4));
      say('NO.', at(you.s, 0, 2), { kind: 'choir', f0: 50, gain: 0.8 });
    }
    if (rig) {
      const u = tt - rig.t0;
      // (they go by, one by one, laughing)
      for (const c of cars) if (c.ghost && !c.passed && prog(c) > yp + 2) { c.passed = true; laugh(at(c.s, c.x, 1.5), 0.6); flash(); }
      if (rig.ph === 'grab' && you.v < 0.5 && cars.every((c) => !c.ghost || c.passed || c.done)) { rig.ph = 'wait'; rig.t1 = tt; }
      if (rig.ph === 'wait' && tt - rig.t1 > 2.2) {
        // (they come back for you: standing round the car)
        rig.ph = 'pick'; rig.t2 = tt; for (const c of cars) if (c.ghost) { c.parked = true; c.v = 0; c.s = you.s + rnd(10, 26); c.lap = you.lap; c.x = rnd(-5, 5); c.yaw = Math.PI * rnd(0.7, 1.3); }
        for (let k = 0; k < 7; k++) { const m = stalker(); const a = (k / 7) * Math.PI * 2; const p = at(you.s + Math.cos(a) * 6, Math.sin(a) * 5.5, 0); m.G.position.copy(p); m.G.lookAt(at(you.s, you.x, 0)); m.G.rotation.x = 0; m.G.rotation.z = 0; sc.add(m.G); figures.push(m); }
        for (let k = 0; k < 6; k++) arm(you.s + rnd(-3, 3), (k % 2 ? 1 : -1) * rnd(1.2, 2.2));
        { const L0 = new THREE.PointLight(0xff2a10, 40, 16, 1.6); at(you.s, you.x, 3, L0.position); sc.add(L0); rig.lamp = L0; }   // (a red light on it: them round it, lit from below)
        rig.parts = []; you.mesh?.group.traverse((x) => { if (x.isMesh && x.visible) rig.parts.push(x); }); rig.parts.sort(() => Math.random() - 0.5); rig.nextPart = 0; rig.wheels = (you.mesh?.wheels || []).slice(); rig.laughAt = 0;
      }
      if (rig.ph === 'pick') {
        const v = tt - rig.t2, carP = at(you.s, you.x, 0.4);
        rig.laughAt -= dt; if (rig.laughAt <= 0) { rig.laughAt = 0.45 + Math.random() * 0.5; const f = figures[(Math.random() * figures.length) | 0]; laugh(f ? f.G.position.clone().setY(f.G.position.y + 4) : carP, 0.5 + Math.random() * 0.3); }
        for (const f of figures) { f.update(dt, tt, cam.position); if (f.head) f.head.rotation.x = Math.sin(tt * 14 + f.G.position.x) * 0.25; }
        // (the wheels first, one at a time; then the rest of it, piece by piece)
        if (rig.wheels.length && v > 1 + (4 - rig.wheels.length) * 0.9) { const w = rig.wheels.shift(); if (w?.hub) { w.gone = true; sc.attach(w.hub); const f = figures[(Math.random() * figures.length) | 0]; fling(w.hub, w.hub.getWorldPosition(new THREE.Vector3()), f ? f.G.position : carP); snd?.clang?.(0.6, true); snd?.splat?.(0.4); } }
        if (v > 4.5 && rig.nextPart < rig.parts.length) { const per = Math.max(1, Math.ceil(rig.parts.length * dt / 5)); for (let k = 0; k < per && rig.nextPart < rig.parts.length; k++) { const x = rig.parts[rig.nextPart++]; if (!x.parent) continue; x.visible = false;
            const ch = new THREE.Mesh(chunkG, Math.random() < 0.55 ? carM : cfM), p = x.getWorldPosition(new THREE.Vector3()); ch.position.copy(p); sc.add(ch); const f = figures[(Math.random() * figures.length) | 0]; fling(ch, p, f ? f.G.position : carP, 9); if (Math.random() < 0.15) snd?.rattle?.(0.3, 0.2); } }
        if (v > 10.5 && !rig.under) { rig.under = tt; snd?.shriek?.(1.0); blk.classList.add('in'); }
        if (rig.under && tt - rig.under > 2.2 && !rig.end) { rig.end = true; finish(false); }
      }
    }
    // ---- the arms: up out of the road, swaying; pulling
    for (const a of arms) { const k = clamp((tt - a.t0) / 0.6, 0, 1); a.y = lerp(-2.4, -0.3, k * k); at(a.s, a.x, a.y, a.G.position); a.G.rotation.z = Math.sin(tt * 3 + a.tilt) * 0.3 - Math.sign(a.x) * 0.35; a.G.rotation.x = Math.cos(tt * 2.4 + a.tilt) * 0.25; }
    // ---- the pieces, flying
    for (const d of debris) { d.v.y -= 14 * dt; d.obj.position.addScaledVector(d.v, dt); d.obj.rotation.x += d.w.x * dt; d.obj.rotation.y += d.w.y * dt; d.obj.rotation.z += d.w.z * dt; }
    if (quit && !rig?.end) { quit = false; lightsOut = true; if (!rig) { rig = { ph: 'grab', t0: tt }; for (let k = 0; k < 6; k++) arm(you.s + rnd(-3, 4), (k % 2 ? 1 : -1) * rnd(1.3, 2.4)); laugh(at(you.s, 0, 3), 0.7); } }   // (giving up is losing too)
    for (const c of cars) place(c);
    for (const m of watchers) m.update(dt, tt, cam.position);
    if (!rig || rig.ph === 'grab') eng.set(you.v, thr, !!rig);
    // ---- the camera: behind you, low; at the end, round the car among them
    const i = idx(you.s), yp3 = at(you.s, you.x, 0);
    if (rig && rig.ph === 'pick') { const v = tt - rig.t2, a = 0.6 + v * 0.3, r = Math.max(3.2, 6.2 - v * 0.25); camP.lerp(yp3.clone().addScaledVector(T[i], Math.cos(a) * r).addScaledVector(N[i], Math.sin(a) * r).addScaledVector(U[i], 1.1), 1 - Math.exp(-dt * 2.5)); camL.lerp(yp3.clone().addScaledVector(U[i], 1.6 + v * 0.12), 1 - Math.exp(-dt * 3)); }   // (low among them, closing in, looking up at them)
    else { const back = 7.5 + you.v * 0.02, want = yp3.clone().addScaledVector(T[i], -back).addScaledVector(U[i], 2.4); camP.lerp(want, 1 - Math.exp(-dt * (tt < 0.2 ? 60 : 7))); camL.lerp(at(you.s + 14, you.x * 0.6, 1.2), 1 - Math.exp(-dt * 9)); }
    const shake = (rig && rig.ph !== 'pick' ? 0.25 : 0) + (Math.abs(you.x) > W / 2 - 1.1 ? 0.15 : 0) + you.v * 0.0012;
    cam.position.copy(camP).add(tmp.set((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake)); cam.up.copy(U[i]); cam.lookAt(camL);
    cam.fov = 66 + you.v * 0.12; cam.updateProjectionMatrix();
    cam.getWorldDirection(fwd); snd?.listen?.(cam.position, fwd, cam.up); snd?.tick?.(dt);
    you.mesh?.detail?.(cam.position, 1);
    R.render(sc, cam);
  };
  raf = requestAnimationFrame(tick);

  function finish(skipped) {
    cancelAnimationFrame(raf); eng.stop(); window.removeEventListener('keydown', kd, true); window.removeEventListener('keyup', ku, true); removeEventListener('resize', fit);
    setTimeout(() => {
      for (const c of [...cars, headOnCar].filter(Boolean)) { try { sc.remove(c.mesh?.group); c.mesh?.dispose(); } catch (e) { /* gone */ } }
      for (const x of own) { try { x.dispose(); } catch (e) { /* gone */ } }
      ui.remove(); window.__hellRace = null; done({ lost: true, skipped: !!skipped });
    }, 400);
  }
  return result;
}
