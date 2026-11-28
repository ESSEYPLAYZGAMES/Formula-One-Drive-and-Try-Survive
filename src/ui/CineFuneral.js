// THE FUNERAL (the driver career: a driver killed - not you - in a race of your season). A cemetery in the rain, a week
// later: the casket in their team's colours with their helmet on it, the grid in black under black umbrellas, the family
// at the graveside, the priest. You at the back. What happens to you there is what you were in it:
//   ctx.mood 'blame'   - you were in the accident, and the scales are against you (career/Conscience.js): their mother
//                        turns round, walks the length of the grave to you, and says it. Everyone looks.
//            'forgive' - you were in it, and you have been decent: she comes to you too - and takes your hands.
//            'grief'   - you were not: their team-mate, beside you, says what nobody else will.
// Then the casket goes down, the people go, and you are left there. ctx: { lost: { name, number, team, color, color2,
// helmet }, you: { name }, T (the lost driver's team), mood, where, date, mate (their team-mate's name) }
import { surname, say, tween } from './CineScenes.js';

const PI = Math.PI;
const blackSuit = (seed, pose = 'mourn', ex = {}) => ({ pose, kit: 'jacket', color: '#121317', accent: '#e9e9ec', legs: '#0f1013', seed: `fun|${seed}`, build: 'average', ...ex });

