// THE HOSPITAL (the driver career: you survived the big one). A room at night, painted (2D): the wall opposite your
// bed, the TV high on its arm, the window with the rain on it, the drip, the monitor beeping your heart, the foot of the
// bed, your phone on the table. Its TV is a real one: the race you are missing - the team principal's broadcast, run for
// real by main.js - is shown IN it (the game's canvas and the broadcast's graphics moved into the screen, scaled to it),
// and you can turn it on and off, up and down, watch it (the room falls away and the screen fills your eyes) or look
// away from it. Between races the TV is the news. Your phone keeps lighting up.
//
// openHospital(o) -> H. o: { audio, name (yours), team: { name, color }, keys: { ... } (main.js's actions) }
//   H.wake(lines) -> Promise      - the waking: the dark, the ceiling, the room. lines: [[who, text], ...]
//   H.room(info)                  - between races: info { day, next: { round, gp }, left (races still out), fit }
//   H.live(nodes)                 - the race on the TV: those DOM nodes (canvas, graphics) put in the screen
//   H.unlive()                    - the race over: the nodes back where they were
//   H.tvLoading(on, text)         - static and STAND BY while the race loads behind it
//   H.tvCard(card)                - the news on the TV: { title, sub, rows: [{ pos, name, pts, me, d }], ticker }
//   H.notify({ app, from, text, col, bad }) - the phone: a notification (a buzz, the phone on the table lit up)
//   H.say(who, text, dur)         - a caption
//   H.help(lines)                 - the GTA box at the top left: [[keys, text], ...]
//   H.day(n), H.heart(bpm)        - the whiteboard's day; the monitor
//   H.dark(k, dur)                - your eyes closing (1) and opening (0)
//   H.close()

const RW = 1600, RH = 900;   // (the room's own units: the wall opposite, as you see it from the bed)
const TVX = 640, TVY = 128, TVW = 320;   // (the TV's screen in the room; its height from the window's shape)
const FONT = '"Segoe UI", Roboto, Arial, sans-serif', HAND = '"Segoe Print", "Bradley Hand", "Comic Sans MS", cursive';
const lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = (k) => k * k * (3 - 2 * k);

const CSS = `
body.hosp #pw, body.hosp #hud, body.hosp #results, body.hosp #quali-panel, body.hosp #shot-label { display: none !important; }
#hosp { position: fixed; inset: 0; z-index: 70; background: #000; overflow: hidden; cursor: default; user-select: none; }
#hosp canvas.room, #hosp canvas.fx { position: absolute; inset: 0; width: 100%; height: 100%; }
#hosp .scr { position: absolute; left: 0; top: 0; width: 100vw; height: 100vh; transform-origin: 0 0; overflow: hidden; background: #000; display: none; }
#hosp .scr.on { display: block; }
#hosp .scr > * { pointer-events: none; }
#hosp .help { position: absolute; left: 26px; top: 26px; max-width: 420px; background: rgba(0,0,0,.78); color: #fff; font: 500 15px/1.5 ${FONT}; padding: 12px 16px; border-radius: 3px; opacity: 0; transition: opacity .35s; }
#hosp .help.in { opacity: 1; }
#hosp .help div { margin: 2px 0; }
#hosp .help kbd { display: inline-block; min-width: 20px; padding: 0 6px; margin-right: 6px; border-radius: 3px; background: #f2f2f2; color: #111; font: 800 12px/20px ${FONT}; text-align: center; box-shadow: inset 0 -2px 0 #aaa; }
#hosp .help b { color: #8fd3ff; font-weight: 700; }
#hosp .ph { position: absolute; right: 22px; top: 22px; width: 340px; display: flex; flex-direction: column; gap: 8px; }
#hosp .nt { background: rgba(30,32,38,.86); backdrop-filter: blur(14px); border-radius: 14px; padding: 9px 12px 10px 48px; color: #f1f2f4; font: 400 13px/1.35 ${FONT}; position: relative; box-shadow: 0 6px 20px rgba(0,0,0,.45);
  transform: translateX(380px); opacity: 0; transition: transform .45s cubic-bezier(.2,.9,.25,1), opacity .45s; }
#hosp .nt.in { transform: none; opacity: 1; }
#hosp .nt.out { transform: translateY(-12px); opacity: 0; }
#hosp .nt i { position: absolute; left: 11px; top: 11px; width: 28px; height: 28px; border-radius: 7px; display: flex; align-items: center; justify-content: center; font: 900 13px/1 ${FONT}; font-style: normal; color: #fff; }
#hosp .nt u { display: block; text-decoration: none; font: 600 11px/1.3 ${FONT}; letter-spacing: .04em; color: #a9aeb8; text-transform: uppercase; }
#hosp .nt u span { float: right; text-transform: none; letter-spacing: 0; }
#hosp .nt b { display: block; font-weight: 700; color: #fff; }
#hosp .nt.bad b { color: #ff8a80; }
#hosp .sub { position: absolute; left: 50%; bottom: 9vh; transform: translateX(-50%); max-width: 70vw; text-align: center; color: #f4f4f4; font: 500 19px/1.45 ${FONT}; text-shadow: 0 2px 6px #000, 0 0 2px #000; opacity: 0; transition: opacity .4s; }
#hosp .sub.in { opacity: 1; }
#hosp .sub em { font-style: normal; color: #ffd36b; font-weight: 700; margin-right: 6px; }
#hosp .big { position: absolute; left: 0; right: 0; top: 41%; text-align: center; color: #fff; font: 300 15px/1.4 ${FONT}; letter-spacing: .3em; text-transform: uppercase; opacity: 0; transition: opacity .6s; text-shadow: 0 2px 10px #000; }
#hosp .big b { display: block; font: 800 54px/1.1 ${FONT}; letter-spacing: .04em; margin-top: 6px; }
#hosp .big.in { opacity: 1; }
`;

export function openHospital(o = {}) {
  document.getElementById('hosp')?.__H?.close();
  if (!document.getElementById('hosp-css')) { const st = document.createElement('style'); st.id = 'hosp-css'; st.textContent = CSS; document.head.appendChild(st); }
  const el = document.createElement('div'); el.id = 'hosp';
  el.innerHTML = '<canvas class="room"></canvas><div class="scr"></div><canvas class="fx"></canvas><div class="help"></div><div class="ph"></div><div class="sub"></div><div class="big"></div>';
  document.body.appendChild(el);
  const cv = el.querySelector('canvas.room'), x = cv.getContext('2d'), fxc = el.querySelector('canvas.fx'), fx = fxc.getContext('2d');
  const scr = el.querySelector('.scr'), helpEl = el.querySelector('.help'), phEl = el.querySelector('.ph'), subEl = el.querySelector('.sub'), bigEl = el.querySelector('.big');
  const team = o.team || { name: 'The team', color: '#e10600' };

  // ---- the state ------------------------------------------------------------------------------------------------------
  const H = {
    el, t: 0, phase: 'room',
    tv: { on: true, vol: 0.7, live: false, loading: false, loadText: '', card: null, pow: 1, powT: 0, osdT: 0, ch: 'F1 LIVE' },
    watch: 0, watchTo: 0,          // (0 the room, 1 the TV filling your eyes)
    lid: 0, lidTo: 0, lidRate: 2,  // (your eyes: 0 open, 1 shut)
    blur: 0, blurTo: 0,
    look: 1, lookTo: 1,            // (1 the room; 0 the ceiling - lying flat, waking)
    hr: 62, hrTo: 62, dayN: 1, phoneT: -9,
    nodes: [], home: [],
  };
  el.__H = H;

  // ---- the size, the view ---------------------------------------------------------------------------------------------
  let VW = 1, VH = 1, DPR = 1;
  const size = () => { VW = window.innerWidth; VH = window.innerHeight; DPR = Math.min(2, window.devicePixelRatio || 1); for (const c of [cv, fxc]) { c.width = Math.round(VW * DPR); c.height = Math.round(VH * DPR); } };
  size(); window.addEventListener('resize', size);
  const tvH = () => TVW * VH / VW;   // (the TV's screen the same shape as the window: the game's picture fits it exactly)
  /** the view: the room's point at the middle of the screen, and its scale */
  const view = () => {
    const s0 = Math.max(VW / RW, VH / RH), w = ease(H.watch), sh = tvH();
    const s1 = (VW * 0.955) / TVW, s = Math.exp(lerp(Math.log(s0), Math.log(s1), w));
    const breathe = (1 - w) * Math.sin(H.t * 0.9) * 2.2;
    const cx = lerp(RW / 2, TVX + TVW / 2, w), cy = lerp(RH / 2 + breathe, TVY + sh / 2, w) - (1 - H.look) * RH * 1.05;
    return { s, cx, cy };
  };
  const toScr = (V, px, py) => [(px - V.cx) * V.s + VW / 2, (py - V.cy) * V.s + VH / 2];

  // ---- the room, painted once (its light comes per frame) -------------------------------------------------------------
  const ROOM = document.createElement('canvas'); ROOM.width = RW * 2; ROOM.height = RH * 2;
  const CEIL = document.createElement('canvas'); CEIL.width = RW; CEIL.height = RH;
  paintRoom(ROOM.getContext('2d'), team);
  paintCeiling(CEIL.getContext('2d'));

  // ---- the sound of the room (straight to the speakers: the TV's volume is the race's, not this) ------------------------
  const A = roomSound(o.audio);

  // ---- the keys -------------------------------------------------------------------------------------------------------
  const K = o.keys || {};
  const onKey = (e) => {
    if (!document.body.contains(el)) return;
    const k = e.code, act = H.keyMap?.[k];
    if (!act && !['Space', 'ArrowUp', 'ArrowDown', 'KeyE', 'Enter', 'Escape', 'Tab', 'KeyR', 'KeyS', 'KeyX', 'Period', 'KeyF', 'KeyC'].includes(k)) return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation?.();
    if (e.repeat && !['ArrowUp', 'ArrowDown'].includes(k)) return;
    if (H.phase === 'wake') { if (k === 'Space' || k === 'Enter' || k === 'Escape') H.skipWake?.(); return; }
    if (act) { act(); return; }
    if (!H.tv.live) return;
    if (k === 'KeyE') H.power(!H.tv.on);
    else if (k === 'ArrowUp') H.volume(H.tv.vol + 0.1);
    else if (k === 'ArrowDown') H.volume(H.tv.vol - 0.1);
    else if (k === 'Space') { H.watchTo = H.watchTo > 0.5 ? 0 : 1; A.rustle(); H.mix(); }
    else if (k === 'Enter') K.sleepRace?.();
  };
  window.addEventListener('keydown', onKey, true);

  // ---- the TV's sound: the race's own (audio.out), by the TV's volume, on or off, near (watching) or across the room ---
  H.mix = () => {
    const au = o.audio; if (!au?.ready || !au.out) return;
    const lv = H.tv.live && H.tv.on ? H.tv.vol * (0.55 + 0.45 * (H.watchTo > 0.5 ? 1 : 0)) : 0;
    au.out.gain.setTargetAtTime(au.volume * au.volume * lv * 1.15, au.ctx.currentTime, 0.08);
    au.setMuffle?.(H.tv.live && H.watchTo < 0.5 ? 0.42 : 0);
  };
  H.power = (on) => { H.tv.on = on; H.tv.powT = H.t; A.click(); H.mix(); if (on) H.tv.osdT = H.t; };
  H.volume = (v) => { H.tv.vol = clamp(Math.round(v * 10) / 10); H.tv.osdT = H.t; A.tick(); H.mix(); };

  // ---- the API --------------------------------------------------------------------------------------------------------
  H.help = (lines) => {
    if (!lines || !lines.length) { helpEl.classList.remove('in'); return; }
    helpEl.innerHTML = lines.map(([k, t]) => `<div>${String(k).split(' ').filter(Boolean).map((q) => `<kbd>${esc(q)}</kbd>`).join('')}${t}</div>`).join('');
    helpEl.classList.add('in');
  };
  H.keys = (map) => { H.keyMap = map || null; };
  let subT = null;
  H.say = (who, text, dur = 3.6) => { clearTimeout(subT); subEl.innerHTML = `${who ? `<em>${esc(who)}</em>` : ''}${esc(text)}`; subEl.classList.add('in'); subT = setTimeout(() => subEl.classList.remove('in'), dur * 1000); };
  H.big = (small, big, dur = 2.6) => { bigEl.innerHTML = `${esc(small)}<b>${esc(big)}</b>`; bigEl.classList.add('in'); if (dur) setTimeout(() => bigEl.classList.remove('in'), dur * 1000); };
  H.bigOff = () => bigEl.classList.remove('in');
  H.notify = (n) => {
    const d = document.createElement('div'); d.className = `nt${n.bad ? ' bad' : ''}`;
    d.innerHTML = `<i style="background:${esc(n.col || '#2f80ed')}">${esc((n.icon || n.app || '•').slice(0, 2))}</i><u>${esc(n.app || 'Message')}<span>now</span></u><b>${esc(n.from || '')}</b>${esc(n.text || '')}`;
    phEl.prepend(d); requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('in')));
    while (phEl.children.length > 5) phEl.lastChild.remove();
    setTimeout(() => { d.classList.add('out'); setTimeout(() => d.remove(), 500); }, (n.dur || 7) * 1000);
    H.phoneT = H.t; A.buzz(); if (n.bad) H.hrTo = Math.min(118, H.hrTo + 14);
  };
  H.day = (n) => { H.dayN = n; };
  H.heart = (b) => { H.hrTo = b; };
  H.dark = (k, rate = 2) => { H.lidTo = k; H.lidRate = rate; };
  H.tvCard = (card) => { H.tv.card = card; H.tv.cardT = H.t; };
  H.tvLoading = (on, text = '') => { H.tv.loading = on; H.tv.loadText = text; if (on) { H.tv.on = true; H.tv.powT = H.t; } };
  /** the race on the TV: the nodes moved into the screen, each put back where it was after */
  H.live = (nodes) => {
    H.unlive();
    for (const n of nodes.filter(Boolean)) { H.home.push([n, n.parentNode, n.nextSibling]); scr.appendChild(n); }
    H.tv.live = true; H.tv.loading = false; H.tv.card = null; H.tv.on = true; H.tv.powT = H.t; H.tv.osdT = H.t; scr.classList.add('on'); H.mix();
  };
  H.unlive = () => {
    for (const [n, p, nx] of H.home.splice(0)) { try { if (nx && nx.parentNode === p) p.insertBefore(n, nx); else p?.appendChild(n); } catch (e) { /* gone */ } n.style.transform = ''; }
    H.tv.live = false; scr.classList.remove('on'); H.watchTo = 0; H.mix();
  };
  H.room = (info = {}) => { H.phase = 'room'; H.info = info; if (info.day) H.dayN = info.day; };

  /** the waking: black, a ringing, the beeping; the ceiling through the blur, blinks; your head turned down to the room */
  H.wake = (lines = []) => new Promise((res) => {
    H.phase = 'wake'; H.look = H.lookTo = 0; H.lid = H.lidTo = 1; H.blur = H.blurTo = 22; H.tv.on = false; H.hrTo = 88; H.hr = 88;
    A.ring(1);
    const T = []; const at = (s, f) => T.push(setTimeout(f, s * 1000));
    let done = false; const fin = () => { if (done) return; done = true; T.forEach(clearTimeout); A.ring(0); H.lidTo = 0; H.lidRate = 3; H.blurTo = 0; H.lookTo = 1; H.hrTo = 66; subEl.classList.remove('in'); H.phase = 'room'; H.skipWake = null; setTimeout(res, 700); };
    H.skipWake = fin;
    at(2.2, () => { H.lidTo = 0.55; H.lidRate = 0.6; H.blurTo = 16; });
    at(3.6, () => { H.lidTo = 1; H.lidRate = 5; });
    at(4.1, () => { H.lidTo = 0.25; H.lidRate = 1.2; H.blurTo = 10; });
    let tt = 5.2; for (const [who, text, d] of lines.slice(0, 2)) { const w = who, tx = text, du = d || 3.4; at(tt, () => H.say(w, tx, du)); tt += du + 0.3; }
    at(tt - 0.6, () => { H.lidTo = 1; H.lidRate = 6; });
    at(tt - 0.3, () => { H.lidTo = 0; H.lidRate = 1.6; H.blurTo = 3; H.lookTo = 1; H.tv.on = true; H.tv.powT = H.t; A.ring(0); H.hrTo = 74; });
    tt += 1.6; for (const [who, text, d] of lines.slice(2)) { const w = who, tx = text, du = d || 3.6; at(tt, () => H.say(w, tx, du)); tt += du + 0.3; }
    at(tt, () => { H.blurTo = 0; fin(); });
  });

  // ---- each frame -----------------------------------------------------------------------------------------------------
  let last = performance.now(), raf = 0;
  const loop = (now) => {
    raf = requestAnimationFrame(loop); const dt = Math.min(0.1, (now - last) / 1000); last = now; H.t += dt; H.dt = dt;
    H.watch += (H.watchTo - H.watch) * Math.min(1, dt * 3.2); if (Math.abs(H.watchTo - H.watch) < 0.002) H.watch = H.watchTo;
    H.look += (H.lookTo - H.look) * Math.min(1, dt * 1.1);
    H.lid += (H.lidTo - H.lid) * Math.min(1, dt * H.lidRate * 3);
    H.blur += (H.blurTo - H.blur) * Math.min(1, dt * 0.9);
    H.hrTo += (66 - H.hrTo) * dt * 0.02; H.hr += (H.hrTo - H.hr) * dt * 0.5;
    A.frame(dt, H);
    helpEl.style.opacity = helpEl.classList.contains('in') ? String(1 - 0.85 * ease(clamp(H.watch))) : '';
    draw();
  };

  // ---- the frame drawn ------------------------------------------------------------------------------------------------
  const ecg = new Float32Array(260); let ecgP = 0, beatT = 0, beatPh = 0;
  const noiseC = document.createElement('canvas'); noiseC.width = 96; noiseC.height = 54; const nx = noiseC.getContext('2d'), nimg = nx.createImageData(96, 54);
  function draw() {
    const V = view(), t = H.t, sh = tvH();
    x.setTransform(DPR, 0, 0, DPR, 0, 0); x.clearRect(0, 0, VW, VH);
    cv.style.filter = H.blur > 0.4 ? `blur(${H.blur.toFixed(1)}px)` : '';
    // (the ceiling, lying flat; the room as your head comes up)
    if (H.look < 0.999) { const [a, b] = toScr(V, 0, -RH * 1.05); x.drawImage(CEIL, a, b, RW * V.s, RH * V.s); }
    const [rx, ry] = toScr(V, 0, 0); x.drawImage(ROOM, rx, ry, RW * V.s, RH * V.s);
    // (the rain on the window)
    { x.save(); x.beginPath(); const W0 = winQuad(); x.moveTo(...toScr(V, ...W0[0])); for (const p of W0.slice(1)) x.lineTo(...toScr(V, ...p)); x.closePath(); x.clip();
      x.strokeStyle = 'rgba(190,210,230,.16)'; x.lineWidth = Math.max(0.6, V.s * 0.8);
      for (let i = 0; i < 46; i++) { const u = ((i * 97.3) % 100) / 100, sp = 0.25 + ((i * 13) % 7) / 10, y0 = ((t * 90 * sp + i * 61) % 560) + 80, x0 = 20 + u * 180; const [a, b] = toScr(V, x0, y0), [c, d] = toScr(V, x0 - 1.5, y0 + 9 + sp * 6); x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); }
      x.restore(); }
    // (the clock over the door: the time it is)
    { const now = new Date(), [cx0, cy0] = toScr(V, 1215, 196), r = 30 * V.s, hA = ((now.getHours() % 12) + now.getMinutes() / 60) / 12 * Math.PI * 2, mA = (now.getMinutes() + now.getSeconds() / 60) / 60 * Math.PI * 2, sA = now.getSeconds() / 60 * Math.PI * 2;
      x.strokeStyle = '#1b1d20'; x.lineCap = 'round';
      for (const [a, L, w] of [[hA, 0.5, 3], [mA, 0.78, 2], [sA, 0.85, 0.8]]) { x.lineWidth = w * V.s; if (w < 1) x.strokeStyle = '#b3261e'; x.beginPath(); x.moveTo(cx0, cy0); x.lineTo(cx0 + Math.sin(a) * r * L, cy0 - Math.cos(a) * r * L); x.stroke(); } }
    // (the whiteboard: the day)
    { x.save(); const [a, b] = toScr(V, 352, 288); x.translate(a, b); x.scale(V.s, V.s); x.rotate(-0.01); x.fillStyle = '#1d4ed8'; x.font = `700 26px ${HAND}`; x.fillText(`DAY ${H.dayN}`, 0, 0); x.restore(); }
    // the TV
    drawTV(V, sh, t);
    // the monitor: your heart
    drawMonitor(V, t);
    // the drip
    { const ph = (t * 0.9) % 1, [a, b] = toScr(V, 331, 286 + ph * 30); x.fillStyle = `rgba(200,225,255,${0.75 * (1 - ph * 0.5)})`; x.beginPath(); x.arc(a, b, 2.6 * V.s, 0, 7); x.fill(); }
    // the phone on the table, lit by a notification
    { const k = clamp(1 - (t - H.phoneT) / 5); if (k > 0) { const [a, b] = toScr(V, 1158, 786); const g = x.createRadialGradient(a, b, 0, a, b, 110 * V.s); g.addColorStop(0, `rgba(170,200,255,${0.45 * k})`); g.addColorStop(1, 'rgba(170,200,255,0)'); x.fillStyle = g; x.fillRect(a - 120 * V.s, b - 120 * V.s, 240 * V.s, 240 * V.s);
      const P = [[1120, 772], [1196, 766], [1204, 800], [1126, 806]].map((p) => toScr(V, ...p)); x.fillStyle = `rgba(215,230,255,${0.85 * k})`; x.beginPath(); x.moveTo(...P[0]); for (const p of P.slice(1)) x.lineTo(...p); x.closePath(); x.fill(); } }

    // ---- the light: the night's dark over all of it, the TV's light into it ----
    const tvOn = H.tv.on && (H.tv.live || H.tv.loading || H.tv.card), [tx, ty] = toScr(V, TVX + TVW / 2, TVY + sh / 2);
    const fl = tvOn ? 0.75 + 0.25 * Math.sin(t * 7.3) * Math.sin(t * 2.1 + 1) + (Math.random() < 0.03 ? 0.25 : 0) : 0;
    x.globalCompositeOperation = 'multiply';
    { const g = x.createRadialGradient(tx, ty + 60 * V.s, 40 * V.s, tx, ty + 60 * V.s, 980 * V.s), a0 = 0.58 + 0.3 * fl * (tvOn ? 1 : 0);
      g.addColorStop(0, `rgba(${Math.round(255 * a0)},${Math.round(255 * a0)},${Math.round(255 * Math.min(1, a0 + 0.06))},1)`); g.addColorStop(1, 'rgb(46,52,66)'); x.fillStyle = g; x.fillRect(0, 0, VW, VH); }
    x.globalCompositeOperation = 'screen';
    if (tvOn) { const g = x.createRadialGradient(tx, ty, 10 * V.s, tx, ty, 520 * V.s); g.addColorStop(0, `rgba(120,150,210,${0.22 * fl})`); g.addColorStop(1, 'rgba(120,150,210,0)'); x.fillStyle = g; x.fillRect(0, 0, VW, VH); }
    { const [a, b] = toScr(V, 1470, 430), g = x.createRadialGradient(a, b, 0, a, b, 260 * V.s); g.addColorStop(0, 'rgba(40,180,90,.18)'); g.addColorStop(1, 'rgba(40,180,90,0)'); x.fillStyle = g; x.fillRect(0, 0, VW, VH); }
    { const [a, b] = toScr(V, 1215, 690), g = x.createRadialGradient(a, b, 0, a, b, 220 * V.s); g.addColorStop(0, 'rgba(255,200,120,.18)'); g.addColorStop(1, 'rgba(255,200,120,0)'); x.fillStyle = g; x.fillRect(0, 0, VW, VH); }
    x.globalCompositeOperation = 'source-over';

    // ---- over it all: the screen's glass, the TV's own read-out, your eyelids, the edges ----
    fx.setTransform(DPR, 0, 0, DPR, 0, 0); fx.clearRect(0, 0, VW, VH);
    const [sx0, sy0] = toScr(V, TVX, TVY), sw = TVW * V.s, shh = sh * V.s;
    // (the live picture: the screen's box over the room's TV, exactly)
    if (H.tv.live) { scr.style.transform = `translate(${sx0}px, ${sy0}px) scale(${sw / VW})`; scr.style.opacity = H.tv.on ? '1' : '0'; scr.style.filter = H.watch < 0.98 ? `brightness(${0.92 + 0.08 * H.watch}) saturate(1.05)` : ''; }
    if (H.tv.on && (H.tv.live || H.tv.loading || H.tv.card)) {
      // (scanlines, the glass's sheen; less of both the closer you are)
      fx.save(); fx.beginPath(); fx.rect(sx0, sy0, sw, shh); fx.clip();
      fx.globalAlpha = 0.07 + 0.08 * (1 - H.watch); fx.fillStyle = '#000'; const step = Math.max(2, shh / 220); for (let yy = sy0; yy < sy0 + shh; yy += step * 2) fx.fillRect(sx0, yy, sw, step);
      fx.globalAlpha = 1; const g = fx.createLinearGradient(sx0, sy0, sx0 + sw * 0.6, sy0 + shh); g.addColorStop(0, 'rgba(255,255,255,.07)'); g.addColorStop(0.45, 'rgba(255,255,255,0)'); fx.fillStyle = g; fx.fillRect(sx0, sy0, sw, shh);
      fx.restore();
    }
    // (switching on and off: the old line across the middle)
    { const u = (t - H.tv.powT) / 0.35; if (u >= 0 && u < 1) { fx.save(); fx.beginPath(); fx.rect(sx0, sy0, sw, shh); fx.clip(); const k = H.tv.on ? u : 1 - u, hh = Math.max(2, shh * ease(k));
      fx.fillStyle = '#000'; fx.fillRect(sx0, sy0, sw, (shh - hh) / 2); fx.fillRect(sx0, sy0 + (shh + hh) / 2, sw, (shh - hh) / 2); fx.fillStyle = `rgba(255,255,255,${0.8 * (1 - ease(k))})`; fx.fillRect(sx0, sy0 + (shh - hh) / 2, sw, hh); fx.restore(); } }
    // (the volume, the channel: the TV's own green read-out)
    if (H.tv.on && t - H.tv.osdT < 2.4) { const a = clamp((2.4 - (t - H.tv.osdT)) * 2), u = sw / 100; fx.save(); fx.globalAlpha = a; fx.fillStyle = '#4dff6a'; fx.shadowColor = '#000'; fx.shadowBlur = 3;
      fx.font = `700 ${Math.max(9, u * 4.2)}px "Courier New", monospace`; fx.textBaseline = 'top'; fx.fillText(`CH 1  ${H.tv.ch}`, sx0 + u * 4, sy0 + u * 3.5);
      fx.fillText('VOL', sx0 + u * 4, sy0 + shh - u * 9); for (let i = 0; i < 10; i++) { fx.globalAlpha = a * (i < Math.round(H.tv.vol * 10) ? 1 : 0.22); fx.fillRect(sx0 + u * (15 + i * 3.4), sy0 + shh - u * (6 + i * 0.45) - u * 2.2, u * 2.3, u * (2.2 + i * 0.45)); } fx.restore(); }
    // (your eyelids)
    if (H.lid > 0.003) { const k = ease(clamp(H.lid)), hh = VH * 0.55 * k; fx.fillStyle = '#000'; fx.beginPath(); fx.moveTo(0, 0); fx.lineTo(VW, 0); fx.lineTo(VW, hh * 0.92); fx.quadraticCurveTo(VW / 2, hh * 1.35, 0, hh * 0.92); fx.closePath(); fx.fill();
      fx.beginPath(); fx.moveTo(0, VH); fx.lineTo(VW, VH); fx.lineTo(VW, VH - hh * 0.92); fx.quadraticCurveTo(VW / 2, VH - hh * 1.35, 0, VH - hh * 0.92); fx.closePath(); fx.fill(); if (k > 0.97) fx.fillRect(0, 0, VW, VH); }
    // (the edges of your sight)
    { const g = fx.createRadialGradient(VW / 2, VH / 2, Math.min(VW, VH) * (0.42 + 0.2 * H.watch), VW / 2, VH / 2, Math.max(VW, VH) * 0.75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${0.62 - 0.3 * H.watch})`); fx.fillStyle = g; fx.fillRect(0, 0, VW, VH); }
  }
  /** the TV: its casing on the wall, and what is on it (when the race is not: the room's canvas paints it) */
  function drawTV(V, sh, t) {
    const [a, b] = toScr(V, TVX - 12, TVY - 12), w = (TVW + 24) * V.s, h = (sh + 30) * V.s;
    // the arm into the wall
    { const [c, d] = toScr(V, TVX + TVW / 2 - 18, TVY + sh / 2 - 14); x.fillStyle = '#24272b'; x.fillRect(c, d, 36 * V.s, 28 * V.s); }
    x.fillStyle = '#0d0e10'; rr(x, a, b, w, h, 6 * V.s); x.fill();
    x.fillStyle = '#17191c'; rr(x, a + 2 * V.s, b + 2 * V.s, w - 4 * V.s, h - 4 * V.s, 5 * V.s); x.fill();
    x.fillStyle = '#3a3d42'; x.font = `700 ${7 * V.s}px ${FONT}`; x.textAlign = 'center'; x.fillText('MEDIVIEW', a + w / 2, b + h - 6 * V.s); x.textAlign = 'left';
    x.fillStyle = H.tv.on ? '#2bd14a' : '#c0392b'; x.beginPath(); x.arc(a + w - 10 * V.s, b + h - 8 * V.s, 1.6 * V.s, 0, 7); x.fill();
    const [s0, s1] = toScr(V, TVX, TVY), sw = TVW * V.s, shh = sh * V.s;
    if (H.tv.live && H.tv.on) return;   // (the race itself is there, in its own box)
    x.save(); x.beginPath(); x.rect(s0, s1, sw, shh); x.clip();
    if (!H.tv.on) {
      const g = x.createLinearGradient(s0, s1, s0 + sw, s1 + shh); g.addColorStop(0, '#15181c'); g.addColorStop(0.5, '#08090b'); g.addColorStop(1, '#101215'); x.fillStyle = g; x.fillRect(s0, s1, sw, shh);
      x.fillStyle = 'rgba(160,180,210,.05)'; x.fillRect(s0 + sw * 0.08, s1 + shh * 0.12, sw * 0.16, shh * 0.5);   // (the window, in the glass)
    } else if (H.tv.loading || (!H.tv.card && !H.tv.live)) {
      const d = nimg.data; for (let i = 0; i < d.length; i += 4) { const v = (Math.random() * 200) | 0; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; } nx.putImageData(nimg, 0, 0);
      x.imageSmoothingEnabled = false; x.drawImage(noiseC, s0, s1, sw, shh); x.imageSmoothingEnabled = true;
      x.fillStyle = 'rgba(0,0,0,.55)'; x.fillRect(s0, s1 + shh * 0.38, sw, shh * 0.24);
      x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `800 ${shh * 0.09}px ${FONT}`; x.fillText(H.tv.loading ? 'STAND BY' : 'NO SIGNAL', s0 + sw / 2, s1 + shh * 0.47);
      if (H.tv.loadText) { x.font = `600 ${shh * 0.05}px ${FONT}`; x.fillStyle = '#cfd6e0'; x.fillText(H.tv.loadText, s0 + sw / 2, s1 + shh * 0.56); } x.textAlign = 'left'; x.textBaseline = 'alphabetic';
    } else if (H.tv.card) paintCard(x, s0, s1, sw, shh, H.tv.card, t - (H.tv.cardT || 0), team);
    x.restore();
  }
  /** the monitor: the trace running, the beat, the numbers */
  function drawMonitor(V, t) {
    const [a, b] = toScr(V, 1386, 330), w = 178 * V.s, h = 128 * V.s, per = 60 / Math.max(40, H.hr);
    beatT += H.dt || 1 / 60; if (beatT >= per) { beatT = 0; beatPh = 0; A.beep(H.hr); }
    // (the trace: a new point each frame)
    const nq = Math.max(1, Math.round((H.dt || 1 / 60) * 120)); for (let q = 0; q < nq; q++) { beatPh += 1 / 120; const p = beatPh / per; let v = Math.sin(p * Math.PI * 2) * 0.02;
      if (p > 0.08 && p < 0.14) v = Math.sin((p - 0.08) / 0.06 * Math.PI) * 0.12; else if (p > 0.18 && p < 0.2) v = -0.12; else if (p >= 0.2 && p < 0.23) v = 1 - (p - 0.2) * 40; else if (p >= 0.23 && p < 0.26) v = -0.25; else if (p > 0.34 && p < 0.46) v = Math.sin((p - 0.34) / 0.12 * Math.PI) * 0.22;
      ecg[ecgP] = v; ecgP = (ecgP + 1) % ecg.length; }
    x.save(); x.beginPath(); x.rect(a, b, w, h); x.clip();
    x.strokeStyle = '#3cff6e'; x.lineWidth = Math.max(1, 1.3 * V.s); x.shadowColor = '#3cff6e'; x.shadowBlur = 4 * V.s; x.beginPath();
    for (let i = 0; i < ecg.length; i++) { const j = (ecgP + i) % ecg.length, px = a + 6 * V.s + (i / ecg.length) * w * 0.62, py = b + h * 0.36 - ecg[j] * h * 0.26; if (i === 0) x.moveTo(px, py); else if (Math.abs(i - ecg.length) > 3) x.lineTo(px, py); }
    x.stroke();
    x.strokeStyle = '#38d6ff'; x.shadowColor = '#38d6ff'; x.beginPath();
    for (let i = 0; i < 120; i++) { const px = a + 6 * V.s + (i / 120) * w * 0.62, ph = (t / per - i / 60) % 1, py = b + h * 0.72 - (Math.max(0, Math.sin(ph * Math.PI * 2)) ** 1.5) * h * 0.12; if (i === 0) x.moveTo(px, py); else x.lineTo(px, py); }
    x.stroke(); x.shadowBlur = 0;
    x.textAlign = 'right'; x.fillStyle = '#3cff6e'; x.font = `700 ${h * 0.3}px ${FONT}`; x.fillText(String(Math.round(H.hr)), a + w - 6 * V.s, b + h * 0.38);
    x.font = `700 ${h * 0.09}px ${FONT}`; x.fillText('HR', a + w - 6 * V.s, b + h * 0.1);
    x.fillStyle = '#38d6ff'; x.font = `700 ${h * 0.2}px ${FONT}`; x.fillText(String(H.hr > 100 ? 94 : 97), a + w - 6 * V.s, b + h * 0.78); x.font = `700 ${h * 0.08}px ${FONT}`; x.fillText('SpO2', a + w - 6 * V.s, b + h * 0.55);
    x.fillStyle = '#e9edf2'; x.font = `600 ${h * 0.1}px ${FONT}`; x.fillText(H.hr > 100 ? '142/91' : '118/76', a + w - 6 * V.s, b + h * 0.95); x.textAlign = 'left';
    x.restore();
  }

  H.close = () => {
    cancelAnimationFrame(raf); window.removeEventListener('keydown', onKey, true); window.removeEventListener('resize', size);
    H.unlive(); A.stop(); const au = o.audio; if (au?.ready && au.out) { au.out.gain.setTargetAtTime(au.volume * au.volume, au.ctx.currentTime, 0.1); au.setMuffle?.(0); }
    el.remove();
  };
  raf = requestAnimationFrame(loop);
  return H;
}

// ---- the TV's news, between races ---------------------------------------------------------------------------------------
function paintCard(x, X, Y, W, Hh, c, u, team) {
  x.fillStyle = '#0a0f1c'; x.fillRect(X, Y, W, Hh);
  const g = x.createLinearGradient(X, Y, X + W, Y + Hh); g.addColorStop(0, 'rgba(30,60,140,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(X, Y, W, Hh);
  x.fillStyle = '#e10600'; x.fillRect(X, Y, W, Hh * 0.012);
  x.fillStyle = '#fff'; x.textBaseline = 'middle'; x.font = `800 ${Hh * 0.075}px ${FONT}`; x.fillText(String(c.title || '').toUpperCase(), X + W * 0.05, Y + Hh * 0.1);
  if (c.sub) { x.font = `500 ${Hh * 0.045}px ${FONT}`; x.fillStyle = '#aab4c6'; x.fillText(c.sub, X + W * 0.05, Y + Hh * 0.18); }
  const rows = c.rows || [], n = Math.max(6, rows.length), rh = (Hh * 0.62) / n, y0 = Y + Hh * 0.24;
  rows.forEach((r, i) => {
    const k = clamp((u - i * 0.12) * 3), yy = y0 + i * rh + (1 - ease(k)) * rh;
    x.globalAlpha = k;
    if (r.me) { x.fillStyle = 'rgba(255,255,255,.14)'; x.fillRect(X + W * 0.04, yy + 1, W * 0.92, rh - 2); }
    x.fillStyle = r.col || team.color; x.fillRect(X + W * 0.115, yy + rh * 0.2, W * 0.008, rh * 0.6);
    x.textAlign = 'right'; x.fillStyle = '#cfd6e0'; x.font = `700 ${rh * 0.5}px ${FONT}`; x.fillText(String(r.pos ?? ''), X + W * 0.1, yy + rh * 0.52);
    x.textAlign = 'left'; x.fillStyle = '#fff'; x.font = `${r.me ? 800 : 600} ${rh * 0.5}px ${FONT}`; x.fillText(String(r.name || ''), X + W * 0.14, yy + rh * 0.52);
    x.textAlign = 'right'; x.fillText(String(r.pts ?? ''), X + W * 0.94, yy + rh * 0.52);
    if (r.d) { x.fillStyle = r.d > 0 ? '#3cff6e' : '#ff5a4d'; x.font = `800 ${rh * 0.42}px ${FONT}`; x.fillText(`${r.d > 0 ? '▲' : '▼'}${Math.abs(r.d)}`, X + W * 0.8, yy + rh * 0.52); }
    x.textAlign = 'left'; x.globalAlpha = 1;
  });
  // (the ticker along the bottom)
  if (c.ticker) { x.fillStyle = '#e10600'; x.fillRect(X, Y + Hh * 0.9, W * 0.16, Hh * 0.1); x.fillStyle = '#fff'; x.font = `800 ${Hh * 0.045}px ${FONT}`; x.fillText('LATEST', X + W * 0.02, Y + Hh * 0.95);
    x.fillStyle = 'rgba(0,0,0,.75)'; x.fillRect(X + W * 0.16, Y + Hh * 0.9, W * 0.84, Hh * 0.1); x.save(); x.beginPath(); x.rect(X + W * 0.16, Y + Hh * 0.9, W * 0.84, Hh * 0.1); x.clip();
    x.font = `600 ${Hh * 0.045}px ${FONT}`; x.fillStyle = '#fff'; const tw = x.measureText(c.ticker).width + W * 0.3, off = (u * W * 0.12) % tw; x.fillText(c.ticker, X + W - off, Y + Hh * 0.95); x.fillText(c.ticker, X + W - off + tw, Y + Hh * 0.95); x.restore(); }
  x.textBaseline = 'alphabetic';
}

// ---- the room, painted ---------------------------------------------------------------------------------------------------
/** the window on the left wall, in the room's units (a quad, in perspective) */
function winQuad() { const L = (u, v) => [lerp(0, 250, u), lerp(lerp(0, 70, u), lerp(900, 690, u), v)]; return [L(0.16, 0.17), L(0.8, 0.21), L(0.8, 0.56), L(0.16, 0.6)]; }
function poly(x, pts, fill) { x.beginPath(); x.moveTo(...pts[0]); for (const p of pts.slice(1)) x.lineTo(...p); x.closePath(); if (fill) { x.fillStyle = fill; x.fill(); } }
function rr(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
function grain(x, x0, y0, w, h, a = 0.03, n = 2200) { for (let i = 0; i < n; i++) { x.fillStyle = Math.random() < 0.5 ? `rgba(0,0,0,${a})` : `rgba(255,255,255,${a * 0.7})`; x.fillRect(x0 + Math.random() * w, y0 + Math.random() * h, 1.4, 1.4); } }

function paintRoom(x, team) {
  x.save(); x.scale(2, 2);
  const LW = (u, v) => [lerp(0, 250, u), lerp(lerp(0, 70, u), lerp(900, 690, u), v)], RWl = (u, v) => [lerp(1600, 1350, u), lerp(lerp(0, 70, u), lerp(900, 690, u), v)];
  // the ceiling, the floor
  poly(x, [[0, 0], [1600, 0], [1350, 70], [250, 70]], '#a9b0b2');
  for (let i = 1; i < 6; i++) { x.strokeStyle = 'rgba(0,0,0,.12)'; x.lineWidth = 1; x.beginPath(); x.moveTo(250 + i * 183, 70); x.lineTo(i * 266, 0); x.stroke(); }
  poly(x, [[0, 900], [250, 690], [1350, 690], [1600, 900]], '#6d7270');
  // the wall opposite
  { const g = x.createLinearGradient(0, 70, 0, 690); g.addColorStop(0, '#8fa2a3'); g.addColorStop(1, '#7d9091'); x.fillStyle = g; x.fillRect(250, 70, 1100, 620); }
  x.fillStyle = '#6c7d7e'; x.fillRect(250, 470, 1100, 220);   // (the lower wall, darker, scuffed)
  x.fillStyle = '#8a7558'; x.fillRect(250, 452, 1100, 20); x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(250, 470, 1100, 3);   // (the bed bumper rail)
  grain(x, 250, 70, 1100, 620, 0.025, 5000);
  // the side walls
  { const L = [[0, 0], [250, 70], [250, 690], [0, 900]], g = x.createLinearGradient(0, 0, 250, 0); g.addColorStop(0, '#6a7b7c'); g.addColorStop(1, '#7e9192'); poly(x, L, g); }
  { const R = [[1600, 0], [1350, 70], [1350, 690], [1600, 900]], g = x.createLinearGradient(1600, 0, 1350, 0); g.addColorStop(0, '#617172'); g.addColorStop(1, '#7a8c8d'); poly(x, R, g); }
  poly(x, [LW(0, 0.64), LW(1, 0.62), LW(1, 0.66), LW(0, 0.68)], '#8a7558'); poly(x, [RWl(0, 0.64), RWl(1, 0.62), RWl(1, 0.66), RWl(0, 0.68)], '#8a7558');
  // the window: the night, the city, the blinds half down
  { const Q = winQuad(); x.save(); poly(x, Q); x.clip();
    const g = x.createLinearGradient(0, 120, 0, 540); g.addColorStop(0, '#0b1426'); g.addColorStop(1, '#27324a'); x.fillStyle = g; x.fillRect(0, 0, 260, 700);
    for (let i = 0; i < 26; i++) { const bx = 20 + i * 8, bh = 40 + ((i * 37) % 90); x.fillStyle = '#0d1220'; x.fillRect(bx, 470 - bh, 7, bh + 80); for (let j = 0; j < 9; j++) if ((i * 7 + j * 3) % 5 === 0) { x.fillStyle = (i + j) % 3 ? '#e8c46a' : '#9fc7ff'; x.fillRect(bx + 2, 474 - bh + j * 9, 2, 3); } }
    for (let i = 0; i < 9; i++) { const k = i / 9; x.strokeStyle = 'rgba(205,210,200,.9)'; x.lineWidth = 6; x.beginPath(); x.moveTo(...LW(0.16, 0.17 + k * 0.2)); x.lineTo(...LW(0.8, 0.21 + k * 0.16)); x.stroke(); }
    x.restore();
    x.strokeStyle = '#d8dcd7'; x.lineWidth = 7; poly(x, Q); x.stroke();
    poly(x, [LW(0.14, 0.6), LW(0.82, 0.565), LW(0.86, 0.585), LW(0.12, 0.625)], '#cfd3cd');   // (the sill)
    // (on it: flowers from the team, cards)
    const [fx0, fy0] = LW(0.5, 0.585); x.fillStyle = '#c9d7dd'; x.fillRect(fx0 - 8, fy0 - 30, 16, 30);
    for (let i = 0; i < 14; i++) { x.fillStyle = ['#e94b5a', '#f6d34e', '#fff2f5', team.color || '#e10600'][i % 4]; x.beginPath(); x.arc(fx0 + Math.cos(i * 2.4) * (6 + (i % 3) * 5), fy0 - 40 - Math.sin(i * 1.7) * 10 - (i % 4) * 3, 4.5, 0, 7); x.fill(); }
    x.fillStyle = '#f3efe6'; x.fillRect(fx0 + 28, fy0 - 26, 18, 24); x.fillStyle = team.color || '#e10600'; x.fillRect(fx0 + 28, fy0 - 26, 18, 5);
  }
  // the whiteboard
  { x.fillStyle = '#d9dcdc'; x.fillRect(326, 168, 238, 170); x.fillStyle = '#fbfcfb'; x.fillRect(332, 174, 226, 158); x.fillStyle = '#b9bcbc'; x.fillRect(326, 336, 238, 6);
    x.fillStyle = '#1d4ed8'; x.font = `700 20px ${HAND}`; x.fillText('ROOM 214', 344, 202); x.fillStyle = '#16a34a'; x.font = `500 15px ${HAND}`; x.fillText('Your nurse: Ana', 344, 228); x.fillText('Doctor: Dr. Okafor', 344, 248);
    x.fillStyle = '#b91c1c'; x.fillText('No getting up alone!!', 344, 268); x.fillStyle = '#334155'; x.font = `500 13px ${HAND}`; x.fillText('Goal: walk to the door', 450, 312); }
  // the door, the corridor's light under it, the hand gel
  { x.fillStyle = '#5f6e70'; x.fillRect(1120, 244, 190, 448); x.fillStyle = '#a99779'; x.fillRect(1130, 254, 170, 436);
    x.fillStyle = '#e8dcb8'; x.fillRect(1196, 292, 36, 120); x.strokeStyle = '#6f6248'; x.lineWidth = 3; x.strokeRect(1196, 292, 36, 120);
    x.fillStyle = '#c7c9cb'; x.fillRect(1142, 470, 26, 8); x.fillStyle = '#ffe2a0'; x.fillRect(1130, 686, 170, 4);
    x.fillStyle = '#ececec'; x.fillRect(1070, 360, 30, 54); x.fillStyle = '#2b80c5'; x.fillRect(1074, 368, 22, 12); }
  // the clock (its hands per frame)
  { x.fillStyle = '#f4f4f2'; x.beginPath(); x.arc(1215, 196, 32, 0, 7); x.fill(); x.strokeStyle = '#2a2c2f'; x.lineWidth = 4; x.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; x.fillStyle = '#2a2c2f'; x.fillRect(1215 + Math.sin(a) * 25 - 1, 196 - Math.cos(a) * 25 - 1, 2.5, 2.5); } }
  // the medical gas panel on the right wall, and the monitor on its arm (its screen per frame)
  { poly(x, [RWl(0.55, 0.2), RWl(0.9, 0.25), RWl(0.9, 0.42), RWl(0.55, 0.4)], '#c8cfd0'); for (let i = 0; i < 4; i++) { const [a, b] = RWl(0.6 + i * 0.07, 0.31); x.fillStyle = ['#2e7d32', '#1565c0', '#f9a825', '#d32f2f'][i]; x.beginPath(); x.arc(a, b, 6, 0, 7); x.fill(); } }
  { x.fillStyle = '#2a2d31'; x.fillRect(1560, 420, 60, 18); x.fillRect(1528, 400, 40, 52);
    x.fillStyle = '#1d2024'; rr(x, 1372, 312, 206, 166, 10); x.fill(); x.fillStyle = '#0a0c0e'; x.fillRect(1386, 328, 178, 128); x.fillStyle = '#5b6066'; x.font = `700 9px ${FONT}`; x.fillText('PHILLIPS-ISH  IntelliVue', 1388, 470); }
  // the TV's wall plate
  { x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(TVX + 10, TVY + 8, TVW, 200); }
  // the IV pole and the bag
  { x.fillStyle = '#b8bec4'; x.fillRect(328, 96, 6, 804); x.fillRect(296, 104, 70, 4);
    x.fillStyle = 'rgba(230,240,248,.55)'; rr(x, 300, 116, 62, 128, 12); x.fill(); x.strokeStyle = 'rgba(255,255,255,.6)'; x.lineWidth = 2; x.stroke();
    x.fillStyle = 'rgba(200,225,250,.55)'; rr(x, 304, 168, 54, 72, 10); x.fill(); x.fillStyle = '#fff'; x.fillRect(312, 128, 38, 22); x.fillStyle = '#1565c0'; x.font = `700 7px ${FONT}`; x.fillText('0.9% NaCl', 314, 141); x.fillText('1000 mL', 316, 148);
    x.fillStyle = 'rgba(230,240,248,.7)'; x.fillRect(324, 248, 14, 46); x.strokeStyle = 'rgba(230,240,248,.8)'; x.lineWidth = 2.2; x.beginPath(); x.moveTo(331, 294); x.bezierCurveTo(360, 520, 520, 640, 640, 900); x.stroke(); }
  // the bed: the rails, the blanket over your legs, your feet, the foot-board and its chart
  { x.fillStyle = '#c4c8cc'; poly(x, [[300, 900], [560, 676], [578, 680], [340, 900]]); x.fill(); poly(x, [[1300, 900], [1040, 676], [1022, 680], [1260, 900]]); x.fill();
    const g = x.createLinearGradient(0, 640, 0, 900); g.addColorStop(0, '#dfe7ee'); g.addColorStop(1, '#b8c6d2'); x.fillStyle = g;
    x.beginPath(); x.moveTo(330, 900); x.bezierCurveTo(420, 780, 520, 700, 600, 672); x.lineTo(1000, 672); x.bezierCurveTo(1080, 700, 1180, 780, 1270, 900); x.closePath(); x.fill();
    x.fillStyle = 'rgba(120,140,160,.25)'; for (const [a, b, c2] of [[470, 900, 700], [800, 900, 812], [1080, 900, 900]]) { x.beginPath(); x.moveTo(a - 14, b); x.quadraticCurveTo(c2, 760, (a + 800) / 2 + (a < 800 ? 20 : -20), 680); x.quadraticCurveTo(c2 + 4, 770, a + 14, b); x.fill(); }
    for (const fxp of [712, 888]) { const gg = x.createRadialGradient(fxp, 666, 4, fxp, 676, 56); gg.addColorStop(0, '#eef3f7'); gg.addColorStop(1, '#c6d2dc'); x.fillStyle = gg; x.beginPath(); x.ellipse(fxp, 680, 50, 34, 0, Math.PI, 0); x.fill(); }
    x.fillStyle = '#4b5056'; rr(x, 540, 690, 520, 64, 10); x.fill(); x.fillStyle = '#5b6168'; rr(x, 548, 696, 504, 50, 8); x.fill();
    x.fillStyle = '#e9e4d8'; x.fillRect(764, 704, 72, 92); x.fillStyle = '#8b6a3e'; x.fillRect(782, 698, 36, 12); x.fillStyle = '#9aa0a8'; for (let i = 0; i < 6; i++) x.fillRect(772, 722 + i * 10, 52 - (i % 2) * 14, 2); }
  // the table across the bed: the phone, the cup, the team's card
  { poly(x, [[980, 760], [1390, 740], [1430, 812], [1000, 836]], '#d6c7ae'); poly(x, [[1000, 836], [1430, 812], [1430, 826], [1000, 850]], '#a89679');
    x.fillStyle = '#121418'; poly(x, [[1120, 772], [1196, 766], [1204, 800], [1126, 806]]); x.fill();
    x.fillStyle = '#f2f2f0'; x.beginPath(); x.ellipse(1300, 778, 22, 8, 0, 0, 7); x.fill(); x.fillRect(1278, 740, 44, 38); x.strokeStyle = '#4fa3e0'; x.lineWidth = 3; x.beginPath(); x.moveTo(1306, 742); x.lineTo(1318, 704); x.stroke();
    x.fillStyle = '#fbf8f1'; poly(x, [[1020, 780], [1080, 770], [1086, 822], [1024, 830]]); x.fill(); x.fillStyle = team.color || '#e10600'; poly(x, [[1020, 780], [1080, 770], [1081, 780], [1021, 790]]); x.fill();
    x.fillStyle = '#333'; x.font = `600 8px ${HAND}`; x.fillText('Get well', 1030, 802); x.fillText('soon!', 1036, 812); }
  x.restore();
}
/** the ceiling, lying flat: the tiles, the light panel, the curtain's rail */
function paintCeiling(x) {
  const g = x.createRadialGradient(800, 420, 50, 800, 450, 900); g.addColorStop(0, '#c9cfd2'); g.addColorStop(1, '#5e6669'); x.fillStyle = g; x.fillRect(0, 0, RW, RH);
  x.strokeStyle = 'rgba(60,66,70,.55)'; x.lineWidth = 3;
  for (let i = -6; i <= 6; i++) { x.beginPath(); x.moveTo(800 + i * 90, 450 - 60); x.lineTo(800 + i * 260, -40); x.stroke(); x.beginPath(); x.moveTo(800 + i * 90, 450 - 60); x.lineTo(800 + i * 300, 960); x.stroke(); }
  for (let j = 0; j < 7; j++) { const y = 450 - 60 + (j - 3) * (60 + Math.abs(j - 3) * 34); x.beginPath(); x.moveTo(0, y); x.lineTo(RW, y); x.stroke(); }
  x.fillStyle = '#f7fbff'; x.shadowColor = '#fff'; x.shadowBlur = 60; x.fillRect(660, 250, 280, 150); x.shadowBlur = 0; x.strokeStyle = '#9aa2a6'; x.strokeRect(660, 250, 280, 150);
  x.strokeStyle = '#8f979b'; x.lineWidth = 6; x.beginPath(); x.moveTo(140, 760); x.quadraticCurveTo(300, 560, 1500, 640); x.stroke();
  grain(x, 0, 0, RW, RH, 0.04, 6000);
}

// ---- the sound of the room -----------------------------------------------------------------------------------------------
function roomSound(audio) {
  const ctx = audio?.ready && audio.ctx; const N = { frame() {}, beep() {}, buzz() {}, click() {}, tick() {}, rustle() {}, ring() {}, stop() {} };
  if (!ctx) return N;
  const out = ctx.createGain(); out.gain.value = 0; out.connect(ctx.destination); out.gain.setTargetAtTime(Math.min(1, (audio.volume ?? 0.8) * 1.1), ctx.currentTime, 0.6);
  const nb = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); { const d = nb.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { b = b * 0.985 + (Math.random() * 2 - 1) * 0.15; d[i] = b; } }
  const wn = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); { const d = wn.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const loop = (buf, f, type, g, q = 0.7) => { const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const gg = ctx.createGain(); gg.gain.value = g; s.connect(fl); fl.connect(gg); gg.connect(out); s.start(); return { s, gg }; };
  const hum = loop(nb, 240, 'lowpass', 0.09), rain = loop(wn, 3200, 'bandpass', 0.012, 0.5);
  const T = () => ctx.currentTime;
  const tone = (hz, dur, g, type = 'sine', at = 0) => { const t = T() + at, o = ctx.createOscillator(), e = ctx.createGain(); o.type = type; o.frequency.value = hz; e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g, t + 0.006); e.gain.setValueAtTime(g, t + dur * 0.7); e.gain.linearRampToValueAtTime(0, t + dur); o.connect(e); e.connect(out); o.start(t); o.stop(t + dur + 0.02); };
  let ringO = null;
  return {
    frame() {},
    beep(hr) { tone(hr > 100 ? 1046 : 988, 0.075, 0.045); },
    buzz() { for (let i = 0; i < 2; i++) { const t = T() + i * 0.32, o = ctx.createOscillator(), e = ctx.createGain(), f = ctx.createBiquadFilter(); o.type = 'square'; o.frequency.value = 148; f.type = 'lowpass'; f.frequency.value = 420; e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(0.13, t + 0.02); e.gain.setValueAtTime(0.13, t + 0.2); e.gain.linearRampToValueAtTime(0, t + 0.24); o.connect(f); f.connect(e); e.connect(out); o.start(t); o.stop(t + 0.26); } },
    click() { tone(2200, 0.012, 0.12, 'square'); tone(70, 0.08, 0.1, 'sine', 0.005); },
    tick() { tone(1500, 0.02, 0.04, 'square'); },
    rustle() { const s = ctx.createBufferSource(); s.buffer = wn; const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1400; f.Q.value = 0.6; const e = ctx.createGain(), t = T(); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(0.05, t + 0.12); e.gain.linearRampToValueAtTime(0, t + 0.5); s.connect(f); f.connect(e); e.connect(out); s.start(t); s.stop(t + 0.55); },
    ring(on) { if (on && !ringO) { const o = ctx.createOscillator(), e = ctx.createGain(); o.frequency.value = 6300; e.gain.value = 0; e.gain.setTargetAtTime(0.018, T(), 0.4); o.connect(e); e.connect(out); o.start(); ringO = { o, e }; hum.gg.gain.setTargetAtTime(0.02, T(), 0.2); }
      else if (!on && ringO) { const r = ringO; ringO = null; r.e.gain.setTargetAtTime(0, T(), 1.2); setTimeout(() => { try { r.o.stop(); } catch (e) { /* gone */ } }, 4000); hum.gg.gain.setTargetAtTime(0.09, T(), 1.5); } },
    stop() { out.gain.setTargetAtTime(0, T(), 0.3); setTimeout(() => { try { hum.s.stop(); rain.s.stop(); out.disconnect(); } catch (e) { /* gone */ } }, 1500); },
  };
}
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