export function funeral(ctx) {
  const L = ctx.lost || { name: 'Driver', number: 0, team: 'Team', color: '#e10600' }, T = ctx.T || { name: L.team, color: L.color, color2: L.color2 || '#ffffff' };
  const first = String(L.name).split(' ')[0], mood = ctx.mood || 'grief', you = ctx.you || { name: 'You' };
  return { id: 'funeral', kicker: `${ctx.where || 'The cemetery'} · ${ctx.date || 'a week later'}`, title: L.name, sub: `No. ${L.number ?? ''} · ${T.name}`, accent: '#9aa3ad',
    bg: '#8b9196', fog: [10, 62], fogColor: '#8f959a', exposure: 0.92, grade: 'cold', fill: 0.55,
    build(k) {
      const THREE = k.THREE;
      k.env(0.35, 0.45);
      k.light.hemi(0xc4ccd4, 0x3b4036, 1.15); k.light.key(0xdfe6ee, 1.3, [-7, 13, 9], [0, 0, 0], true, 16);
      // the sky: low, grey, the same all round
      { const t = k.tex(32, 256, (x, W, H) => { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5f666c'); g.addColorStop(0.55, '#8e959a'); g.addColorStop(1, '#a3a9ad'); x.fillStyle = g; x.fillRect(0, 0, W, H); });
        const dome = new THREE.Mesh(k.own(new THREE.SphereGeometry(140, 32, 16)), k.own(new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false }))); dome.position.y = -20; k.S.add(dome); }
      const b = k.batch();
      // the ground: grass, a gravel path, the grave and its soil, a green cloth round its edge
      k.floor(120, 120, b.surf('grass', '#4c5a3b', { size: 2.4 }));
      k.floor(2.2, 60, b.surf('paving', '#7a776f', { size: 0.8 }), 0.006, -6.5, 0);
      k.floor(3.4, 2.2, b.surf('cloth', '#3d5a2c', { size: 0.4 }), 0.01, 0, 0);
      b.box(2.3, 0.04, 1.15, b.m('#140f0b', 1), 0, 0.012, 0, 0, { r: 0 });
      b.ball(1, b.surf('concrete', '#5a4330', { size: 0.6 }), 2.5, -0.05, -0.2, { sc: [0.9, 0.55, 0.7] }); for (let i = 0; i < 6; i++) b.ball(0.18 + k.rnd() * 0.1, b.m('#4a3526', 1), 2.1 + k.rnd() * 0.9, 0.25 + k.rnd() * 0.2, -0.5 + k.rnd() * 0.6);
      // the headstones, row on row, and the yews
      const stone = b.surf('concrete', '#8f918d', { size: 0.8 }), stone2 = b.surf('concrete', '#6f726f', { size: 0.8 });
      for (let r = 0; r < 7; r++) for (let c = 0; c < 12; c++) {
        const x = -16 + c * 3.0 + (k.rnd() - 0.5) * 0.6, z = -6 - r * 3.2 + (k.rnd() - 0.5) * 0.5; if (Math.abs(x) < 3 && z > -9) continue;
        const h = 0.7 + k.rnd() * 0.5, ry = (k.rnd() - 0.5) * 0.15, m = k.rnd() < 0.5 ? stone : stone2;
        if (k.rnd() < 0.18) { b.box(0.14, h + 0.4, 0.14, m, x, (h + 0.4) / 2, z, ry, { r: 0.02 }); b.box(0.6, 0.14, 0.14, m, x, h * 0.85, z, ry, { r: 0.02 }); }
        else { b.box(0.62, h, 0.13, m, x, h / 2, z, ry, { r: 0.05 }); b.cyl(0.31, 0.31, 0.13, m, x, h, z, 16, { rx: PI / 2, ry }); }
      }
      for (let r = 0; r < 3; r++) for (let c = 0; c < 8; c++) { const x = -14 + c * 4 + (k.rnd() - 0.5), z = 7 + r * 3.4 + (k.rnd() - 0.5) * 0.6; if (Math.abs(x + 6.5) < 1.6) continue; const h = 0.7 + k.rnd() * 0.4; b.box(0.6, h, 0.13, stone, x, h / 2, z, PI + (k.rnd() - 0.5) * 0.15, { r: 0.05 }); }
      for (const [tx, tz, s] of [[-11, -2, 1.2], [9, -4, 1.0], [12, 6, 1.3], [-14, 9, 1.1], [5, -15, 1.4], [-4, -18, 1.2]]) {
        b.cyl(0.2 * s, 0.28 * s, 2.2 * s, b.m('#3a2c22', 0.95), tx, 1.1 * s, tz, 10); for (let j = 0; j < 4; j++) b.ball(1.5 * s - j * 0.25, b.m('#1f2c1c', 1), tx + (k.rnd() - 0.5) * 0.4, (2.4 + j * 1.1) * s, tz + (k.rnd() - 0.5) * 0.4, { sc: [1, 1.2, 1] });
      }
      // the casket on its straps over the grave, the team's colours over it, the helmet on top; the wreath, the photograph
      const cas = new THREE.Group(); k.S.add(cas); cas.position.set(0, 0, 0);
      const wood = k.surf('wood', '#3a2316'), cloth = k.surf('cloth', T.color, { size: 0.3 });
      const box = new THREE.Mesh(k.own(new THREE.BoxGeometry(2.05, 0.5, 0.68)), wood); box.position.y = 0.6; box.castShadow = true; cas.add(box);
      const lid = new THREE.Mesh(k.own(new THREE.BoxGeometry(2.1, 0.1, 0.72)), wood); lid.position.y = 0.9; lid.castShadow = true; cas.add(lid);
      const flag = new THREE.Mesh(k.own(new THREE.BoxGeometry(1.5, 0.02, 0.76)), cloth); flag.position.y = 0.955; cas.add(flag);
      const stripe = new THREE.Mesh(k.own(new THREE.BoxGeometry(1.5, 0.022, 0.12)), k.m(T.color2 || '#ffffff', 0.9)); stripe.position.y = 0.957; cas.add(stripe);
      for (const q of [-0.6, 0.6]) { const st = new THREE.Mesh(k.own(new THREE.BoxGeometry(0.08, 0.02, 1.4)), k.m('#1d1d1d', 0.8)); st.position.set(q, 0.34, 0); cas.add(st); }
      const hel = k.helmet(L.color || T.color, T.color2 || '#ffffff', [0.35, 1.13, 0.02], PI / 2 + 0.3, { driver: L.name, number: L.number });
      for (const [bx, bz] of [[-1.6, 0.9], [-1.6, -0.9], [1.6, 0.9], [1.6, -0.9]]) b.cyl(0.03, 0.03, 0.34, b.m('#a9a9a9', 0.3, 0.8), bx, 0.17, bz, 8);
      const wreath = k.torus(0.32, 0.07, k.m('#1f3a22', 0.9), -0.55, 0.98, 0, { rx: PI / 2 }); for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2; k.ball(0.045, k.m(i % 3 ? '#f4f1ea' : T.color, 0.7), -0.55 + Math.cos(a) * 0.32, 1.02, Math.sin(a) * 0.32); }
      const photo = k.sign(0.6, 0.78, (x, W, H) => { x.fillStyle = '#1b1b1d'; x.fillRect(0, 0, W, H); x.fillStyle = '#d9d4c8'; x.fillRect(W * 0.08, H * 0.06, W * 0.84, H * 0.7);
        x.fillStyle = '#4a4a4a'; x.beginPath(); x.ellipse(W / 2, H * 0.36, W * 0.18, H * 0.15, 0, 0, 7); x.fill(); x.fillRect(W * 0.26, H * 0.5, W * 0.48, H * 0.26);
        x.fillStyle = '#eee'; x.textAlign = 'center'; x.font = `600 ${H * 0.06}px Georgia, serif`; x.fillText(L.name, W / 2, H * 0.86); x.font = `400 ${H * 0.045}px Georgia, serif`; x.fillText(`${T.name} · No. ${L.number ?? ''}`, W / 2, H * 0.94); }, -1.6, 1.2, 0.95, -0.25, 384);
      b.cyl(0.015, 0.015, 1.5, b.m('#2a2a2a', 0.5), -1.6, 0.75, 1.02, 6); void photo;
      b.done();
      // the people: the family at the head of the grave, the grid behind them in black, the priest; you at the back
      const umb = (a, s = 1) => { if (!a) return; const g = new THREE.Group(); const c = new THREE.Mesh(k.own(new THREE.ConeGeometry(0.62 * s, 0.28, 12, 1, true)), k.m('#0d0e10', 0.35, 0.05, { side: THREE.DoubleSide })); c.position.y = 2.16; const h = new THREE.Mesh(k.own(new THREE.CylinderGeometry(0.012, 0.012, 0.95, 6)), k.m('#222', 0.5)); h.position.y = 1.72; g.add(c, h); g.position.set(0.14, 0, 0.08); a.g.add(g); };
      const mum = k.person(blackSuit('mother', 'mourn', { skirt: true, hair: '#6b5a48' }), [0.4, 0, -1.7], 0.1), dad = k.person(blackSuit('father', 'mourn'), [-0.45, 0, -1.75], 0.05);
      const priest = k.person(blackSuit('priest', 'talk', { accent: '#ffffff' }), [-1.75, 0, -0.2], PI / 2 - 0.2);
      umb(dad, 1.1);
      const grid = []; for (let i = 0; i < 9; i++) { const a = -0.9 + i * 0.22, r = 3.1 + (i % 2) * 0.55, x = Math.sin(a) * r, z = -Math.cos(a) * r - 0.3; const p = k.person(blackSuit(`grid${i}`, i % 3 ? 'mourn' : 'cross'), [x, 0, z], Math.atan2(-x, -z)); if (p) { umb(p); grid.push(p); } }
      const youA = k.person(blackSuit(`you|${you.name}`, 'mourn'), [-4.8, 0, 2.6], 2.35), youK = k.person(blackSuit(`you|${you.name}`, 'mourn'), [0.2, 0, 1.25], PI); if (youK) youK.g.visible = false;
      const mate = k.person(blackSuit('mate', 'cross'), [-5.6, 0, 2.0], 2.1); umb(mate);
      // the rain: through all of it, and on the casket's lid
      const N = 2600, rp = new Float32Array(N * 3), rg = k.own(new THREE.BufferGeometry()); for (let i = 0; i < N; i++) { rp[i * 3] = (k.rnd() - 0.5) * 30; rp[i * 3 + 1] = k.rnd() * 12; rp[i * 3 + 2] = (k.rnd() - 0.5) * 30; } rg.setAttribute('position', new THREE.BufferAttribute(rp, 3));
      const rain = new THREE.Points(rg, k.own(new THREE.PointsMaterial({ color: '#c9d2dc', size: 0.035, transparent: true, opacity: 0.55, depthWrite: false }))); k.S.add(rain);
      k.each((t, dt) => { for (let i = 0; i < N; i++) { rp[i * 3 + 1] -= 9 * dt; rp[i * 3] -= 1.2 * dt; if (rp[i * 3 + 1] < 0) { rp[i * 3 + 1] += 12; rp[i * 3] = (Math.random() - 0.5) * 30; } } rg.attributes.position.needsUpdate = true; });
      // (someone walking: from where they stand to (x, z) over dur seconds, turning to face the way)
      const walk = (a, x, z, dur) => { if (!a) return; const x0 = a.g.position.x, z0 = a.g.position.z; a.face(x, z); tween(k, dur, (u) => { const e = u * u * (3 - 2 * u); a.at(x0 + (x - x0) * e, 0, z0 + (z - z0) * e); }); };
      const lower = () => { const y0 = cas.position.y; tween(k, 5.5, (u) => { cas.position.y = y0 - 1.35 * (u * u * (3 - 2 * u)); if (hel) hel.position.y = 1.13 - 1.35 * (u * u * (3 - 2 * u)); }); };
      // the moment: what you were in it
      const beat = mood === 'blame' ? [
        { d: 4.6, keep: true, p: [-1.05, 1.62, -0.55], l: [0.4, 1.55, -1.7], p2: [-0.9, 1.62, -0.7], f: 18, shake: 0.05, dof: 0.5, on: () => { if (mum) { mum.face(-4.8, 2.6); } } },
        { d: 5.2, keep: true, p: [-6.6, 1.6, 4.4], l: [-3.0, 1.5, 1.2], p2: [-6.2, 1.6, 4.0], f: 24, shake: 0.06, on: () => walk(mum, -3.9, 1.9, 4.6) },
        { d: 5.4, p: [-5.6, 1.62, 3.4], l: [-3.9, 1.55, 1.9], f: 14, shake: 0.08, dof: 0.6, sub: say('His mother', `You. You were right behind him. You don't get to stand here.`, '#e6d3c9') },
        { d: 4.2, keep: true, p: [-1.8, 1.62, 0.9], l: [-4.8, 1.55, 2.6], f: 16, shake: 0.06, dof: 0.6, on: () => { for (const g of grid) g?.face(-4.8, 2.6); } },
      ] : mood === 'forgive' ? [
        { d: 4.6, keep: true, p: [-1.05, 1.62, -0.55], l: [0.4, 1.55, -1.7], p2: [-0.9, 1.62, -0.7], f: 18, shake: 0.05, dof: 0.5, on: () => { if (mum) mum.face(-4.8, 2.6); } },
        { d: 5.2, keep: true, p: [-6.6, 1.6, 4.4], l: [-3.0, 1.5, 1.2], p2: [-6.2, 1.6, 4.0], f: 24, shake: 0.06, on: () => walk(mum, -4.25, 2.15, 4.6) },
        { d: 6.2, p: [-5.9, 1.62, 3.6], l: [-4.4, 1.55, 2.3], f: 14, shake: 0.06, dof: 0.6, sub: [say('His mother', `He talked about racing you. Every week. It wasn't your fault.`, '#e6d3c9'), say('His mother', 'Keep racing. For him.', '#e6d3c9')] },
      ] : [
        { d: 5.6, p: [-6.9, 1.62, 3.9], l: [-5.2, 1.55, 2.3], p2: [-6.6, 1.62, 3.6], f: 16, shake: 0.06, dof: 0.6, sub: say(ctx.mate ? surname(ctx.mate) : ctx.mateRole || 'His team-mate', `${first} would have hated this. All of us in black. In the rain.`) },
        { d: 4.4, p: [-4.2, 1.6, 4.6], l: [-5.0, 1.55, 2.4], f: 18, shake: 0.06, dof: 0.6, sub: say(ctx.mate ? surname(ctx.mate) : ctx.mateRole || 'His team-mate', 'He was going to win one this year. I know he was.') },
      ];
      const shots = [
        { d: 6, p: [9, 4.6, 12], l: [0, 0.8, -1], p2: [6, 3.6, 10.5], l2: [0, 0.9, -1], f: 30, e: 'io', shake: 0.03, dof: 0.3 },
        { d: 5.2, p: [2.2, 1.35, 2.3], l: [0.3, 1.1, 0.0], p2: [1.8, 1.3, 2.0], f: 22, e: 'soft', shake: 0.05, dof: 0.8, sub: say('The priest', `We commit ${first} to the ground. Earth to earth. Ashes to ashes.`, '#d7dbe0') },
        { d: 5.4, keep: true, p: [2.8, 1.65, 4.6], l: [0, 1.55, -3.2], p2: [-2.6, 1.65, 4.4], l2: [0, 1.55, -3.2], f: 20, e: 'io', shake: 0.04, dof: 0.4 },
        { d: 4.2, p: [-3.45, 1.66, 1.3], l: [-4.8, 1.58, 2.6], p2: [-3.6, 1.66, 1.5], f: 17, shake: 0.06, dof: 0.6, low: { name: you.name, role: mood === 'grief' ? 'At the back' : 'In the accident' } },
        ...beat,
        { d: 6.2, keep: true, p: [5.5, 2.4, 5.5], l: [0, 0.5, 0], p2: [4.6, 2.0, 4.6], f: 26, e: 'io', shake: 0.03, on: () => { lower(); if (mum && mood !== 'grief') { mum.at(0.4, 0, -1.7); mum.face(0, 0); } } },
        { d: 6.5, keep: true, cut: 'dip', p: [0.25, 0.95, -1.7], l: [0.2, 0.85, 1.25], p2: [0.25, 1.15, -2.4], f: 24, e: 'io', shake: 0.03, dof: 0.4,
          on: () => { for (const a of [mum, dad, priest, mate, youA, ...grid]) if (a) a.g.visible = false; if (youK) youK.g.visible = true; cas.visible = false; if (hel) hel.visible = false; } },
        { d: 6, keep: true, p: [0.2, 3.8, 11], l: [0.2, 0.6, 0.5], p2: [0.2, 6.5, 16], l2: [0.2, 0.4, 0.5], f: 30, e: 'io', shake: 0.02 },
      ];
      return { shots };
    } };
}
