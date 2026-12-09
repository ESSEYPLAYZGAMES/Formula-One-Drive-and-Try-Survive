// Bootstrap: renderer, world construction from GeoJSON, menus, race weekend flow, frame loop.
import * as THREE from 'three';
// (the scene's matrices recomputed only where something moved: in place before anything is built)
import { FAST_MATRIX, fastMatrix } from './core/FastMatrix.js';
void FAST_MATRIX;
import { TRACKS } from './track/tracks.js';
import { updateGive } from './world/BarrierGive.js';
import { loadGeoJSON, GeoWorld } from './core/GeoLoader.js';
import { buildSpline, sampleCurve, rotateSamples, Track, buildTrackMeshes, buildCatchFences, buildPitLane, gridLayout, corridorSigned } from './track/TrackBuilder.js';
import { RacingLine } from './track/RacingLine.js';
import { createEnvironment, applyTimeToMaterials, createRain } from './world/Environment.js';
import { Broadcast, POSES } from './world/Broadcast.js';
import { SphereShow, BroadcastOverlay, SPHERE_SEQUENCE, CANVAS_SHOWS, SHOW_SECONDS, SHOW_BG, SIDES, SHOW_ID } from './world/SphereShow.js';
import { Engineer } from './race/Engineer.js';
import { buildGenericBuildings } from './world/Buildings.js';
import { buildLandmarks, clearLandmarksFromTrack, mergeStaticParts } from './world/Landmarks.js';
import { buildPitBoxes } from './world/PitLane.js';
import { buildGrandstands } from './world/Grandstands.js';
import { StandCrowds } from './world/StandCrowds.js';
import { crowdTime } from './world/Crowd.js';
import { buildVenue, standFootprints } from './world/Venue.js';
import { buildMontreal } from './world/Montreal.js';
import { buildAustin, austinCrowdZones } from './world/Austin.js';
import { buildSilverstone } from './world/Silverstone.js';
import { TERRAIN, setTerrain, trackHeights, buildHeightField, elevateWorld, terrainGround } from './world/Terrain.js';
import { WOC_PANEL } from './track/Branding.js';
import { TrackLights, floodlitAll } from './world/Lighting.js';
import { PitCrews } from './world/PitCrew.js';
import { Marshals } from './world/Marshals.js';
import { Fireworks } from './world/Fireworks.js';
import { PreRace } from './ui/PreRace.js';
import { Loader, paint } from './ui/Loader.js';
import { Gallery } from './ui/Gallery.js';
import { GridWalk } from './ui/GridWalk.js';
import { PitTiming } from './ui/PitTiming.js';
import { showStrategy } from './ui/Strategy.js';
import { Car, CAR } from './vehicle/Car.js';
import { setTyreDay, tyreDay, TYRE_DAY } from './vehicle/Tyres.js';
import { CarMesh, setDebris, setFire, setChunks, prewarmParts } from './vehicle/CarMesh.js';
import { loadCarModel, carModel } from './vehicle/CarModel.js';
import { Fire } from './world/Fire.js';
import { Chunks } from './world/Chunks.js';
import { Obstacles } from './world/Obstacles.js';
import { FLASHBACK_SECONDS } from './race/Flashback.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { CrashCam, CRASH_G } from './camera/CrashCam.js';
import { SafetyCarMesh } from './vehicle/SafetyCarMesh.js';
import { Debris } from './world/Debris.js';
import { Input } from './input/Input.js';
import { CockpitCamera, TCAM_TILT, TCAM_FOV } from './camera/CockpitCamera.js';
import { TVDirector, TV_CAMS, TV_CAM_NAME, TV_AWAY } from './camera/TVDirector.js';
import { TVGraphics } from './ui/TVGraphics.js';
import { PitWall, MODES } from './ui/PitWall.js';
import { ORDERS, defaultOrders, applyOrders, scFactors, tacticsUpdate } from './race/TeamTactics.js';
import { ManagerCareer } from './career/Manager.js';
import { takePenalties, facFx } from './career/ManagerOps.js';
import { crewStop, crewPractise } from './career/ManagerCrew.js';
import { engineerFx } from './career/ManagerPeople.js';
import { showSetup, setupEffect, idealOf, satisfaction } from './ui/Setup.js';
import { newSets, setsLeft, useSet, fitSet, lifeBias, burnBias, QUALI, applyQuali } from './race/TeamWeekend.js';
import { replan, alerts } from './race/TeamStrategy.js';
import { openManagerHub, closeManagerHub, managerHubOpen } from './ui/ManagerHub.js';
import { storyRuled, storyLive, storyTakeLive, storyTrack, storyTrackScene, storyBeforeRace, storyPreRace, obeyChance, radioFact, traitOf } from './career/ManagerStory.js';
import { driverLine } from './career/StoryLines.js';
import { playScene, prepareScene, cineWarm } from './ui/CineIndex.js';
import { DEFAULT_SUP } from './career/ManagerCar.js';
import { rateRace } from './race/Ratings.js';
import { isSprintRound, sprintRun, applySprint, simSprintRows, sprintLaps, SPRINT_PTS } from './career/Sprint.js';
/** a car's engine maker (its sound - audio/EngineWorklet.js): the manager career's own choice for its team, else the team's usual */
const engineOf = (c) => { const t = c?.team; return (S.mgr && S.mgr.teams?.[t]?.engine) || DEFAULT_SUP[t] || 'ferrari'; };
import { radioReplays, stopRadioReplays } from './ui/RadioReplay.js';
import { TVExtras } from './ui/TVExtras.js';
import { TVStrategy } from './ui/TVStrategy.js';
import { TVQueue } from './ui/TVQueue.js';
import { TVShow, sectorChips, pipOpen } from './ui/TVShow.js';
import { Theatre } from './ui/Theatre.js';
import { TVStewards } from './ui/TVStewards.js';
import { stewardsRoom } from './ui/StewardsRoom.js';
import { HelmetView } from './camera/HelmetView.js';
import { LensRain } from './camera/LensRain.js';
import { RaceTape, SRC as TAPE_SRC } from './race/RaceTape.js';
import { SPIN_WRAP } from './race/Replay.js';
import { TVProps } from './world/TVProps.js';
import { AudioEngine } from './audio/Audio.js';
import { ROSTER, customDriver, POINTS, standIn, dayPerf } from './race/Roster.js';
import { showMemorial } from './ui/Memorial.js';
import { NewsBroadcast } from './ui/NewsBroadcast.js';
import { openCareer, closeCareer, showMourning, syncLooks } from './ui/CareerHub.js';
import { judge } from './career/Conscience.js';
import { openHospital } from './ui/Hospital.js';
import { setHelmetTribute } from './world/HelmetDesigns.js';
import { dmailLoss } from './career/DriverMail.js';
import { showAfterlife } from './ui/Afterlife.js';
import * as Avatar from './career/Avatar.js';
import { showInterview } from './ui/Interview.js';
import { showPodium } from './ui/Podium.js';
import { showHangout, HANGOUT_FOOTPRINT } from './ui/Hangout.js';
import { PARTY_FOOTPRINT } from './ui/PartyVenues.js';
import { Career } from './career/Career.js';
import * as Party from './career/Party.js';
import { upgradeName } from './career/TechTree.js';
import { formOf, moodOf, neutralForm, moraleLine } from './career/Morale.js';
import { activePoints, isBanned, banText, quickPoints, quickBanned, quickAddPoints, quickRaceDone, LICENCE_MAX } from './career/Licence.js';
import { prEvent, outletByName, outletName, OUTLET_BY_ID } from './career/PR.js';
import { friendFavours, VENUE_BY_ID } from './career/Social.js';
import * as Morale from './career/Morale.js';
import * as PR from './career/PR.js';
import * as Celebs from './career/Celebs.js';
import * as Licence from './career/Licence.js';
import * as Agenda from './career/Agenda.js';
import * as TechTree from './career/TechTree.js';
import * as Social from './career/Social.js';
import * as Stats from './career/Stats.js';
import { playSession } from './core/PlayStats.js';
import { showPlayStats } from './ui/StatsScreen.js';
import * as People from './world/People.js';
import * as BrawlMod from './ui/Brawl.js';
import { makeHelmet, bloodPool } from './world/People.js';
import { RaceDirector, pitLossAt } from './race/RaceDirector.js';
import { DriverRadio } from './race/DriverRadio.js';
import { markForm } from './career/Marks.js';
import { AIDriver, AI_TUNE } from './ai/AIDriver.js';
import { AI_CAL, applyCalibration } from './ai/Calibration.js';
import { HUD, fmtTime } from './ui/HUD.js';
import { TelemetryView } from './ui/TelemetryView.js';
import * as Kit from './ui/Motion.js';
import { TRACK_MAPS } from './ui/TrackMaps.js';
import { BUILTIN_SHOTS } from './ui/LoadingShots.js';
import { FAULT_P } from './race/Calls.js';
import { orderSub } from './race/TeamOrders.js';
import { Weather, weatherPlan, WX_LABEL } from './race/Weather.js';
import { Spray } from './world/Spray.js';
import { buildVegasPaddock } from './world/VegasPaddock.js';

const $ = (id) => document.getElementById(id);
/** teams in roster order (pit garage k belongs to TEAMS[k]; the custom 23rd car gets the last garage) */
const TEAMS = []; ROSTER.forEach((d, i) => { let t = TEAMS.find((x) => x.name === d.team); if (!t) { t = { name: d.team, color: d.color, color2: d.color2, drivers: [] }; TEAMS.push(t); } t.drivers.push({ ...d, index: i }); });
const teamIndexOf = (teamName) => { const k = TEAMS.findIndex((t) => t.name === teamName); return k < 0 ? TEAMS.length : k; };

// ---------------------------------------------------------------------------
// renderer / scene
// ---------------------------------------------------------------------------
const canvas = $('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;   // (the cars' shadows: from the sun, world/Environment.js)
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(74, 16 / 9, 0.3, 6000);   // tighter depth range: less z-fighting on painted surfaces
/** how much the lens magnifies against the default 74 degrees (the cars' detail by distance scales with it: CarMesh.detail) */
const carZoom = () => Math.tan(37 * Math.PI / 180) / Math.tan(camera.fov * Math.PI / 360);
// The canvas is sized by CSS (fixed, 100% x 100%); the drawing buffer follows its CSS size. three.js must never
// write inline width/height on the canvas (updateStyle = false everywhere), otherwise a frame that lays out after
// load (an embedded artifact) keeps the initial size and stretches the picture.
// (the canvas's size is read only when it may have changed - a ResizeObserver says so: reading clientWidth every frame
//  forced the browser to lay the whole page out again each frame, after the HUD had written to it)
const VIEW = { w: 0, h: 0, dirty: true };
function fitViewport() {
  if (!VIEW.dirty) return false;
  const w = canvas.clientWidth || window.innerWidth, h = canvas.clientHeight || window.innerHeight;
  if (!w || !h) return false;   // not laid out yet (hidden tab / frame): a 0 x 0 drawing buffer would make every draw call fail
  if (typeof ResizeObserver !== 'undefined') VIEW.dirty = false;   // (without one: read every frame, as before)
  if (w === VIEW.w && h === VIEW.h) return false;
  VIEW.w = w; VIEW.h = h;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  return true;
}
if (typeof ResizeObserver !== 'undefined') new ResizeObserver(() => { VIEW.dirty = true; }).observe(canvas);
fitViewport();
window.addEventListener('resize', () => { VIEW.dirty = true; fitViewport(); });
const env = createEnvironment(scene, renderer);
const rain = createRain(scene);
const spray = new Spray(scene);   // (the water thrown up behind the cars on a wet track: world/Spray.js)
const debris = new Debris(scene); setDebris(debris);
const fire = new Fire(scene); setFire(fire);              // fires, smoke, extinguishers: two draw calls
const chunks = new Chunks(scene); setChunks(chunks);      // the free halves of cars torn in two   // crash debris: pooled instanced pieces, five draw calls in all
// The Sphere's F1 stream (2x2 render-target atlas: two onboards, a trackside camera, the Sphere itself) and its
// canvas-drawn shows exist only while a circuit with the Sphere is loaded (created in loadWorld, freed in unloadWorld)
let feed = null, show = null, bcast = null;

const input = new Input();
const hud = new HUD();
const audio = new AudioEngine();
const camCtl = new CockpitCamera(camera);
const engineer = new Engineer(hud, audio);

/**
 * Save a text file for the viewer: inside a claude.ai Artifact through its downloads capability (the viewer
 * confirms), anywhere else (offline file, dev server) as an ordinary browser download.
 */
async function saveFile(name, text, type = 'application/json') {
  const blob = new Blob([text], { type });
  const asked = window.claude?.use?.('downloads');
  const dl = asked ? await asked.catch(() => null) : null;
  if (dl) {
    try { await dl.save({ filename: name, data: blob }); hud.msg('TELEMETRY SAVED', 'good', 2); }
    catch (e) { if (e?.code !== 'declined') hud.msg('COULD NOT SAVE THE FILE HERE', 'bad', 2.5); }
    return;
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
const telView = new TelemetryView(saveFile);
/** open the lap telemetry report of the running (or the last) session */
function openTelemetry(pauseWhileOpen) {
  const tel = S.director?.telemetry || S.lastTelemetry; if (!tel) return;
  const resume = pauseWhileOpen && !S.paused; if (resume) S.paused = true;
  telView.show(tel, { driver: S.player?.name || null, team: S.player?.team || null, onClose: () => { if (resume) S.paused = false; } });
}

// ---------------------------------------------------------------------------
// world construction (GeoJSON -> track -> landmarks -> buildings)
// ---------------------------------------------------------------------------
const W = { def: null, time: 'night', home: true };   // no circuit until one is picked on the home screen

async function loadWorld(def) {
  const t0 = performance.now();
  // (each stage: the line in the menu, the loading screen's bar - and a moment for the page to paint it)
  const set = async (m, pct) => { $('loading').querySelector('span').textContent = m; Loader.stage(m.replace(/…$/, ''), pct); await paint(); };
  await set('Loading the map data…', 4);
  const json = await loadGeoJSON(def.geojson);
  const geo = new GeoWorld(json, def);
  const before = new Set(scene.children);   // (what this circuit adds to the scene: raised onto its ground at the end, world/Terrain.js)
  await set('Routing the circuit through the road graph…', 12);
  const circuit = geo.buildCircuit();
  const curve = buildSpline(circuit.pts, { closed: true, filletSigma: def.smoothSigma || 6, step: 4, tension: 0.5, fillet: def.fillet !== false });
  const samples = rotateSamples(sampleCurve(curve, true, 2), ...(def.sfXZ || [0, 0]));   // s = 0 at the start/finish line (the projection origin, or the map's flag: def.sfXZ)
  const track = new Track(samples, def);
  labelCorners(track, def, geo);
  track.widen();   // (a road wider in places: def.widths - before anything is laid along its edges, the ground included)
  // the ground's height (a circuit that is not flat: its way's third coordinates - world/Terrain.js), else flat
  setTerrain(null);
  if (def.elevation) {
    const w = geo.roadById(def.ways[0]), pts = w ? w.pts.map((p, k) => [p[0], p[1], w.lonlat[k]?.[2]]) : null, h = trackHeights(track, pts);
    if (h) { track.h = h; setTerrain(buildHeightField(track, h), track); TERRAIN.halfRoad = track.maxHalfWidth + track.kerbWidth + 1; TERRAIN.halfRoadAt = (i, side = 1) => track.edgeAt(i, side) + track.kerbWidth + 1; }
  }
  track.openCorners();   // (corners left open: Montreal's Senna S and hairpin - before the barriers are capped against everything else)
  track.escapes();       // (escape roads the shape of the real ones: Las Vegas's beyond Turns 1-2)
  // permanent circuits: the escape aprons stop short of the venue's real grandstands
  if (def.osmStands || def.standNames) {
    const stands = standFootprints(geo, def).map((b) => b.rings[0]);
    track.capRunoff(stands, 5);
    track.extendToStands(stands, 90, 4);   // ... and run all the way out to them: gravel, then a tyre wall in front of the stand
  }
  // ... and its far-back barriers stop short of every building and of the other parts of the lap
  if (track.circuit) {
    const rings = geo.buildings.filter((b) => b.rings[0] && b.rings[0].length >= 3).map((b) => b.rings[0]);
    track.capRunoff(rings, 4); track.capSelf();
    track.layoutBarriers(rings);   // barriers only where something stands behind the verge
  }
  // Montreal's Wall of Champions: the outside of the last chicane's exit, the kerb, 1.7 m of green paint and the wall
  if (def.wallOfChampions) {
    const w = def.wallOfChampions, c = def.corners.find((k) => k.n === w.turn);
    if (c && c.s != null) track.pinWall(c.s + (w.from || 0), c.s + (w.from || 0) + w.len, w.side || -1, track.halfWidth + track.kerbWidth + 1.75, { panel: WOC_PANEL, name: 'Wall of Champions' });
  }
  track.layoutSurfaces();
  applyCalibration(track);   // the AI's corner-by-corner commitment on this circuit (ai/Calibration.js)
  env.setGround(def.ground || 'city');
  const pitWay = def.pitLanePts ? null : geo.roadById(def.pitLaneWayId);   // (a pit lane given outright: laid beside an official map's lap)
  const pit = def.pitLanePts ? buildPitLane(track, def.pitLanePts.map((p) => [p[0], p[1]])) : pitWay ? buildPitLane(track, pitLaneLeads(track, pitWay.pts, def.pitLeads)) : null;
  // a circuit's spectator areas round the lap (Austin's general admission): a barrier and a catch fence in front of each
  if (def.scenery === 'austin') {
    const rings = [...geo.buildings.filter((b) => b.rings[0] && b.rings[0].length >= 3).map((b) => b.rings[0]), ...((def.osmStands || def.standNames) ? standFootprints(geo, def).map((b) => b.rings[0]) : [])];
    track.guardZones(austinCrowdZones(track, def, pit), rings, pit);
  }
  track.fairWalls();   // (every circuit's barrier lines in long runs and gentle bends: no wedge of barrier jutting into a run-off)
  track.buildGive();   // (what each barrier gives to a car that hits it: concrete, SAFER / TecPro, tyres, Armco - def.barriers per corner)
  await set('Computing the racing line…', 26);
  const { line, profile, shown, showLine } = makeRacingLine(track, def);
  await set('Laying the track, kerbs and barriers…', 40);
  const trackMesh = buildTrackMeshes(track, pit, gridLayout(track, 23, 1));
  scene.add(trackMesh); receiveShadows(trackMesh);
  wetRoad(trackMesh.userData.roadMat, track.length);   // (the road's water, stretch by stretch: race/Weather.js)
  await set('Building the landmarks…', 54);
  const lm = buildLandmarks(geo, track, def, pit);
  const moved = clearLandmarksFromTrack(lm.group, track, pit);
  const mergedParts = mergeStaticParts(lm.group);   // draw calls: static same-material parts baked together per landmark
  scene.add(lm.group);
  if (lm.sphere) {
    // (the F1 stream: one 16:9 feed, 768 x 432, across the Sphere's one big screen, its graphics over it)
    feed = new Broadcast(432, 1, 1, 16 / 9); feed.init(renderer); show = new SphereShow(); bcast = new BroadcastOverlay();
    const u = lm.sphere.material.uniforms; u.uFeed.value = feed.texture; u.uHasFeed.value = 1; u.uShow.value = show.texture; u.uGrid.value = feed.grid;
    u.uBcast.value = bcast.texture; u.uHasBcast.value = 1;
    // content faces the nearest point of the circuit (the T5-T9 loop), and reads left-to-right from there
    const sp = lm.group.children.find((o) => o.name === 'lm:sphere').position; const q = track.nearest(sp.x, sp.z); const f = track.sample(q.s);
    const fx = f.x - sp.x, fz = f.z - sp.z, fl = Math.hypot(fx, fz) || 1;
    u.uFace.value.set(fx / fl, 0, fz / fl); u.uRight.value.set(fz / fl, 0, -fx / fl);   // right = (-face) x up
    W.faceAngle0 = Math.atan2(fz, fx);   // the content then turns slowly (one revolution per 5 min) so it faces every part of the circuit over a race
  }
  // Las Vegas: the start/finish straight and Turn 1 as on race night - the Grand Prix Plaza over the garages (in place of
  // the landmark's block), the Heineken Silver main grandstand, the Turn 1 stands and run-off, their lamps lighting the
  // track (world/VegasPaddock.js)
  const vegas = def.id === 'lasvegas' ? buildVegasPaddock(track, pit, def, geo.buildings.filter((b) => b.rings[0] && b.rings[0].length >= 3 && b.name !== 'Grand Prix Plaza').map((b) => b.rings[0]), geo) : null;
  if (vegas) {
    const old = lm.group.children.find((o) => o.name === 'lm:grandprix'); if (old) lm.group.remove(old);
    scene.add(vegas.group); lm.anims.push((t) => vegas.update(t)); trackMesh.userData.masts.push(...vegas.lights);
  }
  // venue pieces taken from the OSM footprints (a permanent circuit's pit building and real grandstands) - unless the
  // circuit has scenery of its own, which builds them itself (Silverstone's Wing and stands: world/Silverstone.js)
  const venue = !def.scenery && (def.osmStands || def.pitBuilding) ? buildVenue(geo, track, def, pit) : null;
  if (venue) scene.add(venue.group);
  // a circuit's own scenery (Montreal: the islands' water and trees, the Biosphere, the casino, the stands, the paint on the grass)
  const scenery = def.scenery === 'montreal' ? buildMontreal(geo, track, def, pit) : def.scenery === 'austin' ? buildAustin(geo, track, def, pit) : def.scenery === 'silverstone' ? buildSilverstone(geo, track, def, pit) : null;
  if (scenery) { scene.add(scenery.group); receiveShadows(scenery.group); }
  if (venue) receiveShadows(venue.group);
  await set('Raising the city…', 68);
  // (what the city's infill keeps off: each landmark's parts, the lake's shore, the race-week structures and stands)
  const avoid = [], rectOf = (b, m) => [[b.min.x - m, b.min.z - m], [b.max.x + m, b.min.z - m], [b.max.x + m, b.max.z + m], [b.min.x - m, b.max.z + m]];
  if (def.infill) {
    const bx = new THREE.Box3();
    for (const L of lm.group.children) for (const o of L.children) { bx.setFromObject(o); if (!bx.isEmpty() && bx.max.x - bx.min.x < 700 && bx.max.z - bx.min.z < 700) avoid.push(rectOf(bx, 6)); }
    lm.group.traverse((o) => { if (o.userData?.shore) avoid.push(o.userData.shore); });
    for (const b of vegas?.boxes || []) avoid.push(rectOf(b, 4));
  }
  const buildings = buildGenericBuildings(geo, track, new Set([...lm.claimed, ...(venue ? venue.claimed : []), ...(scenery ? scenery.claimed : [])]), pit, avoid);
  // (Las Vegas on race night: the city's windows lit as the aerials show it - most of them)
  if (vegas && buildings.material?.uniforms?.uLitProb) buildings.material.uniforms.uLitProb.value = Math.min(0.92, buildings.material.uniforms.uLitProb.value * 1.7);
  scene.add(buildings);
  // branded pit garages: one per team, the Independent entry gets the last one
  const pitBoxes = pit ? buildPitBoxes(pit, [...TEAMS, { name: 'Independent', color: '#00d4ff', color2: '#ffffff' }]) : null;
  if (pitBoxes) scene.add(pitBoxes.group);
  await set('Filling the grandstands…', 80);
  // grandstands only where nothing else stands: corridor + margin, masts, landmarks and every kept footprint are avoided
  const lmBoxes = lm.group.children.map((o) => new THREE.Box3().setFromObject(o)).filter((b) => !b.isEmpty());
  const stands = buildGrandstands(track, pit, { rings: buildings.userData.rings, boxes: [...lmBoxes, ...(vegas ? vegas.boxes : [])], masts: trackMesh.userData.masts }, { auto: def.autoStands !== false, fixed: [...(venue ? venue.stands : []), ...(scenery ? scenery.stands : []), ...(vegas ? vegas.stands : [])] });
  scene.add(stands.group);
  // the solid things beside the circuit (buildings, landmarks, grandstands: nothing drives or flies through them), and
  // catch fences on the barriers in front of the grandstands
  const obstacles = new Obstacles(), standRings = [];
  const clearOfTrack = (ring) => ring.every(([x, z]) => { const q = track.nearest(x, z); return Math.abs(q.d) > track.hw[q.i] + 3; });
  for (const r of buildings.userData.rings || []) if (r && r.length >= 3 && clearOfTrack(r)) obstacles.add(r, 12);
  for (const b of lmBoxes) { const r = [[b.min.x, b.min.z], [b.max.x, b.min.z], [b.max.x, b.max.z], [b.min.x, b.max.z]]; if (b.max.y > 2 && clearOfTrack(r)) obstacles.add(r, b.max.y); }
  for (const o of [...(scenery?.solids || []), ...(vegas?.solids || [])]) if (clearOfTrack(o.ring)) obstacles.add(o.ring, o.h);   // (a circuit's own scenery: its buildings, the fences of its crowds)
  for (const p of stands.stands) {
    const L = p.len, D = p.depth || 12, r = [p.world(-L / 2, 0), p.world(L / 2, 0), p.world(L / 2, D), p.world(-L / 2, D)];
    standRings.push(r); if (clearOfTrack(r)) obstacles.add(r, p.height || 14);
  }
  const dropped = obstacles.clearTrack(track);   // (nothing solid may reach onto the road: no invisible walls)
  track.markFences(standRings); const fences = buildCatchFences(track, pit); scene.add(fences);
  console.info(`[world] obstacles: ${obstacles.polys.length} (${dropped} dropped for reaching the road), catch fences: ${(track.fenceL.reduce((a, b) => a + b, 0) + track.fenceR.reduce((a, b) => a + b, 0)) * track.ds} m`);
  // real lights: SpotLights on the nearest floodlight masts + the Sphere's coloured glow
  const sphereObj = lm.group.children.find((o) => o.name === 'lm:sphere');
  const sphereInfo = sphereObj ? (() => { const b = new THREE.Box3().setFromObject(sphereObj); const c = new THREE.Vector3(); b.getCenter(c); return { center: c, radius: (b.max.y - b.min.y) / 2 }; })() : null;
  const lights = new TrackLights(scene, trackMesh.userData.masts, sphereInfo, 8);
  // onto the ground: everything this circuit added (world/Terrain.js), the flat plane lowered to the edge of the field
  // and a ground mesh of its own near the circuit
  if (TERRAIN.on) {
    const n = elevateWorld(scene.children.filter((o) => !before.has(o) && !o.isDirectionalLight && !o.isHemisphereLight && !o.isAmbientLight));
    W.terrainMesh = terrainGround(TERRAIN.field, env.ground.material); scene.add(W.terrainMesh); env.ground.position.y = TERRAIN.edge - 0.08;
    console.info(`[world] terrain: ${n} objects raised, ${TERRAIN.field.nx} x ${TERRAIN.field.nz} cells, heights ${Math.min(...track.h).toFixed(1)} .. ${Math.max(...track.h).toFixed(1)} m`);
  }
  floodlitAll(scene);   // (the still world: lit by the baked light field, not the scene's spot lights)
  Object.assign(W, { geo, track, pit, line, profile, lineSpeed: shown, showLine, trackMesh, landmarks: lm, buildings, circuit, pitBoxes, stands, lights, sphereInfo, venue, obstacles, fences, scenery, vegas });
  chunks.track = track; chunks.obstacles = obstacles;
  // big debris lying on the racing surface is dragged off by the marshals: to the verge (inside the barrier)
  debris.sweep = (x, z) => {
    const q = track.nearest(x, z); if (!(Math.abs(q.d) < track.hw[q.i] + 1)) return null;
    const side = Math.sign(q.d) || 1, wall = track.wallAt(q.i, side);
    const f = track.sample(q.s, side * Math.min(wall - 1.2, track.hw[q.i] + track.kerbWidth + 2 + Math.random() * 2));
    return [f.x, f.z];
  };
  console.info(`[world] grandstands: ${stands.count} (${stands.fans} fans), floodlight masts: ${trackMesh.userData.masts.length}`);
  const n = lm.report.filter((r) => r.status !== 'missing' && r.status !== 'error').length;
  console.info(`[world] circuit ${track.length.toFixed(0)} m, ${track.n} samples, ${track.cornerZones.length} corner zones, bridges: ${circuit.bridges.length}`, circuit.bridges);
  console.info(`[world] landmarks ${n}/25 (moved off the corridor: ${[...new Set(moved)].join(', ') || 'none'}; ${mergedParts.before} static parts merged into ${mergedParts.after} meshes)`, lm.report);
  console.info(`[world] generic buildings: ${buildings.userData.count} (${buildings.userData.dropped} dropped for overlapping the circuit), built in ${(performance.now() - t0).toFixed(0)} ms`);
  $('menu-sub').textContent = W.menuSub = `${(track.length / 1000).toFixed(3)} km · ${def.corners.length} turns · ${def.landmarkSet ? `${n}/25 landmarks` : `${stands.count} grandstands`} · ${buildings.userData.count} footprints`;
  return W;
}

/**
 * A pit lane mapped from the middle of the road (Montreal's leaves from the racing line at the last chicane's turn-in
 * and rejoins on it after the Senna S) gets a lead-in and a lead-out along the road's pit-side edge (def.pitLeads:
 * { side, d (m off the centreline), in, out (m of lead) }): the lane's own points still on the road are dropped and the
 * edge run joins them, so a car peels off from the edge of the road and comes back to it, as at the real circuit.
 */
function pitLaneLeads(track, pts, L) {
  if (!L) return pts;
  const q = {}, on = (p) => Math.abs(track.nearest(p[0], p[1], -1, q).d) < L.d + 1.2;
  let a = 0, b = pts.length - 1; while (a < b && on(pts[a])) a++; while (b > a && on(pts[b])) b--;
  const sA = track.nearest(pts[a][0], pts[a][1], -1, q).s, sB = track.nearest(pts[b][0], pts[b][1], -1, q).s;
  const edge = (s0, s1) => { const o = []; for (let s = s0; s <= s1; s += 6) { const f = track.sample(s, L.side * L.d); o.push([f.x, f.z]); } return o; };
  return [...edge(sA - (L.in || 100), sA - 12), ...pts.slice(a, b + 1), ...edge(sB + 12, sB + (L.out || 100))];
}

/**
 * The racing line and the speed profile on it: a driver's own line when the circuit's AI calibration carries one
 * (ai/Calibration.js `line`: from telemetry, tools/ai_fit.mjs), else the minimum-curvature line (def.line 'optimal')
 * or the out-in-out one. The profile is the car's cornering limit (fitted to the four-wheel model's steady state:
 * Chassis.fitGrip) with a margin that grows with speed (8 % in a hairpin, ~13 % in Copse: a fast corner is entered on
 * the limit of the tyres and the aero at once, and a car that runs a metre wide there has no road left to tighten its line).
 */
function makeRacingLine(track, def) {
  const opts = { optimal: def.line === 'optimal', ...(def.lineMargin ? { maxOffset: track.halfWidth - def.lineMargin } : {}) };
  let fixed = track.aiCal?.line || null;
  // (a calibration can hand stretches of the AI's line to the driver's own lap - ai/Calibration.js `lineFrom`, [[sA, sB]]
  //  - the AI's own kept everywhere else, blended in and out over 40 m: Austin's Turn 11, where its line swung out wide
  //  and went deep into a V, 13 m across at 56 km/h, and the driver's rounder one carried 70-80)
  const sh0 = track.aiCal?.show, from = track.aiCal?.lineFrom;
  if (!fixed && from?.length && sh0?.d?.length) {
    const base = new RacingLine(track, opts), every = 2, m = Math.ceil(track.length / every), d = new Array(m), L = track.length;
    const shD = (s) => { const u = s / sh0.every, j = Math.floor(u) % sh0.d.length, f = u - Math.floor(u); return sh0.d[j] + (sh0.d[(j + 1) % sh0.d.length] - sh0.d[j]) * f; };
    const sm = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
    for (let j = 0; j < m; j++) {
      const s = j * every; let w = 0;
      for (const [a, b] of from) { const x = ((s - a) % L + L) % L, span = ((b - a) % L + L) % L; if (x <= span) w = Math.max(w, sm(x / 40) * sm((span - x) / 40)); }
      d[j] = base.offsetAt(s) * (1 - w) + shD(s) * w;
    }
    fixed = { every, d };
  }
  const line = new RacingLine(track, { ...opts, fixed });
  const P = {mu: CAR.muBase * 0.92, mass: CAR.mass, dfCoef: CAR.dfm * CAR.mass * 0.9, dragCoef: 0.5 * CAR.rho * CAR.cdA,
    axle: { rearStatic: CAR.lf / CAR.wheelbase, transfer: CAR.cgH / CAR.wheelbase, rearBrake: 1 - CAR.brakeBias, dfRear: 0.5 * CAR.rho * CAR.clA * (1 - CAR.aeroFrontShare) }, vMax: 96, brakeG: CAR.brakeMax / CAR.mass / 9.81, accel: (v) => Math.min(CAR.powerKW * 1000 / (CAR.mass * Math.max(8, v)), 14) };
  const profile = line.speedProfile(P);
  // the racing line on screen: a driver's own lap where the circuit has one (ai/Calibration.js `show`, tools/ai_fit.mjs
  // from laps driven here) - where they were on the road, and red wherever you carry more speed into a braking zone or
  // a corner than they did: their speed holds wherever they were slowing or turning, braking curves (4 g) lead back
  // up from it, and nothing caps you where they were gaining speed (a better exit, a tow); else the AI's line, coloured
  // by the corner speeds and braking it is calibrated to (or the physics' profile)
  const sh = track.aiCal?.show;
  if (sh?.d?.length && sh.kmh?.length) {
    const n = track.n, ds = track.ds, showLine = new RacingLine(track, { fixed: sh }), m = sh.kmh.length, vd = new Float32Array(n), shown = new Float32Array(n).fill(96);
    for (let i = 0; i < n; i++) { const u = (i * ds) / sh.every, j = Math.floor(u) % m, f = u - Math.floor(u); vd[i] = (sh.kmh[j] + (sh.kmh[(j + 1) % m] - sh.kmh[j]) * f) / 3.6; }
    for (let c = 2 * n - 1; c >= 0; c--) { const i = c % n, j = (i + 1) % n, cap = vd[j] <= vd[i] + 0.05 ? vd[i] : 96; shown[i] = Math.min(cap, Math.sqrt(shown[j] * shown[j] + 2 * 40 * ds)); }
    return { line, profile, shown, showLine };
  }
  const shown = track.aiCal?.corners ? line.speedProfile({ ...P, vMul: track.aiV, bMul: track.aiB }) : profile;
  return { line, profile, shown, showLine: line };
}

/** Remove everything loadWorld built (switching circuits): scene objects, lights, the racing line, the title shots. */
function unloadWorld() {
  clearAmbient(); CINE.shots = null; CINE.i = -1; CINE.look = null; debris.clear(); ANCHORS.clear();
  if (W.terrainMesh) { scene.remove(W.terrainMesh); W.terrainMesh.traverse((x) => x.geometry?.dispose?.()); W.terrainMesh = null; }
  setTerrain(null); env.ground.position.y = -0.05;
  // every texture a material holds (maps, emissive maps, shader uniforms), every geometry, every material
  const freeMat = (m) => {
    for (const k in m) { const v = m[k]; if (v && v.isTexture) v.dispose(); }
    if (m.uniforms) for (const k in m.uniforms) { const v = m.uniforms[k].value; if (v && v.isTexture) v.dispose(); }
    m.dispose();
  };
  for (const o of [W.trackMesh, W.landmarks?.group, W.buildings, W.pitBoxes?.group, W.stands?.group, W.venue?.group, W.scenery?.group, W.vegas?.group, W.fences, RL.group]) {
    if (!o) continue; scene.remove(o);
    o.traverse((x) => { x.geometry?.dispose?.(); const ms = Array.isArray(x.material) ? x.material : x.material ? [x.material] : []; for (const m of ms) freeMat(m); });
  }
  W.lights?.dispose(scene); W.standHD?.dispose(); W.standHD = null;
  feed?.dispose(); show?.texture.dispose(); bcast?.texture.dispose(); feed = null; show = null; bcast = null;
  RL.group = null; RL.main = null; RL.pitGuide = null;
  for (const k of ['geo', 'track', 'pit', 'line', 'profile', 'lineSpeed', 'showLine', 'trackMesh', 'landmarks', 'buildings', 'circuit', 'pitBoxes', 'stands', 'lights', 'sphereInfo', 'venue', 'scenery', 'vegas', 'faceAngle0']) W[k] = null;
}
/** brand header + track chips follow the selected circuit */
function applyTrackUI() {
  const t = W.def.title || [W.def.name.toUpperCase(), '']; $('brand-title').firstChild.textContent = t[0]; $('brand-sub').textContent = t[1];
  if (W.track && W.menuSub) $('menu-sub').textContent = W.menuSub;
  document.title = `F1 ${W.def.name} Simulator`;
}
// Download button: only inside a claude.ai Artifact view that can hand the viewer a file. It saves the self-contained
// offline build published next to the page (offline.html); anywhere else the button stays hidden.
(async () => {
  const asked = window.claude?.use?.('downloads');
  const dl = asked ? await asked.catch(() => null) : null;
  if (!dl) return;
  if (!(await fetch('offline.html', { method: 'HEAD' }).then((r) => r.ok, () => false))) return;   // (no offline build published beside it)
  const btn = $('dl-offline'), msg = $('dl-msg'), label = btn.textContent;
  const say = (t) => { msg.textContent = t; msg.classList.toggle('hidden', !t); };
  btn.classList.remove('hidden');
  btn.addEventListener('click', async () => {
    btn.disabled = true; btn.textContent = 'Preparing the file…'; say('');
    try {
      const res = await fetch('offline.html'); if (!res.ok) throw { code: 'unavailable' };
      await dl.save({ filename: 'f1-simulator.html', data: await res.blob() });
      say('Saved. Open the file in a browser to play offline.');
    } catch (e) {
      say(e?.code === 'declined' ? '' : e?.code === 'rate_limited' ? 'A download prompt is already open.' : 'The download is not available in this view.');
    }
    btn.disabled = false; btn.textContent = label;
  });
})();

/**
 * Build a circuit (when a weekend on it starts: nothing is built at start-up, and the one built is kept - starting
 * another weekend on it is instant, another circuit replaces it). The menu stays where it is; a loading line shows.
 */
// the car model (vehicle/CarModel.js): loading from the start; every car is made after a circuit is built, which waits for it
const CAR_MODEL = loadCarModel().catch((e) => console.error('[car model]', e));
async function switchTrack(id) {
  PRE_TRACK.block = true;   // (a circuit asked for: nothing more is built ahead - two builds at once would tangle the world)
  if (PRE_TRACK.p) await PRE_TRACK.p.catch(() => {});   // (a circuit being built ahead, in the menus: let it finish - it may be this one)
  if (W.loading || !TRACKS[id] || S.director) return;
  await CAR_MODEL;
  W.home = false; document.body.classList.remove('home');
  if (W.track && W.def.id === id) { applyTrackUI(); return; }
  W.loading = true; $('loading').classList.remove('hidden'); if (!Loader.on) $('fade').style.opacity = '1';
  unloadWorld(); W.def = TRACKS[id]; applyTrackUI();
  $('loading').querySelector('span').textContent = `Building ${W.def.name} from OpenStreetMap…`;
  await new Promise((r) => setTimeout(r, 30));   // let the loading line paint before the build blocks the thread
  try {
    await loadWorld(W.def);
    settings.time = W.def.defaultTime || 'night';
    for (const b of document.querySelectorAll('#opt-time button')) b.classList.toggle('sel', b.dataset.v === settings.time);
    setTimeOfDay(settings.time); applyWeather(weatherWetness(settings.weather));
  } catch (e) { console.error(e); $('loading').querySelector('span').textContent = `Failed to build world: ${e.message}`; Loader.fail(`The circuit could not be built: ${e.message}`, () => { $('menu').classList.remove('hidden'); }); W.loading = false; return; }
  W.loading = false; $('loading').classList.add('hidden'); $('fade').style.opacity = '0';
}

/**
 * The circuit built ahead, while you are in the menus: the one you are most likely to race (the circuit picked in the
 * race settings, else your last race's) is built in the background once the menus have been left alone for a moment,
 * so START goes straight to the weekend. Only on the home screen (no circuit stands behind the menus there, nothing is
 * drawn): the home's look is untouched - switchTrack, when the weekend starts, waits for a build under way and takes
 * the circuit over if it is the one. A circuit changed in the settings is built in its place, after a pause.
 */
const PRE_TRACK = { p: null, id: null, lastInput: performance.now(), failed: new Set(), block: false };
addEventListener('pointerdown', () => { PRE_TRACK.lastInput = performance.now(); }, { passive: true, capture: true });
addEventListener('keydown', () => { PRE_TRACK.lastInput = performance.now(); }, { passive: true, capture: true });
/** the circuit worth building now -> its id, or null */
function preloadWanted() {
  if (PRE_TRACK.block || !W.home || S.director || W.loading || Loader.on || HANG.on || swapping) return null;
  // (in the team principal's HQ: the next round's circuit)
  const hubC = managerHubOpen() ? MGR.c : null;
  if (!hubC && (!menuFree() || $('menu').classList.contains('hidden'))) return null;   // (menuFree: not in the career, a phone, a negotiation)
  const id = hubC ? (hubC.seasonDone ? null : hubC.track) : !$('step-setup').classList.contains('hidden') ? settings.track : (savedQuick()?.track || settings.track);
  if (!TRACKS[id] || (W.track && W.def?.id === id) || PRE_TRACK.failed.has(id)) return null;
  return id;
}
async function preloadTrack(id) {
  W.loading = true; PRE_TRACK.id = id;
  try {
    await CAR_MODEL;
    if (PRE_TRACK.block || !W.home || S.director) return;
    unloadWorld(); W.def = TRACKS[id];
    await loadWorld(W.def);
    setTimeOfDay(W.def.defaultTime || 'night'); applyWeather(weatherWetness(settings.weather));
  } catch (e) {
    console.warn('[preload]', id, e); PRE_TRACK.failed.add(id);
    try { unloadWorld(); } catch (e2) { /* (half built) */ } W.track = null; W.def = null;
  } finally { W.loading = false; PRE_TRACK.id = null; }
}
setInterval(() => {
  if (PRE_TRACK.p || performance.now() - PRE_TRACK.lastInput < 1500) return;
  const id = preloadWanted(); if (!id) return;
  PRE_TRACK.p = preloadTrack(id).finally(() => { PRE_TRACK.p = null; });
}, 700);

/** Attach official turn numbers to detected corner zones (used by AI error hotspots + telemetry). */
function labelCorners(track, def, geo) {
  for (const c of def.corners) {
    const [x, z] = c.xz || geo.proj.toXZ(c.ll[0], c.ll[1]);   // (xz: a corner placed in local metres - on a redrawn stretch)
    const q = track.nearest(x, z);
    const zone = track.inCornerZone(q.i) || track.inCornerZone(track.idxAtS(q.s + 20)) || track.inCornerZone(track.idxAtS(q.s - 20));
    if (zone) { if (zone.turn == null) zone.turn = c.n; zone.turns = (zone.turns || []).concat(c.n); c.s = q.s; }
    else if (c.xz) c.s = q.s;   // (a corner placed from an official map's label is a corner even where it is flat out: Las Vegas's Turn 13)
  }
}

/** Midnight / midday: environment, track surfaces, window shaders, emissives, Sphere luminance. */
function setTimeOfDay(mode) {
  W.time = mode;
  env.setTime(mode);
  W.trackMesh?.userData.setTime?.(mode);
  if (W.landmarks) { applyTimeToMaterials(W.landmarks.group, mode); for (const u of W.landmarks.timeUniforms) u.value = mode === 'day' ? 1 : 0; }
  if (W.buildings) applyTimeToMaterials(W.buildings, mode);
  if (W.pitBoxes) applyTimeToMaterials(W.pitBoxes.group, mode);
  if (W.stands) applyTimeToMaterials(W.stands.group, mode);
  if (W.scenery) { applyTimeToMaterials(W.scenery.group, mode); W.scenery.setTime?.(mode); }
  if (W.lights) W.lights.setDay(mode === 'day');
}

// ---------------------------------------------------------------------------
// menus: the home (the three modes with what each holds for you, your last race again) and the race settings - pages
// under tabs that show what each one holds, a summary column with START always in view, nothing that scrolls.
// settings is the one source of truth: every control shows it (syncSetupUI) and every change goes into it. The motion
// is ui/Motion.js's: only transform and opacity, nothing over 260 ms, none at all with reduced motion.
// ---------------------------------------------------------------------------
Kit.ensureMotion();
const settings = { track: 'lasvegas', mode: 'quick', driver: null, tpTeam: null, len: 5, grid: 'quali', slot: 1, tyre: 'SOFT', weather: 'dry', time: 'night', assist: 'full', steer: 'precise', aggr: 1.0, diff: 75, stewards: 50, sc: 'on', fail: 'on', fb: 'inf', intro: 'on', rounds: 3, custom: { name: 'E. Esselink', color: '#00d4ff', tier: 1 } };
/** AI pace slider (0-100) -> cornering commitment multiplier for every AI driver (0.94 .. 1.02; 75 = the tuned default) */
const skillOf = (diff) => 0.94 + 0.08 * (diff / 100);
const diffName = (d) => (d < 20 ? 'Rookie' : d < 40 ? 'Amateur' : d < 60 ? 'Semi-pro' : d < 80 ? 'Pro' : d < 95 ? 'Elite' : 'Legend');
/** stewards: 0 no penalties, then lenient (more track-limit strikes, only serious collisions) to harsh */
const stewName = (v) => (v === 0 ? 'Off' : v < 25 ? 'Lenient' : v < 60 ? 'Standard' : v < 85 ? 'Strict' : 'Harsh');
const TIER_TXT = ['Top tier', 'Upper midfield', 'Lower midfield', 'Backmarker'];
const htmlEsc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const menuCap = (s) => { const t = String(s || '').toLowerCase(); return t.charAt(0).toUpperCase() + t.slice(1); };
/** 'Las Vegas Strip Circuit' -> 'Las Vegas' */
const shortTrack = (id) => String(TRACKS[id]?.name || id || '').replace(/ (Strip )?Circuit$/, '');
/** the name a tab has room for: the family name (Zhou Guanyu's comes first) */
const surname = (n) => { const w = String(n || '').trim().split(/\s+/); return w[0] === 'Zhou' ? 'Zhou' : w[w.length - 1]; };
/** a team's colour to highlight with: its livery's, or its second colour when the livery is too dark to show here */
const hlColour = (t) => { const c = parseInt(String(t.color).slice(1), 16) || 0, l = (0.2126 * (c >> 16) + 0.7152 * ((c >> 8) & 255) + 0.0722 * (c & 255)) / 255; return l < 0.16 ? t.color2 : t.color; };
/** the selected button's label of a segmented option */
const segText = (id) => $(id)?.querySelector(':scope > button.sel')?.textContent || '';

/** every segmented option: the settings key it sets and how its buttons' values read (wireSeg fills it) */
const SEGS = new Map();
/** the circuits' outlines as SVG markup, made once (outline()) */
const OUTLINES = {};
/** an option's buttons: a click sets settings[key] (parse(data-v)), the selection and its thumb follow, then onChange */
function wireSeg(id, key, parse = (v) => v, onChange = null) {
  const box = $(id); SEGS.set(id, { key, parse });
  box.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || b.parentElement !== box) return;
    settings[key] = parse(b.dataset.v); markSeg(id); onChange?.(settings[key]); sumUpdate();
  });
}
/** an option's selection from settings: the .sel button and the sliding thumb (a tyre's in its compound's colour) */
function markSeg(id) {
  const box = $(id), sg = SEGS.get(id); if (!box || !sg) return;
  const B = [...box.children].filter((b) => b.tagName === 'BUTTON'), i = B.findIndex((b) => sg.parse(b.dataset.v) === settings[sg.key]);
  if (box.classList.contains('k-seg')) Kit.seg(box, i, 'sel'); else B.forEach((b, j) => b.classList.toggle('sel', j === i));
  if (box.hasAttribute('data-tyre') && i >= 0) box.style.setProperty('--tc', `var(--${B[i].dataset.v.toLowerCase()})`);
}
/** the distance buttons for a circuit: 25 %, 50 % and the full distance of its Grand Prix (Las Vegas 50 laps, Silverstone 52), the choice kept */
function lenFor(id) {
  const full = TRACKS[id]?.laps100 || 50, B = [...$('opt-len').children], k = B.findIndex((b) => +b.dataset.v === settings.len);
  // (3, 5 and 8 laps fixed; then 25 %, 50 % and the full distance)
  B[3].dataset.v = String(Math.round(full / 4)); B[4].dataset.v = String(Math.round(full / 2)); B[5].dataset.v = String(full);
  if (k >= 3) settings.len = +B[k].dataset.v;
  // (a distance from elsewhere - another circuit's 50 %: the nearest one here)
  else if (k < 0) settings.len = +B.reduce((a, b) => (Math.abs(+b.dataset.v - settings.len) < Math.abs(+a.dataset.v - settings.len) ? b : a)).dataset.v;
}
wireSeg('opt-len', 'len', Number);
// the circuit, in the race settings: its usual time of day comes with it (Las Vegas at night, Silverstone by day)
wireSeg('opt-track', 'track', String, (id) => {
  const was = settings.time; lenFor(id); markSeg('opt-len');
  settings.time = TRACKS[id]?.defaultTime || 'night'; markSeg('opt-time');
  if (settings.time !== was) timeNote(id);
});
wireSeg('opt-grid', 'grid', String, () => gridUI());
wireSeg('opt-tyre', 'tyre', String);
// (the scene behind the docked menu shows the light and the weather chosen; on the home there is no scene yet)
wireSeg('opt-weather', 'weather', String, (w) => { if (W.trackMesh) { setTimeOfDay(settings.time); applyWeather(weatherWetness(w)); } });
wireSeg('opt-time', 'time', String, (t) => { if (W.trackMesh) { setTimeOfDay(t); applyWeather(weatherWetness(settings.weather)); } });
wireSeg('opt-assist', 'assist', String);
wireSeg('opt-steer', 'steer', String);   // (keyboard steering: precise - A / D half the lock, Shift all of it - or classic, every press full lock)
wireSeg('opt-aggr', 'aggr', Number);
wireSeg('opt-sc', 'sc');
wireSeg('opt-fail', 'fail');
wireSeg('opt-fb', 'fb');
wireSeg('opt-intro', 'intro');   // (Straight to lights: no build-up before a race outside a career - the grid, then the five lights)
wireSeg('opt-line', 'line', String, (v) => { RL.on = v === 'on'; });

let noteTm = 0;
/** a circuit that brings its own time of day: the Time option slides there and a note under it says so for 2.5 s */
function timeNote(id) {
  const el = $('time-note'); el.textContent = `${shortTrack(id)} is raced ${TRACKS[id]?.defaultTime === 'day' ? 'by day' : 'at night'}: change it here if you like`;
  el.classList.add('on'); clearTimeout(noteTm); noteTm = setTimeout(() => el.classList.remove('on'), 2500);
}
/** the starting grid: the slot picker only for a chosen slot (never in a time trial), and a line on what happens */
function gridUI() {
  const pick = settings.grid === 'pick';
  $('grid-pick').classList.toggle('hidden', settings.mode === 'tt' || settings.mode === 'tp' || !pick);
  for (const b of $('opt-slot').children) b.classList.toggle('sel', +b.dataset.v === settings.slot);
  $('slot-val').textContent = `P${settings.slot}`;
  $('grid-desc').textContent = pick ? 'No practice or qualifying: you line up in the slot you pick, the rest in order of pace.' : 'Practice if you like, then qualifying with the whole field: two timed laps each, the best one counts.';
}
/** the two sliders (AI pace with its presets, the stewards) and their names, from settings */
function showSliders() {
  const d = $('opt-diff'), s = $('opt-stew');
  if (+d.value !== settings.diff) d.value = settings.diff;
  if (+s.value !== settings.stewards) s.value = settings.stewards;
  $('diff-val').textContent = settings.diff; $('diff-name').textContent = diffName(settings.diff);
  $('stew-val').textContent = settings.stewards; $('stew-name').textContent = stewName(settings.stewards);
  for (const b of $('diff-presets').children) b.classList.toggle('on', +b.dataset.diff === settings.diff);
}
{
  // starting position: a staggered grid of slot chips (pole at the front)
  const slots = $('opt-slot');
  for (let i = 1; i <= 23; i++) { const b = document.createElement('button'); b.dataset.v = i; b.textContent = `P${i}`; slots.appendChild(b); }
  slots.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; settings.slot = +b.dataset.v; gridUI(); sumUpdate(); });
  $('opt-diff').addEventListener('input', (e) => { settings.diff = +e.target.value; showSliders(); sumUpdate(); });
  $('opt-stew').addEventListener('input', (e) => { settings.stewards = +e.target.value; showSliders(); sumUpdate(); });
  $('diff-presets').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; settings.diff = +b.dataset.diff; showSliders(); sumUpdate(); });
  // your own car, applied as you type
  $('opt-cname').addEventListener('input', (e) => { settings.custom.name = e.target.value; sumUpdate(); });
  $('opt-ccolor').addEventListener('input', (e) => { settings.custom.color = e.target.value; sumUpdate(); });
  $('opt-ctier').addEventListener('change', (e) => { settings.custom.tier = +e.target.value; sumUpdate(); });
  // the circuits as cards: the outline, the length, the turns, the Grand Prix distance, the usual time of day
  for (const b of $('opt-track').children) {
    const id = b.dataset.v, M = TRACK_MAPS[id], T = TRACKS[id]; b.querySelector('.map').innerHTML = outline(id);
    if (M && T) b.querySelector('small').textContent = `${M.km.toFixed(3)} km · ${M.turns} turns · a ${T.laps100}-lap Grand Prix · usually ${T.defaultTime === 'day' ? 'by day' : 'at night'}`;
  }
  // the home's cards: one of the game's own pictures behind each (none docked: the live scene is the backdrop)
  const shot = (track, caption) => (BUILTIN_SHOTS.find((s) => s.track === track && s.caption === caption) || BUILTIN_SHOTS[0])?.url;
  const IMG = { quick: shot('lasvegas', 'The Strip'), tt: shot('silverstone', 'Maggotts and Becketts'), champ: shot('lasvegas', 'The Sphere'), tp: shot('lasvegas', 'Las Vegas Boulevard') };
  for (const c of $('step-mode').querySelectorAll('.card')) if (IMG[c.dataset.v]) c.querySelector('.ci').style.setProperty('--img', `url("${IMG[c.dataset.v]}")`);
}

// ---- the driver page: the team grid, the slot for the team's two drivers (or your own car), In Memoriam -------------
/** the setup's pages in order, and what is known about it this session (the open team, the memorial's page) */
const PAGE_IDS = ['driver', 'event', 'rivals', 'rules', 'driving'];
const PAGE_NAME = { driver: 'Driver', event: 'Event', rivals: 'Rivals', rules: 'Rules', driving: 'Driving' };
const SU = { i: 0, first: true, team: null, loaded: false, mem: 0 };
/** a team's two cars as they race now: a driver killed in a quick race gives way to the stand-in who has the seat (the one you would drive) */
function seats(t, L = deceased()) {
  return t.drivers.map((d) => { const x = L.find((y) => y.name === d.name); return x?.standIn ? { ...d, name: x.standIn.name, short: x.standIn.short || d.short, rating: x.standIn.rating ?? d.rating, number: x.standIn.number ?? d.number, standInFor: d.name } : d; });
}
/** who races for you with these settings -> { name, team, color, sub } or null */
function pickedDriver() {
  if (settings.mode === 'tp') { const t = TEAMS.find((x) => x.name === settings.tpTeam); return t ? { name: t.name, team: t.name, color: t.color, sub: `Team principal · ${seats(t).map((d) => surname(d.name)).join(' & ')}` } : null; }
  if (settings.driver === 'custom') return { name: settings.custom.name || 'You', team: 'Independent', color: settings.custom.color, sub: `Independent · ${TIER_TXT[settings.custom.tier] || ''}` };
  const r = typeof settings.driver === 'number' ? ROSTER[settings.driver] : null; if (!r) return null;
  const t = TEAMS.find((x) => x.name === r.team), d = (t && seats(t).find((x) => x.index === settings.driver)) || r;
  return { name: d.name, team: r.team, color: r.color, sub: `${r.team} · #${d.number}${d.standInFor ? ' · stand-in' : ''}` };
}
/** the team grid: eleven teams (their two cars as they race now) and your own entry */
function renderTeams() {
  const L = deceased(), tile = (v, name, sub, c, h) => `<button class="team${SU.team === v ? ' sel' : ''}" data-v="${htmlEsc(v)}" style="--c:${c};--h:${h}">${htmlEsc(name)}<small>${htmlEsc(sub)}</small></button>`;
  $('team-grid').innerHTML = TEAMS.map((t) => tile(t.name, t.name.replace(' Racing', ''), seats(t, L).map((d) => d.short).join(' · '), t.color, hlColour(t))).join('') + (settings.mode === 'tp' ? '' : tile('custom', '★ Independent', 'your own 23rd car', '#00d4ff', '#00d4ff'));
}
let slotTok = 0;
/** the slot under the grid: the open team's two drivers, your own car's entry, or a hint; anim: the old fades (90 ms), the new rises (160 ms) */
async function renderSlot(anim = false) {
  const pick = $('driver-pick'), custom = $('custom-row'), hint = $('su-pickhint'), tok = ++slotTok, moving = anim && !Kit.reduced();
  const t = TEAMS.find((x) => x.name === SU.team), show = settings.mode === 'tp' ? hint : SU.team === 'custom' ? custom : t ? pick : hint;
  if (settings.mode === 'tp') hint.textContent = t ? `${seats(t).map((d) => `${d.name} (#${d.number})`).join(' and ')} race for you. You run the team from the pit wall.` : 'Pick the team you will run: both its cars are yours';
  else hint.textContent = 'Pick a team above, then one of its two drivers';
  const cur = [pick, custom, hint].find((el) => !el.classList.contains('hidden'));
  if (moving && cur) {
    const a = cur.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 90, easing: 'linear', fill: 'forwards' });
    await Promise.race([a.finished.catch(() => {}), new Promise((res) => setTimeout(res, 120))]); if (tok !== slotTok) return;
  }
  if (t) {
    const hl = hlColour(t);
    pick.innerHTML = seats(t).map((d, k) => `<button class="driver${d.index === settings.driver ? ' sel' : ''}" data-v="${d.index}" style="--c:${k ? t.color2 : hl}"><span class="dn"><b>${htmlEsc(d.name)}</b><small>${d.standInFor ? 'Stand-in · ' : ''}rating ${Math.round(d.rating * 100)}</small><i class="rb"><u style="transform:scaleX(${(+d.rating || 0).toFixed(3)})"></u></i></span><span class="num">${htmlEsc(d.number)}</span><span class="ck">✓</span></button>`).join('');
  }
  for (const el of [pick, custom, hint]) { el.classList.toggle('hidden', el !== show); for (const a of el.getAnimations()) a.cancel(); }
  if (moving) show.animate([{ opacity: 0, transform: 'translate3d(0,6px,0)' }, { opacity: 1, transform: 'none' }], { duration: 160, easing: 'cubic-bezier(.2,.8,.2,1)' });
}
/** a nudge for a button that has just become the next thing to press (scale 1 -> 1.04 -> 1) */
function pulse(el) { if (el && !Kit.reduced() && el.getClientRects().length) el.animate([{ transform: 'none' }, { transform: 'scale(1.04)' }, { transform: 'none' }], { duration: 220, easing: 'ease-out' }); }
/** START pressed with no driver: the team grid flashes its outline twice */
function flashGrid() { const g = $('team-grid'); g.classList.remove('flash'); void g.offsetWidth; g.classList.add('flash'); }
/** every driver lost in quick races, ten to a page, in place of the driver page (the sombre fade, nothing slides) */
function showMem(on, pg = 0) {
  const box = $('su-mem'), body = document.querySelector('#su-pages .su-drv');
  if (!on) { if (!box.classList.contains('hidden')) { box.classList.add('hidden'); body.classList.remove('hidden'); } return; }
  const L = deceased().slice().reverse(), per = 10, n = Math.max(1, Math.ceil(L.length / per)); SU.mem = Math.max(0, Math.min(n - 1, pg));
  const at = (x) => String(x.at || 'killed racing').replace(/ (Strip )?Circuit$/, '');
  box.innerHTML = `<div class="mm-head"><button class="ghost small" data-mm="back">← Back</button><b>IN MEMORIAM</b><span>${L.length} ${L.length === 1 ? 'driver' : 'drivers'} lost in quick races</span></div>`
    + `<div class="mm-list">${L.slice(SU.mem * per, SU.mem * per + per).map((x) => `<div class="mm"><b>${htmlEsc(x.name)}</b><small>#${htmlEsc(x.number ?? '?')} · ${htmlEsc(x.team || '')} · ${htmlEsc(at(x))}</small><small>${htmlEsc(x.standIn?.name || 'A reserve')} drives the car now</small></div>`).join('')}</div>`
    + (n > 1 ? `<div class="k-pager">${Array.from({ length: n }, (_, k) => `<button data-mm="${k}" class="${k === SU.mem ? 'on' : ''}">${k + 1}</button>`).join('')}</div>` : '');
  body.classList.add('hidden'); box.classList.remove('hidden');
}
$('team-grid').addEventListener('click', (e) => {
  const b = e.target.closest('.team'); if (!b || b.dataset.v === SU.team) return;
  SU.team = b.dataset.v; for (const o of $('team-grid').children) o.classList.toggle('sel', o === b);
  if (settings.mode === 'tp') { settings.tpTeam = SU.team; renderSlot(true); updateStart(); sumUpdate(); pulse($('su-next')); return; }   // (the team principal: the team is the choice)
  // (a team only opens its two drivers: nobody is picked for you - the one you had stays only if this is their team)
  if (SU.team === 'custom') settings.driver = 'custom';
  else if (typeof settings.driver !== 'number' || ROSTER[settings.driver]?.team !== SU.team) settings.driver = null;
  renderSlot(true); updateStart(); sumUpdate();
});
$('driver-pick').addEventListener('click', (e) => {
  const b = e.target.closest('.driver'); if (!b) return;
  const was = settings.driver; settings.driver = +b.dataset.v;
  for (const o of $('driver-pick').children) o.classList.toggle('sel', o === b);
  updateStart(); sumUpdate(); if (was !== settings.driver) pulse($('su-next'));
});
document.querySelector('#su-pages [data-p="driver"]').addEventListener('click', (e) => {
  const b = e.target.closest('[data-mm]'); if (!b) return;
  const a = b.dataset.mm; if (a === 'open') showMem(true, 0); else if (a === 'back') showMem(false); else showMem(true, +a);
});
$('restore-grid').addEventListener('click', (e) => {
  // (two clicks, the first arms it for 4 s: the grid as it was, everyone back in their seat)
  if (!Kit.arm(e.currentTarget, 'Click again to restore', 4000)) return;
  try { localStorage.removeItem(DECEASED_KEY); } catch (err) { /* (a private window: nothing was kept) */ }
  refreshMemoriam(); sumUpdate();
});

// ---- the pages, the tabs and the summary -------------------------------------------------------------------------------
/** the pages this mode shows (a time trial: driver, event, driving) -> their ids */
const shownPages = () => PAGE_IDS.filter((p) => settings.mode !== 'tt' || (p !== 'rivals' && p !== 'rules'));
/** the tab underline under the page shown (after a resize, or a tab's width changing) */
function underlineTab() { const tabs = $('su-tabs'); Kit.underline(tabs.querySelector('.k-ind'), tabs.querySelectorAll(':scope > button')[SU.i]); }
/** go to a page (its id, or its place among the pages shown): it slides in, its tab lights, the underline glides */
function goPage(p) {
  const L = shownPages(), id = typeof p === 'number' ? L[p] : p; if (!L.includes(id)) return;
  SU.i = PAGE_IDS.indexOf(id); const tabs = $('su-tabs');
  Kit.page($('su-pages'), SU.i, { tabs, ind: tabs.querySelector('.k-ind') });
  const k = L.indexOf(id), nx = $('su-next');
  nx.classList.toggle('hidden', k >= L.length - 1); if (k < L.length - 1) nx.textContent = `NEXT · ${PAGE_NAME[L[k + 1]].toUpperCase()} →`;
}
/** the next or the previous page (d = +1 / -1), stopping at either end */
function stepPage(d) { const L = shownPages(), k = L.indexOf(PAGE_IDS[SU.i]); goPage(Math.max(0, Math.min(L.length - 1, k + d))); }
/** the tabs' live values and the summary column, from settings */
function sumUpdate() {
  const tt = settings.mode === 'tt', d = pickedDriver(), tn = shortTrack(settings.track), M = TRACK_MAPS[settings.track];
  const cond = `${settings.time === 'night' ? 'Night' : 'Day'} · ${menuCap(settings.weather)}`, laps = `${settings.len} laps`;
  const pct = segText('opt-len'), rules = `${settings.grid === 'pick' ? `From P${settings.slot}` : 'Flying lap'} · SC ${settings.sc}`;
  const V = {
    driver: settings.mode === 'tp' ? (d ? d.team.replace(' Racing', '') : 'Choose a team') : d ? `${surname(d.name)} · ${d.team.replace(' Racing', '')}` : 'Choose a driver',
    event: [tn, tt ? null : laps, cond].filter(Boolean).join(' · '),
    rivals: `${diffName(settings.diff)} ${settings.diff} · ${segText('opt-aggr')}`,
    rules,
    driving: `${segText('opt-assist')} · ${menuCap(settings.tyre)}`,
  };
  for (const b of $('su-tabs').querySelectorAll(':scope > button')) b.querySelector('em').textContent = V[b.dataset.p] || '';
  $('su-name').textContent = d ? d.name : settings.mode === 'tp' ? 'No team yet' : 'No driver yet'; $('su-team').textContent = d ? d.sub : 'Choose one on the first page';
  document.querySelector('#su-sum .sw').style.setProperty('--c', d ? d.color : 'rgba(255,255,255,.12)');
  const mp = $('su-map'); if (mp.dataset.t !== settings.track) { mp.dataset.t = settings.track; mp.innerHTML = outline(settings.track); }
  $('su-trk').textContent = TRACKS[settings.track]?.name || tn; $('su-trkm').textContent = M ? `${M.km.toFixed(3)} km · ${M.turns} turns` : '';
  const S2 = { len: /%|Full/.test(pct) ? `${laps} · ${pct === 'Full' ? 'full distance' : pct}` : laps, cond: `${cond} · ${menuCap(settings.tyre)} tyres`, rivals: V.rivals, rules: `${rules} · failures ${settings.fail}`, aids: `${segText('opt-assist')} · line ${settings.line || 'on'} · flashbacks ${segText('opt-fb').toLowerCase()}` };
  for (const b of document.querySelectorAll('#su-sum [data-sum]')) b.textContent = S2[b.dataset.sum] || '';
  if (!$('step-setup').classList.contains('hidden')) underlineTab();
}
/** every control from settings (the one source of truth): the options, the sliders, your own car, the grid, START, the summary */
function syncSetupUI() {
  settings.line = RL.on ? 'on' : 'off'; lenFor(settings.track);
  for (const id of SEGS.keys()) markSeg(id);
  showSliders(); gridUI();
  $('opt-cname').value = settings.custom.name; $('opt-ccolor').value = settings.custom.color; $('opt-ctier').value = String(settings.custom.tier);
  updateStart(); sumUpdate();
}
/** START reads "CHOOSE YOUR DRIVER" (and only shows you where) until a driver or your own entry is chosen; a sheen the moment it is ready */
function updateStart() {
  const ok = settings.mode === 'tp' ? !!settings.tpTeam : settings.driver != null, b = $('btn-start'), was = !b.classList.contains('disabled');
  b.classList.toggle('disabled', !ok); b.firstChild.textContent = ok ? (settings.mode === 'tt' ? 'START TIME TRIAL' : 'START WEEKEND') : settings.mode === 'tp' ? 'CHOOSE YOUR TEAM' : 'CHOOSE YOUR DRIVER';
  if (ok && !was && !Kit.reduced()) { b.classList.remove('ready'); void b.offsetWidth; b.classList.add('ready'); setTimeout(() => b.classList.remove('ready'), 300); }
}
/** phones: the pages and the tab strip may scroll there (and only there) */
function phoneLayout() {
  const ph = innerWidth <= 640;
  for (const p of $('su-pages').children) p.toggleAttribute('data-scroll-ok', ph);
  $('su-tabs').toggleAttribute('data-scroll-ok', ph);
}
/** a circuit's outline (ui/TrackMaps.js: north up, the start/finish line marked) as a small SVG -> markup */
function outline(id) {
  const M = TRACK_MAPS[id]; if (!M) return '';
  if (!OUTLINES[id]) { const s = M.pts[0]; OUTLINES[id] = `<svg viewBox="-40 -40 ${M.w + 80} ${M.h + 80}" aria-hidden="true"><path d="M${M.pts.map((p) => p.join(' ')).join('L')}Z"/><circle cx="${s[0]}" cy="${s[1]}" r="30"/></svg>`; }
  return OUTLINES[id];
}

// ---- your last set-up (a convenience kept in this browser only) -----------------------------------------------------
const QUICK_KEY = 'f1sim-quick';
const QUICK_FIELDS = ['track', 'mode', 'driver', 'tpTeam', 'len', 'grid', 'slot', 'tyre', 'weather', 'time', 'assist', 'aggr', 'diff', 'stewards', 'sc', 'fail', 'fb', 'steer'];
/** this quick race or time trial's set-up, kept for the home's RACE AGAIN and the next visit to the settings */
function saveQuick() {
  const o = { v: 1 }; for (const k of QUICK_FIELDS) o[k] = settings[k];
  o.line = settings.line || 'on'; o.custom = { ...settings.custom };
  try { localStorage.setItem(QUICK_KEY, JSON.stringify(o)); } catch (e) { /* (a private window: nothing kept) */ }
}
/** the kept set-up, checked against what the menus offer (anything unknown or broken is left out) -> settings, or null */
function savedQuick() {
  let s = null; try { s = JSON.parse(localStorage.getItem(QUICK_KEY) || 'null'); } catch (e) { return null; }
  if (!s || typeof s !== 'object') return null;
  const o = {};
  for (const [id, { key, parse }] of SEGS) if (key !== 'len' && key in s && [...$(id).children].some((b) => parse(b.dataset.v) === s[key])) o[key] = s[key];
  if (Number.isInteger(s.len) && s.len >= 1 && s.len <= 80) o.len = s.len;
  for (const k of ['diff', 'stewards']) if (Number.isFinite(s[k])) o[k] = Math.max(0, Math.min(100, Math.round(s[k])));
  if (Number.isInteger(s.slot) && s.slot >= 1 && s.slot <= 23) o.slot = s.slot;
  if (s.driver === 'custom' || (Number.isInteger(s.driver) && ROSTER[s.driver])) o.driver = s.driver;
  if (s.mode === 'quick' || s.mode === 'tt' || s.mode === 'tp') o.mode = s.mode;
  if (typeof s.tpTeam === 'string' && TEAMS.some((t) => t.name === s.tpTeam)) o.tpTeam = s.tpTeam;
  const c = s.custom;
  if (c && typeof c === 'object') o.custom = { name: typeof c.name === 'string' ? c.name.slice(0, 18) : settings.custom.name, color: /^#[0-9a-f]{6}$/i.test(c.color || '') ? c.color : settings.custom.color, tier: [0, 1, 2, 3].includes(c.tier) ? c.tier : settings.custom.tier };
  return o.track ? o : null;
}
/** a kept set-up into settings (the mode stays the one chosen on the home) */
function applyQuick(s) {
  const { mode, custom, line, ...rest } = s;
  Object.assign(settings, rest); if (custom) settings.custom = { ...settings.custom, ...custom };
  if (line) RL.on = line === 'on';
}
/** 'Las Vegas · 5 laps · Verstappen' for a kept set-up ('' without a driver) */
function describeQuick(s) {
  if (s?.mode === 'tp') return s.tpTeam ? [shortTrack(s.track), `${s.len} laps`, s.tpTeam.replace(' Racing', '')].join(' · ') : '';
  if (!s || s.driver == null) return '';
  const r = typeof s.driver === 'number' ? ROSTER[s.driver] : null, t = r && TEAMS.find((x) => x.name === r.team), d = t && seats(t).find((x) => x.index === s.driver);
  const who = s.driver === 'custom' ? (s.custom?.name || 'your own car') : surname((d || r)?.name);
  return [shortTrack(s.track), s.mode === 'tt' ? 'time trial' : `${s.len} laps`, who].join(' · ');
}
/** the career's save at a glance (the hub reads it properly): 'Ferrari · Season 2026 · Round 3 of 6 · next: Silverstone', or null (a driver without a seat: 'Free agent ·', a rookie choosing: 'The offers are waiting') */
function careerPeek() {
  try {
    const c = JSON.parse(localStorage.getItem('f1sim-career-v2') || 'null'); if (!c || !c.playerId) return null;
    if (c.seat?.status === 'rookie') return 'A rookie · the offers are waiting';
    const who = c.myTeam ? (c.seat?.status === 'reserve' ? `Reserve · ${c.myTeam}` : c.myTeam) : 'Free agent';
    if (c.round > c.rounds) return `${who} · Season ${c.season} is over: the next one is waiting`;
    const next = Array.isArray(c.calendar) ? c.calendar[c.round - 1] : null;
    return `${who} · Season ${c.season} · Round ${c.round} of ${c.rounds}${next && TRACKS[next] ? ` · next: ${shortTrack(next)}` : ''}`;
  } catch (e) { return null; }
}

// ---- moving between the home and the settings ---------------------------------------------------------------------
let swapping = false;
/**
 * One menu step to another: the old one slides a little and fades (140 ms), then the new one slides in from the other
 * side (220 ms). dir: +1 forward, -1 back. o.shown() runs as soon as the new step is laid out (before it moves);
 * o.enter() moves it in instead of the slide (the setup's first entrance). Reduced motion: an instant swap.
 */
async function swapStep(from, to, dir, o = {}) {
  if (swapping) return; swapping = true;
  try {
    const q = !Kit.reduced(), brand = document.querySelector('#menu > .brand');
    // (the brand leaves with the home and comes back with it: the settings have their own header)
    const outs = [from], ins = [to]; if (brand) (to === $('step-setup') ? outs : ins).push(brand);
    const A = q ? outs.map((el) => el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translate3d(${-24 * dir}px,0,0)` }], { duration: 140, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' })) : [];
    // (a frozen timeline - the page hidden mid-swap - never holds the menu: a timer finishes it too)
    if (A.length) await Promise.race([Promise.all(A.map((a) => a.finished.catch(() => {}))), new Promise((res) => setTimeout(res, 180))]);
    from.classList.add('hidden'); to.classList.remove('hidden'); for (const a of A) a.cancel();
    o.shown?.();
    if (!q) return;
    if (o.enter) { o.enter(); ins.shift(); }
    for (const el of ins) el.animate([{ opacity: 0, transform: `translate3d(${24 * dir}px,0,0)` }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.2,.8,.2,1)' });
  } finally { swapping = false; }
}
/** the setup's first entrance: the tabs, then the page's first six things, rise one after another (24 ms apart) */
function firstRise() {
  const rise = (L) => L.forEach((el, k) => el.animate([{ opacity: 0, transform: 'translate3d(0,10px,0)' }, { opacity: 1, transform: 'none' }], { duration: 220, delay: k * 24, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
  const pg = $('su-pages').children[SU.i], body = pg.querySelector('.su-drv:not(.hidden)') || pg;
  rise([...$('su-tabs').querySelectorAll(':scope > button:not(.hidden)')]);
  rise([...body.children].filter((el) => el.getClientRects().length).slice(0, 6));
  $('su-sum').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' });
}
/** a mode card -> its race settings: the pages for that mode, opening on the driver until one is chosen, else the event */
function openSetup(mode) {
  if (swapping) return;
  settings.mode = mode;
  // (the first visit this session: your last set-up, if there is one, so the same race is one click away)
  if (!SU.loaded) { SU.loaded = true; const s = settings.driver == null ? savedQuick() : null; if (s) applyQuick(s); }
  $('setup-title').textContent = mode === 'tt' ? 'TIME TRIAL' : mode === 'tp' ? 'TEAM PRINCIPAL' : 'QUICK RACE';
  for (const el of $('step-setup').querySelectorAll('.race-only')) el.classList.toggle('hidden', mode === 'tt');
  // (the team principal: a team, not a driver; no driving aids, no grid slot - qualifying sets the grid)
  for (const el of $('step-setup').querySelectorAll('.drv-only')) el.classList.toggle('hidden', mode === 'tp');
  for (const el of $('step-setup').querySelectorAll('.tp-only')) el.classList.toggle('hidden', mode !== 'tp');
  { const tb = $('su-tabs').querySelector('[data-p="driver"]'); tb.childNodes[1].textContent = mode === 'tp' ? 'TEAM' : 'DRIVER'; PAGE_NAME.driver = mode === 'tp' ? 'Team' : 'Driver'; }
  document.querySelector('.su-drv > .lbl').textContent = mode === 'tp' ? 'The team you will run' : 'Your team, then your driver';
  if (mode === 'tp') SU.team = settings.tpTeam; renderTeams();
  let n = 0; for (const b of $('su-tabs').querySelectorAll(':scope > button')) if (!b.classList.contains('hidden')) b.querySelector('i').textContent = ++n;
  $('su-hint').innerHTML = `<kbd>←</kbd> <kbd>→</kbd> pages · <kbd>1</kbd>-<kbd>${n}</kbd> · <kbd>Enter</kbd> start · <kbd>Esc</kbd> back`;
  if (mode !== 'tp') SU.team = settings.driver === 'custom' ? 'custom' : typeof settings.driver === 'number' ? ROSTER[settings.driver]?.team ?? null : SU.team;
  showMem(false); renderSlot(false); refreshMemoriam(); syncSetupUI(); phoneLayout();
  const enter = SU.first ? () => { SU.first = false; firstRise(); } : null;
  swapStep($('step-mode'), $('step-setup'), 1, { shown: () => goPage((mode === 'tp' ? !settings.tpTeam : settings.driver == null) ? 'driver' : 'event'), enter });
}
/** back from the settings: to the home (or, from a career's settings, to the career) */
function setupBack() {
  if (swapping) return;
  if (S.career) { $('step-setup').classList.add('hidden'); careerSetup(false); openCareerHub(); return; }
  swapStep($('step-setup'), $('step-mode'), -1);
}
/** the career: a light curtain over the change of scene, the hub under it (ui/CareerHub.js) */
function toCareer() {
  if (swapping) return; swapping = true;
  const k = Kit.curtain('#eef1f5');
  k.cover(160).then(() => { try { openCareerHub(); } finally { swapping = false; k.reveal(240); } });
}
/** the last race again, as it was set up: from the home straight to the loading screen */
function raceAgain() {
  const s = savedQuick(); if (!s || (s.mode === 'tp' ? !s.tpTeam : s.driver == null) || swapping || W.loading || Loader.on) return;
  careerSetup(false); applyQuick(s); settings.mode = s.mode || 'quick'; SU.loaded = true;
  SU.team = settings.driver === 'custom' ? 'custom' : ROSTER[settings.driver]?.team ?? null;
  syncSetupUI(); startQuick();
}
/** the loading screen opaque (its fade-in played), so what lies under it can change unseen -> a Promise */
function loaderCovered() {
  const el = document.getElementById('loader'); if (!el) return Promise.resolve();
  const ms = Math.max(0, ...getComputedStyle(el).transitionDuration.split(',').map((x) => parseFloat(x) * (/ms/.test(x) ? 1 : 1000) || 0));
  return new Promise((res) => setTimeout(res, Math.min(700, ms + 40)));
}
/**
 * START: the loading screen comes up over the menu (nothing under it changes until it covers the screen), the circuit
 * is built if it is not the one standing (the time of day you chose kept), then the weekend begins.
 */
async function startQuick() {
  if (settings.mode === 'tp' ? !settings.tpTeam : settings.driver == null) { if (!$('step-setup').classList.contains('hidden')) { showMem(false); goPage('driver'); flashGrid(); } return; }
  if (W.loading || Loader.on || swapping) return;
  S.mgr = null;   // (a single weekend: no team principal's career behind it)
  // (a quick race is no career's: no career driver's look or helmet carried into it by name - E. Esselink is both menus' default)
  syncLooks(null);
  audio.init(); audio.resume(); saveQuick();
  Loader.show(loaderInfo(settings.track));   // (the loading screen: over the menus until the weekend is ready)
  await loaderCovered();
  const time = settings.time, from = $('step-setup').classList.contains('hidden') ? $('step-mode') : $('step-setup');
  if (!W.track || W.def?.id !== settings.track || W.home || PRE_TRACK.p) {   // (W.home: built ahead in the menus - switchTrack takes it over)
    from.classList.add('hidden'); await switchTrack(settings.track);
    if (!W.track) { from.classList.remove('hidden'); return; }
    settings.time = time;
  }
  Loader.stage('Preparing the weekend', 90); await paint();
  startWeekend();
  Loader.hide();
}
/** the home's cards from what is kept: your last quick race or time trial, your career, the last race again */
function refreshHome() {
  const s = savedQuick(), C = careerPeek(), last = describeQuick(s), card = (v) => $('step-mode').querySelector(`.card[data-v="${v}"]`);
  card('quick').querySelector('.live').textContent = s?.mode === 'quick' && last ? `Last time: ${last}` : '';
  card('tt').querySelector('.live').textContent = s?.mode === 'tt' && last ? `Last time: ${last}` : '';
  card('tp').querySelector('.live').textContent = ManagerCareer.peek() || (s?.mode === 'tp' && last ? `Last time: ${last}` : '');
  card('champ').querySelector('b').textContent = C ? 'Continue Career' : 'New Career'; card('champ').querySelector('.live').textContent = C || '';
  const ra = $('race-again'); ra.classList.toggle('hidden', !last); ra.querySelector('span').textContent = last; $('keys-r').classList.toggle('hidden', !last);
  refreshMemoriam();
}
/** nothing else has the screen or the keys: no session, loading screen, career, evening out, phone or negotiation */
function menuFree() {
  const hub = document.getElementById('career');
  return !S.director && !Loader.on && !HANG.on && !(hub && hub.style.display !== 'none') && !managerHubOpen() && !document.getElementById('phone') && !document.getElementById('nego') && !document.getElementById('hangout');
}
$('step-mode').addEventListener('click', (e) => {
  const c = e.target.closest('.card'); if (!c || swapping) return;
  careerSetup(false);
  if (c.dataset.v === 'champ') { settings.mode = 'champ'; toCareer(); return; }   // (the championship is a career: ui/CareerHub.js)
  if (c.dataset.v === 'tp') { openMgrHub(); return; }   // (the team principal: the HQ - a career, or a single weekend from it - ui/ManagerHub.js)
  openSetup(c.dataset.v);
});
$('race-again').addEventListener('click', raceAgain);
$('stats-open')?.addEventListener('click', () => showPlayStats());   // (STATS: everything you have played, every mode - ui/StatsScreen.js)
$('btn-back').addEventListener('click', setupBack);
$('btn-start').addEventListener('click', startQuick);
$('su-next').addEventListener('click', () => stepPage(1));
$('su-tabs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) goPage(b.dataset.p); });
$('su-sum').addEventListener('click', (e) => { const b = e.target.closest('[data-goto]'); if (b) goPage(b.dataset.goto); });
Kit.keys($('step-mode'), {
  1: () => { $('step-mode').querySelectorAll('.card')[0].click(); }, 2: () => { $('step-mode').querySelectorAll('.card')[1].click(); }, 3: () => { $('step-mode').querySelectorAll('.card')[2].click(); }, 4: () => { $('step-mode').querySelectorAll('.card')[3].click(); },
  r: () => { if ($('race-again').classList.contains('hidden')) return 'pass'; raceAgain(); return undefined; },
  s: () => { if (document.getElementById('playstats')) return 'pass'; showPlayStats(); return undefined; },
}, { when: menuFree });
Kit.keys($('step-setup'), {
  ArrowLeft: () => { stepPage(-1); }, ArrowRight: () => { stepPage(1); },
  // (Enter on a button reached with the keyboard presses that button; anywhere else - a button last clicked too - it starts)
  Enter: (e) => { const t = e.target; if (t && t !== $('btn-start') && t.closest?.('button, a, [tabindex]') && t.matches?.(':focus-visible')) return 'pass'; startQuick(); return undefined; },
  Escape: () => { if (!$('su-mem').classList.contains('hidden')) showMem(false); else setupBack(); },
  1: () => { goPage(0); }, 2: () => { goPage(1); }, 3: () => { goPage(2); }, 4: () => { goPage(3); }, 5: () => { goPage(4); },
}, { when: menuFree });
{
  // a swipe across the pages turns them (touch and pen; the sliders and the slot chips keep their own drag)
  const v = $('su-pages').parentElement; let p0 = null;
  v.addEventListener('pointerdown', (e) => { p0 = e.pointerType === 'mouse' || e.target.closest('input, select, textarea, .gridpick') ? null : [e.clientX, e.clientY]; });
  v.addEventListener('pointerup', (e) => { if (!p0) return; const dx = e.clientX - p0[0], dy = e.clientY - p0[1]; p0 = null; if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) stepPage(dx < 0 ? 1 : -1); });
  v.addEventListener('pointercancel', () => { p0 = null; });
  window.addEventListener('resize', () => { phoneLayout(); if (!$('step-setup').classList.contains('hidden')) underlineTab(); });
  // the home refreshes whenever it comes back into view (after a race, from the career, from the settings)
  let q = 0; const look = () => { if (q) return; q = setTimeout(() => { q = 0; if (!$('menu').classList.contains('hidden') && !$('step-mode').classList.contains('hidden')) refreshHome(); }, 0); };
  const mo = new MutationObserver(look); for (const id of ['menu', 'step-mode']) mo.observe($(id), { attributes: true, attributeFilter: ['class'] });
}
updateStart();
// (once the module has run: the racing line's state and the In Memoriam list are read then)
setTimeout(() => { syncSetupUI(); refreshHome(); }, 0);
// ---------------------------------------------------------------------------
// the championship career (career/Career.js, ui/CareerHub.js): the hub between rounds; a round's weekend straight
// from it, on the calendar's next circuit, in whatever weather and light the day brings - the career's difficulty and
// race distance are the only settings (the hub's), the rest is not yours to choose
// ---------------------------------------------------------------------------
function openCareerHub() {
  document.body.classList.remove('f1-dead'); deathVeil(false);
  restoreSettings();
  // (the title decider's film, if the next round is one: made ready while the hub is up - it starts at once)
  setTimeout(() => { try { const C = S.career, pre = C && careerDecider(C, true); if (pre) prepareScene(pre.scene, pre.ctx); } catch (e) { /* played from scratch */ } }, 1500);
  $('menu').classList.remove('hidden');
  openCareer({ roster: ROSTER, tracks: Object.keys(TRACKS), currentTrack: W.def?.id, helmet: helmetURL, onRace: careerRace, onHell: (c) => openHell(c), onHangout: careerHangout, audio, music: (on) => strings(on, { gain: 0.45 }), onClose: () => { S.career = null; syncLooks(null); careerSetup(false); $('step-setup').classList.add('hidden'); $('step-mode').classList.remove('hidden'); $('menu').classList.remove('hidden'); } });
}
function careerSetup(on) {
  for (const id of ['team-grid', 'driver-pick', 'custom-row']) { const el = $(id); if (el) el.style.display = on ? 'none' : ''; }
  if (!on) S.career = null;
}
/**
 * The driver's career: the one cutscene a race may earn (ui/CineScenes.js) - your team's pit wall as you win, the
 * cool-down room when you are on the podium, the garage through the night after you put it in the wall. Never after a
 * race that hurt someone, never two races running (a win aside) -> { scene, ctx } | null
 */
function careerScene(C, rows, me, grave) {
  if (!me || grave || !C.me?.alive || !C.team || C.team.none) return null;
  const st = C.cine || (C.cine = { n: 0, last: -9 }), T = C.team, pc = me.car, mate = C.teammate?.(); st.n = (st.n || 0) + 1;
  const base = { T: { name: T.name, color: T.color, color2: T.color2, livery: T.livery || null }, season: C.season, round: C.round, track: W.track.def.name.replace(/ (Strip )?Circuit$/, ''), night: W.time === 'night', drivers: [{ name: C.me.name, number: C.me.number, helmet: C.me.helmet }, mate && { name: mate.name, number: mate.number, helmet: mate.helmet }].filter(Boolean) };
  const recent = st.last >= st.n - 1, top = rows.filter((r) => !r.car.retired && r.car.finished).slice(0, 3);
  let out = null;
  if (!pc.retired && me.pos === 1) out = { scene: 'pitwallReact', ctx: { ...base, kind: 'win', who: C.me.name, pos: 1, gaps: rows.slice(0, 5).map((r) => ({ pos: r.pos, name: r.car.short || '', gap: r.pos === 1 ? 'LEADER' : '', mine: r.car.team === T.name, col: r.car.color })) } };
  else if (!pc.retired && me.pos <= 3 && top.length === 3 && !recent) out = { scene: 'cooldownRoom', ctx: { ...base, top: top.map((r) => ({ name: r.car.name, team: { name: r.car.team, color: r.car.color } })), inc: { a: top[0].car.short, b: top[1].car.short, ca: top[0].car.color, cb: top[1].car.color, where: 'Turn 1', lap: 1 } } };
  else if (pc.retired && !pc.injured && /accident|crash|collision/i.test(pc.retireReason || '') && !recent) out = { scene: 'garageNight', after: true, ctx: { ...base, d: base.drivers[0], damage: 'Front wing, floor, the front-left corner' } };
  if (out) st.last = st.n;
  return out;
}
/** the last round with the drivers' title still open between the top two: the film before it -> { scene, ctx } | null */
function careerDecider(C, peek = false) {   // (peek: which it would be - to make it ready - without marking it shown)
  if (C.round !== C.rounds || C.cineDecider === C.season) return null;
  const D = Object.values(C.drivers).filter((d) => d.team && d.alive !== false).sort((a, b) => (b.points || 0) - (a.points || 0)).slice(0, 2);
  if (D.length < 2 || (D[0].points || 0) - (D[1].points || 0) > 25) return null;
  if (!peek) C.cineDecider = C.season;
  const of = (d) => ({ name: d.name, team: { name: d.team, color: C.teams[d.team]?.color || '#888888', color2: C.teams[d.team]?.color2 }, pts: d.points || 0, wins: d.wins || 0 });
  return { scene: 'decider', ctx: { T: { name: C.team.name, color: C.team.color, color2: C.team.color2 }, season: C.season, round: C.round, track: shortTrack(C.calendar[C.round - 1]), a: of(D[0]), b: of(D[1]), what: 'drivers', left: 1, rounds: C.rounds } };
}
/** a career round from the hub. sim: 'quali' - straight into qualifying (no practice); 'race' - qualifying was
 *  simulated in the hub (Career.simQuali), straight to the race on that grid */
async function careerRace(career, sim = null) {
  if (career?.me?.alive && career.outWhy?.(career.me) === 'injury') { closeCareer?.(); hospOpen(career, {}); return; }   // (still hurt: RACE is the hospital's TV - ui/Hospital.js)
  S.career = career;
  // (your own look, from the save: every figure of you this weekend - the grid, the podium, the interviews, the news,
  // the cockpit's helmet - is drawn from it by your name)
  syncLooks(career);
  // (race day: arriving exhausted costs focus at this race - career/Agenda.js checks it once a round, so a weekend
  //  started again, or simulated after all, is never charged twice)
  if (typeof Agenda.raceDayCheck === 'function') { try { Agenda.raceDayCheck(career); } catch (e) { console.warn('[career] race-day check', e); } }
  const id = career.calendar[career.round - 1];
  // (the race that can settle the title: its film first - ui/CineScenes.js decider)
  { let pre = null; try { pre = careerDecider(career); } catch (e) { pre = null; } if (pre && sim !== 'quali') { audio.init(); audio.resume(); await playScene(pre.scene, pre.ctx, { audio }); } }
  // (a driver lost this season, not yet buried: the funeral, before you race again - ui/CineFuneral.js)
  { let fu = null; try { fu = funeralFor(career); } catch (e) { fu = null; console.warn('[funeral]', e); }
    if (fu && sim !== 'quali') { audio.init(); audio.resume(); strings(true, { gain: 0.32, offset: 0, fadeIn: 3 }); try { await playScene('funeral', fu.ctx, { audio }); } catch (e) { console.warn('[funeral]', e); } strings(false, { fade: 2.5 }); funeralAfter(career, fu); } }
  try { helmetTribute(career); } catch (e) { console.warn('[tribute]', e); }   // (their number on your helmet, the rest of the season)
  Loader.show(loaderInfo(id, career));
  if (!W.def || W.def.id !== id || !W.track || W.home || PRE_TRACK.p) await switchTrack(id);
  if (!W.track) return;
  Loader.stage('Preparing the weekend', 90); await paint();
  S.career = career;
  // (the player's own settings put aside for the weekend, back when it is over)
  if (!S.savedSettings) S.savedSettings = { ...settings, custom: { ...settings.custom } };
  const fc = career.forecastAt();   // (race day as the forecast said, drawn with the calendar)
  Object.assign(settings, { mode: 'champ', len: career.laps, diff: career.diff, grid: 'quali', weather: fc.weather, time: fc.time });
  settings.tyre = settings.weather === 'wet' ? 'WET' : settings.weather === 'damp' ? 'INTER' : 'SOFT';
  if (settings.driver == null) settings.driver = 0;   // (the career's driver races: nothing to choose here)
  audio.init(); audio.resume(); startWeekend();
  // (the hub's shortcuts: past the qualifying choice at once)
  const panel = $('quali-panel');
  if (sim && !panel.classList.contains('hidden')) {
    if (sim === 'race' && !$('btn-quali-done').classList.contains('hidden')) $('btn-quali-done').click();
    else if (sim === 'quali' && !$('btn-quali-go').classList.contains('hidden')) $('btn-quali-go').click();
  }
  Loader.hide();
}
/** what the loading screen says: the round, the day, your car, the latest (the career's news; else your recent races) */
function loaderInfo(trackId, C = null) {
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  if (C) {
    const fc = C.forecastAt(), me = C.entries().find((e) => e.isPlayer), lead = C.driverStandings()[0];
    const news = C.news.slice(0, 4).map((n) => ({ tag: `Round ${n.round}`, text: n.text, color: C.team?.color }));
    // (the papers' latest about you - the last race and the week since, two headlines - not in the days after someone
    //  was hurt or lost)
    const grave = !!C.pr?.ctx?.grave || (C.lost || []).some((l) => l.season === C.season && l.round >= C.round - 1);
    const fresh = (h) => h?.text && (h.season == null || (h.season === C.season && h.round >= C.round - 1));
    if (!grave) for (const h of (C.pr?.feed || []).filter(fresh).slice(0, 2).reverse()) news.unshift({ tag: outletName(h.outlet), text: h.text, color: OUTLET_BY_ID[h.outlet]?.color });
    if (lead && lead.points > 0) news.unshift({ tag: 'Championship', text: `${lead.name} leads on ${lead.points} points${C.me && C.me !== lead ? `. You are P${C.driverStandings().indexOf(C.me) + 1} on ${C.me.points}.` : '.'}`, color: C.teams[lead.team]?.color });
    // (first of all: a ban this round or to come, a licence close to one, a story still waiting for your answer)
    const pts = C.me ? activePoints(C, C.me) : 0, ban = C.me ? banText(C, C.me) : null, K = C.pr?.crisis;
    if (K?.title && !grave) news.unshift({ tag: K.positive ? 'The press' : 'Press · waiting for you', text: K.positive ? K.title : `${K.title}: the press is still waiting for your answer.`, color: K.positive ? '#2fbf71' : '#e4003a' });
    if (ban) news.unshift({ tag: 'Licence', text: me?.outWhy === 'ban' || (C.me && isBanned(C, C.me)) ? `${C.me.name} sits this round out: ${LICENCE_MAX} penalty points mean a one-race ban.${me?.standInFor ? ` ${me.name} drives the car.` : ''}` : `${ban}: ${LICENCE_MAX} penalty points on the licence.`, color: '#e10600' });
    else if (pts >= 8) news.unshift({ tag: 'Licence', text: `${pts} penalty points on the licence: ${Math.max(1, LICENCE_MAX - pts)} more within twelve months means a one-race ban.`, color: '#ffb000' });
    return { track: trackId, laps: C.laps, kicker: `Round ${C.round} of ${C.rounds} · Season ${C.season} · Career`, news,
      sub: [cap(fc.time === 'night' ? 'night race' : 'day race'), cap(fc.weather), `${C.laps} laps`, me ? `${me.name}${me.standInFor ? ` (for ${me.standInFor})` : ''} · ${me.team}` : null] };
  }
  const r = settings.driver === 'custom' ? { name: settings.custom.name || 'You', team: settings.custom.teamName || 'Independent', color: settings.custom.color } : ROSTER[+settings.driver];
  const news = recentResults().slice(0, 3).map((x) => ({ tag: `${x.track} · ${new Date(x.at).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}`, text: `${x.winner} won${x.you ? `. You finished ${x.you}` : ''}.`, color: x.color }));
  for (const d of deceased().slice(-2)) news.push({ tag: 'In memoriam', text: `${d.name}, killed racing${d.at ? ` at ${d.at}` : ''}. ${d.standIn?.name || 'A reserve'} drives the ${d.team} car.`, color: '#777' });
  // (your licence: suspended for this one, or close to it - a time trial is no race)
  if (settings.mode !== 'tt') { const qp = quickPoints(); if (quickBanned()) news.unshift({ tag: 'Licence', text: `${LICENCE_MAX} penalty points: a one-race ban - you race this one as the team's reserve.`, color: '#e10600' }); else if (qp >= 8) news.unshift({ tag: 'Licence', text: `${qp} penalty points on your licence: ${Math.max(1, LICENCE_MAX - qp)} more within eight races means a one-race ban.`, color: '#ffb000' }); }
  return { track: trackId, laps: settings.mode === 'tt' ? null : settings.len, kicker: settings.mode === 'tt' ? 'Time trial' : settings.mode === 'champ' ? `Championship · ${settings.rounds} rounds` : 'Quick race',
    sub: [cap(settings.time === 'night' ? 'night' : 'day'), cap(settings.weather || 'dry'), settings.mode === 'tt' ? null : `${settings.len} laps`, r ? `${r.name} · ${r.team}` : null], news };
}
/** your quick races, for the loading screen: the latest few */
const RECENT_KEY = 'f1sim-recent';
function recentResults() { try { return JSON.parse(localStorage.getItem(RECENT_KEY) || '[]'); } catch (e) { return []; } }
function rememberResult(rows, me) {
  const win = rows.find((r) => r.pos === 1 && !r.car.retired) || rows[0]; if (!win) return;
  const L = recentResults(); L.unshift({ track: W.track?.def?.name?.replace(/ (Strip )?Circuit$/, '') || '', winner: win.car.name, color: win.car.color, you: me ? (me.car.retired ? 'DNF' : `P${me.pos}`) : null, at: Date.now() });
  try { localStorage.setItem(RECENT_KEY, JSON.stringify(L.slice(0, 8))); } catch (e) { /* (a private window) */ }
}
function restoreSettings() { if (S.savedSettings) { Object.assign(settings, S.savedSettings); S.savedSettings = null; syncSetupUI(); } }
/**
 * A driver's helmet, alone on a dark floor under one soft pool of light - for the mourning screen (blood: a little of
 * it run down the shell) and the career's memorial. Black and white but for the blood. A data URL, cached.
 */
const HELMETS = new Map();
function helmetURL(d, { blood = false, colour = false } = {}) {
  const key = `${d.name}|${d.helmet}|${d.number}|${blood}|${colour}|${People.lookStamp(d.name, true)}`; if (HELMETS.has(key)) return HELMETS.get(key);
  const S0 = 640, sc = new THREE.Scene(); sc.background = new THREE.Color('#000000');
  // (the paint in greys - the photograph is black and white - kept light enough for the light to find)
  const grey = (c) => { const k = new THREE.Color(c || '#ffffff'); const l = 0.2126 * k.r + 0.7152 * k.g + 0.0722 * k.b; const v = Math.max(0.05, Math.min(0.8, l)); return '#' + new THREE.Color(v, v, v).getHexString(); };
  const h = colour ? makeHelmet(d.helmet || '#ffffff', d.color || '#777777', d.number, { blood: blood ? d.name : null, driver: d.name })   // (the trophy room: in their own colours)
    : makeHelmet(grey(d.helmet), grey(d.color || '#777777'), d.number, { blood: blood ? d.name : null, driver: d.name, mono: true }); sc.add(h);
  h.rotation.set(0, 0.22, 0.15);   // (tipped back a little: resting on the chin guard and the back of the shell)
  // reflections: a studio of soft boxes (a big one overhead, a strip to the side, a faint fill) for the shell to glimmer in
  const env = new THREE.Scene(), box = (w, hh, pos, I) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, hh), new THREE.MeshBasicMaterial({ color: new THREE.Color(I, I, I), side: THREE.DoubleSide })); m.position.copy(pos); m.lookAt(0, 0, 0); env.add(m); };
  box(3, 3, new THREE.Vector3(-0.6, 4, 1.2), 6); box(0.5, 4, new THREE.Vector3(3.5, 0.6, -1.8), 5); box(2.5, 1.2, new THREE.Vector3(1.5, 0.2, 3.5), 0.6);
  const pm = new THREE.PMREMGenerator(renderer), envRT = pm.fromScene(env, 0.035); sc.environment = envRT.texture; sc.environmentIntensity = 0.75;
  // the light: one soft spot from above and in front, a rim from behind
  const spot = new THREE.SpotLight(0xfff6ea, 7, 6, 0.3, 1, 1.4); spot.position.set(0.45, 1.6, 0.6); spot.target.position.set(0, -0.06, 0); sc.add(spot, spot.target);
  const rim = new THREE.DirectionalLight(0xdfe8ff, 1.3); rim.position.set(-1.4, 0.9, -1.2); sc.add(rim);
  // the floor: dark and matte (lit only where the spot falls), the helmet's shadow soft beneath it
  const fl = new THREE.Mesh(new THREE.CircleGeometry(3, 64), new THREE.MeshLambertMaterial({ color: '#3a3a3a' }));
  fl.rotation.x = -Math.PI / 2; fl.position.y = -0.134; sc.add(fl);
  const scv = document.createElement('canvas'); scv.width = scv.height = 128; const sx = scv.getContext('2d'), gr = sx.createRadialGradient(64, 64, 4, 64, 64, 64);
  gr.addColorStop(0, 'rgba(0,0,0,0.92)'); gr.addColorStop(0.55, 'rgba(0,0,0,0.5)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); sx.fillStyle = gr; sx.fillRect(0, 0, 128, 128);
  const shTex = new THREE.CanvasTexture(scv), sh = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.36), new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false }));
  sh.rotation.x = -Math.PI / 2; sh.position.set(0, -0.133, 0); sc.add(sh);
  // (a death: the blood that ran off the shell lies in a pool on the floor, spreading toward us)
  if (blood) { const pool = bloodPool(d.name, -0.1326); pool.rotation.y = -0.73; pool.position.x = 0.07; pool.position.z = 0.07; sc.add(pool); }
  const cam = new THREE.PerspectiveCamera(26, 1, 0.05, 20); cam.position.set(1.0, 0.2, 0.92); cam.lookAt(0, -0.035, 0);   // (from the front quarter)
  const rt = new THREE.WebGLRenderTarget(S0, S0, { samples: 4, type: THREE.HalfFloatType });
  renderer.setRenderTarget(rt); renderer.render(sc, cam);
  const fpx = new Uint16Array(S0 * S0 * 4); renderer.readRenderTargetPixels(rt, 0, 0, S0, S0, fpx); renderer.setRenderTarget(null); rt.dispose(); envRT.dispose(); pm.dispose();
  sc.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); o.material.map?.dispose(); o.material.alphaMap?.dispose(); o.material.bumpMap?.dispose(); o.material.dispose(); } });
  env.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
  // (the target is linear and untone-mapped: filmic curve and sRGB by hand, and a vignette)
  const toS = (v) => { v *= 1.15; v = (v * (2.51 * v + 0.03)) / (v * (2.43 * v + 0.59) + 0.14); v = Math.max(0, Math.min(1, v)); return 255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055); };
  const cv = document.createElement('canvas'); cv.width = cv.height = S0; const x = cv.getContext('2d'), img = x.createImageData(S0, S0);
  for (let y = 0; y < S0; y++) for (let i = 0; i < S0; i++) {
    const s = ((S0 - 1 - y) * S0 + i) * 4, o = (y * S0 + i) * 4, dx = i / S0 - 0.5, dy = y / S0 - 0.45, vg = Math.max(0, 1 - (dx * dx + dy * dy) * 2.2);
    for (let k = 0; k < 3; k++) img.data[o + k] = toS(THREE.DataUtils.fromHalfFloat(fpx[s + k]) * vg);
    img.data[o + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  const url = cv.toDataURL('image/jpeg', 0.92); HELMETS.set(key, url); return url;
}
$('btn-quali-go').addEventListener('click', () => { $('quali-panel').classList.add('hidden'); if (S.weekend?.mode === 'tp') tpQuali(true); else runQuali(); });
$('btn-practice').addEventListener('click', () => { $('quali-panel').classList.add('hidden'); if (S.weekend?.mode === 'tp') { tpSetup(); return; } runPractice(); });   // (the team principal: practice is the set-up - tpSetup)
$('btn-quali-sim').addEventListener('click', () => { $('quali-panel').classList.add('hidden'); if (S.weekend?.mode === 'tp') { tpQuali(false); return; } runQuali(); simToEnd(); });   // (the whole session simulated, your lap too)
$('btn-end').addEventListener('click', () => { setPaused(false); endSessionEarly(); });
$('btn-quali-done').addEventListener('click', () => { $('quali-panel').classList.add('hidden'); runRace(); });
$('btn-next').addEventListener('click', () => { $('results').classList.add('hidden'); stopRadioReplays(); nextAfterResults(); });
$('btn-menu').addEventListener('click', () => { $('results').classList.add('hidden'); stopRadioReplays(); toMenu(); });
$('btn-resume').addEventListener('click', () => setPaused(false));
// the master volume: a slider in the pause menu and in the setup's Driving page, both the same setting (Audio.setVolume)
{
  const sliders = ['vol-menu', 'vol-pause'].map($).filter(Boolean);
  const show = () => { for (const s of sliders) { s.value = Math.round(audio.volume * 100); const v = s.parentElement.querySelector('.vol-val'); if (v) v.textContent = `${s.value}%`; } };
  for (const s of sliders) s.addEventListener('input', () => { audio.setVolume(s.value / 100); show(); });
  show();
  // (and the mix: engines, effects, ambience, radio - each in both places, 0 to 150 %)
  const mix = [...document.querySelectorAll('input.mix')];
  const showMix = () => { for (const s of mix) { s.value = Math.round((audio.mix[s.dataset.mix] ?? 1) * 100); const v = s.parentElement.querySelector('.vol-val'); if (v) v.textContent = `${s.value}%`; } };
  for (const s of mix) s.addEventListener('input', () => { audio.setMix(s.dataset.mix, s.value / 100); showMix(); });
  showMix();
}
// the T-cam's lens (its vertical field of view, degrees): a slider beside the tilt, kept in this browser
{
  const KEY = 'f1sim-tcam-fov', sliders = ['fov-menu', 'fov-pause'].map($).filter(Boolean);
  let deg = TCAM_FOV; try { const v = +localStorage.getItem(KEY); if (v >= 30 && v <= 60) deg = v; } catch (e) { /* (a private window) */ }
  const set = (d) => { camCtl.tcam.fov = d; for (const s of sliders) { s.value = d; const v = s.parentElement.querySelector('.vol-val'); if (v) v.textContent = `${d}°`; } };
  for (const s of sliders) s.addEventListener('input', () => { const d = +s.value; set(d); try { localStorage.setItem(KEY, String(d)); } catch (e) { /* */ } });
  set(deg);
}
// the T-cam's tilt down (degrees): a slider in the pause menu and the setup's Driving page, kept in this browser
{
  const KEY = 'f1sim-tcam-tilt', sliders = ['tilt-menu', 'tilt-pause'].map($).filter(Boolean);
  let deg = TCAM_TILT; try { const v = +localStorage.getItem(KEY); if (v >= 4 && v <= 16) deg = v; } catch (e) { /* (a private window) */ }
  const set = (d) => { camCtl.tcam.pitch = (d * Math.PI) / 180; for (const s of sliders) { s.value = d; const v = s.parentElement.querySelector('.vol-val'); if (v) v.textContent = `${d}°`; } };
  for (const s of sliders) s.addEventListener('input', () => { const d = +s.value; set(d); try { localStorage.setItem(KEY, String(d)); } catch (e) { /* */ } });
  set(deg);
}
$('btn-quit').addEventListener('click', () => { setPaused(false); quitSession(); });
$('btn-restart').addEventListener('click', () => { setPaused(false); restartRace(); });
/**
 * RESTART RACE (pause menu, any race - a career's too): the same race again from the same grid - a fresh field (new
 * cars: no damage, laps or tyre wear carried over), no build-up, straight to the five red lights.
 */
function restartRace() {
  const wk = S.weekend; if (!wk || S.director?.mode !== 'race') return;
  const order = (wk.gridOrder || []).map((c) => c.name);
  endSession(); NEWS.cancelled = false;
  wk.cars = buildField(wk.lapsTotal); wk.player = wk.cars.find((c) => c.isPlayer) || null;
  wk.gridOrder = order.map((n) => wk.cars.find((c) => c.name === n)).filter(Boolean); for (const c of wk.cars) if (!wk.gridOrder.includes(c)) wk.gridOrder.push(c);
  S.skipIntro = true; beginRace(); S.skipIntro = false;
}
$('btn-photo').addEventListener('click', () => enterPhoto());
$('btn-tel').addEventListener('click', () => openTelemetry(false));       // (already paused)
$('btn-res-tel').addEventListener('click', () => openTelemetry(false));
$('btn-finish').addEventListener('click', () => {   // Time Trial: end the session and show the lap sheet
  const d = S.director, p = S.player; if (!d) return; setPaused(false);
  const rows = d.classification(); rows[0].gap = `Best ${fmtTime(p.bestLap)} · ${p.lap} laps`; hud.results('TIME TRIAL', rows, null); input.enabled = false; d.done = true;
});

// ---------------------------------------------------------------------------
// photo mode: free-fly camera while the session is frozen (HUD hidden, H toggles it back)
// ---------------------------------------------------------------------------
const PHOTO = { on: false, live: false, ai: null, yaw: 0, pitch: 0, drag: false, lx: 0, ly: 0, hud: false, saved: null, fx: null };
/** photo mode's lens and grade: field of view, focus (0 = on your car), depth of field, exposure, contrast, saturation, vignette */
const PHOTO_FX0 = { fov: 55, focus: 0, blur: 0, exposure: 1.05, contrast: 1, saturation: 1, vignette: 0 };
PHOTO.fx = { ...PHOTO_FX0 };
const PHOTO_SLIDERS = [
  ['fov', 'Field of view', 15, 110, 1, (v) => `${v}°`], ['focus', 'Focus', 0, 200, 1, (v) => (v ? `${v} m` : 'your car')], ['blur', 'Depth of field', 0, 100, 1, (v) => (v ? v : 'off')],
  ['exposure', 'Exposure', 0.4, 2.2, 0.05, (v) => v.toFixed(2)], ['contrast', 'Contrast', 0.6, 1.6, 0.02, (v) => v.toFixed(2)], ['saturation', 'Saturation', 0, 1.8, 0.05, (v) => v.toFixed(2)], ['vignette', 'Vignette', 0, 1, 0.05, (v) => v.toFixed(2)],
];
let photoPanel = null, vignetteEl = null;
function buildPhotoPanel() {
  if (photoPanel) return photoPanel;
  photoPanel = document.createElement('div'); photoPanel.id = 'photo-panel';
  photoPanel.innerHTML = '<div class="pp-title">PHOTO</div>' + PHOTO_SLIDERS.map(([k, label, a, b, st]) => `<label>${label}<span data-v="${k}"></span><input type="range" data-k="${k}" min="${a}" max="${b}" step="${st}"></label>`).join('') +
    '<div class="pp-row"><button data-a="reset" class="ghost">RESET</button><button data-a="save" class="go">SAVE PHOTO</button></div>';
  document.body.appendChild(photoPanel);
  vignetteEl = document.createElement('div'); vignetteEl.id = 'photo-vignette'; document.body.appendChild(vignetteEl);
  photoPanel.addEventListener('input', (e) => { const k = e.target.dataset.k; if (k) { PHOTO.fx[k] = +e.target.value; syncPhotoPanel(); } });
  photoPanel.addEventListener('click', (e) => { const a = e.target.closest('button')?.dataset.a; if (a === 'reset') { PHOTO.fx = { ...PHOTO_FX0 }; syncPhotoPanel(); } else if (a === 'save') savePhoto(); });
  for (const ev of ['mousedown', 'keydown']) photoPanel.addEventListener(ev, (e) => e.stopPropagation());
  return photoPanel;
}
function syncPhotoPanel() {
  const fx = PHOTO.fx;
  for (const [k, , , , , fmt] of PHOTO_SLIDERS) { const i = photoPanel.querySelector(`[data-k="${k}"]`), s = photoPanel.querySelector(`[data-v="${k}"]`); if (+i.value !== fx[k]) i.value = fx[k]; s.textContent = fmt(fx[k]); }
  canvas.style.filter = PHOTO.on ? `contrast(${fx.contrast}) saturate(${fx.saturation})` : '';
  vignetteEl.style.opacity = PHOTO.on ? fx.vignette : 0;
  renderer.toneMappingExposure = PHOTO.on ? fx.exposure : 1.05;
}
function showPhotoPanel(v) { buildPhotoPanel(); photoPanel.classList.toggle('show', v); if (!v) { canvas.style.filter = ''; vignetteEl.style.opacity = 0; renderer.toneMappingExposure = 1.05; } else syncPhotoPanel(); }
// depth of field: render -> bokeh (focus from the depth buffer) -> output (tone mapping, colour space); only in photo mode
let composer = null, bokeh = null;
function ensureComposer() {
  if (!composer) {
    composer = new EffectComposer(renderer); composer.addPass(new RenderPass(scene, camera));
    bokeh = new BokehPass(scene, camera, { focus: 20, aperture: 0.002, maxblur: 0.012 }); composer.addPass(bokeh); composer.addPass(new OutputPass());
  }
  const sz = renderer.getSize(new THREE.Vector2()); composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(sz.x, sz.y);
  return composer;
}
function photoFocus() {
  if (PHOTO.fx.focus > 0) return PHOTO.fx.focus;
  const p = S.player; return p ? Math.max(1.5, camera.position.distanceTo(new THREE.Vector3(p.x, 0.6 + (p.y || 0), p.z))) : 20;
}
// ---------------------------------------------------------------------------
// the crash director (camera/CrashCam.js): a big accident of the player's car takes over the camera, the clock, the
// sound and the screen until the car has come to rest
// ---------------------------------------------------------------------------
const crashCam = new CrashCam({ camera, get track() { return W.track; }, get obstacles() { return W.obstacles; }, fx: {
  onTick: () => audio.tick(),
  onResolve: (car, cc) => {
    audio.resolve(); audio.setMuffle(0); crashFlash();
    hud.msg(`CRASH · ${Math.round(cc.peak)} G${car.retired ? ` · ${(car.retireReason || 'OUT').toUpperCase()}` : ''}`, car.retired ? 'bad' : 'warn', 3);
    $('hud').classList.remove('hidden');
  },
} });
/** while the wreck is still moving the player's controls are off (the steering is the aftertouch) */
const CRASH_INPUT = { steer: 0, throttle: 0, brake: 0.6, handbrake: 0, ers: 0, drsTap: false, retireHold: 0 };
let flashEl = null;
function crashFlash() {
  if (!flashEl) { flashEl = document.createElement('div'); flashEl.style.cssText = 'position:fixed;inset:0;background:#fff;pointer-events:none;z-index:8;opacity:0;transition:opacity .45s ease-out'; document.body.appendChild(flashEl); }
  flashEl.style.transition = 'none'; flashEl.style.opacity = '0.55'; requestAnimationFrame(() => { flashEl.style.transition = 'opacity .45s ease-out'; flashEl.style.opacity = '0'; });
}
/** the car the crash is about, a damaged zone's smoke, sparks and glass where it hit */
function crashBurst(car, e, k) {
  const [vx, vz] = car.air && car.wvx != null ? [car.wvx, car.wvz] : car.worldVel();
  fire.sparks(e.x, 0.35 + TERRAIN.at(e.x, e.z), e.z, Math.round(12 + 40 * k), vx, vz);   // (on the ground there: world/Terrain.js)
  debris.burst(e.x, e.z, vx, vz, Math.round(3 + 10 * k), 0x9fd8ff);   // (glass-bright shards: the visor, the mirrors, the lights)
}
function startCrash(car, e) {
  const k = Math.min(1, Math.max(0.4, e.g / 50));
  crashCam.start(car, e.g); audio.punch(k); audio.crunch(k); audio.setMuffle(0.85);
  crashBurst(car, e, k);
  // smoke from where the car is hurt: the engine, or the nose
  const m = S.meshes.get(car); if (m) { if (car.dmg.eng > 0.25 || car.air) m._source('smoke', -1.9, 0.7, 0.6, car); if (car.dmg.fwL + car.dmg.fwR > 0.8) m._source('smoke', 2.2, 0.4, 0.35, car); }
  $('hud').classList.add('hidden');
}
function crashHit(car, e) {
  const k = Math.min(1, e.g / 50); crashCam.impact(e.g); audio.crunch(k);
  if (e.g > 10) crashBurst(car, e, k);
}
function endCrash() {
  if (!crashCam.on) return;
  crashCam.stop(); audio.setMuffle(0); camCtl._crash = null; if (S.director && !PHOTO.on) $('hud').classList.remove('hidden');
}
// the crash's screen: a radial blur that pulses on each hit and a saturation spike (one full-screen pass)
const CRASH_SHADER = {
  uniforms: { tDiffuse: { value: null }, uBlur: { value: 0 }, uSat: { value: 1 }, uCenter: { value: new THREE.Vector2(0.5, 0.5) } },
  vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uBlur; uniform float uSat; uniform vec2 uCenter; varying vec2 vUv;
    void main() { vec2 d = vUv - uCenter; vec4 c = vec4(0.0); float tot = 0.0;
      for (int i = 0; i < 12; i++) { float t = float(i) / 11.0; float w = 1.0 - 0.5 * t; c += texture2D(tDiffuse, vUv - d * uBlur * 0.14 * t) * w; tot += w; }
      c /= tot; float l = dot(c.rgb, vec3(0.299, 0.587, 0.114)); c.rgb = max(mix(vec3(l), c.rgb, uSat), 0.0); gl_FragColor = c; }`,
};
let crashComposer = null, crashPass = null;
function ensureCrashComposer() {
  if (!crashComposer) { crashComposer = new EffectComposer(renderer); crashComposer.addPass(new RenderPass(scene, camera)); crashPass = new ShaderPass(CRASH_SHADER); crashComposer.addPass(crashPass); crashComposer.addPass(new OutputPass()); }
  const sz = renderer.getSize(new THREE.Vector2()); crashComposer.setPixelRatio(renderer.getPixelRatio()); crashComposer.setSize(sz.x, sz.y);
  return crashComposer;
}
/**
 * On a circuit that is not flat (world/Terrain.js) the camera is worked out on the flat plan like everything else and
 * lifted for the frame only, with what the shot is of (camSubject: the car it follows, the wreck, the point the
 * build-up, a title shot or the news is aimed at). Near it, rigidly by the ground under that - the shot exactly as framed
 * on the flat; from ~12 m to ~42 m away, more and more by the ground under the camera itself (a tripod on its own part of
 * the hill). Then never less than 0.4 m over the ground under it (a low shot just up the hill from the car would stand in
 * the slope), and wherever it was lifted otherwise than its subject, turned so the subject stays where it was in the
 * frame (no wreck, no leader, no TV long-lens shot lost off the top or the bottom of the picture). An onboard camera
 * rides on the body instead: carried by the lift, pitch and roll the car model was given. -> undo
 */
const _camQ = new THREE.Quaternion(), _camP = new THREE.Vector3(), _camF = new THREE.Quaternion(), _camE = new THREE.Euler(), _camO = new THREE.Vector3();
const _camU = new THREE.Vector3(), _camV = new THREE.Vector3(), _camI = new THREE.Quaternion(), _camG = [0, 0], _camUp = new THREE.Vector3(0, 1, 0);
const SUBJ = { p: new THREE.Vector3(), car: null, ride: false, own: false, free: false };
/** what the shot is of, on the flat (p.y: its height over the ground under it) -> SUBJ; null: nothing in particular (the
 *  camera on its own ground); 'world': a camera placed off the car models themselves, already on the ground */
function camSubject() {
  const s = SUBJ; s.car = null; s.ride = s.own = s.free = false;
  const at = (v) => (v?.isVector3 ? (s.p.copy(v), s) : null);
  const car = (c) => { if ((c.air || c.wreck) && c.p) s.p.set(c.p[0], c.p[1], c.p[2]); else s.p.set(c.x, 0.55 + (c.hv || 0), c.z); s.car = c; return s; };
  if (TH.on) return 'world';    // (the theatre: its cameras are placed in the world as it stands)
  if (POV.on) return 'world';   // (inside the helmet: placed off the car model, the replay's ones lifted as it is drawn - povReplay)
  if (NEWS.on) { const n = NEWS.cut, k = n?.seg?.k; if (!at(n?.look)) return null; s.ride = k === 'tcam' || k === 'tcam2'; return s; }   // (ui/NewsBroadcast.js: its shots placed on the flat, aimed at look)
  // (an evening out: the venue's own camera, placed in the world as it stands - the venue is on the ground there: hangoutAnchor)
  if (HANG.on) return 'world';
  if (FINALE.on) return null;
  // (on foot on the grid the camera is your eyes: on the ground you stand on, turned to keep what you look at in view)
  if (PRE.walk) { if (!at(PRE.walk.look)) return null; s.own = true; return s; }
  if (PRE.on && PRE.show) return at(PRE.show.look) || (S.player ? car(S.player) : null);
  if (crashCam.on && crashCam.car) return car(crashCam.car);
  // (the team principal's feed: its trackside, helicopter, pit lane and replay cameras are placed in the world as it
  //  stands - camera/TVDirector.js adds the ground itself: lifting them again here doubled their height at Austin.
  //  Its onboards still ride on the car)
  if (!PHOTO.on && ((TP.rep && !TP.rep.win) || (TP.on && TP.tv?.shot && TP.tv.shot.kind !== 'tcam' && TP.tv.shot.kind !== 'rear' && TP.tv.shot.kind !== 'helmet'))) return 'world';
  if (S.player) { car(S.player); s.free = PHOTO.on; return s; }   // (the race cameras; the photo camera flies free: far from the car it is left as aimed)
  if (!S.director && CINE.i >= 0 && CINE.aim) return at(CINE.aim);   // (the title screen's tripods)
  return null;
}
function terrainLift() {
  if (!TERRAIN.on) return null;
  const s = camSubject(); if (s === 'world') return null;
  const c = camera.position; _camP.copy(c); _camQ.copy(camera.quaternion);
  const gc = TERRAIN.at(c.x, c.z), d = s ? Math.hypot(c.x - s.p.x, c.z - s.p.z) : Infinity, p = s?.car;
  // an onboard camera (the cockpit, the T-cam) rides on the body: carried by exactly the lift, pitch and roll the car model
  // was given (CarMesh: the slope under it), about the car's own origin - the cockpit round it never swims and the climb
  // is as smooth as the model's
  const m = p && d < 4 && !crashCam.on && !p.air && !p.wreck ? S.meshes.get(p) : null, g = m?.group;
  if (g && Math.abs(g.position.x - p.x) + Math.abs(g.position.z - p.z) < 0.01) {
    _camF.setFromEuler(_camE.set(p.rl || 0, -p.th, p.pt || 0, 'YZX')).invert().premultiply(g.quaternion);   // (the slope's own turn: model / flat)
    c.sub(_camO.set(p.x, p.hv || 0, p.z)).applyQuaternion(_camF).add(g.position); camera.quaternion.premultiply(_camF);
  } else if (s?.ride) {
    // (an onboard shot of a car drawn by someone else - the news's replay, its look the car: carried as that car is
    //  stood on the ground there, lifted and tilted with the slope about its floor - NewsBroadcast._toGround)
    const gr = TERRAIN.grad(s.p.x, s.p.z, _camG); _camF.setFromUnitVectors(_camUp, _camU.set(-gr[0], 1, -gr[1]).normalize());
    c.sub(_camO.set(s.p.x, 0, s.p.z)).applyQuaternion(_camF).add(_camO.setY(TERRAIN.at(s.p.x, s.p.z))); camera.quaternion.premultiply(_camF);
  } else {
    const gs = s ? TERRAIN.at(s.p.x, s.p.z) : gc, w = !s || s.own ? 1 : Math.min(1, Math.max(0, (d - 12) / 30)), y0 = c.y;
    c.y = Math.max(y0 + gs * (1 - w) + gc * w, gc + Math.max(0.15, Math.min(0.4, y0)));   // (0.4 m over the ground, or as low as it was put)
    // turned to keep the subject where it was in the frame: from where it was seen on the flat to where it is now
    const k = s && Math.abs(c.y - y0 - gs) > 0.005 ? (s.free ? 1 - w : 1) : 0;
    if (k > 0 && _camU.copy(s.p).sub(_camP).lengthSq() > 0.01) {
      _camF.setFromUnitVectors(_camU.normalize(), _camV.copy(s.p).setY(s.p.y + gs).sub(c).normalize()); if (k < 1) _camF.slerp(_camI, 1 - k);
      camera.quaternion.premultiply(_camF);
    }
  }
  camera.updateMatrixWorld();
  return () => { c.copy(_camP); camera.quaternion.copy(_camQ); camera.updateMatrixWorld(); };
}
/** a pose recorded on the flat (race/Replay.js carPose) put on the ground as CarMesh draws a car: lifted by the ground
 *  under it and tilted with the slope there */
const _gndQ = new THREE.Quaternion(), _gndN = new THREE.Vector3(), _gndG = [0, 0];
function onGround(o) {
  if (!TERRAIN.on) return;
  const x = o.position.x, z = o.position.z, gr = TERRAIN.grad(x, z, _gndG);
  o.position.y += TERRAIN.at(x, z); o.quaternion.premultiply(_gndQ.setFromUnitVectors(_camUp, _gndN.set(-gr[0], 1, -gr[1]).normalize()));
}
/** the frame: through the depth-of-field chain while a photo is being framed with it on, else straight */
function renderView() {
  const undo = terrainLift();
  try { renderFrame(); } finally { undo?.(); }
}
/** what the cars' shadows fall on: every lit surface of a group (the road, kerbs, run-off, walls, the scenery) */
function receiveShadows(g) { g.traverse((m) => { if (m.isMesh && m.material && !m.material.isShaderMaterial && !m.material.isMeshBasicMaterial) m.receiveShadow = true; }); }
function renderFrame() {
  env.followShadow(camera, TERRAIN.on ? TERRAIN.at(camera.position.x, camera.position.z) : 0);
  // (inside the helmet this frame? only where the frame's own camera said so - helmetFrame - never under a photo, a replay, the news)
  const hv = helmetView.on && HV.n === FRAME_N && !PHOTO.on && !(crashCam.on && (crashCam.blur > 0.01 || crashCam.sat > 1.01));
  if (helmetView.on && !hv) { const was = helmetView.mesh; helmetView.attach(null, POV.on); if (was?.halo && !POV.on) was.halo.visible = S.halo; }
  const lr = LR.n === FRAME_N && !!LR.kind && lensRain.amount > 0.02 && !PHOTO.on;   // (water on this frame's glass)
  if (hv) helmetView.sync(camera, HV.dt, { sunDir: env.sunDir, sun: env.sun, hemi: env.hemi, wet: WXV.r, sunClear: _sunTo, shake: HV.shake, rain: lr && LR.kind === 'visor' ? { src: lensRain, dir: LR.dir, flow: LR.flow } : null });
  carShadowsOff();
  try {
    if (!PHOTO.on && crashCam.on && (crashCam.blur > 0.01 || crashCam.sat > 1.01)) {
      ensureCrashComposer(); crashPass.uniforms.uBlur.value = crashCam.blur; crashPass.uniforms.uSat.value = crashCam.sat;
      crashComposer.render(); return;
    }
    if (PHOTO.on && PHOTO.fx.blur > 0) {
      ensureComposer(); bokeh.uniforms.focus.value = photoFocus(); bokeh.uniforms.aperture.value = PHOTO.fx.blur * 0.00006; bokeh.uniforms.maxblur.value = 0.014;
      composer.render();
    } else {
      renderer.render(scene, camera);
      if (lr) lensRain.grab(renderer);   // (the picture so far: what the drops bend)
      if (hv) helmetView.render(renderer, camera); else if (lr && LR.kind === 'lens') lensRain.draw(renderer, LR.dir, LR.flow);
    }
    if (PIP.on && TP.on && !PHOTO.on && !S.hosp) pipRender();   // (the picture in the picture: a second camera's view in its frame)
  } finally { carShadowsOn(); }
  if (Gallery.pending) Gallery.grab(renderer.domElement);   // (a moment kept for the loading screen: ui/Gallery.js)
}
/**
 * The cars' shadows that cannot fall anywhere on screen are left out of this frame's shadow map. The shadow box follows
 * the camera and reaches well behind and beside it (env.followShadow): every car in it was drawn into the shadow map,
 * the ones behind the camera and off to the side as much as those in view - often twice as many shadow draws as cars
 * drawn. A car's shadow falls along the sun's rays, from the car down to the ground, and can land no lower than the
 * lowest ground there is: the volume it can fall in is the car swept along the ray down to there. That volume, covered by
 * spheres a little larger than the car stepped along the ray (the soft shadow's filter and a margin besides), is tested
 * against the camera's view: a car whose volume misses the view entirely can shadow nothing seen - its part of the
 * shadow map is never sampled - so it is not drawn into it. Every frame afresh, and put back right after the frame (any
 * other view of the scene - the Sphere's feed, a replay - draws every shadow as before).
 */
const _shFr = new THREE.Frustum(), _shPV = new THREE.Matrix4(), _shSph = new THREE.Sphere(), _shOff = [];
const SH_CAR = 3.6, SH_STEP = 2, SH_PAD = 1.2;   // (a sphere round any car, however it lies; the step along the ray; the filter's reach and a margin)
let _shFloorOf = undefined, _shFloor = 0;
function _shCollect(o) { if (o.isMesh && o.castShadow) { o.castShadow = false; _shOff.push(o); } }
const SHADOW_CULL = { on: true };   // (tests: off to compare the pictures - tools/regress.mjs)
function carShadowsOff() {
  if (!SHADOW_CULL.on || !renderer.shadowMap.enabled || !env.sun.castShadow || !S.meshes.size) return;
  const sd = env.sunDir; if (sd.y < 0.1) return;   // (a sun that low throws shadows a long way: all drawn)
  // (the lowest ground there is: the venue's height field and the plane beyond it, or the flat ground)
  if (_shFloorOf !== TERRAIN.field) {
    _shFloorOf = TERRAIN.field; let lo = 0;
    if (TERRAIN.on && TERRAIN.field?.H) { const H = TERRAIN.field.H; for (let i = 0; i < H.length; i++) if (H[i] < lo) lo = H[i]; lo = Math.min(lo, TERRAIN.edge); }
    _shFloor = lo - 2;
  }
  camera.updateMatrixWorld(); _shPV.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); _shFr.setFromProjectionMatrix(_shPV);
  const kx = -sd.x / sd.y, kz = -sd.z / sd.y, len = Math.sqrt(1 + kx * kx + kz * kz), R = SH_CAR + SH_STEP / 2 + SH_PAD;
  _shSph.radius = R;
  for (const m of S.meshes.values()) {
    const g = m.group; if (!g.visible || g.parent !== scene) continue;
    const p = g.position, y0 = p.y + 0.5, drop = Math.max(0, y0 + SH_CAR - _shFloor), n = Math.ceil((drop * len) / SH_STEP);
    let seen = false;
    for (let k = 0; k <= n && !seen; k++) { const dy = (drop * k) / Math.max(1, n); _shSph.center.set(p.x + kx * dy, y0 - dy, p.z + kz * dy); seen = _shFr.intersectsSphere(_shSph); }
    if (!seen) g.traverse(_shCollect);
  }
}
function carShadowsOn() { for (let i = 0; i < _shOff.length; i++) _shOff[i].castShadow = true; _shOff.length = 0; }
/** the photo, as framed and graded (contrast, saturation and vignette included), saved as a PNG */
function savePhoto() {
  if (W.def) Gallery.want('photo', W.def.id);
  renderView();
  const src = renderer.domElement, c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
  const ctx = c.getContext('2d'), fx = PHOTO.fx;
  ctx.filter = `contrast(${fx.contrast}) saturate(${fx.saturation})`; ctx.drawImage(src, 0, 0); ctx.filter = 'none';
  if (fx.vignette > 0) { const g = ctx.createRadialGradient(c.width / 2, c.height / 2, Math.min(c.width, c.height) * 0.35, c.width / 2, c.height / 2, Math.hypot(c.width, c.height) / 2); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${0.85 * fx.vignette})`); ctx.fillStyle = g; ctx.fillRect(0, 0, c.width, c.height); }
  c.toBlob((b) => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `f1-photo-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }, 'image/png');
  hud.msg('PHOTO SAVED', 'good', 1.5);
}
function enterPhoto() {
  PHOTO.on = true; PHOTO.hud = false; PHOTO.live = false; S.paused = true; showPhotoPanel(true);
  if (RL.group) RL.group.visible = false;   // (no racing line in a photo: back on leaving - exitPhoto)
  $('pause').classList.add('hidden'); $('hud').classList.add('hidden'); $('photo-hint').classList.remove('hidden'); $('photo-play').textContent = '▶ PLAY';
  PHOTO.saved = { pos: camera.position.clone(), quat: camera.quaternion.clone(), fov: camera.fov };
  const dir = camera.getWorldDirection(new THREE.Vector3());
  PHOTO.yaw = Math.atan2(dir.z, dir.x); PHOTO.pitch = Math.asin(Math.max(-1, Math.min(1, dir.y)));
  canvas.style.cursor = 'grab';
}
/** Let time run while flying: the player's car is handed to an AI driver until the world is paused again. */
function setPhotoLive(live) {
  const d = S.director; if (!d) return;
  PHOTO.live = live; $('photo-play').textContent = live ? '⏸ PAUSE' : '▶ PLAY';
  if (live && S.player && !PHOTO.ai && !S.player.retired) {
    PHOTO.ai = new AIDriver(S.player, W.line, W.profile, W.track, { aggression: 0.7 }); PHOTO.ai.photo = true; d.ai.push(PHOTO.ai); d.player = null;
  } else if (!live && PHOTO.ai) {
    d.ai = d.ai.filter((a) => a !== PHOTO.ai); PHOTO.ai = null; d.player = S.player;
  }
}
/**
 * Outside photo mode's play, your car is yours: any AI driver photo mode put in it is taken out and the controls go back
 * to you. (Every frame: a flashback rewound into a stretch photo mode played - its snapshot had that driver in the
 * field and no player - and left the AI driving your car for good.)
 */
function releasePhotoAI() {
  const d = S.director; if (!d || PHOTO.live) return;
  if (d.ai.some((a) => a.photo)) d.ai = d.ai.filter((a) => !a.photo);
  if (PHOTO.ai && !PHOTO.live) PHOTO.ai = null;
  const p = S.player;
  if (p && !d.player && !S.spectating && !p.autopilot && d.cars.includes(p)) d.player = p;
  if (p?.ai?.photo) p.ai = null;
}
function exitPhoto() {
  setPhotoLive(false);
  PHOTO.on = false; PHOTO.drag = false; canvas.style.cursor = ''; showPhotoPanel(false);
  // (the racing line as the race has it now - your setting, a session running, no crash view or news on the screen -
  //  never a state remembered from before: it cannot stay hidden after a photo)
  if (RL.group) RL.group.visible = lineShown() && !!S.director && !POV.on && !NEWS.on;
  $('photo-hint').classList.add('hidden'); $('hud').classList.remove('hidden'); $('pause').classList.remove('hidden');
  // the camera goes back to the car - where it is now, looking the way it is pointing - so the paused view shows where
  // you are going (with no car to follow, back where it was)
  // (head straight: Q / E fly the photo camera up and down, they must not leave the onboard view looking sideways)
  if (S.player && !FINALE.on) { camCtl.lookIn = 0; camCtl.look = 0; camCtl.back = false; camCtl._wasBack = true; camCtl._crash = null; for (let i = 0; i < 30; i++) camCtl.update(S.player, 1 / 30, W.track); }
  else if (PHOTO.saved) { camera.position.copy(PHOTO.saved.pos); camera.quaternion.copy(PHOTO.saved.quat); camera.fov = PHOTO.saved.fov; camera.updateProjectionMatrix(); }
}
$('photo-play').addEventListener('click', () => setPhotoLive(!PHOTO.live));
function updatePhoto(dt) {
  // (Shift: fast; Ctrl or Alt: fine - a few centimetres at a time for framing a shot (Alt for W too: most browsers keep
  //  Ctrl+W to close the tab, the page never sees it))
  const k = input.keys; const fast = k.has('ShiftLeft') || k.has('ShiftRight'), fine = photoFine();
  const speed = (fine ? 2 : fast ? 90 : 22) * dt, look = (fine ? 0.3 : 1.6) * dt;
  if (k.has('ArrowLeft')) PHOTO.yaw -= look; if (k.has('ArrowRight')) PHOTO.yaw += look;
  if (k.has('ArrowUp')) PHOTO.pitch += look; if (k.has('ArrowDown')) PHOTO.pitch -= look;
  PHOTO.pitch = Math.max(-1.5, Math.min(1.5, PHOTO.pitch));
  const cp = Math.cos(PHOTO.pitch);
  const fwd = new THREE.Vector3(cp * Math.cos(PHOTO.yaw), Math.sin(PHOTO.pitch), cp * Math.sin(PHOTO.yaw));
  const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize();
  const mv = new THREE.Vector3();
  if (k.has('KeyW')) mv.add(fwd); if (k.has('KeyS')) mv.sub(fwd); if (k.has('KeyD')) mv.add(right); if (k.has('KeyA')) mv.sub(right);
  if (k.has('KeyE')) mv.y += 1; if (k.has('KeyQ')) mv.y -= 1;
  if (mv.lengthSq() > 0) camera.position.addScaledVector(mv.normalize(), speed);
  // the camera can't go into the ground, a building or a grandstand: it is pushed back out (a little clear of it)
  camera.position.y = Math.max(0.35, camera.position.y);
  const oh = PHOTO._oh || (PHOTO._oh = {});
  if (W.obstacles && W.obstacles.hit(camera.position.x, camera.position.z, camera.position.y, oh)) { camera.position.x += oh.nx * (oh.pen + 0.4); camera.position.z += oh.nz * (oh.pen + 0.4); }
  camera.up.set(0, 1, 0); camera.lookAt(camera.position.clone().add(fwd));
  if (camera.fov !== PHOTO.fx.fov) { camera.fov = PHOTO.fx.fov; camera.updateProjectionMatrix(); }
}
canvas.addEventListener('mousedown', (e) => { if (!PHOTO.on) return; PHOTO.drag = true; PHOTO.lx = e.clientX; PHOTO.ly = e.clientY; canvas.style.cursor = 'grabbing'; });
window.addEventListener('mouseup', () => { if (PHOTO.on) { PHOTO.drag = false; canvas.style.cursor = 'grab'; } });
/** fine moves in photo mode: Ctrl or Alt held */
const photoFine = () => { const k = input.keys; return k.has('ControlLeft') || k.has('ControlRight') || k.has('AltLeft') || k.has('AltRight'); };
window.addEventListener('mousemove', (e) => {
  if (!PHOTO.on || !PHOTO.drag) return;
  const sens = photoFine() || e.ctrlKey || e.altKey ? 0.0008 : 0.0035;
  PHOTO.yaw += (e.clientX - PHOTO.lx) * sens; PHOTO.pitch -= (e.clientY - PHOTO.ly) * sens; PHOTO.lx = e.clientX; PHOTO.ly = e.clientY;
});
// (in photo mode the fine keys are the camera's, not the browser's: Alt's menu bar, Ctrl+S / D / A / E / Q - all but
//  Ctrl+W, which the browser keeps)
window.addEventListener('keydown', (e) => { if (PHOTO.on && (e.altKey || (e.ctrlKey && ['KeyS', 'KeyD', 'KeyA', 'KeyE', 'KeyQ'].includes(e.code)) || e.code === 'AltLeft' || e.code === 'AltRight')) e.preventDefault(); });

// ---------------------------------------------------------------------------
// finale: at the end of a race / qualifying the camera cuts to a static shot of the Sphere, which shows the
// winner / polesitter tribute for a few seconds before the results appear
// ---------------------------------------------------------------------------
const FINALE = { on: false, t: 0, dur: 7, then: null, shot: null };
function startFinale(car, title, then) {
  if (!W.landmarks?.sphere || !W.sphereInfo) { then(); return; }
  if (show) show.championInfo = { title, name: car.name, team: car.team, number: car.number, color: car.color, color2: car.color2 || '#ffffff' };
  const u = W.landmarks.sphere.material.uniforms; u.uForce.value = SHOW_ID.champion; u.uTwoSided.value = SIDES.champion; u.uShowBg.value.set(SHOW_BG.champion);
  FINALE.on = true; FINALE.t = 0; FINALE.then = then; hud.hide(); $('fade').style.opacity = '0';
  FINALE.shot = { tag: /POLE/.test(title) ? 'pole' : 'winner', caption: `${/POLE/.test(title) ? 'Pole position' : 'Race winner'} · ${car.name}${car.isPlayer ? ' (you)' : ''}` };
}
function updateFinale(dt) {
  FINALE.t += dt;
  if (FINALE.shot && FINALE.t > 2.4) { Gallery.want(FINALE.shot.tag, W.def.id, FINALE.shot.caption); FINALE.shot = null; }   // (for the loading screen)
  const c = W.sphereInfo.center, r = W.sphereInfo.radius; const a = (W.faceAngle0 || 0) + simTime * (2 * Math.PI / 300) + 0.25;   // from the side the content faces
  const dist = r * 2.9 - FINALE.t * 2.5;   // slow push-in
  camera.position.set(c.x + Math.cos(a) * dist, r * 0.42, c.z + Math.sin(a) * dist); camera.up.set(0, 1, 0); camera.lookAt(c.x, c.y + r * 0.1, c.z);
  if (camera.fov !== 50) { camera.fov = 50; camera.updateProjectionMatrix(); }
  if (FINALE.t >= FINALE.dur) { FINALE.on = false; W.landmarks.sphere.material.uniforms.uForce.value = -1; camera.fov = 74; camera.updateProjectionMatrix(); const f = FINALE.then; FINALE.then = null; f && f(); }
}

// ---------------------------------------------------------------------------
// session management
// ---------------------------------------------------------------------------
const S = { director: null, cars: [], meshes: new Map(), player: null, paused: false, weekend: null, halo: true };
window.addEventListener('keydown', (e) => { if (e.code === 'Tab' && S.director && !S.director.done) e.preventDefault(); });   // (Tab: the next car to watch, not the browser's focus)

/**
 * The race's forecast in a sentence, for the strategy screen: the race's sky drawn now as it will be in the race (the
 * same plan and seed - race/Weather.js), and what the pit wall believes of it (not always what will happen)
 */
function forecastLine(wk, pace) {
  if (!wk?.wx || !W.track) return '';
  let wx = null;
  try {
    const dur = wk.lapsTotal * pace; wx = new Weather({ track: W.track, line: W.line, plan: wk.wx, duration: dur, session: 'race' });
    const lapOf = (t) => Math.max(1, Math.min(wk.lapsTotal, Math.ceil(t / pace))), o = wx.outlook(dur);
    if (wx.rainNow > 0.05) { const l = wx.rainLeft(); return `Forecast: raining at the start${l > 0 && l < dur ? `, the radar has it easing around lap ${lapOf(l)}` : ', and set in for the race'}.`; }
    if (o.p > 0.15) return `Forecast: ${Math.round(o.p * 10) * 10}% chance of ${o.peak > 0.7 ? 'heavy ' : ''}rain from around lap ${lapOf(o.eta)}. Forecasts move - the radar will firm it up in the race.`;
    if (wx.tyreWet > 0.15) return 'Forecast: no more rain. The track will dry through the race, the racing line first.';
    return 'Forecast: dry.';
  } catch (e) { return ''; } finally { wx?.tex.dispose(); }
}
/** the weather as the build-up shows it: the track as it is at the start (a career's forecast may have been wrong) */
function wxName() { const w = S.weekend?.wet; return w == null ? settings.weather : w > 0.5 ? 'wet' : w > 0.2 ? 'damp' : 'dry'; }
function weatherWetness(w) { return w === 'wet' ? 0.75 : w === 'damp' ? 0.35 : 0; }
/**
 * The road's water (race/Weather.js): a shader on the asphalt reading the weather's texture - each 10 m of the lap,
 * the water off the line, on it, where the line is - so the wet stretches are dark and glassy, the dry line a
 * lighter ribbon through them, puddles near-mirrors; broken up by a noise so it never reads as stripes. Without a
 * session's weather (the menus, the venues) one wetness for the whole road (uWxStatic).
 */
const WXU = { uWx: { value: null }, uWxLen: { value: 1000 }, uWxOn: { value: 0 }, uWxStatic: { value: 0 } };
const WXV = { r: 0, c: 0, m: 0 };   // (m: the wet race's mist - the spray hanging over the whole circuit)
function wetRoad(mat, L) {
  if (!WXU.uWx.value) { WXU.uWx.value = new THREE.DataTexture(new Uint8Array(4), 1, 1, THREE.RGBAFormat); WXU.uWx.value.needsUpdate = true; }
  WXU.uWxLen.value = L;
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, WXU);
    sh.vertexShader = 'attribute vec2 aWx;\nvarying vec2 vWx;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vWx = aWx;');
    sh.fragmentShader = `uniform sampler2D uWx; uniform float uWxLen, uWxOn, uWxStatic; varying vec2 vWx;
float wxH(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float wxN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(wxH(i), wxH(i + vec2(1.0, 0.0)), f.x), mix(wxH(i + vec2(0.0, 1.0)), wxH(i + vec2(1.0, 1.0)), f.x), f.y); }
` + sh.fragmentShader
      .replace('#include <map_fragment>', `#include <map_fragment>
  float wxW = uWxStatic;
  if (uWxOn > 0.5) { vec4 wT = texture2D(uWx, vec2(fract(vWx.x / uWxLen), 0.5)); float wO = wT.b * 40.0 - 20.0; float wE = (vWx.y - wO) / 1.5; wxW = mix(wT.r, wT.g, exp(-0.5 * wE * wE)); }
  float wxNz = wxN(vWx * vec2(0.09, 0.45)) * 0.6 + wxN(vWx * vec2(0.45, 1.4)) * 0.4;
  float wxWet = clamp(wxW * (0.72 + 0.56 * wxNz) + (wxW > 0.55 ? (wxNz - 0.45) * 0.4 : 0.0), 0.0, 1.0);
  float wxVis = smoothstep(0.03, 0.55, wxWet);
  diffuseColor.rgb *= 1.0 - 0.45 * wxVis;`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
  roughnessFactor = mix(roughnessFactor, 0.08, wxVis); roughnessFactor = mix(roughnessFactor, 0.02, smoothstep(0.72, 0.92, wxWet));`)
      .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
  metalnessFactor = mix(metalnessFactor, 0.3, wxVis);`);
  };
  mat.customProgramCacheKey = () => 'wetroad';
  mat.needsUpdate = true;
}
/**
 * The weather on screen in a session (every frame): the road reading the session's water, the drops falling where
 * the camera is (a shower in one corner, dry in the next), the sky darker under the clouds, the spray off the cars
 */
function wxFrame(dt, wx = S.director?.weather, cars = S.cars, snap = false, posOf = null) {
  if (!wx) { WXV.raw = 0; WXV.m = 0; if (WXU.uWxOn.value) WXU.uWxOn.value = 0; spray.update(dt, null, camera.position, renderer.domElement.height); return; }
  WXU.uWx.value = wx.tex; WXU.uWxOn.value = 1;
  const x = camera.position.x, z = camera.position.z;
  let r = wx.rainAt(x, z), cl = Math.max(r, wx.cloudAt(x, z));
  if (wx.fixed) { r = wx.avgOff > 0.5 ? 0.85 : wx.avgOff > 0.2 ? 0.35 : 0; cl = r ? 0.9 : 0; }
  WXV.raw = r;   // (the rain where the camera is, this frame: a lens there has stood in it)
  WXV.r += (r - WXV.r) * (snap ? 1 : Math.min(1, dt * 0.9)); WXV.c += (cl - WXV.c) * (snap ? 1 : Math.min(1, dt * 0.4));   // (snap: the theatre wound to another moment)
  rain.setIntensity(Math.min(1, WXV.r * 1.3));
  const B = W.sky0;
  if (B && B.time === W.time) {
    // (and the mist of a wet race: twenty cars' spray hanging over the whole circuit, with the rain - nothing is seen
    //  far, a car ahead or none: half of what stands 150 m off is gone in it on a wet track in the rain)
    const wet = Math.max(wx.avgOff || 0, wx.avgLine || 0), mist = Math.min(1, wet * 0.8 + WXV.r * 0.5);
    WXV.m += (mist - WXV.m) * (snap ? 1 : Math.min(1, dt * 0.25));
    scene.fog.density = B.fog + WXV.c * 0.0008 + WXV.m * 0.0052; scene.fog.color.copy(B.col).lerp(W.time === 'day' ? WX_GREY_DAY : WX_GREY_NIGHT, Math.min(1, 0.65 * WXV.c + 0.35 * WXV.m));
    env.sun.intensity = B.sun * (1 - 0.45 * WXV.c); env.hemi.intensity = B.hemi * (1 - 0.2 * WXV.c);
  }
  skyCloud(WXV.c);
  const rm = W.trackMesh?.userData.roadMat; if (rm) { rm.roughness = 0.62; rm.metalness = 0.06; rm.envMapIntensity = 0.55 + 1.4 * Math.max(wx.avgOff, WXV.r); }
  spray.setNight(W.time !== 'day'); spray.update(dt, cars, camera.position, renderer.domElement.height, posOf);
}
/** a car as a replay draws it, for its spray: its model's place and heading, its speed from how the model moves */
const SPRP = new Map(), _sprE = new THREE.Euler();
function sprayPosOf(c) {
  const m = S.meshes.get(c); if (!m || !m.group.visible) return null; const p = m.group.position, now = performance.now();
  let s = SPRP.get(c); if (!s) { s = { x: p.x, z: p.z, t: now, v: 0 }; SPRP.set(c, s); }
  const dt = (now - s.t) / 1000; if (dt > 0.001) { const v = Math.hypot(p.x - s.x, p.z - s.z) / dt; if (v < 150) s.v += (v - s.v) * Math.min(1, dt * 8); s.x = p.x; s.z = p.z; s.t = now; }
  _sprE.setFromQuaternion(m.group.quaternion, 'YZX'); return { x: p.x, z: p.z, th: -_sprE.y, v: s.v };
}
const WX_GREY_DAY = new THREE.Color(0x8a929c), WX_GREY_NIGHT = new THREE.Color(0x0d0f16);
/** the sky dome overcast by `k` (0 clear .. 1 a grey rain sky; at night a near-black one, no stars) */
function skyCloud(k) { const u = env.sky?.material?.uniforms; if (!u?.uCloud) return; u.uCloud.value = Math.min(0.92, k); u.uOver.value.setHex(W.time === 'day' ? 0x7d858f : 0x0b0d13); }
/** Visual weather: rain density, heavier fog, greyer sky, wet reflective asphalt. */
function applyWeather(wet) {
  W.sky0 = { time: W.time, fog: W.time === 'day' ? 0.00016 : 0.00035, col: scene.fog.color.clone(), sun: env.sun.intensity, hemi: env.hemi.intensity };   // (the dry sky: wxFrame darkens it from here)
  WXU.uWxOn.value = 0; WXU.uWxStatic.value = wet; WXV.r = wet > 0.5 ? 0.8 : wet > 0.2 ? 0.35 : 0; WXV.c = wet > 0.2 ? 0.9 : 0; skyCloud(WXV.c);
  const base = W.time === 'day' ? 0.00016 : 0.00035;
  scene.fog.density = base + wet * 0.0007;
  rain.setIntensity(wet > 0.5 ? 1 : wet > 0.2 ? 0.45 : 0);
  if (wet > 0.2) { scene.fog.color.lerp(new THREE.Color(W.time === 'day' ? 0x8a929c : 0x0d0f16), 0.6); env.sun.intensity *= 0.6; env.hemi.intensity *= 0.8; }
  // slick night asphalt: enough gloss for the floodlights and the Sphere to smear across it, glassy when wet
  const rm = W.trackMesh.userData.roadMat; rm.roughness = 0.62; rm.metalness = 0.06; rm.envMapIntensity = 0.55 + wet * 1.4;   // (the water itself: the road's shader, wetRoad)
}

/** a team's car on the day (Roster dayPerf: the circuit's fit and the weekend's form) - drawn once a weekend and kept
 *  for every session of it (qualifying and the race the same car) */
function onTheDay(team) {
  const wk = S.weekend, key = `${W.def?.id}|${wk?.round ?? ''}`;
  if (!wk) return dayPerf(team, W.def?.id || '');
  const M = wk.dayP?.key === key ? wk.dayP : (wk.dayP = { key, m: new Map() });
  let v = M.m.get(team); if (v == null) M.m.set(team, (v = dayPerf(team, W.def?.id || '')));
  return v;
}
/** an AI car's starting tyre: wet weather, or by the race length and the car's pace */
function aiCompound(e, lapsTotal) {
  const wet = S.weekend?.wet ?? weatherWetness(settings.weather);
  if (wet > 0.5) return 'WET'; if (wet > 0.2) return 'INTER';
  if (!S.weekend?.tyreOn) return lapsTotal >= 13 ? (e.tier <= 1 ? (Math.random() < 0.5 ? 'MEDIUM' : 'SOFT') : (Math.random() < 0.6 ? 'SOFT' : 'MEDIUM')) : (Math.random() < 0.85 ? 'SOFT' : 'MEDIUM');   // (a sprint: as it was)
  // (by the day's tyres: a soft that is gone in a quarter of the race is not what most of the field starts on -
  //  mediums, a few hards going long, the softs the gamblers'; one good for four tenths: mostly softs, as before)
  const day = tyreDay(), r = Math.random(), front = e.tier <= 1 ? 0.08 : 0;
  if (day < 0.30) return r < 0.12 ? 'SOFT' : r < 0.60 + front ? 'MEDIUM' : 'HARD';
  if (day < 0.36) return r < 0.40 - front ? 'SOFT' : r < 0.90 ? 'MEDIUM' : 'HARD';
  return r < 0.58 - front ? 'SOFT' : 'MEDIUM';
}
/** why the seat-holder a stand-in replaces is out (an entry without outWhy: from the driver's record) -> 'ban' | 'injury' */
function outWhyOf(C, name) { const d = Object.values(C.drivers || {}).find((x) => x.name === name); return d && isBanned(C, d) ? 'ban' : 'injury'; }
/** a career round's grid: every team's seats, each car as its team has developed it */
function careerField(C, lapsTotal, assists) {
  const cars = [], E = C.entries(), standing = !!E.find((e) => e.isPlayer)?.standInFor;
  // (your friends in the paddock race you hard but clean - a mate leaves a little more room: Social.friendFavours. Not
  //  for a stand-in in your car: the friendship is yours, not his)
  const room = new Map();
  if (!standing) try { for (const f of friendFavours(C)) if (f.kind === 'room' && f.mul) room.set(f.did, f.mul); } catch (e) { console.warn('[career] favours', e); }
  for (const e of E) {
    const car = new Car(W.track, { name: e.name, short: e.short, team: e.team, color: e.color, isPlayer: e.isPlayer && !S.hosp, perf: e.perf + onTheDay(e.team), rating: e.rating, number: e.number, compound: e.isPlayer ? settings.tyre : aiCompound(e, lapsTotal), raceLaps: lapsTotal, assists });
    car.tier = e.tier; car.color2 = e.color2; car.helmet = e.helmet; car.livery = e.livery || null; car.boxIdx = e.garage === 'own' ? TEAMS.length : e.garage;
    car.careerId = e.careerId; car.standInFor = e.standInFor || null; car.outWhy = e.outWhy || (e.standInFor ? outWhyOf(C, e.standInFor) : null);
    // (the driver's head this weekend - career/Morale.js FORM, read live by the race code - and the licence they carry)
    const rec = C.drivers[e.careerId];
    car.form = e.form || formOf(moodOf(rec)); car.licencePts = e.licence ?? activePoints(C, e.careerId);
    const fx = e.fx || {};   // (the tech tree: DRS, ERS power and battery, tyre wear, brakes, reliability, the pit crew)
    car.drsGain = fx.drs || 0; car.ersMul = fx.ers || 1; car.ersCap = fx.erc || 1; car.brakeMul = fx.brake || 1; car.relMul = fx.relMul || 1; car.pitMul = fx.pitMul || 1;
    // (your tyres also wear by your focus: smooth inputs when your head is in it - baseWear kept for the walk's refresh)
    car.baseWear = fx.wear || 1; car.wearMul = e.isPlayer ? car.baseWear * (car.form.wear || 1) : car.baseWear; car.tyres.wearMul = car.wearMul;
    // (Paddock Rapport: a driver you have fallen out with races harder; one you get on with gives you a little more room)
    if (!e.isPlayer) { const v = C.rapportOf(e.careerId); car.aggrMul = v < 0 ? 1 + Math.min(0.5, -v / 160) : 1 - Math.min(0.12, v / 600); car.aggrMul *= room.get(e.careerId) || 1; car.rapport = v; }
    // (team orders - race/TeamOrders.js: the contract's standing in the team - yours as your own contract says it, else
    //  by your team-mate's - and the points)
    const mateRec = e.isPlayer ? E.filter((x) => x.team === e.team && !x.isPlayer).map((x) => C.drivers[x.careerId])[0] : null, mr = mateRec?.contract?.role, myR = e.isPlayer ? rec?.contract?.role : null;
    car.role = e.isPlayer ? (['lead', 'equal', 'support'].includes(myR) ? myR : mr === 'lead' ? 'support' : mr === 'support' ? 'lead' : 'equal') : rec?.contract?.role || null;
    car.champPts = Number.isFinite(rec?.points) ? rec.points : null;
    cars.push(car);
  }
  // (never a race without you in it: if your driver somehow has no car, watch your team's - never a frozen camera)
  if (!cars.some((c) => c.isPlayer) && S.weekend) { S.weekend.spectate = cars.find((c) => c.team === C.myTeam) || cars[0] || null; console.warn('[career] no car for your driver this round: watching', S.weekend.spectate?.name); }
  return cars;
}
/** the drivers killed in quick races (and quick championships): gone for good, a stand-in in their seat from then on */
const DECEASED_KEY = 'f1sim-deceased';
function deceased() { try { return JSON.parse(localStorage.getItem(DECEASED_KEY) || '[]'); } catch (e) { return []; } }
function rememberLost(c, si) {
  if (S.weekend?.career || !si) return;
  const L = deceased(); if (L.some((x) => x.name === c.name)) return;
  L.push({ name: c.name, team: c.team, number: c.number, forever: true, standIn: si, at: W.track?.def?.name || '' });
  try { localStorage.setItem(DECEASED_KEY, JSON.stringify(L)); } catch (e) { /* (a private window: lost for this sitting only) */ }
  refreshMemoriam();
}
/**
 * The In Memoriam lines (the setup's driver page and the home): the drivers killed in quick races, newest first, names
 * only, in grey; with more than three, the driver page offers them all. The team grid then shows who has their seats.
 */
function refreshMemoriam() {
  const L = deceased().slice().reverse(), at = (x) => String(x.at || 'killed racing').replace(/ (Strip )?Circuit$/, '');
  const names = L.slice(0, 3).map((x) => `${htmlEsc(x.name)}<small>#${htmlEsc(x.number ?? '?')} · ${htmlEsc(at(x))}</small>`).join('<i> · </i>');
  for (const [id, setup] of [['memoriam', true], ['memoriam-home', false]]) {
    const el = $(id); if (!el) continue;
    el.classList.toggle('hidden', !L.length);
    el.innerHTML = !L.length ? '' : `<b>IN MEMORIAM</b><span class="names">${names}${!setup && L.length > 3 ? `<i> · </i><small>and ${L.length - 3} more</small>` : ''}</span>${setup && L.length > 3 ? `<button class="more" data-mm="open">all ${L.length}</button>` : ''}`;
  }
  $('restore-grid')?.classList.toggle('hidden', !L.length);
  renderTeams(); renderSlot(false);
  if (!$('su-mem').classList.contains('hidden')) showMem(L.length > 0, SU.mem);
}
setTimeout(refreshMemoriam, 0);
function buildField(lapsTotal) {
  const cars = []; const assists = settings.assist === 'full' ? { tc: true, abs: true } : settings.assist === 'abs' ? { tc: false, abs: true } : { tc: false, abs: false };
  if (S.weekend?.career) return careerField(S.weekend.career, lapsTotal, assists);
  if (S.weekend?.mgr) return tpApplySetup(mgrField(S.weekend.mgr, lapsTotal, assists));
  const isCustom = settings.driver === 'custom';
  const entries = ROSTER.map((r) => ({ ...r }));
  if (isCustom) entries.push(customDriver(settings.custom));
  const wk = S.weekend; if (wk) wk.spectate = null;
  // your licence outside a career (career/Licence.js, in the browser): twelve points and the next race is a ban - you
  // drive the team's reserve instead (a time trial is no race)
  const banned = settings.mode !== 'tt' && quickBanned(), pts = quickPoints();
  const taken = new Set(ROSTER.map((r) => r.name)); for (const v of wk?.out?.values() || []) if (v.standIn) taken.add(v.standIn.name); for (const x of deceased()) if (x.standIn) taken.add(x.standIn.name);
  // (every other driver's head this weekend: a mood drawn once a round, the same through practice, qualifying and the race)
  const QM = wk ? (wk.qMood?.round === wk.round ? wk.qMood : (wk.qMood = { round: wk.round, m: new Map() })) : { m: new Map() };
  const moodFor = (name) => { let v = QM.m.get(name); if (v == null) QM.m.set(name, (v = 45 + Math.random() * 30)); return v; };
  entries.forEach((e0, i) => {
    let isPlayer = settings.mode === 'tp' ? false : isCustom ? !!e0.custom : i === +settings.driver, e = e0;   // (the team principal's weekend: nobody's car is driven - main.js TP)
    // stood down after a big accident last round: the stand-in drives this car (yours: you drive it as them)
    // (out: hurt and missing rounds, or killed and gone for good - this championship, and every quick race after it)
    const out = wk?.out?.get(e0.name) || deceased().find((x) => x.name === e0.name);
    if (out && (out.forever || (wk && wk.round >= out.round && wk.round <= (out.until ?? out.round)))) { e = { ...e0, name: out.standIn.name, short: out.standIn.short, rating: out.standIn.rating, number: out.standIn.number, helmet: out.standIn.helmet, standInFor: out.forever ? null : e0.name }; }   // (gone for good: the seat is the stand-in's now - and yours, if it was your team's)
    if (isPlayer && banned) { const si = standIn(e.team, taken); taken.add(si.name); e = { ...e, name: si.name, short: si.short, rating: si.rating, number: si.number, helmet: si.helmet, standInFor: e.standInFor || e.name, outWhy: 'ban' }; }   // (suspended: the reserve races - and you drive it as them)
    const wet = wk?.wet ?? weatherWetness(settings.weather);
    let compound = settings.tyre;
    if (!isPlayer) compound = wet > 0.5 ? 'WET' : wet > 0.2 ? 'INTER' : lapsTotal >= 13 ? (e.tier <= 1 ? (Math.random() < 0.5 ? 'MEDIUM' : 'SOFT') : (Math.random() < 0.6 ? 'SOFT' : 'MEDIUM')) : (Math.random() < 0.85 ? 'SOFT' : 'MEDIUM');
    const car = new Car(W.track, { name: e.name, short: e.short, team: e.team, color: e.color, isPlayer, perf: e.perf + onTheDay(e.team), rating: e.rating, number: e.number, compound, raceLaps: lapsTotal, assists });
    car.tier = e.tier; car.color2 = e.color2; car.helmet = e.helmet; car.livery = e.livery || null; car.boxIdx = e.custom ? TEAMS.length : teamIndexOf(e.team); cars.push(car);   // one pit garage per team
    if (e.standInFor) { car.standInFor = e.standInFor; car.outWhy = e.outWhy || 'injury'; }
    // (form: yours neutral - nothing carried between quick races but the licence; the stand-in's licence is his own)
    car.form = isPlayer ? neutralForm() : formOf(moodOf({ morale: moodFor(e.name), moodOff: { focus: 0, racecraft: 0, confidence: 0, composure: 0 } }));
    car.licencePts = isPlayer && !e.outWhy ? pts : 0; car.baseWear = 1;
  });
  return settings.mode === 'tp' ? tpApplySetup(cars) : cars;   // (the team principal's set-up on their cars: tpApplySetup)
}

function spawnMeshes(cars) {
  for (const c of cars) { const m = new CarMesh(c.color, c.tyres.compound, { color2: c.color2, team: c.team, livery: c.livery, helmet: c.helmet, driver: c.name, number: c.number, glove: People.lookOf(c.name).suit?.secondary, tcamColor: c.number % 2 ? 0xffd400 : 0x111111 }); m.setHalo(S.halo); scene.add(m.group); S.meshes.set(c, m); }
  // (the cars first among the solid things: they hide the road under and beyond them, which is then not shaded)
  for (const m of S.meshes.values()) m.group.traverse((o) => { if (o.isMesh) o.renderOrder = -1; });
}
/** one car's model made again (a flashback back to before it was torn in two: a torn mesh cannot be made whole) */
function respawnMesh(c) {
  const old = S.meshes.get(c); if (old) { scene.remove(old.group); old.dispose(); S.meshes.delete(c); }
  spawnMeshes([c]);
}
// ---------------------------------------------------------------------------
// flashback: Backspace opens it (the race freezes, the picture fades), A / D or the arrows scrub back and forth through
// the last 15 s, Enter resumes from there, Esc / Backspace goes back to where you were. Race/Flashback.js holds the
// recording; resuming rebuilds the car models (a split car, lost wings) and clears the smoke and debris of what has
// not happened any more.
// ---------------------------------------------------------------------------
let fbBar = null;
function fbShow(v) {
  if (!fbBar) {
    fbBar = document.createElement('div'); fbBar.id = 'fb-bar';
    fbBar.innerHTML = '<div class="fb-title">FLASHBACK <span class="fb-left"></span></div><div class="fb-track"><div class="fb-fill"></div><div class="fb-head"></div></div><div class="fb-time"></div><div class="fb-hint">A / D or ◀ ▶ scrub · Enter resume from here · Esc back to now</div>';
    document.body.appendChild(fbBar);
  }
  fbBar.classList.toggle('show', v);
  canvas.style.filter = v ? 'saturate(0.3) sepia(0.3) contrast(1.05) brightness(0.92)' : '';
}
function startFlashback() {
  const d = S.director, fb = d?.flashback;
  if (!fb || fb.uses <= 0) { hud.msg('NO FLASHBACKS LEFT', 'warn', 1.5); return; }
  if (fb.buf.length < 2) { hud.msg('NOTHING TO REWIND YET', 'warn', 1.5); return; }
  endCrash(); if (POV.on) cancelScreen();   // (the last seconds through your eyes: back out of the helmet to rewind)
  S.fb = { now: fb.snap(), pos: d.time, max: d.time, shown: null, base: new Map() };
  if (audio.engGain) { const tt = audio.ctx.currentTime; audio.engGain.gain.setTargetAtTime(0, tt, 0.05); audio.noiseGain.gain.setTargetAtTime(0, tt, 0.05); }   // (the engine falls silent)
  fbShow(true);
}
function updateFlashback(dt) {
  const F = S.fb, d = S.director, fb = d.flashback, k = input.keys;
  if (input.pressed('Escape') || input.pressed('Backspace')) { endFlashback(false); return; }
  if (input.pressed('Enter')) { endFlashback(true); return; }
  const dir = (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0);
  F.pos = Math.max(fb.buf[0].t, Math.min(F.max, F.pos + dir * dt * 1.5));
  // the snapshot at or before the playhead, and the cars eased toward the next one (smooth at 60 fps from 4 a second)
  const i = Math.max(0, fb.buf.findIndex((s) => s.t > F.pos) - 1), s0 = F.pos >= F.max - 1e-3 ? F.now : fb.buf[i >= 0 ? i : fb.buf.length - 1];
  const s1 = s0 === F.now ? null : fb.buf[i + 1] || F.now;
  if (F.shown !== s0) {
    fb.restore(s0); F.shown = s0; F.base.clear(); for (const c of S.cars) F.base.set(c, [c.x, c.z, c.th]);
    for (const c of S.cars) if (S.meshes.get(c)?.splitDone && !c.split) respawnMesh(c);   // (the damage as it was then: CarMesh._sync)
  }
  if (s1) {
    const f = Math.max(0, Math.min(1, (F.pos - s0.t) / Math.max(1e-3, s1.t - s0.t)));
    for (const [a, st] of s1.state) {
      const b = F.base.get(a); if (!b || a.p || st.p || typeof st.x !== 'number') continue;
      let dth = st.th - b[2]; while (dth > Math.PI) dth -= 2 * Math.PI; while (dth < -Math.PI) dth += 2 * Math.PI;
      a.x = b[0] + (st.x - b[0]) * f; a.z = b[1] + (st.z - b[1]) * f; a.th = b[2] + dth * f;
    }
  }
  for (const c of S.cars) S.meshes.get(c)?.update(c, 0);
  syncSafetyCar(d, 0);
  if (S.player && !FINALE.on) { camCtl._crash = null; camCtl.update(S.player, 1 / 60, W.track); }
  // the bar
  const span = Math.max(1e-3, F.max - fb.buf[0].t), back = F.max - F.pos;
  fbBar.querySelector('.fb-head').style.left = `${(1 - back / span) * 100}%`; fbBar.querySelector('.fb-fill').style.width = `${(1 - back / span) * 100}%`;
  fbBar.querySelector('.fb-time').textContent = back < 0.05 ? 'now' : `−${back.toFixed(1)} s`;
  fbBar.querySelector('.fb-left').textContent = fb.uses === Infinity ? '' : `· ${fb.uses} LEFT`;
}
function endFlashback(resume) {
  const F = S.fb, d = S.director, fb = d.flashback; S.fb = null; fbShow(false);
  if (resume && F.pos < F.max - 0.15) {
    // (a driver's fate, once decided, is kept for a moment after the accident: the same news comes again - only going
    //  back to before it changes anything; the replay clip of an accident that no longer happened goes)
    const fates = new Map(); for (const c of S.cars) if (c.fate) fates.set(c, { fate: c.fate, _out: c._out, _sev: c._sev, _pDeath: c._pDeath });
    const s = fb.at(F.pos); fb.restore(s); fb.cut(s.t); fb.uses--;
    for (const c of S.cars) { if (c.injured && fates.has(c)) Object.assign(c, fates.get(c)); if (!c.injured) c.injuryClip = null; }
    NEWS.wait = 0; if (NEWS.cancel || NEWS.cancelled) uncancel();
    // the models and effects of what no longer happened
    for (const m of S.meshes.values()) { scene.remove(m.group); m.dispose(); } S.meshes.clear(); spawnMeshes(S.cars);
    debris.clear(); fire.clear(); chunks.clear(); camCtl._crash = null; engineer.queue = [];
    if (S.player) S.player.resets = (S.player.resets || 0) + 1;   // (telemetry: the lap is not a clean one)
    hud.msg(`FLASHBACK${fb.uses === Infinity ? '' : ` · ${fb.uses} LEFT`}`, 'good', 1.6);
  } else fb.restore(F.now);
}
/**
 * the safety car's model: there all race - parked at the pit exit (lights off), out on the circuit (amber flashing,
 * green while it waves a car by), coming in (off): SafetyCar.lights. (A circuit with no pit lane: only while it is out.)
 */
let scMesh = null;
function syncSafetyCar(d, dt) {
  const c = d?.sc ? d.sc.car || d.sc.body : null;
  if (c && !scMesh) { scMesh = new SafetyCarMesh(); scene.add(scMesh.group); }
  if (!c && scMesh) { scene.remove(scMesh.group); scMesh.dispose(); scMesh = null; }
  if (c) scMesh.update(c, dt, d.sc.car ? d.sc.lights || 'amber' : 'off');
}
function endSession() {
  // (every session of every mode ends here - finished, quit or restarted: the lifetime stats book, apart from any career - core/PlayStats.js)
  playSession(S.director, { career: !!S.weekend?.career, mode: S.weekend?.mode, track: W.def?.id, len: W.track?.length, crashG: CRASH_G });
  killPre();   // (quit during the build-up)
  if (S.director) S.lastTelemetry = S.director.telemetry;
  if (S.director?.tape && S.director.mode === 'race') S.tape = S.director.tape.N > 60 ? S.director.tape : null;   // (the race on tape, for the theatre: REPLAY on the results)
  S.crews?.dispose(); S.crews = null; pitTiming.hide(); S.flags?.dispose(); S.flags = null; S.fireworks?.dispose(); S.fireworks = null;   // the report stays available after the session (results, qualifying sheet)
  if (telView.open) telView.close();
  for (const m of S.meshes.values()) { scene.remove(m.group); m.dispose(); }
  // belt and braces: no car from any previous session (crashed, retired, ambient or photo-mode) may survive
  for (const o of [...scene.children]) if (o.userData?.isCar) scene.remove(o);
  if (POV.on) { povEnd(); blackout().style.opacity = '0'; } if (visorEl) visorEl.style.display = 'none';   // (quit in the middle of it: not left in the black)
  S.meshes.clear(); S.director = null; S.cars = []; S.player = null; S.spectating = false; S.ff = false; if (S.fb) { S.fb = null; fbShow(false); } hud.hide(); hud.closePit(); hud.boxCue(null); input.enabled = true;
  tpStop();
  debris.clear(); fire.clear(); chunks.clear(); syncSafetyCar(null, 0); endCrash();
  if (RL.group) RL.group.visible = false;
  W.pitBoxes?.update(0, false);
}
/** out of the session: a career's menu is the career (the main menu is one step further out, from the career's MENU) */
function toMenu() {
  const career = !!(S.weekend?.career || S.career), mgr = !!S.weekend?.mgr;
  endSession(); S.weekend = null; S.mgr = null; restoreSettings(); strings(false); NEWS.cancelled = false;
  $('menu').classList.remove('hidden'); $('step-setup').classList.add('hidden'); $('step-mode').classList.remove('hidden');
  if (career) openCareerHub();
  if (mgr) openMgrHub();   // (a team principal's round left early: back to the HQ - the round is still to run)
}
/** END SESSION (practice, qualifying): practice simply stops; qualifying is finished for you, the rest simulated */
function endSessionEarly() {
  const d = S.director; if (!d || d.done) return;
  if (d.practice) d.finish(); else if (d.mode === 'quali') simToEnd();
}
/**
 * QUIT: in a career's qualifying with a lap of yours on the board, the session is finished first (the rest simulated)
 * so the lap stands - pressing RACE again goes straight to the grid you qualified for.
 */
function quitSession() {
  const d = S.director, wk = S.weekend;
  if (wk?.career && d && d.mode === 'quali' && !d.practice && !d.done && d.player && isFinite(d.player.bestLap)) { if (!d.player.autopilot) d.handOver(); d.simulateRest(); }
  toMenu();
}
function setPaused(v) {
  S.paused = v; $('pause').classList.toggle('hidden', !v);
  const d = S.director, career = !!S.weekend?.career;
  $('btn-finish').classList.toggle('hidden', !(v && d && d.mode === 'tt'));
  $('btn-restart').classList.toggle('hidden', !(v && d && d.mode === 'race' && !NEWS.cancel));
  $('btn-end').classList.toggle('hidden', !(v && d && d.mode === 'quali' && !d.done));
  $('btn-end').firstChild.textContent = d?.practice ? 'END PRACTICE' : 'END SESSION · SIMULATE THE REST';
  $('btn-quit').firstChild.textContent = career ? (d?.mode === 'quali' && !d.practice && isFinite(d?.player?.bestLap) ? 'QUIT TO CAREER · KEEP YOUR LAP' : 'QUIT TO CAREER') : 'QUIT TO MENU';
}

/**
 * Every mode that takes the controls or the camera away - paused, photo mode, the finale's orbit, a race being
 * cancelled, the news fading in, the crash director, the first-person blackout, a fast-forward - cleared, so a new
 * weekend always starts with you in your car. (Any of them left over from a session that ended in the middle of it
 * froze the next race on a still camera with no control.)
 */
function resetTransient() {
  killPre(); document.body.classList.remove('f1-dead');
  if (PHOTO.on) exitPhoto();
  PHOTO.on = false; PHOTO.live = false; PHOTO.ai = null; $('photo-hint')?.classList.add('hidden');
  if (S.paused) setPaused(false); S.paused = false; $('pause').classList.add('hidden');
  FINALE.on = false; FINALE.then = null;
  if (NEWS.cut && NEWS.on) { try { NEWS.cut.dispose?.(); } catch (e) { /* already gone */ } }
  NEWS.on = false; NEWS.cut = null; NEWS.fading = false; NEWS.cancel = null; NEWS.wait = 0;
  if (POV.on) povEnd();
  const b = blackout(); b.style.transition = 'none'; b.style.opacity = '0'; if (visorEl) visorEl.style.display = 'none'; canvas.style.filter = '';
  S.simming = false; S.ff = false; S.spectating = false; endCrash(); endFlashbackIfOpen();
  input.enabled = true; audio.setMuffle?.(0); audio.silence?.(false);
}
function startWeekend() {
  S.choosing = false; setTyreDay(null);   // (the day's tyres: a race's round sets its own - startRound; a time trial has none)
  resetTransient();
  $('menu').classList.add('hidden'); $('shot-label').classList.add('hidden'); $('fade').style.opacity = '0'; CINE.i = -1; clearAmbient();
  const lapsTotal = settings.len;
  // (the weekend's weather - race/Weather.js: a career's day is its forecast, not always right; a quick race the
  //  weather chosen. The start's wetness picks the starting tyres; the race itself changes as the sky does)
  const wx = weatherPlan(settings.weather, { forecast: (settings.mode === 'champ' && !!S.career) || (settings.mode === 'tp' && !!S.mgr), night: settings.time === 'night' }), wet = wx.start;   // (a career's day - the driver's or the team principal's - is its forecast, not a promise)
  setTimeOfDay(settings.time); applyWeather(wet);
  S.weekend = { mode: settings.mode, lapsTotal, wet, wx, round: 1, rounds: settings.mode === 'champ' ? settings.rounds : 1, points: new Map(), out: new Map(), mgr: settings.mode === 'tp' ? S.mgr || null : null };   // (mgr: the team principal's career round - career/Manager.js)
  if ((settings.mode === 'champ' || S.hosp) && S.career) {
    // (a career round: its number, the season's standings so far - the hospital's TV too: a career round, nobody driving)
    const C = S.career, wk = S.weekend; wk.career = C; wk.round = C.round; wk.rounds = C.rounds;
    wk.points = new Map(C.driverStandings().map((d) => [d.name, { name: d.name, color: C.teams[d.team]?.color || '#555', points: d.points, me: d.id === C.playerId }]));
  }
  // (a career's sprint weekend - career/Sprint.js: the sprint first, a third of the distance, then qualifying and the race)
  { const C = S.weekend.career || S.weekend.mgr; if (C && isSprintRound(C) && !sprintRun(C) && lapsTotal >= 6) S.weekend.sprint = { laps: sprintLaps(lapsTotal), gp: lapsTotal, done: false }; }
  if (settings.mode === 'tt') return runTimeTrial();
  startRound();
}
/**
 * A sprint weekend's first page: the sprint shoot-out's grid (simulated: the cars by their pace, a little of the day in
 * it - the same for this round each time it is begun), the sprint's terms, and RACE THE SPRINT (the quali panel's own
 * TO THE GRID: the strategy and the race as any race)
 */
function sprintPanel() {
  const wk = S.weekend, C = wk.career || wk.mgr; let h = 2166136261; for (const ch of `${C?.season}|${C?.round}|sprint`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const rnd = () => { h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; h = Math.imul(h ^ (h >>> 13), 3266489909) >>> 0; return ((h ^= h >>> 16) >>> 0) / 4294967296; };
  wk.gridOrder = wk.cars.map((c) => ({ c, k: -((c.perf || 0) + (c.rating || 0.8) * 0.02) + (rnd() - 0.5) * 0.014 })).sort((a, b) => a.k - b.k).map((x) => x.c);
  const mine = wk.mode === 'tp' ? tpCars(wk.cars) : [wk.player].filter(Boolean);
  $('quali-results').innerHTML = '';
  $('quali-info').textContent = `SPRINT WEEKEND · Round ${(wk.career || wk.mgr)?.round ?? wk.round}/${(wk.career || wk.mgr)?.rounds ?? wk.rounds} · ${W.track.def.name} · the sprint first: ${wk.lapsTotal} laps, no stop, points ${SPRINT_PTS.join('-')} · from the sprint shoot-out: ${mine.map((c) => `${c.name.split(' ').pop()} P${wk.gridOrder.indexOf(c) + 1}`).join(', ')}. Then qualifying and the Grand Prix.`;
  const b = $('btn-quali-done'); b.firstChild.textContent = 'RACE THE SPRINT'; b.dataset.sprint = '1';
  // (the sprint shoot-out: a qualifying of its own - driven, watched or simulated - its grid the sprint's, not the Grand
  //  Prix's: no pole counted, nothing saved, no grid penalty served. A race without qualifying: the seeded grid above)
  const shoot = wk.mode === 'tp' || (settings.grid === 'quali' && !!wk.player); wk.shootout = shoot;
  $('btn-practice').classList.add('hidden');
  if (shoot) {
    $('btn-quali-go').classList.remove('hidden'); $('btn-quali-go').firstChild.textContent = wk.mode === 'tp' ? 'WATCH THE SHOOT-OUT' : 'SPRINT SHOOT-OUT';
    $('btn-quali-sim').classList.remove('hidden'); $('btn-quali-sim').textContent = 'SIMULATE THE SHOOT-OUT'; b.classList.add('hidden');
    $('quali-info').textContent = `SPRINT WEEKEND · Round ${C?.round ?? wk.round}/${C?.rounds ?? wk.rounds} · ${W.track.def.name} · Saturday: the sprint shoot-out, then the sprint - ${wk.lapsTotal} laps, no stop, points ${SPRINT_PTS.join('-')}. Qualifying and the Grand Prix after it.`;
  } else { $('btn-quali-go').classList.add('hidden'); $('btn-quali-sim').classList.add('hidden'); b.classList.remove('hidden'); }
  $('quali-panel').classList.remove('hidden');
}
/** the sprint shoot-out over (runQuali / tpQuali): its grid stands for the sprint; the panel says so -> true when it was one */
function shootoutDone(all, mineText) {
  const wk = S.weekend; if (!wk?.shootout) return false; wk.shootout = false;
  $('quali-info').textContent = `Sprint shoot-out: ${mineText}. The sprint next: ${wk.lapsTotal} laps, no stop.`;
  const b = $('btn-quali-done'); b.firstChild.textContent = 'RACE THE SPRINT'; b.dataset.sprint = '1';
  return true;
}
function startRound() {
  const wk = S.weekend; strings(false); NEWS.cancelled = false;
  if (wk.sprint) wk.lapsTotal = wk.sprint.done ? wk.sprint.gp : wk.sprint.laps;   // (the sprint's distance, then the race's)
  // (the day's tyres - vehicle/Tyres.js: how long a soft lasts today, 25-40 % of the distance, the medium and the
  //  hard with it; the same for every car. A career's round has its own, the same each time that round is begun -
  //  it is the circuit's and the day's, not the dice's; any other race rolls one)
  // (a race of eight laps or more - one with a stop in it. A sprint is as it was: its tyres just about last it, nobody
  //  stops; on a quarter-distance soft it would be a race of worn-out tyres)
  wk.tyreOn = wk.mode !== 'tt' && wk.lapsTotal >= 8 && !(wk.sprint && !wk.sprint.done);   // (a sprint: no stop, so tyres that last it)
  if (wk.tyreOn) { const C = wk.career || wk.mgr || null; let u;
    if (typeof window !== 'undefined' && window.__tyreDay > 0) u = (window.__tyreDay - TYRE_DAY[0]) / (TYRE_DAY[1] - TYRE_DAY[0]);   // (a test's own day)
    else if (C) { let h = 2166136261; for (const ch of `${C.season}|${C.round}|${W.def?.id}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); u = ((h >>> 0) % 10007) / 10006; } else u = Math.random();
    wk.tyreDay = TYRE_DAY[0] + (TYRE_DAY[1] - TYRE_DAY[0]) * u; setTyreDay(wk.tyreDay); } else setTyreDay(null);
  if (wk.mode === 'champ' && !wk.career && wk.round > 1) { // vary the weather round to round
    const r = Math.random(); wk.wx = weatherPlan(r < 0.45 ? 'dry' : r < 0.7 ? 'changeable' : r < 0.87 ? 'damp' : 'wet', { night: settings.time === 'night' }); wk.wet = wk.wx.start; setTimeOfDay(settings.time); applyWeather(wk.wet);
  }
  wk.cars = buildField(wk.lapsTotal); wk.player = wk.cars.find((c) => c.isPlayer) || null;
  if (wk.sprint && !wk.sprint.done) { sprintPanel(); return; }
  const C = wk.career, sg = C?.savedGrid;
  if (S.hosp && C && sg && sg.season === C.season && sg.round === C.round) {
    // (the race on the hospital's TV: qualifying was simulated - the grid as it came out, straight to the race)
    wk.gridOrder = sg.ids.map((id) => wk.cars.find((c) => c.careerId === id)).filter(Boolean); for (const c of wk.cars) if (!wk.gridOrder.includes(c)) wk.gridOrder.push(c);
    $('quali-panel').classList.add('hidden'); S.noStrategy = true; runRace(); return;
  }
  if (settings.grid === 'quali' && wk.player && sg && sg.season === C.season && sg.round === C.round) {
    // (qualifying already done for this round - you left after it: straight to the grid you qualified for)
    wk.gridOrder = sg.ids.map((id) => wk.cars.find((c) => c.careerId === id)).filter(Boolean); for (const c of wk.cars) if (!wk.gridOrder.includes(c)) wk.gridOrder.push(c);
    const pi = wk.gridOrder.findIndex((c) => c.isPlayer);
    $('quali-results').innerHTML = ''; $('quali-info').textContent = `Round ${wk.round}/${wk.rounds} · ${W.track.def.name} · qualifying is done: you start P${pi + 1}${sg.times?.[pi] ? ` (${fmtTime(sg.times[pi])})` : ''}.`;
    $('btn-practice').classList.add('hidden'); $('btn-quali-go').classList.add('hidden'); $('btn-quali-sim').classList.add('hidden'); $('btn-quali-done').classList.remove('hidden');
    $('quali-panel').classList.remove('hidden');
  } else if (wk.mode === 'tp') {
    // (the team principal's weekend: qualifying with the whole field, watched on the feed or simulated - tpQuali)
    $('btn-practice').classList.remove('hidden'); $('btn-practice').textContent = 'PRACTICE · CAR SET-UP'; $('btn-quali-sim').classList.remove('hidden'); $('btn-quali-go').classList.remove('hidden'); $('btn-quali-done').classList.add('hidden');
    $('btn-quali-go').firstChild.textContent = 'WATCH QUALIFYING'; $('btn-quali-sim').textContent = 'SIMULATE QUALIFYING';
    $('quali-info').textContent = `${W.track.def.name} · ${WX_LABEL[settings.weather] || 'Dry'}, ${settings.time === 'night' ? 'night' : 'day'}. You run ${settings.tpTeam}: practice first - set the cars up - then qualifying, two timed laps each, the best counts. Watch it on the feed, or simulate it.${tpSetupLine()}`;
    $('quali-results').innerHTML = ''; $('quali-panel').classList.remove('hidden');
  } else if (settings.grid === 'quali' && wk.player) {
    $('btn-quali-go').firstChild.textContent = 'QUALIFY'; $('btn-quali-sim').textContent = 'SIMULATE QUALIFYING';   // (the team principal's weekend names it WATCH; a sprint's shoot-out its own)
    $('btn-practice').classList.remove('hidden'); $('btn-practice').textContent = 'FREE PRACTICE'; $('btn-quali-sim').classList.remove('hidden');
    const cond = `${WX_LABEL[settings.weather] || 'Dry'}${wk.career ? ' forecast' : ''}, ${settings.time === 'night' ? 'night' : 'day'}`;
    $('quali-info').textContent = `Round ${wk.round}/${wk.rounds} · ${W.track.def.name} · ${cond}. Qualifying: the whole field is out with you on flying laps, two timed laps each, the best counts. You start on a straight. When your laps are done, watch the rest (Tab: next car, Enter: ×6) or press F to simulate it. Expected pace: ${fmtTime(estimatePace())}`;
    if (wk.career?.objectives?.length) $('quali-info').textContent += ` · Sponsor targets this weekend: ${wk.career.objectives.map((ob) => `${ob.text} ($${ob.reward}M)`).join('; ')}.`;
    $('quali-results').innerHTML = ''; $('btn-quali-go').classList.remove('hidden'); $('btn-quali-done').classList.add('hidden');
    $('quali-panel').classList.remove('hidden');
  } else {
    const others = wk.cars.filter((c) => c !== wk.player).sort((a, b) => (b.perf + b.rating * 0.02) - (a.perf + a.rating * 0.02));
    const slot = Math.min(settings.slot, wk.cars.length); if (wk.player) others.splice(slot - 1, 0, wk.player); wk.gridOrder = others;
    runRace();
  }
}
function estimatePace() { let t = 0; for (let i = 0; i < W.track.n; i++) t += W.track.ds / Math.max(8, W.profile[i]); return t * 1.02; }

function makeDirector(mode, cars, player, extra = {}) {
  if (TH.on) theatreClose(); if (mode === 'race') S.tape = null;   // (a new race: the last one's tape is let go)
  const wk = S.weekend;
  // (the title screen's ambient cars: any frame between two sessions with no director - the results, the build-up, a
  //  career's next session - made them again, and a session started any way but the menu's START left them standing
  //  frozen where they had been placed: the "ghost cars" at the same spots every race. Never two fields at once)
  // (and the last session's car models, if it was not ended first: one model per car of THIS session)
  clearAmbient();
  for (const m of S.meshes.values()) { scene.remove(m.group); m.dispose(); } S.meshes.clear();
  for (const o of [...scene.children]) if (o.userData?.isCar) scene.remove(o);
  // (stood down: no player - the camera and the dash follow your team's stand-in, and the race can be fast-forwarded)
  S.cars = cars; S.player = player || extra.spectate || null; S.spectating = !player && !!extra.spectate; S.ff = false; S.contacts = new Map(); spawnMeshes(cars);
  endCrash(); if (player) player.crashLog = [];   // (the crash director listens to the player's car)
  engineer.reset();
  S.director = new RaceDirector({
    timeOfDay: W.time, fireSources: () => fire.emitters,   // (for the race's tape: day or night, and what burns and smokes on the cars - the fire's to say)
    track: W.track, line: W.line, profile: W.profile, pit: W.pit, obstacles: W.obstacles, cars, player, hud, audio, engineer: mode === 'race' ? engineer : null,
    settings: { mode, practice: !!extra.practice, sprint: mode === 'race' && !!(wk.sprint && !wk.sprint.done), lapsTotal: wk.lapsTotal, aggression: settings.aggr, skill: skillOf(settings.diff), wetness: wk.wet, weather: wk.wx || null, weatherFixed: !!settings.weatherFixed, gridOrder: extra.gridOrder, stewards: settings.stewards, safetyCar: settings.sc !== 'off', failures: settings.fail !== 'off', flashbacks: settings.fb, champNext: wk.mode === 'champ' && wk.round < wk.rounds },
    onFinish: extra.onFinish, onPitDone: (c) => S.meshes.get(c)?.setCompound(c.tyres.compound),
    onContact: (a, b, v) => noteContact(a, b, v), onPlayerDone: (c) => watchSession(c),
    onRedFlag: () => { debris.clear(); fire.clear(); chunks.clear(); },
  });
  // (a rival pit wall's move against you - race/RivalWall.js - said by your engineer, or on the pit wall's radio)
  S.director.onRivalMove = (text, kind, c, T) => { if (TP.on && TP.wall) TP.wall.radio('Strategy', text); else if (T.isPlayer && !S.spectating) engineer.say(text, 2); };
  hud.initMinimap(W.track, W.pit); hud.wx = S.director.weather || null; hud.show(); camCtl.mode = 'tcam'; spray.clear();   // every session starts on the broadcast T-cam
  if (player && W.pitBoxes) W.pitBoxes.setPlayer(player.boxIdx ?? 0, player.name);   // your garage: cyan box + marker
  if (S.spectating && wk?.mode !== 'tp') hud.msg(`${wk?.career?.noSeat ? 'NO SEAT THIS WEEKEND' : 'STOOD DOWN'} · WATCHING ${S.player.name.toUpperCase()}\nEnter: fast-forward · Tab: next car`, 'warn', 6);
  else if (player?.standInFor) hud.msg(standInBanner(player), 'warn', 6);   // (your driver hurt, or banned: you race their stand-in)
  ensureRacingLine(); RL.group.visible = wk?.mode === 'tp' ? false : RL.on;   // (the broadcast has no racing line painted on its road unless you ask for it: L - tpStart)
  S.crews?.dispose(); S.crews = W.pit ? new PitCrews(scene, 5, S.meshes, W.time === 'night') : null; if (S.crews) S.crews.onGun = (x, z, dur) => audio.gun(x, z, dur);   // (the wheel guns heard)   // (the crews: a whole stop, choreographed - world/PitCrew.js)
  S.fireworks?.dispose(); S.fireworks = W.def.id === 'lasvegas' && mode === 'race' ? new Fireworks(scene) : null;   // (the Strip's fireworks for the winner)
  S.flags?.dispose(); S.flags = new Marshals(scene, W.track, W.pit);       // (the marshal posts' flags: an incident, blue flags, the chequered flag)
  floodlitAll(scene); precompile();
}

/**
 * The banner when you race a stand-in: why your driver is out - a one-race ban (twelve penalty points) or an injury -
 * and, on the grid before the race, the stand-in's form (career/Morale.js FORM label)
 */
function standInBanner(p, form = null) {
  const ban = p.outWhy === 'ban';
  return `${ban ? 'SUSPENDED' : 'STANDING IN'} · YOU DRIVE AS ${p.name.toUpperCase()}\n${p.standInFor} ${ban ? `serves a one-race ban (${LICENCE_MAX} penalty points)` : 'is out injured'}${form ? ` · FORM: ${form}` : ''}`;
}
// how the engineer puts a rival's form on the radio (career/Morale.js FORM labels; STEADY is not worth a word)
const FORM_SAY = { FLYING: (n) => `${n}'s flying`, CONFIDENT: (n) => `${n} is braking late, full of confidence`, FOCUSED: (n) => `${n} looks switched on`, SHARP: (n) => `${n}'s racecraft is sharp at the moment`,
  COOL: (n) => `${n} is ice cool`, SHAKY: (n) => `${n} is shaky this weekend`, TENSE: (n) => `${n} looks tense`, DISTRACTED: (n) => `${n} seems distracted`, HESITANT: (n) => `${n} has been hesitant in the fights` };
const FORM_LOW = new Set(['SHAKY', 'TENSE', 'DISTRACTED', 'HESITANT']);
/**
 * Lights out next (the build-up over): your form - on the stand-in banner, or the engineer's word about your state of
 * mind (a career) - and the two rivals nearest you on the grid who are not themselves this weekend
 * ("Norris is shaky this weekend; Piastri's flying.")
 */
function formBriefing() {
  const d = S.director, p = S.player, C = S.weekend?.career; if (!d || !p || S.spectating || d.mode !== 'race') return;
  if (p.standInFor) hud.msg(standInBanner(p, p.form?.label || null), 'warn', 6);
  engineer.time = d.time;   // (the radio's clock is the race's: nothing has ticked it since the last session)
  if (C && !p.standInFor) { const rec = C.drivers?.[p.careerId]; if (rec) engineer.say(moraleLine(moodOf(rec)), 1); }
  const order = d.positions?.length ? d.positions : S.cars, k = order.indexOf(p);
  if (k < 0) return;
  const near = order.filter((c) => c !== p && !c.retired && c.form?.label && FORM_SAY[c.form.label]).sort((a, b) => Math.abs(order.indexOf(a) - k) - Math.abs(order.indexOf(b) - k)).slice(0, 2);
  if (!near.length) return;
  const said = near.map((c) => FORM_SAY[c.form.label](c.name.split(' ').pop())), one = near.length === 1 ? (FORM_LOW.has(near[0].form.label) ? ' Put him under pressure early.' : ' Pick your battles with him.') : '';
  engineer.say(`${said.join('; ')}.${one}`, 1, 2);
}
/**
 * Compile every shader the session can need now, not the first time each thing comes into view (a first fire, a
 * wreck's debris, a far LOD level, a car's lights at night: each a stall of up to a second mid-race on a slow GPU).
 * Hidden objects are shown for the compile only.
 */
function precompile() {
  const hidden = []; scene.traverse((o) => { if (!o.visible && !o.isLight) { hidden.push(o); o.visible = true; } });
  const warm = prewarmParts(); scene.add(warm);   // (the materials a car only shows once it is hurt: a tyre coming apart)
  try {
    renderer.compile(scene, camera);
    // the crash camera's screen (renderFrame: a composer - every material drawn into its own target, untoned and linear,
    // is a second program): made and compiled at the first crash, it held the game up a second just as the car went
    // over; compiled now, and its blur and output passes drawn once
    const C = ensureCrashComposer(), prev = renderer.getRenderTarget();
    renderer.setRenderTarget(C.readBuffer); renderer.compile(scene, camera); renderer.setRenderTarget(prev);
    crashPass.uniforms.uBlur.value = 0; crashPass.uniforms.uSat.value = 1; C.render();
  } catch (e) { console.warn('precompile', e); }
  scene.remove(warm);
  for (const o of hidden) o.visible = false;
  // (the car model's textures on the GPU now, not the first time a car comes close)
  for (const t of Object.values(carModel()?.tex || {})) renderer.initTexture(t);
}

/**
 * Free practice (optional, before qualifying): the whole field out on its own laps for up to 25 minutes, no limit on
 * yours; END PRACTICE (Esc) whenever you like. Then back to the qualifying choice, on fresh cars.
 */
function runPractice() {
  const wk = S.weekend, wet = wk.wet;
  for (const c of wk.cars) if (!c.isPlayer) c.fitTyres(wet > 0.5 ? 'WET' : wet > 0.2 ? 'INTER' : Math.random() < 0.5 ? 'SOFT' : 'MEDIUM');
  makeDirector('quali', wk.cars, wk.player, { practice: true,
    onFinish: () => {
      // (your time at the wheel in practice, for the career's stats book - career/Stats.js; the director is still up)
      if (wk.career) Stats.statsSession(wk.career, S.director, 'practice', W.def.id);
      const all = wk.cars.filter((c) => isFinite(c.bestLap)).sort((a, b) => a.bestLap - b.bestLap);
      wk.cars = buildField(wk.lapsTotal); wk.player = wk.cars.find((c) => c.isPlayer) || null; wk.practiced = true;
      let html = '<table class="res"><tr><th>#</th><th>Driver</th><th>Best lap</th><th>Gap</th></tr>';
      all.slice(0, 22).forEach((c, i) => { html += `<tr class="${c.isPlayer ? 'me' : ''}"><td>${i + 1}</td><td><span class="sw" style="background:${c.color}"></span>${c.name}</td><td>${fmtTime(c.bestLap)}</td><td>${i ? '+' + (c.bestLap - all[0].bestLap).toFixed(3) : ''}</td></tr>`; });
      endSession();
      $('quali-results').innerHTML = all.length ? html + '</table>' : '';
      $('quali-info').textContent = `Practice is over${all.some((c) => c.isPlayer) ? ` · you were P${all.findIndex((c) => c.isPlayer) + 1}` : ''}. Qualifying next: drive it, or simulate it.`;
      $('btn-practice').classList.add('hidden'); $('btn-quali-go').classList.remove('hidden'); $('btn-quali-sim').classList.remove('hidden'); $('btn-quali-done').classList.add('hidden');
      $('quali-panel').classList.remove('hidden');
    },
  });
}
function runQuali() {
  const wk = S.weekend, wet = wk.wet;
  for (const c of wk.cars) if (!c.isPlayer) c.fitTyres(wet > 0.5 ? 'WET' : wet > 0.2 ? 'INTER' : 'SOFT');   // (qualifying: the softest the weather allows)
  makeDirector('quali', wk.cars, wk.player, {
    onFinish: () => {
      const all = wk.cars.map((c) => ({ car: c, time: c.bestLap })).sort((a, b) => a.time - b.time);
      const pt = wk.player.bestLap, names = all.map((e) => e.car.name);
      if (wk.career && !wk.shootout) {
        wk.qTrophies = wk.career.recordQuali(all.map((e) => e.car.careerId));   // (poles, the head-to-head, the qualifying objective)
        // (your time at the wheel and your best lap driven, for the stats book - career/Stats.js; saved with the grid below)
        Stats.statsSession(wk.career, S.director, 'quali', W.def.id);
        // (kept with the career: leave now, and RACE goes straight to this grid)
        const C = wk.career; C.savedGrid = { season: C.season, round: C.round, ids: all.map((e) => e.car.careerId), times: all.map((e) => (isFinite(e.time) ? +e.time.toFixed(3) : null)) }; C.save();
      }
      // the race: fresh cars (nothing of qualifying carried over), lined up as they qualified
      wk.cars = buildField(wk.lapsTotal); wk.player = wk.cars.find((c) => c.isPlayer) || null;
      wk.gridOrder = names.map((n) => wk.cars.find((c) => c.name === n)).filter(Boolean);
      for (const c of wk.cars) if (!wk.gridOrder.includes(c)) wk.gridOrder.push(c);
      (S.director?.simAll ? (car, title, then) => then() : startFinale)(all[0].car, wk.shootout ? 'SPRINT POLE' : 'POLE POSITION', () => {
        let html = '<table class="res"><tr><th>#</th><th>Driver</th><th>Time</th><th>Gap</th></tr>';
        all.forEach((e, i) => { html += `<tr class="${e.car.isPlayer ? 'me' : ''}"><td>${i + 1}</td><td><span class="sw" style="background:${e.car.color}"></span>${e.car.name}</td><td>${fmtTime(e.time)}</td><td>${i === 0 ? '' : isFinite(e.time) ? '+' + (e.time - all[0].time).toFixed(3) : 'no time'}</td></tr>`; });
        $('quali-results').innerHTML = html + '</table>';
        const qTxt = isFinite(pt) ? `You qualified P${all.findIndex((e) => e.car.isPlayer) + 1}` : 'No time set · you start from the back';
        if (!shootoutDone(all, qTxt.replace('You qualified', 'you start the sprint').replace('you start from the back', 'from the back'))) $('quali-info').textContent = qTxt;
        $('btn-quali-go').classList.add('hidden'); $('btn-practice').classList.add('hidden'); $('btn-quali-sim').classList.add('hidden'); $('btn-quali-done').classList.remove('hidden'); $('quali-panel').classList.remove('hidden');
        endSession();
      });
    },
  });
}

/**
 * Before the race: the strategy (ui/Strategy.js) - the plans for this race distance, its tyres and its pit lane; the
 * one you pick sets your starting tyre and the stops the engineer will call (strategyCalls). Then the race.
 */
function runRace() {
  const wk = S.weekend, p = wk.player;
  if (wk.mode === 'tp' && !S.noStrategy) return tpStrategy();   // (the team principal: a plan for each of the two cars)
  if (!p || S.noStrategy) { S.noStrategy = false; return beginRace(); }
  if (S.choosing) return; S.choosing = true;   // (one strategy screen: a second press of the button opens no second one)
  $('quali-panel').classList.add('hidden');
  const P = W.pit, pace = estimatePace(), L = W.track.length;
  const pitLoss = pitLossAt(W.track.def?.id, P, L, pace);
  const gi = wk.gridOrder ? wk.gridOrder.indexOf(p) + 1 : 0;
  showStrategy({ laps: wk.lapsTotal, rule: wk.lapsTotal >= 8 && !(wk.sprint && !wk.sprint.done), trackName: W.track.def.name, trackLength: L, pace, pitLoss, wet: wk.wet, forecast: forecastLine(wk, pace), night: W.time === 'night', field: wk.cars.filter((c) => c !== p).map((c) => c.tyres.compound), gridPos: gi > 0 ? gi : null,
    onDone: (plan) => {
      S.choosing = false;
      if (plan) { p.fitTyres(plan.stints[0].compound); p.strategy = { name: plan.name, label: plan.label, stints: plan.stints.map((s) => ({ ...s })), laps: plan.laps }; }
      beginRace();
    } });
}
/**
 * Your strategy in the race: a lap before each planned stop the engineer warns you; on the lap, it's box this lap -
 * the stop requested with the plan's next tyre already chosen (P stays out). Stopping early moves the plan on.
 */
function strategyCalls(d, p) {
  const st = p.strategy; if (!st || d.mode !== 'race' || !d.world.racing || p.autopilot || p.retired || p.finished) return;
  const k = Math.min(p.pitStops, st.stints.length - 1); if (k >= st.stints.length - 1) return;
  const cur = st.stints[k], next = st.stints[k + 1], lapNow = p.lap + 1, nm = next.compound.toLowerCase();
  if (lapNow === cur.end - 1 && st.warned !== k) { st.warned = k; engineer.say(`Plan ${st.name} is on. Box next lap for ${nm}s.`, 2); }
  // (your pit wall gets it wrong now and then too - race/Calls.js FAULT_P, by the team's tier: the call a lap late)
  if (lapNow >= cur.end && st.called !== k && st.rolled !== k) { st.rolled = k; if (d.lapsTotal - p.lap >= 3 && Math.random() < (FAULT_P[p.tier] ?? FAULT_P[2])) { st.late = lapNow; d.calls?.fault(p, 'late'); } }
  if (st.late === lapNow) return;
  if (lapNow >= cur.end && st.called !== k && !p.pitRequested && !p.pitLane && !p.inPit) {
    st.called = k; p.pitPlan = { compound: next.compound, repair: (p.dmg.fwL > 0.3 || p.dmg.fwR > 0.3) ? 'wing' : 'none' }; d.requestPit(p);
    hud.msg(`BOX THIS LAP · ${next.compound}\nP TO STAY OUT`, 'warn', 4);
    engineer.say(`Box this lap, box this lap. ${nm.charAt(0).toUpperCase() + nm.slice(1)}s.`, 3);
  }
}
/** the sprint's flag: its points (career/Sprint.js), the drivers rated, its sheet; NEXT: qualifying and the Grand Prix */
function sprintFinish(rows) {
  const wk = S.weekend, C = wk.career || wk.mgr; wk.sprint.done = true;
  rows.forEach((r) => { r.pts = r.car.retired ? 0 : (SPRINT_PTS[r.pos - 1] || 0); wk.points.set(r.name, { name: r.name, color: r.color, points: (wk.points.get(r.name)?.points || 0) + r.pts, me: r.me }); });
  try { const mk = rateRace(rows); for (const r of rows) { const m = mk.get(r.car); if (m) { r.rtg = m.score; r.rtgWhy = m.why; } } } catch (e) { /* unrated */ }
  if (wk.mode === 'tp') { for (const r of rows) r.me = r.car.team === settings.tpTeam; tpStop(); }
  try { if (C) applySprint(C, rows); } catch (e) { console.warn('[sprint]', e); }
  input.enabled = false; const me = rows.filter((r) => r.me);
  hud.results(`ROUND ${(wk.career || wk.mgr)?.round ?? wk.round}/${(wk.career || wk.mgr)?.rounds ?? wk.rounds} · SPRINT${me.length ? ` · ${me.map((r) => (r.car.retired ? 'DNF' : `P${r.pos}`)).join(' & ')}` : ''}`, rows, null);
  $('btn-next').firstChild.textContent = 'QUALIFYING'; wk.afterSprint = true;
}
function beginRace() {
  const wk = S.weekend;
  if (wk.mode === 'tp') wk.spectate = tpCars(wk.cars)[0] || null;   // (the team principal's race: the feed opens on your car)
  makeDirector('race', wk.cars, wk.player, {
    gridOrder: wk.gridOrder, spectate: wk.spectate,
    onFinish: (rows0) => stewardsAfter(rows0, (rows) => {
      if (wk.sprint && !wk.sprint.done) { sprintFinish(rows); return; }   // (the sprint: its points, its sheet - then qualifying)
      // a race stopped by an accident and not resumed: points by how much of it was run (the FIA's scale for a shortened
      // race - none under two laps; 6-4-3-2-1 to a quarter; to half; to three-quarters; full beyond)
      const led = Math.max(0, ...rows.map((r) => r.car.lap)), frac = led / Math.max(1, wk.lapsTotal);
      const short = NEWS.abandoned || NEWS.cancelled;
      const table = !short || frac > 0.75 ? POINTS : led < 2 ? [] : frac <= 0.25 ? [6, 4, 3, 2, 1] : frac <= 0.5 ? [13, 10, 8, 6, 5, 4, 3, 2, 1] : [19, 14, 12, 9, 8, 6, 5, 3, 2, 1];
      wk.pointsNote = short ? (table === POINTS ? 'full points' : !table.length ? 'no points: under two laps run' : 'reduced points') : null;
      rows.forEach((r) => { r.pts = r.car.retired ? 0 : (table[r.pos - 1] || 0); wk.points.set(r.name, { name: r.name, color: r.color, points: (wk.points.get(r.name)?.points || 0) + r.pts, me: r.me }); });
      // (every driver rated, 1-10: the sheet's RTG column, the reasons on it - race/Ratings.js; the careers move each one's OVR by it)
      try { const mk = rateRace(rows); for (const r of rows) { const m = mk.get(r.car); if (m) { r.rtg = m.score; r.rtgWhy = m.why; } } } catch (e) { console.warn('[ratings]', e); }
      const champ = wk.mode === 'champ' ? [...wk.points.values()].sort((a, b) => b.points - a.points) : null;
      const me = rows.find((r) => r.me);
      const facts = NEWS.cancelled ? null : raceFacts(S.director, rows);   // (Driver of the Day and the race in numbers; not for a race stopped by a death - first: the career wants the fans' vote)
      wk.banNote = null;
      if (wk.mode === 'tp') { for (const r of rows) r.me = r.car.team === settings.tpTeam; tpStop(); }   // (your team's two rows marked; no licence for the pit wall)
      // (the scene the race left at the track - storyTrackScene, played at the podium: made ready while the results are read)
      setTimeout(() => { try { const t = wk.mgr?.story?.track; if (t?.scene) prepareScene(t.scene, t.ctx); } catch (e) { /* played from scratch */ } }, 600);
      if (wk.mgr && !NEWS.cancelled) { try { wk.mgrRep = wk.mgr.applyRace(rows, W.def.id, { push: Object.fromEntries(rows.filter((r) => r.car.mgr?.modes?.fuel === 'push').map((r) => [r.car.careerId, true])), live: storyTakeLive(wk.mgr) }); } catch (e) { console.error('[manager] the race into the season', e); } }   // (the team principal's career: points, money, the factories, the board)
      if (wk.career) {
        // (the career: points, starts, money, development, Paddock Rapport, morale, the press, the licence, the next round
        //  - and the interview after)
        const C = wk.career, pc = me?.car, crashed = (c) => !!c && (c.injured || (c.retired && /accident/i.test(c.retireReason || '')));
        const contacts = [...(S.contacts || new Map()).entries()].filter(([o]) => o.careerId).map(([o, k]) => ({ id: o.careerId, sev: k.sev, crash: crashed(o) || (crashed(pc) && k.sev >= 0.5) }));
        const up = C.team.lastNew, upgrade = up && up.round === C.round - 1 ? upgradeName(up.id, up.level) : null;
        // (a race that hurt someone, or was stopped, or the grid's memorial weekend for a life lost - read while C.round is
        //  still this race, as applyRace and the loader read it: grave - nothing from the press, no story off the track; A1)
        const memorial = !!C._lostNow?.(), bw = wk.brawl;
        // (fought: the driver you squared up to on the grid - a real scuffle, not a shove you walked away from - over
        //  anyone you only touched on track; Career keeps it for a live round only)
        // (the strategy stories - race/Calls.js - for the paddock news, the press and the interview: plain data, no cars)
        const strategy = (facts?.strat || []).slice(0, 4).map((x) => ({ kind: x.kind, good: x.good, text: x.text, mine: x.mine, team: x.team, did: x.car.careerId || null, pos: x.pos, n: x.n ?? null, rival: x.rival?.careerId || null, comp: x.comp || null }));
        const orders = (facts?.orders || []).slice(0, 4).map((x) => ({ kind: x.kind, sub: orderSub(x), good: x.good, text: x.text, mine: x.mine, team: x.team, did: x.actor.careerId || null, other: x.other.careerId || null, contra: !!x.contra, dirty: !!x.dirty, n: x.n ?? null }));
        const extra = { strategy, orders, dotd: !!facts?.dotd?.[0]?.me, overtakes: pc?.overtakes || 0, grave: !!(NEWS.abandoned || NEWS.cancelled || S.cars.some((c) => c.injured) || memorial), hurtIds: S.cars.filter((c) => c.injured && c.careerId).map((c) => c.careerId),
          fought: bw && !bw.aborted && !bw.walkedAway ? bw.did || bw.id || null : null,
          // (the race in numbers for the stats book - career/Stats.js: laps, laps led, distance, time at the wheel, the grid)
          stats: Stats.raceStatsOf(S.director, rows, { len: W.track.length, crashG: CRASH_G }),
          // (your car touched the Wall of Champions today - Montreal's last chicane: the season remembers it)
          woc: !!pc?.wocKiss && !pc.standInFor };
        // (who of yours was here this weekend, as the race leaves it - asked about in the pen; before the round moves on)
        let seen = []; if (!extra.grave) try { seen = Celebs.seeingAtRace(C); } catch (e) { console.warn('[career] celebs', e); }
        C.applyRace(rows, W.def.id, contacts, table, extra);
        wk.interview = C.me?.alive && pc && !pc.injured && !pc.standInFor ? interviewCtx(C, rows, contacts, upgrade, { grave: extra.grave, seen, strat: strategy.find((x) => x.mine) || null, orders: orders.find((x) => x.mine && x.sub) || null }) : null;   // (standing in: the stand-in's media pen, not yours)   // (hurt: in the medical centre, not the media pen)
        wk.incident = S.cars.some((c) => c.injured);   // (the interview after it: under the strings)
        try { wk.cine = careerScene(C, rows, me, !!extra.grave); } catch (e) { wk.cine = null; console.warn('[career] scene', e); }
        if (wk.cine) setTimeout(() => { try { prepareScene(wk.cine.scene, wk.cine.ctx); } catch (e) { /* played from scratch */ } }, 400);   // (made ready while the results are read)   // (the scene this race earned, if any)
      } else if (wk.mode !== 'tp') {
        rememberResult(rows, me);   // (for the loading screen's news)
        // (your licence, a quick race's: the stewards' points from this race - none for one you sat out on a ban - then
        //  the race counts: points age, a ban served comes off)
        const pcar = me?.car;
        if (pcar && pcar.outWhy !== 'ban') for (const e of pcar.ppLog || me.ppLog || []) { try { if (quickAddPoints(e.pts, e.reason, W.def.id).banned) wk.banNote = `NEXT RACE: SUSPENDED (${LICENCE_MAX} PENALTY POINTS)`; } catch (err) { console.warn('[licence]', err); } }
        try { quickRaceDone(); } catch (err) { console.warn('[licence]', err); }
      }
      if (S.hosp) { hospRaceDone(rows); return; }   // (the race on the hospital's TV: back to the room - ui/Hospital.js)
      input.enabled = false;
      const winner = rows.find((r) => !r.car.retired) || rows[0];
      const results = () => {
        hud.results(`${wk.mode === 'champ' ? `ROUND ${wk.round}/${wk.rounds} · ` : ''}${NEWS.cancelled ? 'RACE CANCELLED' : NEWS.abandoned ? 'RACE ABANDONED' : 'RACE RESULT'}${wk.pointsNote ? ` (${wk.pointsNote})` : ''} · ${wk.mode === 'tp' ? `${settings.tpTeam}: ${rows.filter((r) => r.me).map((r) => `P${r.pos}`).join(' & ')}` : me ? `P${me.pos}` : ''}${me && me.penalties ? ` (+${me.penalties}s penalties)` : ''}${wk.banNote ? ` · ${wk.banNote}` : ''}`, rows, champ, facts);
        $('btn-next').firstChild.textContent = wk.career ? 'CAREER' : wk.mgr ? 'TEAM HQ' : wk.mode === 'champ' && wk.round < wk.rounds ? 'NEXT ROUND' : 'MAIN MENU';
        $('btn-menu').textContent = wk.career ? 'CAREER MENU' : 'MAIN MENU';
        if (wk.mode === 'tp') { try { radioReplays(TP.log, { color: TEAMS.find((t) => t.name === settings.tpTeam)?.color, audio }); } catch (e) { /* no replays */ } }   // (the radio's moments again, over the results)
      };
      if (NEWS.abandoned) { NEWS.results = results; return; }   // (abandoned after an accident: the news and the memorial first)
      // the podium, for a race run to the flag: the top three on the steps, the champagne - then the results
      const top = rows.filter((r) => !r.car.retired && r.car.finished).slice(0, 3).map((r) => ({ name: r.car.name, team: r.car.team, color: r.car.color, color2: r.car.color2, number: r.car.number }));
      // (a driver's career: the garage through the night after your crash comes after the podium, before the results)
      const results1 = () => { const sc = wk.cine && wk.cine.after ? wk.cine : null; if (sc) { wk.cine = null; playScene(sc.scene, sc.ctx, { audio }).then(results, results); } else results(); };
      const podium0 = () => (top.length >= 3 ? showPodium(top, { track: W.track.def.name.replace(/ (Strip )?Circuit$/, ''), night: W.time === 'night', audio }, results1) : results1());
      // (the team principal's career: what the race earned at the track - the pit wall as the flag fell, the cool-down
      //  room - before the podium; at most one, and often none: career/ManagerStory.js)
      const podium = () => { let ts = null; try { ts = wk.mgr && !NEWS.cancelled ? storyTrackScene(wk.mgr) : null; } catch (e) { ts = null; } if (!ts && wk.cine && !wk.cine.after) { ts = wk.cine; wk.cine = null; } if (ts) playScene(ts.scene, { ...ts.ctx, night: W.time === 'night' }, { audio }).then(podium0, podium0); else podium0(); };
      // (the team principal's race: the moments kept, played once more before the winner's lap of honour)
      // (a race simulated to the flag: no lap of honour on the Sphere - nobody watched him win it)
      const lap = S.director?.simmed ? podium : () => startFinale(winner.car, 'RACE WINNER', podium);
      if (wk.mode === 'tp') tpHighlights(lap); else lap();
    }),
  });
  if (wk.mode === 'tp' && S.director) { tpStart(); if (!S.skipIntro) tpFormStart(); }   // (the formation lap before the lights: tpFormStart - Space skips it)
  if (S.director && !S.spectating) {
    if (S.skipIntro || (settings.intro === 'skip' && !S.weekend?.career)) { input.enabled = true; hud.show(); camCtl.mode = 'tcam'; if (S.player) for (let i = 0; i < 30; i++) camCtl.update(S.player, 1 / 30, W.track); }   // (straight to the grid and the lights)
    else startPreRace();   // (the build-up first: the race waits on the grid)
  }
}

/**
 * The race in numbers, for the results: Driver of the Day (the fans' vote - drives through the field, overtakes, a
 * car punching above its weight, the win, the fastest lap - with the luck of a vote), the fastest lap, the biggest
 * climber, the most overtakes, the stops, the neutralisations and who did not finish.
 */
function raceFacts(d, rows) {
  if (!d || d.mode !== 'race') return null;
  const fin = rows.filter((r) => !r.car.retired), fl = rows.filter((r) => isFinite(r.car.bestLap)).sort((a, b) => a.car.bestLap - b.car.bestLap)[0];
  const gain = (r) => (r.car.gridPos || r.pos) - r.pos;
  const score = (r) => (r.car.retired ? -6 : 0) + 2.2 * gain(r) + 1.4 * (r.car.overtakes || 0) + 7 * (1 - (r.car.rating ?? 0.9)) * Math.max(0, 12 - r.pos) / 6 + (r.pos === 1 ? 5 : r.pos <= 3 ? 2 : 0) + (r === fl ? 2 : 0) + (r.rtg != null ? (r.rtg - 6.3) * 1.6 : 0) + Math.random() * 3;   // (rtg: the mark, race/Ratings.js - the fans see what the ratings see)
  const ranked = rows.map((r) => ({ r, s: score(r) })).sort((a, b) => b.s - a.s).slice(0, 5);
  for (const r of rows) r.car.dotd = false; if (ranked[0]) ranked[0].r.car.dotd = true;   // (the vote's winner: the careers count it - career/Marks.js)
  const w = ranked.map((x) => Math.exp((x.s - ranked[0].s) / 3)), W = w.reduce((a, b) => a + b, 0);
  const dotd = ranked.map((x, i) => ({ name: x.r.name, color: x.r.color, me: x.r.me, pct: Math.round(100 * w[i] / W), why: gain(x.r) > 2 ? `P${x.r.car.gridPos} to P${x.r.pos}` : x.r.pos === 1 ? 'the win' : (x.r.car.overtakes || 0) >= 3 ? `${x.r.car.overtakes} overtakes` : `P${x.r.pos}` }));
  const climber = [...fin].sort((a, b) => gain(b) - gain(a))[0], passer = [...rows].sort((a, b) => (b.car.overtakes || 0) - (a.car.overtakes || 0))[0];
  const flLap = fl ? fl.car.lapTimes.indexOf(fl.car.bestLap) + 1 : 0;
  const out = [];
  if (fl) out.push(['FASTEST LAP', `${fl.name.split(' ').pop()} · ${fmtTime(fl.car.bestLap)}${flLap ? ` · lap ${flLap}` : ''}`, fl.color]);
  if (climber && gain(climber) > 0) out.push(['BIGGEST CLIMBER', `${climber.name.split(' ').pop()} · P${climber.car.gridPos} → P${climber.pos} (+${gain(climber)})`, climber.color]);
  if (passer && passer.car.overtakes) out.push(['MOST OVERTAKES', `${passer.name.split(' ').pop()} · ${passer.car.overtakes}`, passer.color]);
  const total = rows.reduce((a, r) => a + (r.car.overtakes || 0), 0), stops = rows.reduce((a, r) => a + r.stops, 0);
  out.push(['ON-TRACK OVERTAKES', String(total)], ['PIT STOPS', String(stops)]);
  // the crew's award: the quickest clean stop (no penalty served, no wing changed), stationary time
  const fs = (d.stops || []).filter((s) => s.clean).sort((a, b) => a.t - b.t)[0];
  if (fs) out.splice(out.length - 1, 0, ['FASTEST PIT STOP', `${fs.c.team} · ${fs.t.toFixed(2)}s (${fs.c.name.split(' ').pop()}, lap ${fs.lap})`, fs.c.color]);
  // the strategy story of the day (race/Calls.js: a gamble paid or backfired, a stop just before the safety car, an
  //  undercut, a pit wall's mistake) - and yours, if you have one and it is not the same
  let strat = []; try { strat = d.calls?.stories() || []; } catch (e) { console.warn('[strategy] stories', e); }
  const st0 = strat[0], stMe = strat.find((x) => x.mine);
  if (st0) out.push(['STRATEGY', st0.text, st0.car.color]);
  if (stMe && stMe !== st0) out.push(['YOUR STRATEGY', stMe.text, stMe.car.color]);
  // team orders (race/TeamOrders.js: an order obeyed, refused or ignored, a hold broken, a car held up, team-mates colliding)
  let ords = []; try { ords = d.orders?.stories() || []; } catch (e) { console.warn('[orders] stories', e); }
  const or0 = ords[0], orMe = ords.find((x) => x.mine);
  if (or0) out.push(['TEAM ORDERS', or0.text, or0.actor.color]);
  if (orMe && orMe !== or0) out.push(['YOUR TEAM', orMe.text, orMe.actor.color]);
  const n = d.sc?.count || { sc: 0, vsc: 0 }, red = d.sc?.redCount || 0;
  out.push(['NEUTRALISATIONS', [n.sc && `${n.sc} safety car${n.sc > 1 ? 's' : ''}`, n.vsc && `${n.vsc} VSC`, red && `${red} red flag${red > 1 ? 's' : ''}`].filter(Boolean).join(' · ') || 'none']);
  const dnf = rows.filter((r) => r.car.retired);
  out.push(['DID NOT FINISH', dnf.length ? dnf.map((r) => r.name.split(' ').pop()).join(', ') : 'everyone finished']);
  return { dotd, facts: out, strat, orders: ords };
}

// ---------------------------------------------------------------------------
// the rest of a session: once your run is over (your qualifying laps, the flag, out of the race) the session goes on
// with every other car on its real laps - watch it (Tab: the next car, Enter: x6) or simulate it to the end (F); the
// results are what the cars actually did, never a list of made-up times
// ---------------------------------------------------------------------------
/** contact between your car and another: the hardest one with each driver (closing speed m/s -> 0..1.5) */
function noteContact(a, b, v) {
  if (TP.on && v >= 5 && S.director?.mode === 'race' && S.director.world.racing && !a.isSC && !b.isSC && a.name && b.name) { TP.fx?.event({ text: `${surname(a.name)} and ${surname(b.name)} touch`, cars: [a, b], wait: 2.6 }, S.director); tpSay('touch', { a: surname(a.name), b: surname(b.name) }); try { TP.show?.noted(a, b, S.director); } catch (e) { /* not noted */ } }   // (the broadcast: an instant replay offered - ui/TVExtras.js)
  if (TP.on && S.weekend?.mgr && v >= 3 && a.careerId && b.careerId && S.director?.mode === 'race') {   // (the team principal's story: who touched whom - career/ManagerStory.js)
    const k = a.careerId < b.careerId ? `${a.careerId}|${b.careerId}` : `${b.careerId}|${a.careerId}`, t = S.director.time, M = TP.touch || (TP.touch = new Map());
    if (!(t - (M.get(k) ?? -99) < 12)) { M.set(k, t); let z = null; try { for (const ds of [0, 40, -40, 90, -90]) { z = W.track.inCornerZone(W.track.idxAtS(a.s + ds)); if (z?.turn != null) break; } } catch (e) { z = null; } storyLive(S.weekend.mgr, { kind: 'contact', a: a.careerId, b: b.careerId, sev: Math.min(1.5, v / 20), lap: Math.max(a.lap || 0, b.lap || 0) + 1, where: z?.turn != null ? `Turn ${z.turn}` : 'the straight' }); }
  }
  if (v < 1.5 || !S.contacts) return;   // (a brush)
  const o = a.isPlayer ? b : a, me = a.isPlayer ? a : b; if (o.isPlayer || me.autopilot) return;   // (not once the AI drives your car home)
  const k = S.contacts.get(o) || { sev: 0, n: 0 }; k.sev = Math.max(k.sev, Math.min(1.5, v / 20)); k.n++; k.t = S.director?.time ?? 0; S.contacts.set(o, k);
}
function watchSession(c) {
  const d = S.director; if (!d || d.done) return;
  // (the moment your car stopped being yours, and the laps you had driven by then: the stats book's time at the wheel - career/Stats.js)
  if (c?.isPlayer && c.handAt == null) { c.handAt = d.time; c.handLaps = (c.lapTimes || []).length; }
  if (NEWS.cancel?.hurt.includes(c)) return;   // (you were the one lost: the camera stays at the scene)
  endCrash(); S.spectating = true; S.ff = false;
  S.player = c.retired ? (d.positions.find((x) => !x.retired && x !== c) || c) : c;
  hud.msg(`${d.mode === 'quali' ? 'YOUR LAPS ARE DONE' : c.retired ? 'OUT OF THE RACE' : 'CHEQUERED FLAG'} · THE SESSION GOES ON\nTab: next car · Enter: ×6 · F: simulate to the end`, '', 6);
}
function watchNext() {
  const d = S.director, live = d.positions.filter((x) => !x.retired && !x.parked); if (!live.length) return;
  S.player = live[(live.indexOf(S.player) + 1) % live.length]; endCrash();
  hud.msg(`WATCHING ${S.player.name.toUpperCase()} · P${d.positions.indexOf(S.player) + 1}`, '', 1.6);
}
let simEl = null;
/** F: the rest of the session from the race model (RaceDirector.simulateRest) - a moment, not a fast-forward */
function simToEnd() {
  const d = S.director; if (!d || d.done || S.simming || NEWS.cancel) return;
  if (d.player && !d.player.autopilot) d.handOver();
  d.simmed = true; if ((d.time || 0) < 5) d.simAll = true;   // (simmed: the rest of it was; simAll: all of it - nobody watched: no lap of honour on the Sphere for it)
  S.simming = true; endCrash();
  if (!simEl) { simEl = document.createElement('div'); simEl.style.cssText = 'position:fixed;inset:0;z-index:48;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:10px;background:rgba(4,6,10,.72);color:#eef1f5;font:600 14px/1.4 "Segoe UI",Arial,sans-serif;letter-spacing:.2em;text-align:center;transition:opacity .3s'; document.body.appendChild(simEl); }
  simEl.innerHTML = `SIMULATING THE REST OF THE ${d.mode === 'quali' ? 'SESSION' : 'RACE'}<small style="color:#9aa4b2;letter-spacing:.1em">every car from where it is now</small>`;
  simEl.style.display = 'flex'; simEl.style.opacity = '1';
  setTimeout(() => {
    if (S.director === d && !d.done) d.simulateRest();
    S.simming = false; simEl.style.opacity = '0'; setTimeout(() => { simEl.style.display = 'none'; }, 300);
  }, 450);   // (a beat for the card to show)
}
// ---------------------------------------------------------------------------
// the team principal: a weekend run from the pit wall, the race watched as the broadcast shows it
// ---------------------------------------------------------------------------
/**
 * TP: on - a session of the team principal's weekend is running (settings.mode 'tp'); cars - your team's two; speed -
 * the race's pace (x1, x2, x4: that many steps of the race a frame); paused; cam - the camera kept to ('auto': the
 * director's choice); tv (camera/TVDirector.js), gfx (ui/TVGraphics.js), wall (ui/PitWall.js) made on first use.
 */
const TP = { on: false, cars: [], speed: 1, paused: false, cam: 'auto', tv: null, gfx: null, wall: null, seen: new Map(), orderSeen: 0, team: null };
/** the team you run (settings.tpTeam) and its two cars in this field */
function tpCars(cars) { return (cars || []).filter((c) => c.team === settings.tpTeam && !c.isSC).slice(0, 2); }
/** the team principal's controls, from the pit wall's buttons and the keys */
function tpAct(a, x, y, z) {
  const d = S.director; if (!d || !TP.on) return;
  const wall = TP.wall, sur = (c) => surname(c.name);
  if (a === 'mode') {
    // (TYRES / FUEL / ERS - ui/PitWall.js MODES)
    if (!MODES[y]?.[z]) return; x.mgr.modes[y] = z; tpModes(x);
    const L = MODES[y][z].label.toLowerCase(), W = { tyre: { aggr: 'push the tyres, every corner', light: 'look after the tyres a little', cons: 'conserve the tyres' }, fuel: { push: 'fuel mode push', save: 'save fuel', lico: 'lift and coast into every braking zone' }, ers: { harvest: 'harvest, no deployment', deploy: 'deploy on the straights', ovt: 'overtake mode, everything you have' } }[y]?.[z];
    wall.radio('Engineer', `${sur(x)}, ${W || `${y === 'tyre' ? 'tyres' : y === 'fuel' ? 'fuel' : 'ERS'} ${L}`}.`);
  }
  else if (a === 'ord') {
    // (RACECRAFT / CAR - race/TeamTactics.js ORDERS)
    const O = ORDERS[y]?.opts[z]; if (!O) return; x.mgr.orders[y] = z; tpModes(x);
    wall.radio('Engineer', `${sur(x)}: ${ORDERS[y].name.toLowerCase()} - ${O.label.toLowerCase()}.`);
  }
  else if (a === 'retire') {
    // (box to retire: called in now, whatever lap it is - at its box it is retired and pushed into the garage: RaceDirector.retireInBox)
    if (d.mode !== 'race' || x.retired || x.finished) return;
    x.boxRetire = true; x.mgr.holdLap = null; const plan = { compound: x.tyres.compound, repair: 'none' };
    x.pitPlan = plan; if (x.ai) { x.ai.pitPlan = plan; x.ai.pitReason = 'retire'; }
    if (!x.pitRequested && !x.pitLane && !x.inPit) d.requestPit(x, plan);
    wall.radio('You', `${sur(x)}, box this lap, box. We are retiring the car.`);
  } else if (a === 'unretire') {
    if (x.retired || !x.boxRetire) return; x.boxRetire = false;
    if (!x.pitLane && !x.inPit) { x.pitRequested = false; x.pitPlan = null; if (x.ai) { x.ai.pitPlan = null; x.ai.pitReason = null; } }
    wall.radio('You', `${sur(x)}, stay out, stay out. We race on.`);
  } else if (a === 'replan') {
    // (the rest of the race worked out again - race/TeamStrategy.js: the options offered one after another)
    if (d.mode !== 'race' || !d.world.racing || x.retired || x.finished) return;
    const pitLoss = d.world.pitLoss || pitLossAt(W.track.def?.id, W.pit, W.track.length, estimatePace());
    const opts = replan({ car: x, d, sets: tpSetsOf(x), pitLoss, mustStop: !!d.stopRule && x.pitStops === 0 && !x.usedRain && !d.weather?.everWet });
    if (!opts.length) { wall.radio('Strategy', `${sur(x)}: nothing to plan from here.`); return; }
    wall.radio('Strategy', `${sur(x)}: ${opts.map((p, i) => `${'ABC'[i]} ${p.label}${i ? ` (+${p.delta.toFixed(1)} s)` : ''}`).join(' · ')}.`);
    const offer = (i) => { const p = opts[i]; if (!p) return; x.mgr.alert = { text: `${p.name}: ${p.label}${i ? ` (+${p.delta.toFixed(1)} s)` : ' (quickest)'}`, yes: 'TAKE', no: opts[i + 1] ? 'NEXT' : 'KEEP',
      onYes: () => { x.mgr.plan = { name: p.name, label: p.label, stints: p.stints }; x.mgr.calls = 'plan'; x.mgr.manual = true; x.mgr.planCalled = null; x.mgr.warned = null; x.mgr.holdLap = null; const nx = p.stints[x.pitStops + 1]; if (nx) x.mgr.next = nx.compound; wall.radio('Strategy', `${sur(x)}: ${p.name} it is - ${p.label}.`); },
      onNo: () => offer(i + 1) }; };
    offer(0);
  }
  else if (a === 'alert') { const A = x.mgr.alert; x.mgr.alert = null; if (A) (y === 'yes' ? A.onYes : A.onNo)?.(); }
  else if (a === 'fuel') { if (x.fuel != null && x.mgr.preRace) { x.fuel = Math.max(x.mgr.perLap * 1, x.fuel + y * x.mgr.perLap); x.mgr.fuel0 = x.fuel; } }
  else if (a === 'strat') {
    // (who makes the calls: 'ai' the strategist; 'plan' the pre-race plan's stops (tpPlanCalls); 'you' nobody but you)
    const mode = y === true ? 'you' : y === false ? 'ai' : y; if (mode === 'plan' && !x.mgr.plan) return;
    x.mgr.calls = mode; x.mgr.manual = mode !== 'ai'; x.mgr.holdLap = null;
    wall.radio('Strategy', `${sur(x)}: ${mode === 'you' ? 'your calls from here. Nothing happens unless you box the car.' : mode === 'plan' ? `back on ${x.mgr.plan.name}: we box on its laps.` : 'the strategist makes the calls again.'}`);
  }
  else if (a === 'start') { if (!d.world.racing && !x.pitLane && setsLeft(tpSetsOf(x), y)) { x.fitTyres(y); x.tyres.temp = x.tyres.spec.start ?? 0.7; x.tyres.work = 0.45; S.meshes.get(x)?.setCompound(y); if (!(x.lap > 0) && !x.pitStops) { if (x.mgr.plan) x.mgr.plan.stints[0].compound = y; x.mgr.next = x.mgr.plan?.stints[1]?.compound || (y === 'SOFT' ? 'MEDIUM' : y === 'MEDIUM' ? 'HARD' : y); } } }
  else if (a === 'cmp') {
    // (BOX FOR: the tyre chosen on the wall is the tyre that goes on - whoever calls the lap. Under a red flag: the set
    //  the car restarts on. A stop already called - yours, the plan's or the strategist's: that stop, on this tyre.)
    if (x.retired || x.finished) return;
    if (d.mode === 'race' && !setsLeft(tpSetsOf(x), y)) { wall.radio('Pit wall', `No ${y.toLowerCase()}s left for ${sur(x)}. Choose another tyre.`); return; }
    if (d.sc?.phase === 'red' && !d.cancelled) { x.mgr.redTyre = y; wall.radio('You', `${sur(x)} restarts on ${y.toLowerCase()}s.`); return; }
    x.mgr.next = y; x.mgr.pick = true;
    const cur = x.pitPlan || x.ai?.pitPlan;
    if (x.pitRequested && !x.inPit && !x.dtCalled && cur && cur.compound !== y) { const plan = { ...cur, compound: y }; x.pitPlan = plan; if (x.ai) x.ai.pitPlan = plan; wall.radio('You', `${sur(x)}: ${y.toLowerCase()}s at this stop.`); }
  }
  else if (a === 'box') {
    if (x.retired || x.finished || x.inPit) return;
    // (a drive-through to serve: this call is for that - down the lane, no stop; the stop itself after it)
    if (x.driveThrough > 0 && !x.pitLane) { x.dtCalled = true; x.pitPlan = { compound: x.tyres.compound, repair: 'none' }; if (x.ai) { x.ai.pitPlan = x.pitPlan; x.ai.pitReason = 'penalty'; } if (!x.pitRequested) d.requestPit(x, x.pitPlan); x.mgr.holdLap = null; wall.radio('You', `${sur(x)}, serve the drive-through this lap. Pit lane, no stop.`); return; }
    // (a stop called on tyres with life in them, nothing broken, no rain: the driver asks - once)
    { const t = x.tyres, dm0 = x.dmg || {}, hurt = (dm0.fwL || 0) + (dm0.fwR || 0) > 0.3 || dm0.rw > 0.25 || dm0.susp > 0.4 || x.punct != null, wx = d.weather ? d.weather.tyreWet : 0, rain = (wx > 0.27) !== (t.compound === 'INTER' || t.compound === 'WET');
      if (d.world.racing && !z && t.wear < 0.2 && !hurt && !rain && !(d.sc && d.sc.phase !== 'green') && !x.mgr.byPlanCall && d.lapsTotal - x.lap > 2) {
        wall.radio(sur(x), 'Box? These tyres are fine. Are you sure?');
        x.mgr.alert = { text: `${sur(x)}: "These tyres are fine - are you sure?"`, yes: 'BOX', no: 'STAY', onYes: () => { tpPeople('override', x); tpAct('box', x, y, true); }, onNo: () => wall.radio('You', `${sur(x)}, stay out.`) };
        return;
      } }
    if (d.mode === 'race' && !setsLeft(tpSetsOf(x), y || x.mgr.next)) { wall.radio('Pit wall', `No ${(y || x.mgr.next).toLowerCase()}s left for ${sur(x)}. Choose another tyre.`); return; }
    const dm = x.dmg || {}, plan = { compound: y || x.mgr.next, repair: (dm.rw > 0.35 || dm.susp > 0.55) ? 'full' : (dm.fwL || 0) + (dm.fwR || 0) > 0.3 ? 'wing' : 'none' };
    x.pitPlan = plan; if (x.ai) { x.ai.pitPlan = plan; x.ai.pitReason = 'manager'; }
    if (!x.pitRequested) d.requestPit(x, plan);
    x.mgr.holdLap = null; x.mgr.called = true;
    wall.radio('You', `${sur(x)}, box this lap. ${plan.compound.charAt(0) + plan.compound.slice(1).toLowerCase()}s${plan.repair !== 'none' ? ', and fix the car' : ''}.`);
  } else if (a === 'stay') {
    if (x.pitLane || x.inPit) return;
    x.pitRequested = false; x.dtCalled = false; x.pitPlan = null; if (x.ai) { x.ai.pitPlan = null; x.ai.pitReason = null; } x.mgr.holdLap = x.lap; x.mgr.called = false;
    // (on the plan's own call: that stop a lap later - called again next lap)
    const m = x.mgr, pl = m.plan; if (m.byPlan && pl) { const k = Math.min(x.pitStops, pl.stints.length - 1), cur = pl.stints[k], nx = pl.stints[k + 1]; if (nx && nx.end > cur.end + 1) { cur.end++; nx.start++; } m.planCalled = null; m.warned = k; m.byPlan = false; }
    wall.radio('You', `${sur(x)}, stay out, stay out.`);
  } else if (a === 'speed') { TP.speed = x; TP.paused = false; TP.skip = null; }
  else if (a === 'pause') { TP.paused = !TP.paused; TP.skip = null; }
  else if (a === 'skip') { if (TP.skip) tpSkipEnd(null); else tpSkipStart(); }
  else if (a === 'cam') { TP.cam = x; TP.tv.setCam(x); }
  else if (a === 'def') tpDefSave(x === 'clear');
  else if (a === 'follow') { TP.tv.follow(TP.tv.followCar === x ? null : x); }
  else if (a === 'sim') { if (TP.form) tpFormEnd(); tpSim(x); }
  else if (a === 'order') {
    const o = d.orders?.mgrOrder?.(TP.cars[0], x), C = S.weekend?.mgr, told = o && typeof o !== 'string' ? (x === 'swap' ? o.Y : x === 'hold' ? o.Bk : null) : null;
    // (a driver who will not: his morale, his manner, the feud - career/ManagerStory.js obeyChance; the order comes off)
    if (C && told && Math.random() > obeyChance(C, told.careerId)) {
      d.orders.mgrOrder(TP.cars[0], 'free');
      wall.radio('You', x === 'swap' ? `${sur(o.Y)}, let ${sur(o.B)} through. That's an order.` : 'Hold position, both cars. No racing each other.');
      wall.radio(sur(told), driverLine(traitOf(C, told.careerId), 'refuse'));
      storyLive(C, { kind: 'refuse', order: x, did: told.careerId, lap: (told.lap || 0) + 1 }); tpSay('refuse', { who: sur(told) });
      return;
    }
    if (C && told) storyLive(C, { kind: 'order', order: x, did: told.careerId, lap: (told.lap || 0) + 1 });
    if (told && x === 'swap') tpSay('order', { who: sur(told) });
    if (typeof o === 'string') wall.radio('Pit wall', `No order: ${o}.`);
    else if (o) { if (x === 'swap' && o.Y) tpPeople('yield', o.Y); if (x === 'hold' && o.Bk) tpPeople('held', o.Bk); }
    if (o && typeof o !== 'string') wall.radio('You', x === 'swap' ? `${sur(o.Y)}, let ${sur(o.B)} through. That's an order.` : x === 'hold' ? 'Hold position, both cars. No racing each other.' : 'Order off. You are free to race.');
    if (o && typeof o !== 'string' && (x === 'swap' || x === 'hold')) try { TP.dvr?.onOrder(x, o, tpVoiceCtx(d)); } catch (e) { /* no reply */ }
  }
}
/**
 * A car's driving instructions (ui/PitWall.js MODES) into the race: the tyres' mode its cornering commitment
 * (AIDriver.vScale) and its tyres' wear; the fuel mixture its engine's power (Car.enginePower, with the fuel's weight:
 * tpFuel), its consumption and its failure risk; the ERS mode when the AI spends the battery (AIDriver: c.mgrErs)
 */
function tpModes(c) {
  const m = c.mgr, T = MODES.tyre[m.modes.tyre] || MODES.tyre.std, F = MODES.fuel[m.modes.fuel] || MODES.fuel.std, E = MODES.ers[m.modes.ers] || MODES.ers.bal;
  const O = applyOrders(c), d = S.director, sc = d?.sc && d.sc.phase !== 'green' ? scFactors(c) : null;   // (the RACECRAFT and CAR orders: race/TeamTactics.js)
  c.mgrPace = T.pace * O.pace; c.wearMul = m.baseWear * T.wear * F.wear * E.wear * O.wear * (sc ? sc.wear : 1); if (c.tyres) c.tyres.wearMul = c.wearMul; c.relMul = m.baseRel * F.rel;
  c.mgrErs = { harvest: 'harvest', deploy: 'deploy', ovt: 'overtake' }[m.modes.ers] || null;
  m.burnMul = F.burn; m.powerMix = F.power * O.power;
  c.mgrPower = m.powerMix * (m.weightK || 1);
}
/** fuel (kg) a lap at the standard mixture: ~0.35 kg a km */
const FUEL_KM = 0.35;
/** the laps of race run by a car (from the start; never below 0 on the grid) */
const tpRun = (c, d) => Math.max(0, c.lap + Math.max(0, c.lapDist) / W.track.length);
/** a car's fuel against what the rest of the race needs at the standard mixture, in laps */
function tpFuelDelta(c, d) { const m = c.mgr; if (c.fuel == null || !m?.perLap) return 0; return (c.fuel - m.perLap * Math.max(0, d.lapsTotal - tpRun(c, d))) / m.perLap; }
/**
 * Fuel, every frame: burnt by the distance run (the mixture's rate; under the safety car 60 %), and its weight on the
 * car - against the fuel a car would carry at this point on the standard plan (the AI cars carry no modelled fuel: an
 * even weight to them) - as power (768 kg of car). Dry: no drive, the car stops (Failures.js 'Out of fuel'); short:
 * the engineer says so
 */
function tpFuel(d) {
  if (d.mode !== 'race') return;
  for (const c of TP.cars) {
    const m = c.mgr; if (c.fuel == null || !m) continue;
    const run = tpRun(c, d), L = W.track.length;
    // (a red flag's restart from the grid: the part of a lap already run is run again - the margin the car had when
    //  the race stopped is the margin it restarts with)
    if (d.world.racing) { if (m.redDelta != null) { c.fuel = m.perLap * (Math.max(0, d.lapsTotal - run) + m.redDelta); m.redDelta = null; m.lastRun = run; } m.raced = true; m.keepDelta = tpFuelDelta(c, d); }
    else if (m.raced && m.redDelta == null && m.keepDelta != null) m.redDelta = m.keepDelta;
    if (m.lastRun == null) m.lastRun = run;
    const dl = run - m.lastRun; m.lastRun = run;
    if (dl > 0 && dl < 30 && !c.retired && !c.finished && d.world.racing) {
      const sc = d.sc && d.sc.phase !== 'green' ? scFactors(c).burn : 1;
      c.fuel = Math.max(0, c.fuel - dl * m.perLap * (m.burnMul || 1) * (m.burnTrue || 1) * sc);
      if (c.fuel <= 0 && !c.engineDead) { c.failed = 'fuel'; c.engineDead = true; TP.wall.radio(surname(c.name), "I've got no power... we're out of fuel!"); }
    }
    const nominal = m.perLap * Math.max(0, d.lapsTotal - run);
    m.weightK = (768 + nominal) / (768 + c.fuel);
    c.mgrPower = (m.powerMix || 1) * m.weightK;
    const delta = tpFuelDelta(c, d);
    if (delta < -0.4 && !m.fuelWarned && d.world.racing && !c.retired) { m.fuelWarned = true; TP.wall.radio('Engineer', `${surname(c.name)}: we are ${(-delta).toFixed(1)} laps short on fuel. Save fuel, or lift and coast.`); }
    if (delta > -0.2) m.fuelWarned = false;
  }
}
/** what the team's people make of a call (the career's morale - career/ManagerPeople.js; nothing in a single weekend) */
function tpPeople(what, car) { const C = S.weekend?.mgr; if (C?.onRaceEvent) try { C.onRaceEvent(what, car.careerId); } catch (e) { console.warn('[manager] people', e); } }
/** a session of the weekend starts: your cars taken over, the feed's graphics and the pit wall up */
function tpStart() {
  const d = S.director; if (!d) return;
  camCtl.onboardOnly = true; if (PIP.ctl) PIP.ctl.onboardOnly = true; if (camCtl.mode !== 'cockpit') camCtl.mode = 'tcam';
  TP.on = true; TP.line = false; if (RL.group) RL.group.visible = false; TP.speed = 1; TP.skip = null; TP.skipPair = null; TP.skipHurt = null; TP.skipCool = null; TP.skipLast = null; TP.rate = 1; TP.paused = false; TP.cam = 'auto'; TP.seen = new Map(); TP.orderSeen = 0; TP.wxState = {}; TP.scWas = false; TP.alertT = 0;
  TP.cars = tpCars(S.cars);
  const story = d.mode === 'race' && S.weekend?.mgr ? (() => { try { return storyTrack(S.weekend.mgr); } catch (e) { return null; } })() : null;   // (the feud, the grudges, the fans: career/ManagerStory.js)
  TP.touch = new Map(); if (d.mode === 'race') TP.log = [];
  if (story) for (const [a, b] of story.pairs) { const ca = S.cars.find((x) => x.careerId === a), cb = S.cars.find((x) => x.careerId === b); if (ca && cb) { (ca.grudge || (ca.grudge = new Set())).add(b); (cb.grudge || (cb.grudge = new Set())).add(a); } }
  const DEF = d.mode === 'race' ? tpDefaults() : null;
  if (DEF?.cam && TV_CAMS.includes(DEF.cam)) TP.cam = DEF.cam;
  for (const c of TP.cars) {
    c.mgrFeud = !!story?.feudHot;
    // (a plan chosen on the strategy screen - tpStrategy: the pit wall follows it, CALLS PLAN)
    const plan = d.mode === 'race' && c.mgrPlan ? c.mgrPlan : null;
    c.mgr = { modes: { tyre: 'std', fuel: 'std', ers: 'bal' }, orders: defaultOrders(), manual: !!plan, calls: plan ? 'plan' : 'ai', plan, next: 'MEDIUM', baseWear: c.wearMul || 1, baseRel: c.relMul || 1, holdLap: null, called: false, preRace: true };
    // (the race: the fuel load - the race at the standard mixture and a third of a lap's margin; FUEL LOAD before the lights)
    if (d.mode === 'race') {
      c.mgr.perLap = FUEL_KM * W.track.length / 1000; c.fuel = c.mgr.perLap * (d.lapsTotal + 0.3); c.mgr.fuel0 = c.fuel;
      // (no race simulation in practice: the car burns up to 4 % more or less than the wall assumes)
      c.mgr.fuelSure = tpKnowOf(c).fuel; c.mgr.burnTrue = c.mgr.fuelSure ? 1 : burnBias(W.def?.id, c.name, S.weekend?.mgr?.round ?? 0);
    }
    tpDefApply(c, TP.cars.indexOf(c), DEF);   // (the pit wall as you saved it: SAVE AS MY DEFAULT)
    tpModes(c);
    c.mgr.next = plan?.stints[1]?.compound || (c.tyres.compound === 'MEDIUM' ? 'HARD' : 'MEDIUM');
  }
  if (!TP.tv) { TP.tv = new TVDirector(camera); TP.tv.onCut = (sh) => TP.gfx?.cut(sh, S.director); }
  // (a car picked on the tower: followed - it is the picture, the fight it is in round it. Picked again: that car alone
  //  (solo); once more: the director's choice again. A double click: solo at once)
  if (!TP.gfx) TP.gfx = new TVGraphics({ onPick: (c, o) => { if (!c || !TP.on) return; const tv = TP.tv;
    // (the SAFETY CAR banner: the safety car followed - the camera on it, again: back to the director's choice)
    if (c === 'SC') { const sc = S.director?.sc?.car; if (!sc || sc.pitLane) return; tv.follow(tv.followCar === sc ? null : sc, { solo: true }); return; }
 if (o?.solo) tv.follow(c, { solo: true }); else if (tv.followCar !== c) tv.follow(c); else if (!tv.solo) tv.follow(c, { solo: true }); else tv.follow(null); } });
  if (!TP.wall) { TP.wall = new PitWall({ act: tpAct }); const say0 = TP.wall.radio.bind(TP.wall); TP.wall.radio = (who, text) => { (TP.log || (TP.log = [])).push({ who, text, lap: Math.max(0, ...TP.cars.map((c) => c.lap || 0)) + 1 }); try { if (S.director?.mode === 'race') TP.show?.radio(who, text, (TP.cars.find((c) => surname(c.name) === who) || TP.cars[0])?.color); } catch (e) { /* not on air */ } return say0(who, text); }; }   // (everything said, kept: the replays over the results - ui/RadioReplay.js)
  if (!TP.stw) TP.stw = new TVStewards(TP.gfx.el);   // (the stewards' cards and the tower's marks: ui/TVStewards.js)
  TP.stw.reset(); tpStewardsOpen(d);
  if (!TP.fx) TP.fx = new TVExtras(TP.gfx.el, { audio, tyreLaps: (c) => TP.gfx.tyreLaps(c), onReplay: (o) => tpReplayStart(o), onSkip: () => tpReplayEnd(), on: (k, x) => tpSay(k, x), onMoment: (e) => tpMoment(e) });
  if (!TP.show) { TP.show = new TVShow(TP.gfx.el, { tyreLaps: (c) => TP.gfx.tyreLaps(c), audio, onPipFull: () => tpReplayFull(), on: (k) => { if (!TP.on || !S.director) return; if (k === 'podium') tpAway('crowd', S.director.positions.find((c) => !c.retired), { within: 22, must: true }); if (k === 'flag') TP.awayWant = { kind: 'marshal', want: 'chequered', from: TP.tv.t + 3.6, until: TP.tv.t + 10 }; } });   /* (the top three home: the stands) */ TP.gfx.onFastest = (c, t) => tpSay('fl', { who: surname(c.name), t }); }   // (commentary, radio on air, the map, the cards, the grid, the flag: ui/TVShow.js)
  if (!TP.q) TP.q = new TVQueue(TP.gfx.el);   // (the right-hand side as one column, with a budget: ui/TVQueue.js)
  TP.q.reset();
  TP.show.reset(); TP.clips = []; TP.moments = []; TP.autoRep = null; TP.boreT = 0; TP.fullAt = -999; TP.winAt = -99; TP.wiping = false; TP.scPh = null; PIP.mode = null; PIP.on = false; PIP.k = 0; PIP.label = null;
  TP.form = null; TP.formed = false; TP.hl = false; TP.awayAt = -99; TP.awayWant = null; TP.walked = new Set(); TP.stillT = new Map();
  // (what the cutaways look at: your pit wall's three at their screens, a driver walking away - world/TVProps.js)
  try { if (!TP.props) TP.props = new TVProps(scene, (x, z) => TERRAIN.at(x, z)); TP.props.dispose(); const c0 = TP.cars[0]; if (d.mode === 'race' && c0) TP.props.buildWall(W.pit, { name: c0.team, color: c0.color, color2: c0.color2 }, c0.boxIdx ?? 0); } catch (e) { console.warn('[tp] the broadcast\'s people', e); }   // (battles, catching, the stop's clock, the onboard's strip, instant replays: ui/TVExtras.js)
  TP.rep = null; TP.fx.reset(); TP.fx.replaying(false);
  if (!TP.strat) TP.strat = new TVStrategy(TP.gfx.el, { tyreLaps: (c) => TP.gfx.tyreLaps(c) });   // (the stop windows and the undercut, when there is one: ui/TVStrategy.js)
  TP.strat.reset();
  TP.gfx.extras = true;   // (ui/TVExtras.js has the safety car's and the red flag's own stingers and cards: the tower's column does not repeat them)
  TP.tv.reset(); TP.gfx.reset(); TP.gfx.show(true); if (TP.cam !== 'auto') TP.tv.setCam(TP.cam);
  TP.wall.open(TP.cars); TP.wall.el.classList.toggle('q', d.mode === 'quali');
  document.body.classList.add('tp');
  hud.wx = null;
  if (story) { if (story.fans >= 68) TP.wall.radio('Pit wall', 'Look at the stands: our colours everywhere. They are with us today.'); else if (story.fans <= 34) TP.wall.radio('Pit wall', 'A lot of empty seats in our stand, and some banners I would rather you did not read.'); if (story.feudHot) TP.wall.radio('Pit wall', 'The two of them are not speaking. Expect them to race each other.'); }
}
/**
 * The stewards in the team principal's race (race/Stewards.js, deep): an incident's pictures are kept as it happens
 * (its stretch of the rolling record: the review comes long after the record has moved on); when the stewards open
 * their investigation the broadcast shows them in its window - STEWARDS' REVIEW; and what they are doing about one of
 * your cars, or a car that hit one, comes over the pit wall's radio at each step - noted, under investigation, after
 * the race, the decision.
 */
function tpStewardsOpen(d) {
  const St = d?.stewards; TP.caseClips = new Map(); TP.caseSt = new Map(); TP.review = null; if (!St || d.mode !== 'race') return;
  St.deep = true;
  if (d.replay) d.replay.keep = 18;
  St.onCase = (k) => { const mine = (c) => TP.cars.includes(c); k.big = 34 + 52 * Math.min(1, k.sev) + (mine(k.a) || mine(k.b) ? 16 : 0) + (k.lap1 ? 8 : 0) >= 80;
    if (!k.big) { try { TP.fx?.event({ text: `contact: ${surname(k.a.name)} and ${surname(k.b.name)}`, cars: [k.a, k.b], wait: 0.4 }, d); } catch (e) { /* no chip */ } }   // (a small one: yours to ask for - R)
    tpMoment({ kind: 'hit', cars: [k.a, k.b], t: k.t0, text: `${surname(k.a.name)} and ${surname(k.b.name)} collide${k.where ? ` at ${k.where.charAt(0) + k.where.slice(1).toLowerCase()}` : ''}`, score: 34 + 52 * Math.min(1, k.sev) + (mine(k.a) || mine(k.b) ? 16 : 0) + (k.lap1 ? 8 : 0) });
    const R = d.replay; if (!R || R.frames.length < 30) return; const F = R.frames.filter((f) => f.t >= k.t0 - 3.6 && f.t <= k.t0 + 2.2); if (F.length >= 24) TP.caseClips.set(k.id, F); if (TP.caseClips.size > 14) TP.caseClips.delete(TP.caseClips.keys().next().value); };
  St.onReview = (k) => { if (k.big) TP.review = { k, until: (TP.tv?.t || 0) + 50 }; };   // (shown when the window is free - not over a battle's onboard)
}
function tpStewards() {
  const d = S.director, St = d?.stewards; if (!St?.deep || !TP.wall) return;
  // (the review's pictures: as soon as the window is free)
  const rv = TP.review;
  if (rv) {
    const F = TP.caseClips.get(rv.k.id);
    if (!F || rv.k.done || TP.tv.t > rv.until || d.done) TP.review = null;
    else if (!TP.rep && !TP.hl && !S.simming && !PIP.onb && tpReplayStart({ text: `${rv.k.a.short} / ${rv.k.b.short}`, cars: [rv.k.a, rv.k.b], t: rv.k.t0 }, { F, label: `STEWARDS' REVIEW · ${rv.k.a.short} / ${rv.k.b.short}` })) TP.review = null;
  }
  // (the radio: only what touches your cars)
  const mine = (c) => TP.cars.includes(c), sur = (c) => surname(c.name);
  for (const k of St.cases) {
    const was = TP.caseSt.get(k.id), now = k.done ? 'done' : k.stage; if (was === now) continue; TP.caseSt.set(k.id, now);
    if (!mine(k.a) && !mine(k.b) || now === 'seen') continue;
    const pair = `${sur(k.a)} and ${sur(k.b)}`, W2 = TP.wall;
    if (now === 'noted') W2.radio('Race control', `Incident noted: ${pair}${k.where ? `, ${k.where.toLowerCase().replace('turn', 'Turn')}` : ''}.`);
    else if (now === 'inv') W2.radio('Pit wall', mine(k.a) ? `The stewards are investigating ${sur(k.a)} for the contact with ${sur(k.b)}. Nothing we can do but wait.` : `${sur(k.a)} is under investigation for hitting ${sur(k.b)}. They are looking at the pictures now.`);
    else if (now === 'post') W2.radio('Race control', `${pair}: the incident will be investigated after the race.`);
    else if (now === 'done') {
      const v = k.verdict || {};
      if (v.kind === 'pen') W2.radio('Race control', `${v.sec} second time penalty, ${sur(k.a)}: causing a collision.`);
      else if (v.kind === 'dt') { W2.radio('Race control', `Drive-through penalty, ${sur(k.a)}: causing a collision.`); if (mine(k.a)) W2.radio('Pit wall', `Three laps to serve it. Call ${sur(k.a)} in: SERVE DRIVE-THROUGH. No stop, straight down the lane.`); }
      else if (v.kind === 'racing') W2.radio('Race control', `${pair}: racing incident. No further action.`);
      else if (v.kind === 'nfa' || v.kind === 'none') W2.radio('Race control', `${pair}: no further action.`);
    }
  }
}
/**
 * After the flag (the team principal's race): the incidents still open are decided in the stewards' room
 * (ui/StewardsRoom.js) - the classification provisional until they are - and a car of yours put out or put behind by a
 * contact the stewards let go may be protested there. Then the result, as amended, goes on to the points.
 */
function stewardsAfter(rows0, cont) {
  const d = S.director, St = d?.stewards, wk = S.weekend;
  const fin = () => { let rows = rows0; try { rows = d.classification(); } catch (e) { console.warn('[stewards] the result', e); } cont(rows); };
  if (!St?.deep || wk?.mode !== 'tp' || NEWS.abandoned || NEWS.cancelled) { cont(rows0); return; }
  try {
    const mine = (c) => c.team === settings.tpTeam, info = (c) => ({ id: c.short, code: c.short, name: c.name, color: c.color, mine: mine(c), out: !!c.retired });
    const posOf = (c) => d.positions.indexOf(c);
    // (the open ones: your cars' first, the heaviest first; five at the most are heard - the rest are decided unseen)
    const open = St.openCases().sort((a, b) => (mine(b.a) || mine(b.b) ? 1 : 0) - (mine(a.a) || mine(a.b) ? 1 : 0) || b.sev - a.sev);
    for (const k of open.splice(5)) St.decide(k, true);
    const ruled = (k) => { try { storyRuled(wk.mgr, k.a.careerId, k.b.careerId); } catch (e) { /* no career */ } };
    for (const k of St.cases) if (k.done && (k.verdict?.kind === 'pen' || k.verdict?.kind === 'dt')) ruled(k);
    let protested = false;
    const protests = () => {
      d.rank();
      const k = St.cases.filter((q) => q.done && ['racing', 'nfa', 'none'].includes(q.verdict?.kind) && mine(q.b) && !mine(q.a) && !q.a.retired && q.sev >= 0.45 && (q.b.retired || posOf(q.b) > posOf(q.a))).sort((a, b) => b.sev - a.sev)[0];
      if (!k || protested) return [];
      ruled(k); const cost = wk.mgr ? 0.2 : 0, sA = surname(k.a.name), sB = surname(k.b.name);
      return [{ a: info(k.a), b: info(k.b), lap: k.lap, where: k.where, cost,
        text: `${sA} and ${sB} came together${k.where ? ` at ${k.where.charAt(0) + k.where.slice(1).toLowerCase()}` : ''}. ${k.b.retired ? `${sB} did not finish` : `${sB} finished behind`}; the stewards took no action against ${sA}. You may ask them to look again.`,
        lodge: () => {
          protested = true; const v = St.decide(k, true, 0.1 + Math.random() * 0.3), ok = v.kind === 'pen';
          if (wk.mgr) { try { if (!ok) wk.mgr.team.budget = Math.round((wk.mgr.team.budget - cost) * 10) / 10; wk.mgr.addNews(ok ? `Protest upheld: ${v.sec} seconds for ${k.a.name} after the stewards looked again at the contact with ${sB}.` : `${settings.tpTeam}'s protest against ${k.a.name} is dismissed. The $${cost}M deposit is lost.`); } catch (e) { console.warn('[stewards] the protest', e); } }
          return ok ? { kind: 'upheld', sec: v.sec } : { kind: 'dismissed', sec: 0 };
        } }];
    };
    if (!open.length && !protests().length) { fin(); return; }
    protested = false;
    TP.wall?.close(); audio.quiet?.(); TP.review = null; if (TP.rep) tpReplayEnd();
    stewardsRoom({
      order: () => { d.rank(); return d.positions.map(info); }, team: settings.tpTeam, audio,
      cases: open.map((k) => ({ a: info(k.a), b: info(k.b), lap: k.lap, where: k.where, tough: k.tough, decide: () => { const v = St.decide(k, true); if (v.kind === 'pen') ruled(k); return v; } })),
      protests,
    }).then(fin, fin);
  } catch (e) { console.warn('[stewards] the room', e); fin(); }
}
function tpStop() {
  if (!TP.on && !document.body.classList.contains('tp')) return;
  if (TP.form) tpFormEnd();
  TP.on = false; camCtl.onboardOnly = false; TP.paused = false; TP.cars = []; if (TP.rep) tpReplayEnd(); TP.fx?.reset(); try { TP.props?.dispose(); } catch (e) { /* gone */ } PIP.on = false; PIP.mode = null; TP.show?.pip(null);
  TP.gfx?.show(false); TP.wall?.close(); document.body.classList.remove('tp');
}
/**
 * A camera's line of sight (the television director's: camera/TVDirector.js): from a camera at (px, py, pz) to a target
 * - is anything solid in the way? Two tests. The circuit's own walls and fences, by arithmetic: a point of the line
 * outside the road's corridor (beyond the wall on its side) while still lower than the fence there is behind that
 * wall or mesh - where the track bends toward the camera, the far side of a chicane. And the buildings, the
 * landmarks, the pit building and the stands, by a ray against their meshes (the big instanced crowds left out).
 * -> true: a clear view
 */
const _tvq = {}, _tvRay = new THREE.Raycaster(), _tvO = new THREE.Vector3(), _tvD = new THREE.Vector3();
function tvOccluders() {
  if (W._tvOcc && W._tvOccFor === W.track) return W._tvOcc;
  const out = [];
  for (const g of [W.buildings, W.landmarks?.group, W.venue?.group, W.pitBoxes?.group, W.stands?.group, W.vegas?.group, W.scenery?.group]) {   // (scenery: a circuit's own buildings - Silverstone's Wing stood between the helicopter and the pit lane)
    if (!g) continue;
    g.traverse((o) => { if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || !o.visible || !o.geometry) return; const n = o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position?.count || 0; if (n < 6 || n > 900000) return; if (g === W.scenery?.group) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); const bb = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld); if (bb.max.y - bb.min.y < 7) return; } /* (of a circuit's scenery only what stands tall: its buildings, not its fields, tents and signs) */ if (o.material && (o.material.transparent && (o.material.opacity ?? 1) < 0.5)) return; if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); out.push(o); });
  }
  W._tvOcc = out; W._tvOccFor = W.track; return out;
}
/** the same with the circuit's own meshes (walls, the pit wall, fences, gantries) - for a target off the road: listed
 *  once, leaf meshes only - never the instanced ones (a ray against every instance of a kerb or a crowd is ruinous) */
function tvOccludersFull() {
  if (W._tvOccF && W._tvOccFor2 === W.track) return W._tvOccF;
  const out = [...tvOccluders()];
  for (const g of [W.trackMesh, W.fences]) { if (!g) continue; g.traverse((o) => { if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || !o.visible || !o.geometry) return; const n = o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position?.count || 0; if (n < 6 || n > 1500000) return; if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); out.push(o); }); }
  W._tvOccF = out; W._tvOccFor2 = W.track; return out;
}
/**
 * The trees, as a camera sees them. A circuit's own scenery plants them by the thousand as instances (Montreal's
 * islands, Austin's oaks, Silverstone's woods) - never in the ray against the meshes (a ray against every instance is
 * ruinous), so a camera could stand, or end its sweep, behind one. Here each is its crown - a cylinder from a fifth
 * of its height up, a little wider than the tree - in a grid of 40 m cells, and a line of sight is tested against
 * the ones along it (tvClear).
 */
function tvTrees() {
  if (W._tvTrees && W._tvTreesFor === W.track) return W._tvTrees;
  const cells = new Map(), out = { cells, n: 0 }, v = new THREE.Vector3();
  W.scenery?.group?.updateMatrixWorld?.(true);
  W.scenery?.group?.traverse((o) => {
    if (!o.isInstancedMesh || !(/:(tree|far|pine|oak|elm|juniper|mesquite)$/.test(o.name) || o.parent?.name === 'mtl:trees')) return;
    const geo = o.geometry; if (!geo.boundingBox) geo.computeBoundingBox(); const bb = geo.boundingBox, rr = Math.max(bb.max.x, -bb.min.x, bb.max.z, -bb.min.z), hh = bb.max.y, a = o.instanceMatrix.array;
    for (let i = 0; i < o.count; i++) {
      const k = i * 16, h = hh * Math.hypot(a[k + 4], a[k + 5], a[k + 6]); if (h < 3.5) continue;
      v.set(a[k + 12], a[k + 13], a[k + 14]).applyMatrix4(o.matrixWorld);
      const r = rr * Math.hypot(a[k], a[k + 1], a[k + 2]), key = Math.floor(v.x / 40) * 100003 + Math.floor(v.z / 40);
      let c = cells.get(key); if (!c) cells.set(key, (c = [])); c.push(v.x, v.z, r * 1.1 + 0.7, h, TERRAIN.at(v.x, v.z)); out.n++;
    }
  });
  W._tvTrees = out; W._tvTreesFor = W.track; return out;
}
const _tvSeen = new Set();
/** where the barrier really stands on that side of the road, for a line of sight: along the pit lane the pit wall
 *  (pit.wallD), not Track.wallAt - which is past it, in the lane: a camera in the pit lane "saw" the grid through
 *  the pit wall and its fence */
function tvWall(i, sd) { const tr = W.track, w = tr.wallAt(i, sd), P = W.pit; if (P && P.wallD && sd === P.sideSign) { const p = P.wallD[i]; if (p > 0 && p < w) return p; } return w; }
function tvTreeHit(px, py, pz, tx, ty, tz) {
  const T = tvTrees(); if (!T.n || W._tvNoTrees) return false;   // (_tvNoTrees: a test's switch)
  const dx = tx - px, dz = tz - pz, L2 = dx * dx + dz * dz, L = Math.sqrt(L2); if (L < 2) return false;
  _tvSeen.clear();
  for (let d = 0; ; d += 20) {
    const f = Math.min(1, d / L), cx = Math.floor((px + dx * f) / 40), cz = Math.floor((pz + dz * f) / 40);
    for (let ix = -1; ix <= 1; ix++) for (let iz = -1; iz <= 1; iz++) {
      const key = (cx + ix) * 100003 + cz + iz; if (_tvSeen.has(key)) continue; _tvSeen.add(key);
      const c = T.cells.get(key); if (!c) continue;
      for (let k = 0; k < c.length; k += 5) {
        const x = c[k], z = c[k + 1], r = c[k + 2], u = Math.max(0, Math.min(1, ((x - px) * dx + (z - pz) * dz) / L2));
        const ex = px + dx * u - x, ez = pz + dz * u - z, d2 = ex * ex + ez * ez; if (d2 >= r * r) continue;
        const half = Math.sqrt(r * r - d2) / L, u0 = Math.max(0, u - half), u1 = Math.min(1, u + half);
        const ya = py + (ty - py) * u0, yb = py + (ty - py) * u1, y0 = c[k + 4], h = c[k + 3];
        if (Math.max(ya, yb) > y0 + 0.2 * h && Math.min(ya, yb) < y0 + 0.97 * h) return true;
      }
    }
    if (f >= 1) break;
  }
  return false;
}
/**
 * Is the whole line of sight on the circuit's side of its fences? A camera high on a pole sees over a catch fence -
 * and shows the back of it: the mesh from behind, the boards' reverse. Real cameras stand inside the fence line and
 * look along the road and across it. -> false when the line leaves the road's corridor past a wall with a fence on
 * it (a low wall or Armco - looked over as at any circuit - does not count).
 */
function tvInside(px, py, pz, tx, ty, tz) {
  const tr = W.track; if (!tr) return true;
  const dx = tx - px, dz = tz - pz, L = Math.hypot(dx, dz); let hint = -1;
  for (let d = 3; d < L - 2; d += 4) {
    const f = d / L, x = px + dx * f, z = pz + dz * f; tr.nearest(x, z, hint, _tvq); hint = _tvq.i;
    const sd = _tvq.d > 0 ? 1 : -1, w = tvWall(_tvq.i, sd), o = Math.abs(_tvq.d) - w;
    if (o > 0.5 && o < 60 && (tr.barrierHeight?.(_tvq.i, sd) || 1.1) > 1.7) return false;
  }
  return true;
}
function tvClear(px, py, pz, tx, ty, tz, full = false, lite = false) {   // (lite: the arithmetic alone - the road's walls and fences, the trees - no ray against the meshes: many points of a camera's sweep, cheaply)   // (full: the circuit's own meshes in the ray whatever the target - a camera already standing, looked through again)
  const tr = W.track; if (!tr) return true;
  const dx = tx - px, dy = ty - py, dz = tz - pz, L = Math.hypot(dx, dy, dz); if (L < 3) return true;
  // the road's walls and fences along the line (not the first metres - the camera stands at its own wall - nor the last)
  // (a target off the road itself - a car in the pit lane, in a run-off behind the wall's line: the walls' test is
  //  not for it; the ray still is)
  tr.nearest(tx, tz, -1, _tvq); const onRoad = Math.abs(_tvq.d) <= tvWall(_tvq.i, _tvq.d > 0 ? 1 : -1) + 0.4;
  // (heights above the ground where each point is: the circuit is not flat everywhere. A low camera - a slot in the
  //  fence line, under 4.5 m - may not look across the wall's line at all: beside it the wall and its mesh run on)
  let hint = -1; const low = py - TERRAIN.at(px, pz) < 4.5;
  for (let d = Math.min(8, L * 0.2); onRoad && d < L - 6; d += 5) {
    const f = d / L, x = px + dx * f, z = pz + dz * f, y = py + dy * f - TERRAIN.at(x, z); if (y > 7.5) continue;
    if (y < 0.15) return false;   // (the ground itself: a crest between the camera and the car)
    tr.nearest(x, z, hint, _tvq); hint = _tvq.i;
    const sd = _tvq.d > 0 ? 1 : -1, w = tvWall(_tvq.i, sd); if (!(Math.abs(_tvq.d) > w + (low ? -0.2 : 0.4))) continue;
    if (Math.abs(_tvq.d) > w + 60) continue;   // (far outside the circuit: not this stretch's wall - the buildings' ray answers)
    if (low) return false;
    const bh = tr.barrierHeight?.(_tvq.i, sd) || 1.1; if (y < bh + 0.3) return false;
  }
  // the trees (not for a camera high over them - the helicopter: it looks down between them)
  if (py - ty < 45 && tvTreeHit(px, py, pz, tx, ty, tz)) return false;
  if (lite) return true;
  // buildings, the pit building, stands, landmarks
  // (a target off the road - the pit lane: the circuit's own mesh in the ray too - the pit wall, its fence, a gantry)
  const occ = onRoad && !full ? tvOccluders() : tvOccludersFull(); if (!occ.length) return true;
  _tvO.set(px, py, pz); _tvD.set(dx / L, dy / L, dz / L); _tvRay.set(_tvO, _tvD); _tvRay.near = full ? 0.5 : 1.2; _tvRay.far = Math.max(1.3, L - 2.5);   /* (full: a fence that stands a metre in front of the lens counts - Austin's pit side) */ _tvRay.camera = camera;
  try { return _tvRay.intersectObjects(occ, false).length === 0; } catch (e) { return true; }
}
/**
 * An instant replay (ui/TVExtras.js offers it; taken, it comes here): the race holds, and the seconds around the moment
 * are shown again from the director's rolling record of every car's pose (race/Replay.js: twelve seconds, twenty a
 * second) - the cars put back where they were, frame by frame at a little over half speed, from a camera standing by
 * the place it happened (the first of a few spots with a clear view: tvClear). Then the cars where they really are,
 * and the race goes on.
 */
const _rqa = new THREE.Quaternion(), _rqb = new THREE.Quaternion();
/**
 * A replay's cameras. Each stands where the broadcast's own trackside cameras do - on a pole 0.6 m behind the wall,
 * 11 m and more up, looking down over the catch fence, never through it - by the place of the moment itself and by
 * where the car is early and late in the clip. The car's place at a dozen moments of the clip is looked at from each
 * (the ray against the circuit's own walls, fences and buildings: tvClear, full) and the clip is cut between them so
 * that the car is in clear view all the way: the camera that sees it longest first, the next only when that one loses
 * it. More than three changes, or a stretch nobody sees: from above, which sees it all.
 * -> [{ t (seconds into the clip), pos | top: true }]
 */
function tpReplayCams(F, i, tEv) {
  const tr = W.track, n = F.length, K = Math.min(13, n), ks = Array.from({ length: K }, (_, q) => Math.round(q * (n - 1) / (K - 1)));
  const at = (k) => { const f = F[k].f, x = f[i * 7], z = f[i * 7 + 2]; return [x, f[i * 7 + 1] + TERRAIN.at(x, z) + 0.8, z]; }, pts = ks.map(at);
  let qe = 0; for (let q = 0; q < K; q++) if (Math.abs(F[ks[q]].t - tEv) < Math.abs(F[ks[qe]].t - tEv)) qe = q;
  const C = [];
  for (const q of [qe, Math.round(K * 0.2), Math.round(K * 0.8)]) {
    const p = pts[Math.min(K - 1, q)]; tr.nearest(p[0], p[2], -1, _tvq); const s = _tvq.s;
    for (const [sd, ah, h] of [[1, 32, 11.5], [-1, 32, 11.5], [1, -26, 11.5], [-1, -26, 11.5], [1, 62, 15], [-1, 62, 15]]) {
      const sq = tr.wrapS(s + ah), iq = tr.idxAtS(sq), f = tr.sample(sq, sd * (tvWall(iq, sd) - Math.max(0.25, Math.min(1.5, tvWall(iq, sd) - (tr.edgeAt ? tr.edgeAt(iq, sd) : tvWall(iq, sd) - 3) - 0.3))));   // (on the road's side of its own fence: the mesh is never between the lens and the car, nor its back in the picture)
      C.push({ pos: new THREE.Vector3(f.x, TERRAIN.at(f.x, f.z) + h, f.z), vis: new Array(K), ins: new Array(K) });
    }
  }
  const see0 = (c, q) => { if (c.vis[q] === undefined) { const p = pts[q], dd = Math.hypot(p[0] - c.pos.x, p[2] - c.pos.z); c.vis[q] = dd < 330 && dd > 6 && tvClear(c.pos.x, c.pos.y, c.pos.z, p[0], p[1], p[2], true); } return c.vis[q]; };
  // (first with every line of sight on the road's side of the fences - no fence seen from behind; if that leaves
  //  more than three changes of camera or a stretch nobody sees, over the fences as before)
  const seeIn = (c, q) => { if (!see0(c, q)) return false; if (c.ins[q] === undefined) { const p = pts[q]; c.ins[q] = tvInside(c.pos.x, c.pos.y, c.pos.z, p[0], p[1], p[2]); } return c.ins[q]; };
  const cut = (see, strict) => {
    const segs = []; let q = 0;
    while (q < K) {
      // (a new camera takes over a moment early, where it too has the car - the cut is not onto a car half hidden)
      let best = null, bl = 0, from = q;
      for (const q0 of q > 0 ? [q - 1, q] : [q]) {
        for (const c of C) { let l = 0; while (q0 + l < K && see(c, q0 + l)) l++; if (q0 + l > q && l > bl) { bl = l; best = c; from = q0; if (q0 + l >= K) break; } }
        if (best) break;
      }
      if (!best) { if (strict) return null; if (!segs.length || !segs[segs.length - 1].top) segs.push({ t: F[ks[q]].t - F[0].t, top: true }); q++; continue; }
      segs.push({ t: segs.length ? F[ks[from]].t - F[0].t : 0, pos: best.pos }); q = from + bl;
    }
    if (segs.length > 4 || !segs.length) return strict ? null : [{ t: 0, top: true }];
    segs[0].t = 0;
    return segs;
  };
  return cut(seeIn, true) || cut(see0, false);
}
function tpReplayStart(o, opts = {}) {
  const d = S.director, R = d?.replay; if (!R || TP.rep || S.simming) return false;
  const F = opts.F || (R.frames.length < 30 ? null : R.frames.filter((f) => f.t >= Math.max(R.frames[0].t, o.t - 3.4) && f.t <= o.t + 8.6)); if (!F || F.length < 24) return false;
  const i = R.cars.indexOf(o.cars[0]), j = o.cars[1] ? R.cars.indexOf(o.cars[1]) : -1; if (i < 0) return false;
  const ke = Math.max(0, Math.min(F.length - 1, F.findIndex((f) => f.t >= o.t))), ex = F[ke].f[i * 7], ez = F[ke].f[i * 7 + 2], ey = F[ke].f[i * 7 + 1] + TERRAIN.at(ex, ez), tr = W.track;
  const segs = tpReplayCams(F, i, o.t), top = new THREE.Vector3(ex + 18, ey + 40, ez + 18);
  TP.rep = { F, i, j, t: 0, k: 0, hold: !!opts.full, speed: opts.speed ?? 1, at: o.t, pos: (segs[0].pos || top).clone(), segs, sg: 0, look: new THREE.Vector3(ex, ey + 0.7, ez), init: false, win: !opts.full, pass: 0, text: String(o.text || ''), label: !opts.full && opts.label ? String(opts.label) : null, onEnd: opts.onEnd || null, cam: opts.full ? camera : PIP.cam };
  if (opts.full) { TP.fx.replaying(true, String(opts.label || o.text || '').toUpperCase()); audio.quiet?.(); spray.clear(); SPRP.clear(); }
  return true;
}
/** the replay moved on by dt: where in the record it is, its camera placed and aimed -> false when it has ended */
function tpReplayStep(dt) {
  const r = TP.rep, cars = S.director?.replay?.cars; if (!r || !cars) { tpReplayEnd(); return false; }
  // (real time - slowed to half through the moment itself, half a second either side of it, and back up to speed:
  //  once through, and it is over)
  const F = r.F, T0 = F[0].t + r.t, sl = 1 - 0.5 * Math.exp(-(((T0 - r.at) / 0.55) ** 2));
  r.t += Math.min(0.05, dt) * r.speed * sl; const T = F[0].t + r.t; r.slow = sl < 0.8;
  // (a whole-picture replay's end: its last frame held while the wipe closes over it - the live picture, the cars
  //  where they are now, comes in under the closed slats; it used to come in first, the cars gone before the wipe)
  // (a whole-picture replay goes out playing: its closing wipe starts a little before the clip's end - the slats close
  //  over the cars still running, the live picture comes in under them. The clip's last second is run-out kept for
  //  it - tpMomentsCut - so nothing of the action is under the wipe)
  if (r.hold && !r.win && !r.ending && F[F.length - 1].t - T <= 0.62 * Math.max(0.25, r.speed)) {
    r.ending = performance.now(); const f = r.onEnd; r.onEnd = null; try { f?.(); } catch (e) { console.warn('[replay] its end', e); } if (TP.rep !== r) return false;
  }
  if (T >= F[F.length - 1].t) {
    if (!(r.hold && !r.win)) { tpReplayEnd(); return false; }
    if (!r.ending) { r.ending = performance.now(); const f = r.onEnd; r.onEnd = null; try { f?.(); } catch (e) { console.warn('[replay] its end', e); } if (TP.rep !== r) return false; }
    if (performance.now() - r.ending > 2600) { tpReplayEnd(); return false; }   // (no wipe came to take it: away)
    r.t = F[F.length - 1].t - F[0].t;
  }
  while (r.k < F.length - 2 && F[r.k + 1].t < T) r.k++;
  const A = F[r.k], B = F[r.k + 1], u = Math.max(0, Math.min(1, (T - A.t) / Math.max(1e-3, B.t - A.t))); r.A = A; r.B = B; r.u = u;
  const at = (n) => [A.f[n * 7] + (B.f[n * 7] - A.f[n * 7]) * u, A.f[n * 7 + 2] + (B.f[n * 7 + 2] - A.f[n * 7 + 2]) * u], a = at(r.i), b = r.j >= 0 ? at(r.j) : a;
  const apart = Math.hypot(a[0] - b[0], a[1] - b[1]) > 28;   // (the two of them far apart: the first is the picture, not the road between them)
  const tx = apart ? a[0] : (a[0] * 2 + b[0]) / 3, tz = apart ? a[1] : (a[1] * 2 + b[1]) / 3, ty = A.f[r.i * 7 + 1] + TERRAIN.at(tx, tz) + 0.7, cam = r.cam;
  // (its cameras: the next one when its time comes - a cut; from above: over the car, with it)
  { const sg = r.segs; let cut = false; while (r.sg + 1 < sg.length && r.t >= sg[r.sg + 1].t) { r.sg++; cut = true; } const g = sg[r.sg]; if (g.top) r.pos.set(a[0] + 18, ty + 40, a[1] + 18); else r.pos.copy(g.pos); if (cut) { r.init = false; r.snap = true; } }
  if (!r.init) { r.look.set(tx, ty, tz); r.init = true; } else { const q = Math.min(1, dt * 8); r.look.x += (tx - r.look.x) * q; r.look.y += (ty - r.look.y) * q; r.look.z += (tz - r.look.z) * q; }
  cam.position.copy(r.pos); cam.up.set(0, 1, 0); cam.lookAt(r.look);
  const dist = Math.hypot(tx - r.pos.x, tz - r.pos.z), fov = Math.max(r.win ? 6 : 10, Math.min(50, (r.win ? 950 : 1700) / Math.max(18, dist)));   // (in its window: closer in)
  if (r.snap) { r.snap = false; cam.fov = fov; } else cam.fov += (fov - cam.fov) * Math.min(1, dt * 4);
  cam.updateProjectionMatrix();
  return true;
}
/** the record's cars put where they were at the replay's moment (the record is above the ground: the ground under it added, as CarMesh does) */
/** has car c been damaged since race time T (a dent, a part off, a piece, torn in two)? */
const _later = (c, T) => (c.dents || []).some((d) => d[8] > T) || Object.values(c.lost || {}).some((l) => l && l.t > T) || (c.pieces || []).some((p) => p.t0 > T) || (c.split && (c.splitT ?? 0) > T);
function tpReplayPose(r) {
  const cars = S.director?.replay?.cars, A = r.A, B = r.B, u = r.u; if (!cars || !A) return;
  // (the safety car: where it was in the record, or out of the picture - it was not on the circuit then. It used to
  //  stand where it is now, and the cars of the replay drove through it)
  if (scMesh) {
    const g = scMesh.group; if (!r._scSave) r._scSave = { p: g.position.clone(), q: g.quaternion.clone(), v: g.visible };
    const a = A.sc, b = B.sc || A.sc; g.visible = !!a || (r._scSave.v && !S.director?.sc?.car);   // (parked in its bay then and now: where it stands)
    if (a) { _rqa.set(a[3], a[4], a[5], a[6]); _rqb.set(b[3], b[4], b[5], b[6]); _rqa.slerp(_rqb, u); g.position.set(a[0] + (b[0] - a[0]) * u, 0, a[2] + (b[2] - a[2]) * u); g.quaternion.copy(_rqa); onGround(g); }
  }
  const T = A.t + (B.t - A.t) * u;   // (the race time of the picture: each car's damage as it was then - whole before its crash, not as it is now: CarMesh.replay)
  for (let n = 0; n < cars.length; n++) {
    const m = S.meshes.get(cars[n]); if (!m) continue; const q = n * 7;
    if (m._rew || _later(cars[n], T)) { m.replay(cars[n], T); m._rew = true; }
    const rx = A.f[q] + (B.f[q] - A.f[q]) * u, rz = A.f[q + 2] + (B.f[q + 2] - A.f[q + 2]) * u;
    _rqa.set(A.f[q + 3], A.f[q + 4], A.f[q + 5], A.f[q + 6]); _rqb.set(B.f[q + 3], B.f[q + 4], B.f[q + 5], B.f[q + 6]); _rqa.slerp(_rqb, u);
    const ry = A.f[q + 1] + (B.f[q + 1] - A.f[q + 1]) * u + TERRAIN.at(rx, rz), wa = A.w, wb = B.w, w = n * 4;
    // (the wheels as they were: how far they had turned - the record keeps it modulo SPIN_WRAP - the steering, the brake light, the DRS)
    if (wa && wb) { let ds = wb[w] - wa[w]; if (ds > SPIN_WRAP / 2) ds -= SPIN_WRAP; else if (ds < -SPIN_WRAP / 2) ds += SPIN_WRAP; m.pose(rx, ry, rz, _rqa, wa[w] + ds * u, wa[w + 1] + (wb[w + 1] - wa[w + 1]) * u, wa[w + 2] + (wb[w + 2] - wa[w + 2]) * u, (wa[w + 3] & 1) === 1, (wa[w + 3] & 2) === 2); }
    else { m.group.position.set(rx, ry, rz); m.group.quaternion.copy(_rqa); }
    // (on a circuit that is not flat - Austin: tilted with the ground under it, nose up the slope, leaning with the camber,
    //  as it is drawn live. The record is on the flat: the height of the ground was added, its angle was not - the cars
    //  sat level on the hills. Not a car in the air or a wreck: its whole attitude is in the record)
    if (TERRAIN.on && !((wa ? wa[w + 3] : 0) & 4)) { const gr = TERRAIN.grad(rx, rz, _gndG); m.group.quaternion.premultiply(_gndQ.setFromUnitVectors(_camUp, _gndN.set(-gr[0], 1, -gr[1]).normalize())); }
  }
}
/** every car's model back where the car really is */
function tpReplayRestore(r = TP.rep) { if (r?._scSave && scMesh) { const g = scMesh.group, s0 = r._scSave; g.position.copy(s0.p); g.quaternion.copy(s0.q); g.visible = s0.v; r._scSave = null; } for (const c of S.cars) { const m = S.meshes.get(c); if (m) { if (m._rew) { m._rew = false; m._dentVer = -1; m.replay(c, Infinity); } m.update(c, 0); if (c.hiddenAway || c._povHide) m.group.visible = false; } } }
/**
 * The replay in the window, taken to the whole picture (its FULL SCREEN button - ui/TVShow.js): the same clip from its
 * start, on the broadcast's own camera, the race held while it plays (as a full replay always is), and the feed
 * back to live after it.
 */
function tpReplayFull() {
  const r = TP.rep; if (!r || !r.win || !TP.on || TP.hl) return;
  if (PIP.grow) return;
  // (no wipe over it: the window itself grows to the whole picture, its frame with it - three quarters of a second -
  //  playing the clip from its start; there the broadcast's own camera takes the window's view and the replay goes on.
  //  The wipe closing over the whole feed while the window sat in it was two transitions at once)
  const el = TP.show?.pipEl, root = TP.gfx?.el, a = el?.getBoundingClientRect(), rr = root?.getBoundingClientRect(), cr = renderer.domElement.getBoundingClientRect();
  r.t = 0; r.k = 0; r.sg = 0; r.init = false; r.snap = true; r.ending = 0;
  if (!el || !a || !a.width) { tpReplayFullNow(r); return; }
  PIP.grow = { r, t0: performance.now(), dur: 750, g: 0, from: { left: a.left - rr.left, top: a.top - rr.top, width: a.width, height: a.height }, full: { left: cr.left - rr.left, top: cr.top - rr.top, width: cr.width, height: cr.height } };
}
/** the window has grown to the whole picture: the replay on the broadcast's own camera from here - the same view */
function tpReplayFullNow(r) {
  PIP.grow = null; if (TP.rep !== r) { TP.show?.pipReset(); return; }
  const label = r.label || `REPLAY · ${r.text}`;
  camera.position.copy(PIP.cam.position); camera.quaternion.copy(PIP.cam.quaternion); camera.fov = PIP.cam.fov; camera.updateProjectionMatrix();
  r.win = false; r.cam = camera; r.label = null; TP.fullAt = S.director?.time ?? TP.fullAt;
  r.hold = true; const was = r.onEnd; r.onEnd = () => { const fin = () => { if (TP.rep === r) { r.onEnd = null; tpReplayEnd(); } }; try { was?.(); } catch (e) { /* the window's own end */ } try { if (TP.on && !TP.hl) TP.fx.wipe('LIVE', '', fin); else fin(); } catch (e) { fin(); } };
  TP.fx.replaying(true, String(label).toUpperCase()); audio.quiet?.(); spray.clear(); SPRP.clear();
  PIP.k = 0; PIP.label = null; PIP.on = false; PIP.rect = null; TP.show?.pipReset();
}
/** the whole picture a replay (the highlights): the race held */
/**
 * The broadcast's sound: the cars round the picture (audio/Audio.js listen). An onboard shot: that car from its airbox,
 * the others round it. A trackside shot: the microphone at the camera. A helicopter's, or a camera far from its car:
 * a microphone by the track, near the car - as a broadcast is mixed, from the trackside microphones, not from the air.
 * A replay (motion): the cars' engines from how they move in it.
 */
function tpListen(dt, motion = false) {
  const d = S.director; if (!d) return;
  const sh = TP.tv?.shot, k = sh?.kind; let own = null, inside = false, mic = null;
  if (!motion && sh?.car && (k === 'tcam' || k === 'helmet' || k === 'rear')) { own = sh.car; inside = true; }
  // (the subject - in a replay its model, where the record has it)
  const rc = motion ? d.replay?.cars?.[TP.rep?.i] : null, subj = motion ? (rc ? S.meshes.get(rc)?.group.position || null : null) : sh?.car || null;
  if (!inside && subj) { const dx = camera.position.x - subj.x, dz = camera.position.z - subj.z, dd = Math.hypot(dx, dz) || 1; if (dd > 70 || (!motion && k === 'heli')) mic = { x: subj.x + dx / dd * 28, y: (subj.y || 0) + 3, z: subj.z + dz / dd * 28 }; }
  if (!motion) crowdFrame(dt, d, mic || camera.position, inside);
  audio.listen({ cam: camera, cars: S.cars, own, inside, mic, sc: d.sc?.car, scWarm: !motion && d.sc?.phase === 'sc', engineOf, motion, posOf: motion ? (c) => S.meshes.get(c)?.group.position || null : null, rain: d.weather?.rainAt?.(camera.position.x, camera.position.z) || 0, dt });
}
/**
 * The crowd and race control's tones (every frame of a race, live): the crowd by the stands near the microphone, its
 * swells - the lead changing hands, a crash (and its gasp), the restart after a safety car, a place gained for your car,
 * the flag (the broadcast's moments too: tpMoment); race control's tones as a safety car or a VSC comes out, and ends.
 */
const CROWD = { d: null };
function crowdFrame(dt, d, at, inside) {
  if (!d || d.mode !== 'race') { audio.crowdUpdate?.(dt, 0, 0, inside); return; }
  let near = 0; const st = W.stands?.stands;
  if (st && st.length) { let best = Infinity; for (const s of st) { const dd = Math.hypot(s.x - at.x, s.z - at.z) - (s.len || 40) / 2; if (dd < best) best = dd; } near = Math.max(0, Math.min(1, 1 - best / 220)); }
  const P = d.positions, lead = P.find((c) => !c.retired), ph = d.sc?.phase || 'green';
  if (CROWD.d !== d) { CROWD.d = d; CROWD.lead = lead; CROWD.ph = ph; CROWD.out = new Set(d.cars.filter((c) => c.retired)); CROWD.flag = false; CROWD.pos = null; }
  if (lead && CROWD.lead && lead !== CROWD.lead && d.world.racing && !d.leaderFinished) audio.cheer(0.9);
  CROWD.lead = lead;
  if (ph !== CROWD.ph) {
    if ((ph === 'sc' || ph === 'vsc' || ph === 'red') && CROWD.ph !== ph) audio.alert('out');
    else if (ph === 'scIn' || ph === 'vscEnd') audio.alert('end');
    if (ph === 'green' && CROWD.ph !== 'green') audio.cheer(0.7);   // (the restart)
    CROWD.ph = ph;
  }
  for (const c of d.cars) if (c.retired && !CROWD.out.has(c)) { CROWD.out.add(c); if (/accident|crash|collision|rolled|torn|wall/i.test(c.retireReason || '')) { audio.cheer(0.4); audio.gaspAt(near); } }
  if (d.leaderFinished && !CROWD.flag) { CROWD.flag = true; audio.cheer(1.6); }
  const p = d.player; if (p && !S.spectating) { const i = P.indexOf(p); if (CROWD.pos != null && i >= 0 && i < CROWD.pos && d.world.racing) audio.cheer(0.35); CROWD.pos = i; }
  audio.crowdUpdate(dt, d.world.racing || d.leaderFinished ? 0.05 + 0.2 * Math.pow(near, 1.5) : 0.04 + 0.1 * near, near, inside);
}
function tpReplayFrame(dt) { if (tpReplayStep(dt) && TP.rep) tpReplayPose(TP.rep); }
function tpReplayEnd() {
  const r = TP.rep; if (!r) return; TP.rep = null;
  if (!r.win) { TP.fx?.replaying(false); tpReplayRestore(r); if (TP.tv) TP.tv.shot = null; spray.clear(); SPRP.clear(); }   // (the feed cuts back in on a new shot)
  r.onEnd?.();
}
/**
 * Which replays the broadcast plays, and when. Not every incident is shown again: a small one has the chip (R) and is
 * yours to ask for. A BIG one - a moment worth 80 and more: a change of the lead, a car put out, a pile-up, a crash -
 * is played: once in the window soon after it (a collision's is the stewards' review, when they open it), and then
 * again as the whole picture when the race can spare it - a quiet stretch (nobody of the first eight or of yours in
 * the pit lane or called in, none of them within nine tenths of the car ahead, no flags), or behind a safety car once
 * the queue has formed, where the best of the race so far is shown too. The race holds for a whole-picture replay
 * (nothing is missed), there is at least a minute and a quarter between two of them under green, and R or Esc ends
 * one.
 */
function tpBoring(d) {
  if (!d.world.racing || d.done || d.leaderFinished || TP.rep || TP.hl || TP.form || TP.paused || S.simming || PIP.onb || TP.wiping) return false;
  const P = d.positions.filter((c) => !c.retired && !c.finished), ph = d.sc?.phase || 'green', lead = P[0]; if (!lead || lead.lap < 1 || d.lapsTotal - lead.lap <= 1) return false;
  const watch = [...new Set([...P.slice(0, 8), ...TP.cars.filter((c) => !c.retired)])];
  if (watch.some((c) => c.pitLane || c.inPit || c.pitRequested || c.spinning || c.offTrack)) return false;
  if (ph === 'sc') return d.time - (TP.scAt ?? d.time) > 28;   // (the queue has formed: everyone is waiting for the restart)
  if (ph !== 'green') return false;
  for (const c of watch) { const i = P.indexOf(c), a = P[i - 1]; if (a) { const g = d.world.gap?.(c, a); if (g != null && Math.abs(g) < 0.9) return false; } }
  return true;
}
function tpReplays(d, dt) {
  if (!TP.on || d.mode !== 'race' || !TP.fx || TP.skip) return;   // (nothing played again over a skip: after it)
  const ph = d.sc?.phase || 'green'; if (ph === 'sc' && TP.scPh !== 'sc') { TP.scAt = d.time; TP.scFull = 0; } TP.scPh = ph;
  // (a big moment, again in the window - once, when the window is free; not one over another)
  const a = TP.autoRep;
  if (a) { if (d.time - a.t > 26 || d.done || d.leaderFinished) TP.autoRep = null; else if (!TP.rep && !TP.hl && !PIP.onb && d.time - (TP.winAt ?? -99) > 16 && tpReplayStart({ text: a.text, cars: a.cars, t: a.t }, { F: a.F })) { TP.autoRep = null; TP.winAt = d.time; } }
  // (the whole picture, when the race can spare it)
  TP.boreT = tpBoring(d) ? (TP.boreT || 0) + dt : 0;
  const sc = ph === 'sc', since = d.time - (TP.fullAt ?? -999);
  if (TP.boreT < (sc ? 3 : 5) || since < (sc ? 20 : 75) || (sc && (TP.scFull || 0) >= 3)) return;
  const C = (TP.clips || []).filter((c) => !c.full && d.time - c.t > 14 && c.score >= (sc ? 55 : 80)).sort((x, y) => y.score - x.score)[0]; if (!C) return;
  C.full = true; TP.fullAt = d.time; TP.boreT = 0; TP.wiping = true; if (sc) TP.scFull = (TP.scFull || 0) + 1;
  TP.fx.wipe('REPLAY', String(C.text).toUpperCase(), () => { TP.wiping = false; if (!TP.on || S.director !== d || d.done) return; tpReplayStart({ text: C.text, cars: C.cars, t: C.t }, { full: true, F: C.F, label: `REPLAY · ${C.text}`, onEnd: () => { const rr = TP.rep, fin = () => { if (rr && TP.rep === rr) { rr.onEnd = null; tpReplayEnd(); } }; try { if (TP.on && !TP.hl) TP.fx.wipe('LIVE', '', fin); else fin(); } catch (e) { fin(); } } }); });
}
/**
 * The race's moments, for the highlights at the flag. Every one comes with what it is worth (ui/TVExtras.js: a pass by
 * the place it was for - the lead most, tenth little - and more between rivals, team-mates, your cars, in the last
 * laps; a spin by where the car was running; a crash; a collision the stewards opened a case on, by how bad). Moments
 * within a few seconds of each other among the same cars, or cars together on the road, are ONE moment and worth more:
 * a car that takes two or three places in one move, places changing hands all through a group, a pile-up. Its
 * stretch of the record is cut a couple of seconds after it ends; the ten best are kept, and the six best of those
 * are the highlights, in the order they happened.
 */
function tpMoment(e) {
  const d = S.director; if (!d || !TP.on || d.mode !== 'race' || !e?.cars?.length) return;
  if (!TP.skip) audio.cheer?.((e.score || 0) >= 80 ? 0.8 : (e.score || 0) >= 40 ? 0.45 : 0.2);   // (the crowd: an overtake, a spin, a crash - by what it was worth)
  // (not one the skip has stopped for already: its cars in trouble when the skip began - the broadcast's line for a
  //  spin comes a moment after the spin)
  if (TP.skip && e.kind === 'pass' && (e.score || 0) < 60 && e.cars.some((c) => d.time - (TP.skipCool?.get(c) ?? -99) < 30)) { /* (the same fight's pass: on) */ }
  else if (TP.skip && e.kind !== 'pass' && tpSkipSame(d, e.cars)) { /* (the accident the skip stopped for already) */ }
  else if (TP.skip && !e.cars.every((c) => TP.skip.bad.has(c) || d.time - (TP.skipHurt?.get(c) ?? -99) < 3 && d.time - TP.skip.t0 < 3) && ((e.score || 0) >= 40 || e.cars.some((c) => TP.cars.includes(c)))) { if (e.kind !== 'pass') TP.skipLast = { t: d.time, cars: [...e.cars] }; tpSkipEnd(String(e.text || 'something happened')); }
  const M = TP.moments || (TP.moments = []), L = W.track.length, near = (a, b) => { let x = Math.abs(a.s - b.s) % L; if (x > L / 2) x = L - x; return x < 70; };
  const g = M.find((m) => !m.cut && e.t - m.t0 < 10 && (e.t - m.t1 < 4.5 || e.t - (m.tb ?? -99) < 2) && (e.cars.some((c) => m.cars.includes(c)) || e.cars.some((c) => m.cars.some((o) => near(c, o)))));
  if (g) { g.ev.push(e); g.t1 = Math.max(g.t1, e.t); for (const c of e.cars) if (!g.cars.includes(c)) g.cars.push(c); return; }
  M.push({ t0: e.t, t1: e.t, cars: [...e.cars], ev: [e], cut: false });
}
/** a moment's words and worth, from what it holds */
function tpMomentSum(m) {
  const E = m.ev, P = E.filter((e) => e.kind === 'pass'), H = E.filter((e) => e.kind === 'hit' || e.kind === 'crash'), sn = (c) => surname(c.name), ordn = (n) => `${n}${['th', 'st', 'nd', 'rd'][n % 100 > 10 && n % 100 < 14 ? 0 : Math.min(4, n % 10) % 4]}`;
  let score = Math.max(...E.map((e) => e.score || 0)) + 13 * (E.length - 1), text = E.slice().sort((a, b) => (b.score || 0) - (a.score || 0))[0].text;
  const list = (C) => C.length <= 1 ? C.map(sn).join('') : `${C.slice(0, -1).map(sn).join(', ')} and ${sn(C[C.length - 1])}`;
  const hitCars = [...new Set(H.flatMap((e) => e.cars))];
  if (hitCars.length >= 3) { score += 34 + 8 * (hitCars.length - 3); text = `a pile-up: ${list(hitCars.slice(0, 5))}`; }
  // (a pass and a contact between the same two: the fight it was, and its cars the picture's)
  else if (H.length && P.some((p) => H.some((h) => h.cars.includes(p.a) && h.cars.includes(p.b)))) { const p = P.find((q) => H.some((h) => h.cars.includes(q.a) && h.cars.includes(q.b))); text = `${sn(p.a)} and ${sn(p.b)}: contact in the fight for ${ordn(p.pos)}`; score += 10; m.pair = [p.a, p.b]; }
  else if (P.length >= 2) {
    const by = new Map(); for (const p of P) by.set(p.a, (by.get(p.a) || 0) + 1); const [star, n] = [...by.entries()].sort((a, b) => b[1] - a[1])[0], top = Math.min(...P.map((p) => p.pos));
    if (n >= 2) { text = `${sn(star)} takes ${n === 2 ? 'two' : n === 3 ? 'three' : n} places in one move, up to ${ordn(Math.min(...P.filter((p) => p.a === star).map((p) => p.pos)))}`; score += 16; }
    else { text = `${P.length} changes of place in the fight for ${ordn(top)}`; score += 10; }
  }
  return { text, score };
}
/**
 * Is a moment still going on? A clip was cut a fixed two seconds after its last event - after the touch and before
 * the car it sent off reached the wall, after the place changed hands and with the two of them still wheel to
 * wheel. It is held now for as long as a car of it is spinning, in the air, a wreck still moving or off the road
 * at speed, or two that have swapped places still overlap.
 */
function tpMomentBusy(m, d) {
  for (const c of m.cars) if (c.spinning || c.air || ((c.wreck || c.retired) && c.speed > 2.5) || (c.offTrack && c.speed > 10)) return true;
  for (const e of m.ev) if (e.kind === 'pass' && e.a && e.b && !e.a.retired && !e.b.retired && !e.a.pitLane && !e.b.pitLane && Math.abs(d.planDs(e.a.s, e.b.s)) < 6.5 && Math.abs(e.a.d - e.b.d) < 5) return true;
  return false;
}
/** the moments that are over: each one's stretch of the record cut and kept (the ten best) */
function tpMomentsCut(d) {
  const M = TP.moments; if (!M || !M.length) return; const R = d.replay; if (!R || R.frames.length < 30) return;
  for (const m of M) {
    if (m.cut) continue;
    // (over when nothing of it has been going on for a second and a half - and never longer than eleven seconds
    //  from its first event: the record holds eighteen)
    if (tpMomentBusy(m, d)) m.tb = d.time;
    // (and a second more after that: the run-out a replay's closing wipe plays over - tpReplayStep - the action itself never under it)
    if (d.time < Math.min(Math.max(m.t1 + 3.4, (m.tb ?? -99) + 2.6), m.t0 + 12)) continue; m.cut = true;
    const F = R.frames.filter((f) => f.t >= Math.max(R.frames[0].t, m.t0 - 3.4) && f.t <= d.time); if (F.length < 24) continue;
    const S0 = tpMomentSum(m), lead = m.ev.slice().sort((a, b) => (b.score || 0) - (a.score || 0))[0];
    const C = TP.clips || (TP.clips = []); C.push({ text: S0.text, cars: (m.pair || [lead.cars[0], lead.cars[1] || m.cars.find((c) => c !== lead.cars[0])]).filter(Boolean), t: lead.t, F, score: S0.score });
    // (a big moment is played again in the window - a collision's is the stewards' review, when they open it)
    if (S0.score >= 80 && !m.ev.some((e) => e.kind === 'hit')) TP.autoRep = C[C.length - 1];
    if (C.length > 10) { let lo = 0; for (let i = 1; i < C.length; i++) if (C[i].score < C[lo].score) lo = i; C.splice(lo, 1); }
  }
  TP.moments = M.filter((m) => !m.cut);
}
/** (a moment offered as a replay: the offer's own business - the highlights are chosen by tpMoment) */
function tpClipOld(e) {
  const R = S.director?.replay; if (!R || R.frames.length < 30) return;
  const F = R.frames.filter((f) => f.t >= Math.max(R.frames[0].t, e.t - 3.6) && f.t <= e.t + 2.2); if (F.length < 24) return;   // (the moment and a couple of seconds after it: not everything since)
  const L = TP.clips || (TP.clips = []); L.push({ text: e.text, cars: e.cars, t: e.t, F }); if (L.length > 7) L.splice(1, 1);   // (the first is kept: the start's)
}
/** the race in a minute, at the flag: the moments kept, one after another, the whole picture (Esc / Space / Enter: on) */
function tpHighlights(done) {
  // (the six that were worth most, in the order they happened)
  const L = (TP.clips || []).slice().sort((a, b) => (b.score || 0) - (a.score || 0)).slice(0, 6).sort((a, b) => a.t - b.t); TP.clips = []; TP.moments = [];
  if (L.length < 2 || !S.director?.replay || !TP.gfx || !TP.fx) { done(); return; }
  let k = 0, over = false; const el = TP.gfx.el;
  // (between one moment and the next: the picture dips to black and comes back)
  const fd = $('fade'), dip = (on) => { if (!fd) return; fd.style.transition = 'opacity .22s ease'; fd.style.opacity = on ? '1' : '0'; };
  const end = () => { if (over) return; over = true; TP.hl = false; TP.hlEnd = null; dip(false); removeEventListener('keydown', key, true); if (TP.rep) { TP.rep.onEnd = null; tpReplayEnd(); } el.classList.remove('hl'); el.classList.add('hidden'); document.body.classList.remove('tp-hl'); TP.fx.replaying(false); done(); };
  const key = (ev) => { if (ev.code === 'Escape' || ev.code === 'Enter' || ev.code === 'Space') { ev.preventDefault(); ev.stopPropagation(); end(); } };
  // (between one moment and the next, into the first and out of the last: the slats close over the picture, the next is under them when they open - ui/TVExtras.js wipe)
  const next = () => { if (over) return; if (k >= L.length) { TP.fx.wipe('LIVE', 'THE RESULT', () => end()); return; } if (TP.rep) { TP.rep.onEnd = null; tpReplayEnd(); }   /* (the clip before, held to here under the closed wipe: ended now - the last one by end(), under its own) */ const c = L[k++]; el.classList.remove('hidden'); el.classList.add('hl'); if (!tpReplayStart(c, { full: true, F: c.F, speed: 1, label: `HIGHLIGHTS ${k}/${L.length} · ${c.text}`, onEnd: () => { if (over) return; if (k >= L.length) next(); else TP.fx.wipe('REPLAY', `${k + 1} / ${L.length}`, () => next()); } })) next(); };
  // (TP.hl: the race stays held from the first moment to the last - between two of them too, or the finished race's own frame runs on under the reel)
  // (a net under it - never held here for good: ninety seconds of the reel's own time, counted by the frames it is drawn in, not by the clock on the wall)
  TP.hl = true; TP.hlT = 0; TP.hlEnd = end; document.body.classList.add('tp-hl'); addEventListener('keydown', key, true);
  el.classList.remove('hidden'); el.classList.add('hl'); TP.fx.wipe('HIGHLIGHTS', `${L.length} MOMENTS`, () => next());
}
/**
 * The picture in the picture: a second camera's view drawn in a frame over the feed (ui/TVShow.js makes the frame) -
 * a car of yours in the pit lane while the feed is elsewhere, the attacker's onboard in a fight seen from the fence,
 * an instant replay in its window while the race runs on.
 */
const PIP = { cam: new THREE.PerspectiveCamera(40, 16 / 9, 0.3, 4000), ctl: null, on: false, rect: null, mode: null, car: null, pos: null, look: new THREE.Vector3() };
function tpPip(dt) {
  const d = S.director, sh = TP.tv?.shot, r = TP.rep; let label = null, big = false;
  // (growing to the whole picture - tpReplayFull: eased in and out; there, the broadcast's camera takes over)
  if (PIP.grow) { const G = PIP.grow; if (TP.rep !== G.r || !G.r.win) { PIP.grow = null; TP.show?.pipReset(); } else { const u = Math.min(1, (performance.now() - G.t0) / G.dur); G.g = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; if (u >= 1) { tpReplayFullNow(G.r); return; } } }
  if (r && r.win) { if (tpReplayStep(dt) && TP.rep) { label = (TP.rep.label || `REPLAY · ${TP.rep.text}`).toUpperCase(); big = true; PIP.mode = 'rep'; } }
  else if (d && d.mode === 'race' && !d.done && d.world.racing && !d.leaderFinished && sh && TP.show) {
    const pc = TP.cars.find((c) => (c.pitLane || c.inPit) && !c.retired && sh.car !== c), ps = W.pit?.samples;
    if (pc && ps) {
      if (PIP.mode !== 'pit' || PIP.car !== pc) { PIP.mode = 'pit'; PIP.car = pc; PIP.pos = null; }
      let bi = 0, bd = Infinity; for (let i = 0; i < ps.n; i += 4) { const dd = (ps.px[i] - pc.x) ** 2 + (ps.pz[i] - pc.z) ** 2; if (dd < bd) { bd = dd; bi = i; } }
      if (PIP.pos && (PIP.posI < bi - 95 / ps.ds || PIP.posI - bi > 120 / ps.ds)) PIP.pos = null;   // (the car is a long way past it: the next one down the lane)
      if (!PIP.pos) { const j = Math.max(0, Math.min(ps.n - 1, bi + Math.round(60 / ps.ds))), off = W.pit.trackSide * W.pit.halfWidth * 0.7, x = ps.px[j] + ps.nx[j] * off, z = ps.pz[j] + ps.nz[j] * off; PIP.pos = new THREE.Vector3(x, TERRAIN.at(x, z) + 7, z); PIP.posI = j; }
      const cy = TERRAIN.at(pc.x, pc.z) + 0.8; PIP.cam.position.copy(PIP.pos); PIP.cam.up.set(0, 1, 0); PIP.cam.lookAt(pc.x, cy, pc.z); PIP.cam.fov = Math.max(9, Math.min(50, 800 / Math.max(10, Math.hypot(pc.x - PIP.pos.x, pc.z - PIP.pos.z)))); PIP.cam.updateProjectionMatrix();
      label = `PIT LANE · ${surname(pc.name)}`.toUpperCase(); PIP.live = { mode: 'pit', car: pc };
    } else {
      // (the attacker's onboard, in a battle the feed is on from outside. Once up it is the battle's, not the shot's: it
      //  stays through the feed's cuts while the two are together, through the move itself and a few seconds past it -
      //  it used to go with the next cut, which is to say as the car pulled out to pass)
      let B = PIP.onb; const P = d.positions, L = W.track.length, ds = (a, b) => { let x = (a.s - b.s) % L; if (x > L / 2) x -= L; else if (x < -L / 2) x += L; return x; };
      if (B) {
        B.t += dt; const a = B.c, o = B.o, gone = a.retired || o.retired || a.pitLane || o.pitLane || a.hiddenAway, gap = gone ? 999 : Math.abs(ds(a, o));
        if (!B.passAt && !gone && ds(a, o) > 2) B.passAt = B.t;   // (through: a few seconds of the road ahead, then away)
        const onIt = sh.car === a && (sh.kind === 'tcam' || sh.kind === 'helmet' || sh.kind === 'rear');   // (the feed itself has gone onboard with it)
        if (gone || onIt || (B.passAt && B.t - B.passAt > 4) || (gap > 45 && B.t > 6) || (gap > 16 && B.t > 40) || B.t > 75) { PIP.onb = B = null; PIP.onbAt = TP.tv.t; }
      }
      if (!B && sh.why === 'battle' && sh.other && (sh.kind === 'track' || sh.kind === 'heli') && TP.tv.cuts % 2 === 0 && !sh.other.retired && TP.tv.t - (PIP.onbAt ?? -99) > 6) {
        const c = P.indexOf(sh.car) > P.indexOf(sh.other) ? sh.car : sh.other;   // (the one attacking: its onboard)
        B = PIP.onb = { c, o: c === sh.car ? sh.other : sh.car, t: 0, passAt: 0 };
      }
      if (B) {
        const c = B.c; if (!PIP.ctl) { PIP.ctl = new CockpitCamera(PIP.cam); PIP.ctl.onboardOnly = true; }
        PIP.mode = 'onb'; PIP.ctl.mode = 'tcam'; PIP.ctl.back = false; PIP.ctl.lookIn = 0; PIP.ctl.update(c, dt, W.track); if (TERRAIN.on) { PIP.cam.position.y += TERRAIN.at(c.x, c.z); PIP.cam.updateMatrixWorld(); }
        label = `ONBOARD · ${surname(c.name)}`.toUpperCase(); PIP.live = { mode: 'onb', car: c };
      } else PIP.mode = null;
    }
  } else { PIP.mode = null; PIP.onb = null; }
  // (the window closing: its camera stays what it was to the last - the onboard still bolted to its car, the pit lane's
  //  still on its car; left where it stood, the car drove out of it and for a moment it was a camera behind the car)
  if (!label && (PIP.k || 0) > 0.02 && PIP.live && !(r && r.win) && !PIP.big) {
    const L = PIP.live, c = L.car;
    if (L.mode === 'onb' && PIP.ctl && c && !c.hiddenAway) { PIP.ctl.mode = 'tcam'; PIP.ctl.back = false; PIP.ctl.lookIn = 0; PIP.ctl.update(c, dt, W.track); if (TERRAIN.on) { PIP.cam.position.y += TERRAIN.at(c.x, c.z); PIP.cam.updateMatrixWorld(); } }
    else if (L.mode === 'pit' && PIP.pos && c) { PIP.cam.position.copy(PIP.pos); PIP.cam.up.set(0, 1, 0); PIP.cam.lookAt(c.x, TERRAIN.at(c.x, c.z) + 0.8, c.z); }
  }
  if (label) { PIP.label = label; PIP.big = big; } else if ((PIP.k || 0) <= 0.02) PIP.live = null;
  PIP.k = Math.max(0, Math.min(1, (PIP.k || 0) + (label ? 1 : -1) * Math.min(0.2, (dt || 0.016) * 2.5)));
  const shown = PIP.k > 0.02 && PIP.label;
  const rp = TP.rep && TP.rep.win ? TP.rep : null, rpF = rp ? rp.F : null;
  PIP.on = !!shown; PIP.rect = TP.show ? TP.show.pip(shown ? PIP.label : null, PIP.big, PIP.k, rpF ? { p: rp.t / Math.max(0.1, rpF[rpF.length - 1].t - rpF[0].t), slow: !!rp.slow, grow: PIP.grow && PIP.grow.r === rp ? PIP.grow : null } : null) : null; if (!shown) PIP.label = null;
}
function pipRender() {
  const r = PIP.rect, cv = renderer.domElement, cr = cv.getBoundingClientRect(); if (!r || r.width < 60 || !cr.width) return;
  const x = r.left - cr.left + 2, y = cr.bottom - r.bottom + 2, w = r.width - 4, h = r.height - 4, rep = TP.rep && TP.rep.win ? TP.rep : null;
  // (the window opens from a line: only what is between its two halves is drawn - ui/TVShow.js pipOpen, the same numbers as its frame)
  const [kx, ky] = pipOpen(PIP.k ?? 1), sw = Math.max(0, w * kx), sh = Math.max(0, h * ky - 2); if (sw < 2 || sh < 2) return;
  if (rep) tpReplayPose(rep);
  PIP.cam.near = camera.near; PIP.cam.far = camera.far; PIP.cam.aspect = w / h; PIP.cam.updateProjectionMatrix();
  // (what is drawn near and what is left out far off - the kerbs, the lines, the fences - is worked out for the main
  //  camera: for this one's view it is worked out again, and put back after. The window showed a road without kerbs.)
  cullBuildings(PIP.cam.position); for (const m of S.meshes.values()) m.detail(PIP.cam.position, 1); env.sky.position.copy(PIP.cam.position); env.sky.updateMatrixWorld();
  renderer.setScissorTest(true); renderer.setScissor(x + (w - sw) / 2, y + (h - sh) / 2, sw, sh); renderer.setViewport(x, y, w, h);
  try { renderer.render(scene, PIP.cam); } finally { renderer.setScissorTest(false); renderer.setViewport(0, 0, cr.width, cr.height); if (rep) tpReplayRestore(); cullBuildings(); for (const m of S.meshes.values()) m.detail(camera.position, carZoom()); env.sky.position.copy(camera.position); env.sky.updateMatrixWorld(); }
}
/**
 * The pit wall as you want it at the start of every race (SAVE AS MY DEFAULT on the wall; localStorage
 * f1sim-tp-defaults): each car's tyre / fuel / ERS modes, its orders, who makes its calls, and the camera. RESET forgets
 * it. A plan chosen on the strategy screen is still followed unless your default is to make the calls yourself.
 */
const TP_DEF_KEY = 'f1sim-tp-defaults';
function tpDefaults() { try { const D = JSON.parse(localStorage.getItem(TP_DEF_KEY) || 'null'); return D && Array.isArray(D.cars) ? D : null; } catch (e) { return null; } }
function tpDefApply(c, i, D) {
  const v = D?.cars?.[i], m = c.mgr; if (!v || !m) return;
  for (const k of ['tyre', 'fuel', 'ers']) if (MODES[k]?.[v.modes?.[k]]) m.modes[k] = v.modes[k];
  for (const [k, o] of Object.entries(v.orders || {})) if (ORDERS[k]?.opts[o]) m.orders[k] = o;
  if (v.calls === 'you') { m.calls = 'you'; m.manual = true; }
}
function tpDefSave(clear) {
  try {
    if (clear) {
      localStorage.removeItem(TP_DEF_KEY);
      for (const c of TP.cars) { c.mgr.modes = { tyre: 'std', fuel: 'std', ers: 'bal' }; c.mgr.orders = defaultOrders(); tpModes(c); }
      TP.wall?.radio('Pit wall', 'Saved set-up forgotten. Both cars back on the standard one, and every race starts on it.');
    } else {
      localStorage.setItem(TP_DEF_KEY, JSON.stringify({ cars: TP.cars.map((c) => ({ modes: { ...c.mgr.modes }, orders: { ...c.mgr.orders }, calls: c.mgr.calls })), cam: TP.cam }));
      TP.wall?.radio('Pit wall', 'Saved. Every race starts with the wall set up like this - modes, orders, calls and camera.');
    }
  } catch (e) { TP.wall?.radio('Pit wall', 'Could not save that here: the browser will not keep it.'); }
}
/**
 * The formation lap (the team principal's race, before the lights). The race itself waits on the grid, not a step of it
 * run: the cars are driven round by this - pulled away from their slots in order, seen again half a lap on weaving to
 * warm their tyres, then brought back to form up - and put back exactly where they stood (Car.placeOnTrack, as the
 * race director placed them), so the race that follows is the race there would have been. About 40 s; Space skips.
 */
function tpFormStart() {
  const d = S.director, tr = W.track; if (!TP.on || !d || d.mode !== 'race' || TP.form || d.world.racing || !tr) return false;
  const cars = d.cars.filter((c) => c.gridSlot && c.gridPos && !c.retired).sort((a, b) => a.gridPos - b.gridPos); if (cars.length < 2) return false;
  // (the order on the tower: the grid's - the race director has not run a step yet, and its own order is the entry list's until it has)
  if (Array.isArray(d.positions)) d.positions.sort((a, b) => (a.gridPos || 99) - (b.gridPos || 99));
  TP.form = { t: 0, ph: 'grid', cars, st: new Map(cars.map((c, i) => [c, { i, rem: 0, v: 0, px: c.x, pz: c.z, jump: true, rpm: c.rpm, thr: c.throttle }])), shot: null, hold: 0 };
  return true;
}
function tpFormFrame(dt) {
  const F = TP.form, d = S.director, tr = W.track; if (!F || !d || !tr) return;
  F.t += dt; const t = F.t, cars = F.cars, mine = TP.cars.find((c) => F.st.has(c)) || cars[0];
  const T0 = 5.5, T1 = T0 + 12, T2 = T1 + 11, ph = t < T0 ? 'grid' : t < T1 ? 'away' : t < T2 ? 'mid' : 'form';
  if (ph !== F.ph) { F.ph = ph; for (const st of F.st.values()) { st.jump = true; if (ph === 'form') { st.rem = 200 + 5 * st.i; st.v = 30; } } }
  const shot = (kind, car) => { if (!F.shot || F.shot.kind !== kind || F.shot.car !== car) { F.shot = { kind, car, why: 'form' }; TP.tv.force(F.shot); } };
  // (a car put on the road: nose along the way it is going - the weave shows - its engine turning for the sound)
  const put = (c, st, sAt, lat, v) => { c.placeOnTrack(tr.wrapS(sAt), lat, v); const dx = c.x - st.px, dz = c.z - st.pz; if (!st.jump && v > 1.5 && dx * dx + dz * dz > 1e-4) c.th = Math.atan2(dz, dx); st.jump = false; st.px = c.x; st.pz = c.z; c.rpm = Math.min(12500, 3800 + v * 240); c.throttle = v > 1 ? 0.3 : 0.05; };
  const weave = (st, sAt, amp) => { const w = Math.sin(t * 2.2 + st.i * 1.3), side = w < 0 ? -1 : 1, room = Math.max(0.4, (tr.edgeAt ? tr.edgeAt(tr.idxAtS(tr.wrapS(sAt)), side) : tr.halfWidth) - 1.6); return w * Math.min(amp, room); };
  if (ph === 'grid') shot('grid', cars[0]);
  else if (ph === 'away') {
    const u0 = t - T0;
    for (const [c, st] of F.st) { const u = Math.max(0, u0 - st.i * 0.28), tv = Math.min(u, 4.7), dist = 2.75 * tv * tv + Math.max(0, u - 4.7) * 25.85, k = Math.min(1, dist / 70), e = k * k * (3 - 2 * k), sAt = c.gridSlot.s + dist; put(c, st, sAt, c.gridSlot.d * (1 - e) + weave(st, sAt, 2.4) * e, Math.min(25.85, 5.5 * u)); }
    if (u0 < 6.5) shot('grid', cars[0]); else shot('heli', cars[Math.min(3, cars.length - 1)]);
  } else if (ph === 'mid') {
    const u = t - T1, lead = cars[0].gridSlot.s + tr.length * 0.5 + 30 * u;
    for (const [c, st] of F.st) { const sAt = lead - 15 * st.i; put(c, st, sAt, weave(st, sAt, 2.3), 30); }
    if (u < 5.5) shot('track', cars[Math.min(4, cars.length - 1)]); else shot('tcam', mine);
  } else {
    let moving = 0;
    for (const [c, st] of F.st) { st.v = Math.min(30, Math.sqrt(10 * Math.max(0, st.rem)) + 0.4); st.rem = Math.max(0, st.rem - st.v * dt); if (st.rem > 0.02) moving++; const k = Math.min(1, st.rem / 80), e = k * k * (3 - 2 * k), sAt = c.gridSlot.s - st.rem; put(c, st, sAt, c.gridSlot.d * (1 - e) + weave(st, sAt, 2.2) * e, st.rem > 0.02 ? st.v : 0); }
    if (t - T2 < 5.5) shot('track', cars[0]); else shot('grid', cars[0]);   // (from the fence as they come to the grid - the helicopter there has the pit building's roof under it)
    if (!moving) { F.hold += dt; if (F.hold > 1.2) { tpFormEnd(); return; } }
  }
  for (const c of S.cars) { const m = S.meshes.get(c); if (m) m.update(c, dt); }
  tpCamera(dt);
  tpListen(dt); audioLive = true;
}
/** the formation lap over (run out, or skipped): every car back on its slot as the race director placed it; the lights next */
function tpFormEnd() {
  const F = TP.form; if (!F) return; TP.form = null; TP.formed = true;
  for (const [c, st] of F.st) { c.placeOnTrack(c.gridSlot.s, c.gridSlot.d, 0); c.rpm = st.rpm; c.throttle = st.thr; }
  for (const c of S.cars) S.meshes.get(c)?.update(c, 0);
  TP.tv?.force(null);
}
/**
 * A cutaway asked of the director (camera/TVDirector.js cutaway): not while you keep a camera or follow a car, and not
 * one on top of another - twenty seconds between them unless it must be shown (o.must). o.view: its own camera.
 */
function tpAway(kind, car, o = {}) {
  const tv = TP.tv; if (!TP.on || !tv || !car || TP.form || tv.camKind !== 'auto' || tv.followCar) return false;
  if (!o.must && tv.t - (TP.awayAt ?? -99) < 20) return false;
  TP.awayAt = tv.t; tv.cutaway(kind, car, o.within ?? 7, o.view || null); return true;
}
/** the pit wall's faces: calm at their screens, on their feet, heads down (world/TVProps.js) */
function tpAwayWall(car, mood, must = false, within = 7) {
  const P = TP.props; if (!P?.wall || !car) return false;
  const tv = TP.tv; if (!must && tv.t - (TP.awayAt ?? -99) < 20) return false;
  P.setMood(mood); const v = P.wallView(); if (!v) return false;
  return tpAway('wall', car, { within, must, view: { pos: v.pos, look: v.look, fov: v.fov, dur: mood === 'calm' ? 3.2 : 4.2 } });
}
/** the cutaways that wait on the world: a marshal's flag once the posts are out, a driver walking from a stopped car, your car at the flag */
function tpAways(dt) {
  const d = S.director, tv = TP.tv, tr = W.track; if (!d || !tv || !tr || d.mode !== 'race' || TP.form) return;
  // a marshal's post: beside it behind the barrier, looking down the road at the flag (through the fence from the road if that is all there is)
  const A = TP.awayWant;
  if (A && tv.t > A.until) TP.awayWant = null;
  else if (A && tv.t >= (A.from || 0)) {
    const sp = S.flags?.spot?.(A.want);
    if (sp) {
      TP.awayWant = null;
      const look = new THREE.Vector3(sp.x, sp.y + (A.want === 'chequered' ? 1.2 : 1.45), sp.z), C = [];
      if (A.want === 'chequered') { const f = tr.sample(tr.wrapS(sp.s - 9), sp.side * Math.max(0, tr.wallAt(tr.idxAtS(sp.s), sp.side) - 10)); C.push(new THREE.Vector3(f.x, TERRAIN.at(f.x, f.z) + 2.4, f.z)); }
      else {
        const tx = sp.cx - sp.x, tz = sp.cz - sp.z, tl = Math.hypot(tx, tz) || 1;   // (toward the road)
        C.push(new THREE.Vector3(sp.x + sp.ux * 7.5 - tx / tl * 1.7, sp.y + 0.95, sp.z + sp.uz * 7.5 - tz / tl * 1.7), new THREE.Vector3(sp.x + sp.ux * 5 - tx / tl * 2.4, sp.y + 0.95, sp.z + sp.uz * 5 - tz / tl * 2.4), new THREE.Vector3(sp.x + sp.ux * 5.5 + tx / tl * 4.6, sp.y + 0.6, sp.z + sp.uz * 5.5 + tz / tl * 4.6));   // (behind the barrier with him, clear of the fence beside him; or from the verge)
      }
      const pos = C.find((p) => tvClear(p.x, p.y, p.z, look.x, look.y, look.z)) || (A.want === 'chequered' ? C[0] : null);
      if (pos) tpAway('marshal', d.positions.find((c) => !c.retired) || d.positions[0], { within: A.want === 'chequered' ? 18 : 8, must: true, view: { pos, look, fov: A.want === 'chequered' ? 30 : 38, dur: 3.6 } });
    }
  }
  // a car stopped out on the circuit, its driver unhurt: he walks away from it (once it has stood still a moment)
  for (const c of d.positions) {
    if (!c.retired || TP.walked.has(c)) continue;
    if (c.hiddenAway || c.pitLane || c.inPit || c.injured || c.air || c.isSC || d.leaderFinished) { if (c.hiddenAway || c.pitLane || c.inPit || c.injured) TP.walked.add(c); continue; }
    const still = Math.abs(c.speed) < 0.6 ? (TP.stillT.get(c) || 0) + dt : 0; TP.stillT.set(c, still); if (still < 2.2) continue;
    TP.walked.add(c);
    const w = TP.props?.walker(c, tr); if (!w) continue;
    const look = () => _wkLook.set(w.pos.x, w.pos.y + 1.05, w.pos.z), l0 = look();
    const pos = TP.props.walkCams(w, tr).find((p) => tvClear(p.x, p.y, p.z, l0.x, l0.y, l0.z));
    if (pos) tpAway('walk', c, { within: 16, must: TP.cars.includes(c), view: { pos, look, fov: 30, dur: 5.5 } });
  }
  // your car home: the wall
  for (const c of TP.cars) if (c.finished && !c._tvHome) { c._tvHome = true; const pos = d.positions.indexOf(c) + 1; tpAwayWall(c, pos <= 10 ? 'good' : 'calm', true, 24); }
}
const _wkLook = new THREE.Vector3();
/** what the commentary and the director are told happened (ui/TVShow.js LINES): a line, and what goes with it - the crowd's roar, a cutaway */
function tpSay(k, x = {}) {
  const d = S.director; if (!TP.show || !d) return;
  if (k !== 'pass' && k !== 'passLead') TP.show.say(k, x);   // (a pass is not announced anywhere now - no line in the column, none from the commentary; the picture has it)
  try {
    const mineOf = (n) => TP.cars.find((c) => surname(c.name) === n) || null;
    if (k === 'passLead') { const m = x.mine && mineOf(x.a); if (!(m && tpAwayWall(m, 'good'))) tpAway('crowd', d.positions.find((c) => !c.retired), { within: 7 }); }
    else if (k === 'pass' && x.mine && x.pos <= 3 && mineOf(x.a)) tpAwayWall(mineOf(x.a), 'good');
    if (k === 'outMine' && x.car && !d.leaderFinished) { if (x.car.pitLane || x.car.inPit) tpAway('garage', x.car, { within: 9, must: true }); else tpAwayWall(x.car, 'bad', true); }
    if (k === 'stopA') { const m = mineOf(x.who); if (m) tpAwayWall(m, 'calm'); }
    if (k === 'touch' && (mineOf(x.a) || mineOf(x.b))) tpAwayWall(mineOf(x.a) || mineOf(x.b), 'bad');
    if (k === 'sc' || k === 'vsc') TP.awayWant = { kind: 'marshal', want: null, from: TP.tv.t + 3.4, until: TP.tv.t + 12 };   // (after the safety car's own banner)   // (the yellow flags at the post before it - once the posts are out)
    if (k === 'green') TP.awayWant = { kind: 'marshal', want: 'green', from: TP.tv.t + 2.6, until: TP.tv.t + 8 };
    if (k === 'passLead' || (k === 'pass' && x.mine)) audio.play?.('crowd', { gain: 0.4, fadeIn: 0.25 })?.stop?.(4);
    if (k === 'spin' || k === 'touch') audio.play?.('gasp', { gain: 0.35 })?.stop?.(3);
    if (k === 'replay') { audio.beep?.(660, 0.08, 0.07); setTimeout(() => { try { audio.beep?.(990, 0.1, 0.07); } catch (e) { /* no sound */ } }, 90); }   // (the replay's sting)
    if (k === 'sc' || k === 'vsc' || k === 'red') audio.beep?.(k === 'red' ? 330 : 440, 0.3, 0.09);
  } catch (e) { /* no sound, no cutaway */ }
}
/** a driver's season in a line (the team principal's career knows it) */
function tpStat(car) {
  const C = S.weekend?.mgr, dv = C?.drivers?.[car.careerId]; if (!dv) return '';
  const pos = C.drivers_().findIndex((x) => x.id === dv.id) + 1;
  return [pos ? `P${pos} in the championship` : '', `${dv.points || 0} point${dv.points === 1 ? '' : 's'}`, `${dv.wins || 0} win${dv.wins === 1 ? '' : 's'} · ${dv.podiums || 0} podium${dv.podiums === 1 ? '' : 's'}`].filter(Boolean).join(' · ');
}
/** the camera and the subject: the director's shot (S.player is the car on screen: the sound and the ground follow it) */
function tpCamera(dt) {
  const d = S.director;
  if (W._tvCFor !== W.track) { const tr = W.track; let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity; for (let i = 0; i < tr.n; i += 8) { x0 = Math.min(x0, tr.px[i]); x1 = Math.max(x1, tr.px[i]); z0 = Math.min(z0, tr.pz[i]); z1 = Math.max(z1, tr.pz[i]); } W._tvC = { x: (x0 + x1) / 2, z: (z0 + z1) / 2, r: Math.hypot(x1 - x0, z1 - z0) / 2 }; W._tvCFor = tr; }   // (the circuit's middle and its reach: the view of all of it)
  const car = TP.tv.update(dt, { d, track: W.track, pit: W.pit, focus: TP.cars, camCtl, clear: tvClear, lite: (a, b, c, d2, e, f) => tvClear(a, b, c, d2, e, f, false, true), inside: tvInside, tree: tvTreeHit, clearFull: (a, b, c, d2, e, f) => tvClear(a, b, c, d2, e, f, true), ground: (x, z) => TERRAIN.at(x, z), stands: W.stands?.stands || null, center: W._tvC });
  if (car) S.player = car;
  cockpitVisor(S.player, false);
}
/** the graphics, the pit wall and the radio (every frame, paused too) */
/**
 * PIT NOW: where a car of yours would rejoin if it boxed this moment - each car's time behind the leader from the gaps
 * between neighbours, the stop's whole cost (the lane at its limit against the road at speed, the stop, in and out;
 * a little over half of it under a safety car or a VSC) added to its own: the place it comes out in, the car ahead of
 * it then and by how much, a warning when one would be right behind it as it rejoins - and its ghost on the map.
 * Every half second. -> { text, warn, ghost: { x, z, color } } | null
 */
const RJ = new Map();
// (what a stop costs here: the director's own figure - race/RaceDirector.js PIT_LOSS)
const tpLaneLoss = (d) => d.world.pitLoss || 22;
function tpRejoin(c) {
  const d = S.director; if (!d || d.mode !== 'race' || !d.world.racing || d.leaderFinished || !c || c.retired || c.finished || c.pitLane || c.inPit) return null;
  const now = performance.now(), k = RJ.get(c); if (k && now - k.at < 500 && k.d === d) return k.r;
  const P = d.positions.filter((o) => !o.retired && !o.finished), i = P.indexOf(c); if (i < 0) return null;
  const gL = [0]; for (let j = 1; j < P.length; j++) { const g = d.radio?.gap?.(P[j], P[j - 1]); gL.push(gL[j - 1] + (g != null && g > 0 && g < 120 ? g : 1)); }
  if (!TP.pitLoss || TP.pitLossFor !== d) { const pace = d.lapT || estimatePace(); TP.pitLoss = tpLaneLoss(d, pace); TP.pitLossFor = d; TP.lapPace = pace; }
  const ph = d.sc?.phase || 'green', loss = TP.pitLoss * (ph === 'sc' || ph === 'vsc' || ph === 'scIn' || ph === 'vscEnd' ? 0.55 : 1), t = gL[i] + loss;
  let pos = 1, ahead = null, behind = null, dA = 0, dB = 0;
  for (let j = 0; j < P.length; j++) { if (j === i) continue; if (gL[j] < t) { pos++; if (!ahead || gL[j] > gL[P.indexOf(ahead)]) ahead = P[j]; } else if (!behind || gL[j] < gL[P.indexOf(behind)]) behind = P[j]; }
  if (ahead) dA = t - gL[P.indexOf(ahead)]; if (behind) dB = gL[P.indexOf(behind)] - t;
  const sur = (o) => surname(o.name), warn = !!behind && dB < 1.2;
  const text = `PIT NOW → P${pos}${ahead ? ` · ${dA.toFixed(1)}s behind ${sur(ahead)}` : ' · in the lead'}${warn ? ` · ${sur(behind)} ${dB.toFixed(1)}s behind` : ''}`;
  // (the ghost: on the road where it would be - by the car ahead of it then, back by the gap at the lap's pace)
  const v = W.track.length / Math.max(30, TP.lapPace || 90), sG = ahead ? ahead.s - dA * v : c.s - loss * v, f = W.track.sample(W.track.wrapS(sG), 0);
  const r = { text, warn, ghost: { x: f.x, z: f.z, color: c.color || '#7fe3ff' } };
  RJ.set(c, { at: now, d, r }); return r;
}
function tpUi(dt) {
  const d = S.director; if (!d || !TP.on) return;
  // (a car called in to retire stays called in - whatever else would keep it out - until it is at its box)
  for (const c of TP.cars || []) if (c.boxRetire && !c.retired && !c.pitRequested && !c.pitLane && !c.inPit && d.world.racing) d.requestPit(c, c.pitPlan || { compound: c.tyres.compound, repair: 'none' });
  const show = !FINALE.on && !PRE.on && !NEWS.on && !POV.on;
  TP.gfx.el.classList.toggle('hidden', !show); TP.wall.el.classList.toggle('hidden', !show || d.done);
  // (the HUD's messages - LINE ON / OFF, the safety car's, race control's - run out here: the HUD's own update, which
  //  times them, is not called in the team principal's race)
  if (hud.msgTimer > 0) { hud.msgTimer -= dt; if (hud.msgTimer <= 0) hud.msgEl.textContent = ''; }
  if (!show) return;
  document.documentElement.style.setProperty('--pw', `${TP.wall.height()}px`);
  TP.gfx.update(dt, { d, focus: TP.cars, shot: TP.tv.shot, track: shortTrack(W.def?.id), camName: TP.form && TP.form.ph !== 'grid' ? 'Formation lap' : (TP.tv.shot?.kerb ? TV_CAM_NAME.kerb : TP.tv.shot?.crane ? TV_CAM_NAME.crane : TV_CAM_NAME[TP.tv.shot?.kind]) || '', speed: TP.paused ? 0 : TP.skip ? 'SKIP' : TP.speed, sectors: (c) => sectorChips(d, c), status: TP.stw ? (c) => TP.stw.status(c) : null });
  TP.stw?.update(dt, { d });
  const held = TP.paused || S.paused || !!S.simming;
  TP.strat?.update(held ? 0 : dt, { d, focus: TP.cars, halted: held || !!TP.form || (!!TP.rep && !TP.rep.win) || !!TP.hl });
  TP.fx?.update(dt, { d, focus: TP.cars, shot: TP.tv.shot, halted: held || !!TP.form || (!!TP.rep && !TP.rep.win), noOffer: !!TP.rep, say: (t, k, h) => TP.gfx.rc(t, k, h), len: W.track?.length });
  TP.show?.update(dt, { d, focus: TP.cars, shot: TP.tv.shot, halted: held, ghosts: TP.cars.map((c) => tpRejoin(c)?.ghost).filter(Boolean), len: W.track?.length, track: W.track, trackName: shortTrack(W.def?.id), stat: tpStat, wet: d.weather?.tyreWet || 0, rc: (t, k, h) => TP.gfx.rc(t, k, h), battle: !!TP.fx?.bt.classList.contains('in'), catching: !!TP.fx?.ct.classList.contains('in'), neutral: !!TP.fx?.neutral, replaying: !!TP.rep, cuts: TP.tv.cuts, form: TP.form ? TP.form.ph : TP.formed ? 'done' : null,
    hint: TP.form && TP.form.ph !== 'grid' ? ['SPACE', 'skip the formation lap'] : TV_AWAY.has(TP.tv.shot?.kind) && !TP.form ? ['X', 'back to the race'] : null });
  TP.q?.update(dt);
  tpStewards(); tpMomentsCut(d); tpReplays(d, held ? 0 : dt); tpPip(held ? 0 : dt);
  if (d.mode === 'race') { try { TP.props?.update(held ? 0 : dt); tpAways(held ? 0 : dt); } catch (e) { /* a cutaway that could not be: no cutaway */ } }
  const ord = d.orders?.pairOf?.(TP.cars[0])?.order || null;
  TP.wall.update(dt, { d, speed: TP.speed, skip: !!TP.skip, rejoin: (c) => tpRejoin(c), paused: TP.paused, cam: TP.cam, order: ord, tyreLaps: (c) => TP.gfx.tyreLaps(c),
    mustStop: (c) => !!d.stopRule && ((c.pitStops === 0 && !c.usedRain && !d.weather?.everWet) || d.owesCompound(c)), fuelDelta: (c) => tpFuelDelta(c, d),
    sets: (c) => (d.mode === 'race' ? tpSetsOf(c) : null), lifeK: (c) => (d.mode === 'race' ? tpLifeK(c) : 1), fuelSure: (c) => !!c.mgr?.fuelSure });
  if (d.mode === 'race') {
    tpFuel(d); tpRadio(d); tpPlanCalls(d);
    // (your drivers talk back - race/DriverRadio.js: the stops, the team-mate, the orders, the places, the flag)
    if (!TP.dvr || TP.dvr.d !== d) TP.dvr = new DriverRadio(d);
    if (!TP.paused && !S.paused && !S.simming) try { TP.dvr.update(tpVoiceCtx(d)); } catch (e) { console.warn('[radio]', e); }
    // (the strategist's questions - the undercut, a stop to cover, the weather: race/TeamStrategy.js - twice a second)
    TP.alertT = (TP.alertT || 0) + dt;
    if (TP.alertT > 0.5 && !TP.paused && !S.paused && !S.simming) {
      TP.alertT = 0;
      alerts({ d, cars: TP.cars, state: TP.wxState || (TP.wxState = {}), sets: (c) => tpSetsOf(c), say: (w, t) => TP.wall.radio(w, t),
        ask: (c, q) => { const m = c.mgr, A = m.asked || (m.asked = new Set()); if (A.has(q.key)) return; A.add(q.key); TP.wall.radio('Strategy', `${surname(c.name)}: ${q.text}`);
          m.alert = { text: q.text, yes: 'BOX', no: 'NO', t: d.time, onYes: () => tpAct('box', c, q.comp, true), onNo: () => {} }; } });
      // (a question nobody answered goes away with the lap)
      for (const c of TP.cars) { const A = c.mgr.alert; if (A && A.t != null && d.time - A.t > 45) c.mgr.alert = null; }
    }
    // (the lights out: the set each car starts on comes out of its allocation)
    if (d.world.racing) for (const c of TP.cars) if (!c.mgr.setTaken) { c.mgr.setTaken = true; tpFitSet(c); }
    if (!TP.paused && !S.paused && !S.simming) tacticsUpdate(dt * (TP.rate || TP.speed), { d, cars: TP.cars, radio: (w, t) => TP.wall.radio(w, t), surname: (c) => surname(c.name), reapply: (c) => tpModes(c) });
    // (the safety car out or in: the SC order's wear on or off)
    const scNow = !!(d.sc && d.sc.phase !== 'green'); if (scNow !== TP.scWas) { TP.scWas = scNow; for (const c of TP.cars) tpModes(c); }
  }
}
/** what your engineers tell you: the strategist's calls, the tyres going off, damage, a car out, the orders answered */
/** what race/DriverRadio.js needs of the team principal's race: the wall's radio and questions, the career, the manners */
function tpVoiceCtx(d) {
  const C = S.weekend?.mgr || null;
  return { d, cars: TP.cars, C, say: (w, t) => TP.wall.radio(w, t), order: (x) => tpAct('order', x),
    traitOf: (c) => traitOf(C, c.careerId || c.name), formOf: (c) => markForm(C?.drivers?.[c.careerId]),
    ask: (c, q) => { c.mgr.alert = { text: q.text, yes: q.yes, no: q.no, t: d.time, onYes: q.onYes, onNo: q.onNo }; } };
}
function tpRadio(d) {
  const W2 = TP.wall, sur = (c) => surname(c.name);
  for (const c of TP.cars) {
    let s = TP.seen.get(c); if (!s) TP.seen.set(c, (s = { req: c.pitRequested, worn: false, dmg: 0, out: c.retired, stops: c.pitStops }));
    // (the strategist calls the lap, not the tyre: a set you chose on the wall goes on - unless you chose it for a dry
    //  road and it is raining, or the other way about: then the wall says so, and shows what is going on instead.
    //  Nothing chosen: the wall shows the strategist's tyre, so BOX FOR is always what the crew have ready.)
    if (c.pitRequested && !s.req && !c.mgr.called && c.ai?.pitReason && c.ai.pitPlan && !c.dtCalled) {
      const P0 = c.ai.pitPlan, rain = (k) => k === 'INTER' || k === 'WET';
      if (c.mgr.pick && c.mgr.next !== P0.compound && setsLeft(tpSetsOf(c), c.mgr.next)) {
        if (rain(c.mgr.next) === rain(P0.compound)) { const plan = { ...P0, compound: c.mgr.next }; c.ai.pitPlan = plan; if (c.pitPlan) c.pitPlan = plan; }
        else { W2.radio('Strategy', `${sur(c)}: ${P0.compound.toLowerCase()}s for the conditions, not the ${c.mgr.next.toLowerCase()}s you chose. Change it on the wall if you disagree.`); c.mgr.next = P0.compound; }
      } else c.mgr.next = P0.compound;
    }
    // (a red flag: the free change)
    { const red = d.sc?.phase === 'red' && !d.cancelled; if (red && !s.red) { c.mgr.redTyre = null; if (c === TP.cars[0]) W2.radio('Pit wall', 'Red flag. Tyres can be changed before the restart: choose what each car restarts on (RESTART ON).'); } s.red = red; }
    if (c.pitRequested && !s.req && !c.mgr.called && c.ai?.pitReason) W2.radio('Strategy', `We're boxing ${sur(c)} this lap: ${{ tyres: 'the tyres are done', undercut: 'the undercut is on', cover: 'covering the stop behind', cheap: 'a cheap stop under the safety car', weather: 'the weather', damage: 'the damage' }[c.ai.pitReason] || c.ai.pitReason}. ${(c.ai.pitPlan?.compound || '').toLowerCase()}s.`);
    s.req = c.pitRequested;
    if (c.pitStops !== s.stops) {
      s.stops = c.pitStops; s.worn = false; c.mgr.called = false; c.mgr.byPlan = false; c.pitPlan = null; c.mgr.pick = false;
      { const w = tpFitSet(c); if (w == null) W2.radio('Pit wall', `No ${c.tyres.compound.toLowerCase()}s left for ${sur(c)}: an old set went on.`); else if (w > 0.05) W2.radio('Pit wall', `${sur(c)}: a used set of ${c.tyres.compound.toLowerCase()}s (${Math.round(w * 100)}% worn).`); }
      // (the stop as the crew made it - mgrStop: a mistake said; an unsafe release: the stewards' five seconds)
      if (c.mgrStopNote) { W2.radio('Pit wall', `Slow stop for ${sur(c)}: ${c.mgrStopNote}.`); c.mgrStopNote = null; }
      else if (c.mgrStacked) W2.radio('Pit wall', `${sur(c)} had to wait in the double stop.`);
      if (c.mgrUnsafe) { c.mgrUnsafe = false; d.stewards?.award?.(c, 5, 'unsafe release'); W2.radio('Race control', `${sur(c)}: 5 second penalty, unsafe release.`); }
      const pl = c.mgr.plan, k = pl ? Math.min(c.pitStops, pl.stints.length - 1) : 0;   // (the box-for set: the plan's next stint, once one is on)
      if (pl && pl.stints[k + 1]) c.mgr.next = pl.stints[k + 1].compound;
    }
    if (!s.worn && c.tyres.wear > 0.58 && !c.retired) { s.worn = true; W2.radio(sur(c), `The tyres are going off${c.tyres.wear > 0.68 ? ', they are finished' : ''}.`); }
    const dm = c.dmg ? Math.max(c.dmg.fwL || 0, c.dmg.fwR || 0, c.dmg.rw || 0, c.dmg.susp || 0) : 0;
    if (dm > s.dmg + 0.2 && !c.retired) { W2.radio(sur(c), dm > 0.5 ? 'Big damage, I need a new wing!' : "I've hit something. Car feels different."); } s.dmg = Math.max(s.dmg, dm);
    if (c.retired && !s.out) {
      s.out = true; W2.radio('Pit wall', `${sur(c)} is out. ${c.retireReason || ''}`);
      const C = S.weekend?.mgr; if (C && d.mode === 'race') { try { const f = radioFact(C, 'retire', c.careerId, { out: TP.cars.filter((x) => x.retired).length }); if (f) W2.radio('Pit wall', f); if (c.injured || /accident|crash|collision|damage/i.test(c.retireReason || '')) storyLive(C, { kind: 'crash', did: c.careerId, g: c.injured ? 45 : 25, hurt: !!c.injured }); } catch (e) { /* no story */ } }
    }
  }
  const done = d.orders?.done || [];
  for (; TP.orderSeen < done.length; TP.orderSeen++) {
    const o = done[TP.orderSeen]; if (!TP.cars.includes(o.Y || o.F)) continue;
    // (each line made only for its own state: a swap has no Bk, a hold no Y - every one built at once threw on the first order that ended)
    const t = ({ obeyed: () => `${sur(o.Y)} has let ${sur(o.B)} through.`, refused: () => `${sur(o.Y)} refuses to let ${sur(o.B)} by!`, ignored: () => `${sur(o.Y)} has ignored the order.`, broken: () => `${sur(o.Bk)} has broken the hold order and passed ${sur(o.F)}.` }[o.state] || (() => null))();
    if (t) W2.radio(o.state === 'obeyed' ? 'Pit wall' : 'Pit wall', t);
  }
}
/** SIM: n laps of the race model (then live again from where it leaves the cars), or 0 - to the flag */
function tpSim(n) {
  const d = S.director; if (!d || d.done || S.simming || NEWS.cancel) return;
  if (!n) { simToEnd(); return; }
  if (!d.world.racing || (d.sc && d.sc.phase !== 'green')) { TP.wall.radio('Pit wall', 'Not now: only under green flags.'); return; }
  S.simming = true; endCrash();
  TP.wall.simCard(`SIMULATING ${n} LAP${n > 1 ? 'S' : ''}`, 'every car from where it is now - the strategists make the calls');
  setTimeout(() => {
    try {
      if (S.director === d && !d.done) {
        const live = d.simulateRest({ laps: n });
        if (live) {
          debris.clear(); fire.clear(); chunks.clear(); TP.tv.shot = null;
          for (const c of S.cars) { const m = S.meshes.get(c); if (m) { m.setCompound(c.tyres.compound); m.update(c, 0); } }
          for (const c of TP.cars) { const s = TP.seen.get(c); if (s) { if (c.pitStops !== s.stops) fitSet(tpSetsOf(c), c.tyres.compound); s.stops = c.pitStops; s.req = false; } c.mgr.called = false; c.mgr.holdLap = null; }
          const P = d.positions, scs = d.lastSim?.sc || 0; TP.wall.radio('Pit wall', `Lap ${Math.min(d.lapsTotal, (P[0]?.lap ?? 0) + 1)}. ${TP.cars.map((c) => (c.retired ? `${surname(c.name)} out` : `${surname(c.name)} P${P.indexOf(c) + 1}`)).join(', ')}.${scs ? ` ${scs > 1 ? `${scs} safety cars` : 'A safety car'} in those laps: the field closed up behind it.` : ''}`);
        }
      }
    } finally { S.simming = false; TP.wall.simCard(null); }
  }, 60);
}
/**
 * SKIP - on to the next of the action: the race as quick as the frame allows (main loop) until something worth the
 * watching - two cars within half a second in the top six, or with one of yours (not already together when the skip
 * began; not on the opening lap), one of your cars coming in, a car spinning, in the air or wrecked in the top ten or
 * one of yours, an overtake for the top six or by one of yours and any moment the broadcast keeps (tpMoment), the safety car's phase changing, the last lap,
 * the flag. Then x1 and a line from the pit wall.
 */
function tpSkipStart() {
  const d = S.director; if (!d || d.done || d.leaderFinished || !d.world.racing || S.simming || TP.form || TP.hl || NEWS.cancel) return;
  if (TP.rep) tpReplayEnd();
  const P = d.positions, K = { ph: d.sc?.phase || 'green', last: (P[0]?.lap ?? 0) >= d.lapsTotal - 1, bad: new Set(), mine: new Map(), t0: d.time };
  // (a fight that has ended a skip - or was on when it began - ends one again only after the two have been more than a
  //  second apart: TP.skipPair, kept from one skip to the next. A train of cars is one stop, not one for every pair in it)
  const SP = TP.skipPair || (TP.skipPair = new Map());
  for (const [a, b] of tpSkipPairs(d)) { const g = d.radio?.gap?.(b, a); if (g != null && g < 1) SP.set(tpPairKey(a, b), true); }
  for (const c of S.cars) if (c.spinning || c.air || c.wreck || c.retired) K.bad.add(c);
  if (!TP.skipHurt) TP.skipHurt = new Map(); if (!TP.skipCool) TP.skipCool = new Map();   // (skipCool: a car whose fight has ended a skip - its fights and its small passes not again for 30 s of the race)
  for (const c of TP.cars) K.mine.set(c, !!(c.pitRequested || c.pitLane || c.inPit));
  TP.skip = K; TP.paused = false; TP.autoRep = null;
  TP.wall?.radio('Pit wall', 'On to the next of the action.');
}
/** the accident the last skip stopped for, within six seconds: one of its cars, or a car within 80 m of one */
function tpSkipSame(d, C) {
  const L = TP.skipLast; if (!L || d.time - L.t > 6) return false;
  return C.some((c) => L.cars.some((o) => o === c || Math.hypot(o.x - c.x, o.z - c.z) < 80));
}
const tpPairKey = (a, b) => (a.id < b.id ? a.id + '|' + b.id : b.id + '|' + a.id);   // (the pair whichever is ahead)
/** the pairs a skip watches: each car and the one ahead in the top seven, and your cars' */
function tpSkipPairs(d) {
  const P = d.positions, out = [];
  for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i]; if (a.retired || b.retired) continue; if (i < 6 || TP.cars.includes(a) || TP.cars.includes(b)) out.push([a, b]); }
  return out;
}
function tpSkipCheck(d) {
  const K = TP.skip; if (!K) return;
  const P = d.positions, sn = (c) => surname(c.name), ph = d.sc?.phase || 'green', H = TP.skipHurt, H2 = TP.skipCool;
  for (const c of P) if (c.spinning || c.offTrack || c.air || c.wreck) H.set(c, d.time);   // (a car in trouble: its rejoining is not a fight)
  if (d.done || d.leaderFinished) return tpSkipEnd('The chequered flag.');
  if (ph !== K.ph) { const L = { yellow: 'Yellow flag', sc: 'Safety car', scIn: 'The safety car is in this lap', vsc: 'Virtual safety car', vscEnd: 'The VSC is ending', restart: 'Green at the line', red: 'Red flag', green: 'Green flag' }; return tpSkipEnd(`${L[ph] || ph}.`); }
  if (!K.last && (P[0]?.lap ?? 0) >= d.lapsTotal - 1) return tpSkipEnd(`Last lap. ${sn(P[0])} leads.`);
  for (const c of TP.cars) { const was = K.mine.get(c), now = !!(c.pitRequested || c.pitLane || c.inPit); if (now && !was && !c.retired) return tpSkipEnd(`${sn(c)} is coming in.`); K.mine.set(c, now); }
  for (let i = 0; i < P.length; i++) {
    const c = P[i]; if (K.bad.has(c)) { if (!(c.spinning || c.air || c.wreck || c.retired)) K.bad.delete(c); continue; }
    if ((c.spinning || c.air || c.wreck || (c.retired && d.time - K.t0 > 0.5)) && (i < 10 || TP.cars.includes(c))) {
      if (tpSkipSame(d, [c])) { K.bad.add(c); continue; }   // (the accident the last skip stopped for: a car caught up in it after)
      TP.skipLast = { t: d.time, cars: [c] }; return tpSkipEnd(c.retired ? `${sn(c)} is out.` : c.spinning ? `${sn(c)} spins.` : `Trouble for ${sn(c)}.`); }
  }
  if (ph !== 'green' || (P[0]?.lap ?? 0) < 1) return;   // (behind the safety car the field is together: its phases end the skip - and on the opening lap: incidents only)
  // (a place in the top six changing hands on the road: the broadcast's own overtake - tpMoment, with a stop, a car
  //  spinning or crawling home taken out of it)
  for (const [a, b] of tpSkipPairs(d)) {
    const k = tpPairKey(a, b), g = d.radio?.gap?.(b, a), SP = TP.skipPair; if (g == null || a.pitLane || b.pitLane) continue;
    if (d.time - (H.get(a) ?? -99) < 10 || d.time - (H.get(b) ?? -99) < 10 || d.time - (H2.get(a) ?? -99) < 30 || d.time - (H2.get(b) ?? -99) < 30 || Math.abs(a.speed) < Math.abs(b.speed) * 0.62 || Math.abs(b.speed) < Math.abs(a.speed) * 0.62) { if (g < 1) SP.set(k, true); continue; }
    if (SP.get(k)) { if (g > 1) SP.delete(k); continue; }
    if (g < 0.5) { SP.set(k, true); for (const [x, y] of tpSkipPairs(d)) { const h = d.radio?.gap?.(y, x); if (h != null && h < 1 && (x === a || x === b || y === a || y === b)) SP.set(tpPairKey(x, y), true); } H2.set(a, d.time); H2.set(b, d.time); return tpSkipEnd(`${sn(b)} is on ${sn(a)}'s gearbox, for P${P.indexOf(a) + 1}.`); }
  }
}
/** the skip over: x1 (why: the pit wall's line - none when it was called off) */
function tpSkipEnd(why) {
  if (!TP.skip) return; TP.skip = null; TP.speed = 1;
  if (why) TP.wall?.radio('Pit wall', why);
}
/** the keys of the team principal's race: Space pause, - / = slower / quicker, Tab follow the next car (Esc the menu) */
function tpKeys() {
  if (S.hosp) return;   // (the hospital's TV: its own keys - ui/Hospital.js)
  // (the formation lap: Space or Enter - to the grid and the lights)
  if (TP.form) { if (input.pressed('Space') || input.pressed('Enter')) tpFormEnd(); return; }
  // (a cutaway - the crowd, the pit wall, a marshal: X - back to the race)
  if (input.pressed('KeyX')) TP.tv.skipAway();
  // (an instant replay: R takes the one offered; R, Space or Esc ends the one playing)
  // (F: the replay in the window on the whole screen, from its start - its FULL SCREEN button)
  if (TP.rep && TP.rep.win && !TP.wiping && !PIP.grow && input.pressed('KeyF')) { tpReplayFull(); return; }
  if (TP.rep) { if (input.pressed('KeyR') || input.pressed('Escape')) { tpReplayEnd(); return; } }
  else if (input.pressed('KeyR')) TP.fx?.take();
  if (input.pressed('Space')) tpAct('pause');
  if (input.pressed('Equal') || input.pressed('NumpadAdd')) tpAct('speed', Math.min(16, TP.speed * 2));
  if (input.pressed('Minus') || input.pressed('NumpadSubtract')) tpAct('speed', Math.max(1, TP.speed / 2));
  if (input.pressed('Period') || input.pressed('NumpadDecimal')) tpAct('skip');   // (. : on to the next of the action)
  if (input.pressed('Tab')) { const P = S.director.positions.filter((c) => !(c.retired && c.hiddenAway)), i = P.indexOf(TP.tv.followCar);   /* (a car out of the race is still a car with cameras on it, where it stands) */ TP.tv.follow(P[(i + 1) % P.length] || null); }
  if (input.pressed('KeyC')) { const k = TV_CAMS[(TV_CAMS.indexOf(TP.cam) + 1) % TV_CAMS.length]; tpAct('cam', k); }
}
/** the team principal's career (career/Manager.js) as the HQ has it open (MGR.c) */
const MGR = { c: null };
/** the HQ: the career saved in this browser, or a new one's set-up (ui/ManagerHub.js) */
function openMgrHub() {
  MGR.c = ManagerCareer.load();
  openManagerHub({ career: MGR.c, trackName: (k) => shortTrack(k),
    teams: TEAMS.map((t) => ({ name: t.name, color: t.color, color2: t.color2, tier: t.drivers[0]?.tier ?? 2, drivers: seats(t).map((d) => d.name) })),
    onCreate: (c) => { MGR.c = c; },
    onRace: (c, sim) => mgrRace(c, sim),
    onSim: (c) => { if (isSprintRound(c) && !sprintRun(c)) applySprint(c, simSprintRows(c)); const rep = c.applyRace(c.simRace(), c.track); storyTrackScene(c); refreshHome(); return rep; },   // (a simulated weekend: no scene at the track)
    play: (scene, ctx) => playScene(scene, ctx, { audio }),   // (the story's cutscenes: ui/CineIndex.js)
    prepare: (scene, ctx) => prepareScene(scene, ctx),   // (and the ones waiting, made ready before they come up)
    onQuick: () => { closeManagerHub(); openSetup('tp'); },
    onExit: () => { closeManagerHub(); refreshHome(); } });
}
/** RACE from the HQ: the round's circuit, its forecast and distance - the team principal's weekend (qualifying, the race).
 *  sim (the HQ's shortcuts, as a driver's career has them): 'quali' - no practice, straight to qualifying on the feed;
 *  'race' - qualifying simulated behind the loading screen, straight to the strategy for the race */
async function mgrRace(c, sim = null) {
  if (W.loading || Loader.on || swapping || !c.seatsReady()) return;
  closeManagerHub(); S.mgr = c; MGR.c = c;
  try { storyBeforeRace(c); } catch (e) { console.warn('[manager] story', e); }   // (an empty seat nobody chose a driver for: the first reserve)
  // (the race that can settle the title: its film first - career/ManagerStory.js)
  { let pre = null; try { pre = storyPreRace(c); } catch (e) { /* no film */ } if (pre) { audio.init(); audio.resume(); await playScene(pre.scene, pre.ctx, { audio }); } }
  S.savedSettings = { ...settings };   // (your own settings back when the weekend is over: restoreSettings)
  Object.assign(settings, { mode: 'tp', tpTeam: c.myTeam, track: c.track, len: c.laps, weather: c.fc.weather, time: c.fc.time, diff: c.diff ?? settings.diff });
  syncLooks(null); audio.init(); audio.resume();
  Loader.show({ ...loaderInfo(settings.track), kicker: `Team principal · ${c.myTeam} · Round ${c.round} of ${c.rounds}` });
  await loaderCovered();
  const time = settings.time;
  if (!W.track || W.def?.id !== settings.track || W.home || PRE_TRACK.p) {
    $('menu').classList.add('hidden'); await switchTrack(settings.track);
    if (!W.track) { $('menu').classList.remove('hidden'); restoreSettings(); S.mgr = null; openMgrHub(); return; }
    settings.time = time;
  }
  $('menu').classList.add('hidden');
  Loader.stage('Preparing the weekend', 90); await paint();
  startWeekend();
  if (sim === 'quali' && !$('quali-panel').classList.contains('hidden') && !$('btn-quali-go').classList.contains('hidden')) $('btn-quali-go').click();
  else if (sim === 'race' && !$('quali-panel').classList.contains('hidden') && !$('btn-quali-sim').classList.contains('hidden')) {
    Loader.stage('Qualifying, simulated', 95); await paint();
    await new Promise((res) => { let done = false; const f = () => { if (!done) { done = true; res(); } }; S.weekend.autoRace = f; $('btn-quali-sim').click(); setTimeout(f, 12000); });
  }
  Loader.hide();
}
/**
 * A stop by the team principal's crew (career/ManagerCrew.js): as long as its slowest corner and its jacks, a mistake
 * now and then; a double stop waits on how ready the crew is for one; an unsafe release is five seconds, given when
 * the car is back on the road (tpRadio) -> s stationary (RaceDirector.stopTime)
 */
function mgrStop(C, car, plan) {
  const d = S.director, mate = TP.cars.find((x) => x !== car), stacked = !!mate && (mate.inPit || (mate._stopAt != null && d && d.time - mate._stopAt < 12));
  const r = crewStop(C, { stacked, mul: car.pitMul || 1 }), rep = plan.repair === 'wing' ? 6.0 : plan.repair === 'full' ? 10.0 : 0;
  car._slowStop = r.slow; car.mgrStopNote = r.note; car.mgrUnsafe = r.unsafe; car.mgrStacked = stacked;
  try { storyLive(C, { kind: 'stop', did: car.careerId, time: r.time, slow: !!r.slow, note: r.note || null }); } catch (e) { /* no story */ }
  return r.time + rep;
}
/** the field of a team principal's round: every team's car as its development has it, its drivers, your staff's work */
function mgrField(C, lapsTotal, assists) {
  const cars = [], sfx = C.staffFx();
  for (const e of C.entries()) {
    const car = new Car(W.track, { name: e.name, short: e.short, team: e.team, color: e.color, isPlayer: false, perf: e.perf + onTheDay(e.team), rating: e.rating, number: e.number, compound: aiCompound(e, lapsTotal), raceLaps: lapsTotal, assists });
    car.tier = e.tier; car.color2 = e.color2; car.helmet = e.helmet; car.livery = e.livery || null; car.boxIdx = e.garage; car.careerId = e.careerId;
    car.form = formOf(moodOf({ morale: e.morale ?? 60, moodOff: { focus: 0, racecraft: 0, confidence: 0, composure: 0 } })); car.licencePts = 0; car.champPts = e.champPts ?? null;   // (the driver's morale is their form: career/ManagerPeople.js)
    const fx = e.fx || {};
    car.drsGain = fx.drs || 0; car.ersMul = fx.ers || 1; car.ersCap = fx.erc || 1; car.brakeMul = fx.brake || 1; car.relMul = fx.relMul || 1; car.pitMul = fx.pitMul || 1;
    car.baseWear = fx.wear || 1; car.wearMul = car.baseWear; car.tyres.wearMul = car.wearMul;
    if (fx.strat != null) car.stratK = fx.strat;   // (a rival's strategist: how sharp its pit wall is against you - race/RivalWall.js)
    if (e.mine) { car.pitMul *= sfx.pitMul; car.faultMul = sfx.faultMul; car.crewStop = (c2, plan) => mgrStop(C, c2, plan); }   // (your pit crew chief, your head of strategy; your crew's stops)
    cars.push(car);
  }
  return cars;
}
/**
 * The team principal's strategy (ui/Strategy.js), one car after the other: the plans for this race worked out from the
 * tyre model for each - its grid slot, what the field starts on - and the one chosen is its start tyre and the stops
 * the pit wall will call for it (tpPlanCalls: CALLS PLAN, the default once a plan is picked)
 */
function tpStrategy() {
  const wk = S.weekend; if (S.choosing) return; S.choosing = true;
  $('quali-panel').classList.add('hidden');
  const mine = tpCars(wk.cars), P = W.pit, pace = estimatePace(), L = W.track.length;
  const pitLoss = pitLossAt(W.track.def?.id, P, L, pace);
  const one = (i) => {
    const car = mine[i]; if (!car) { S.choosing = false; beginRace(); return; }
    const gi = wk.gridOrder ? wk.gridOrder.indexOf(car) + 1 : 0;
    showStrategy({ laps: wk.lapsTotal, rule: wk.lapsTotal >= 8 && !(wk.sprint && !wk.sprint.done), trackName: W.track.def.name, trackLength: L, pace, pitLoss, wet: wk.wet, forecast: forecastLine(wk, pace), night: W.time === 'night', gridPos: gi > 0 ? gi : null,
      field: wk.cars.filter((c) => c !== car && !mine.includes(c)).map((c) => c.tyres.compound),
      who: { name: car.name, color: car.color, step: `car ${i + 1} of ${mine.length}` }, okText: i + 1 < mine.length ? 'CONFIRM · NEXT CAR ▸' : 'CONFIRM · TO THE GRID ▸',
      onDone: (plan) => {
        if (plan) { car.fitTyres(plan.stints[0].compound); car.mgrPlan = { name: plan.name, label: plan.label, stints: plan.stints.map((s) => ({ ...s })) }; }
        one(i + 1);
      } });
  };
  one(0);
}
/**
 * CALLS PLAN: the pit wall boxes the car on its plan's laps - a warning the lap before, BOX on the lap with the next
 * stint's tyre (a stop made early moves the plan on; STAY OUT on the call pushes that stop a lap later)
 */
function tpPlanCalls(d) {
  if (d.mode !== 'race' || !d.world.racing) return;
  for (const c of TP.cars) {
    const m = c.mgr, st = m?.plan; if (!st || m.calls !== 'plan' || c.retired || c.finished) continue;
    const k = Math.min(c.pitStops, st.stints.length - 1); if (k >= st.stints.length - 1) continue;
    const cur = st.stints[k], next = st.stints[k + 1], lapNow = c.lap + 1, nm = next.compound.toLowerCase(), who = surname(c.name);
    if (lapNow === cur.end - 1 && m.warned !== k) { m.warned = k; TP.wall.radio('Strategy', `${who}: ${st.name} - box next lap for ${nm}s.`); }
    if (lapNow >= cur.end && m.planCalled !== k && !c.pitRequested && !c.pitLane && !c.inPit) {
      m.planCalled = k; m.byPlanCall = true; tpAct('box', c, next.compound); m.byPlanCall = false; m.byPlan = true;
      TP.wall.radio('Strategy', `${who}: box this lap, ${st.name}. ${nm.charAt(0).toUpperCase() + nm.slice(1)}s.`);
    }
  }
}
/**
 * The team principal's set-up (ui/Setup.js): each car's five controls this weekend, as last left on the set-up screen
 * - or, before any, as last run at this circuit (a career's set-up book), else the middle of every range. Its
 * satisfaction against the circuit's ideal for that car is pace and tyre wear on it in qualifying and the race.
 */
function tpSetupOf(car) {
  const wk = S.weekend, mine = wk?.tpSetup?.[car.name]; if (mine) return mine;
  const book = wk?.mgr?.setupBook?.[W.def?.id]?.[car.careerId];
  return { x: book ? book.slice() : [0.5, 0.5, 0.5, 0.5, 0.5], runs: 0 };
}
function tpIdeal(car) { return idealOf(W.def?.id || '', car.team, car.name, S.weekend?.mgr?.season ?? 2026, S.weekend?.wet || 0); }   // (as the day is - practice was run for the forecast)
/** a car's tyre sets for the weekend, and what practice taught the pit wall about it (race/TeamWeekend.js) */
function tpSetsOf(car) { const wk = S.weekend; if (!wk) return null; const A = wk.tpSets || (wk.tpSets = {}); return A[car.name] || (A[car.name] = newSets()); }
function tpKnowOf(car) { const wk = S.weekend; if (!wk) return { tyre: {}, fuel: false }; const A = wk.tpKnow || (wk.tpKnow = {}); return A[car.name] || (A[car.name] = { tyre: {}, fuel: false }); }
const tpLifeK = (c) => (tpKnowOf(c).tyre[c.tyres.compound] ? 1 : lifeBias(W.def?.id, c.name, c.tyres.compound, S.weekend?.mgr?.round ?? 0));
/** the set a car has just had fitted, out of its allocation: its wear onto the tyres */
function tpFitSet(c) { const w = fitSet(tpSetsOf(c), c.tyres.compound); c.tyres.wear = Math.max(c.tyres.wear, w == null ? 0.35 : w); return w; }
/** the set-up on the team principal's cars (a field just built) -> the cars */
function tpApplySetup(cars) {
  for (const c of cars) {
    if (c.team !== settings.tpTeam) continue;
    // (never touched - no practice this weekend, no set-up kept from a visit before: the base set-up the team arrived
    //  with, 60 %, neither a gain nor a loss)
    const wk = S.weekend, touched = !!wk?.tpSetup?.[c.name] || !!wk?.mgr?.setupBook?.[W.def?.id]?.[c.careerId];
    const st = tpSetupOf(c), sat = touched ? satisfaction(st.x, tpIdeal(c)) : 0.6, e = setupEffect(sat);
    c.perf *= e.perf; c.baseWear = (c.baseWear || 1) * e.wear; c.wearMul = (c.wearMul || 1) * e.wear; if (c.tyres) c.tyres.wearMul = c.wearMul; c.setupSat = sat;
  }
  return cars;
}
/** the set-up as the panel says it ('' before any) */
function tpSetupLine() {
  const wk = S.weekend, mine = tpCars(wk?.cars || []); if (!mine.length) return '';
  const known = mine.filter((c) => wk.tpSetup?.[c.name]?.runs);
  return known.length ? ` Set-up: ${known.map((c) => `${surname(c.name)} ${Math.round((wk.tpSetup[c.name].shown ?? 0) * 100)}%`).join(', ')}.` : wk?.mgr?.setupBook?.[W.def?.id] ? ' Set-up: last season\'s here, not yet tried.' : '';
}
/** PRACTICE: the set-up screen for both cars; the field rebuilt for qualifying on the new set-up */
function tpSetup() {
  const wk = S.weekend, mine = tpCars(wk.cars);
  showSetup({ trackName: W.track.def.name, track: W.def.id, season: wk.mgr?.season ?? 2026, k: wk.mgr ? facFx(wk.mgr, 'dil').setupK : 1,
    wet: weatherWetness(settings.weather), QUALI, useSet,
    crew: wk.mgr ? { left: () => 3 - (wk.mgr.crew?.practice || 0), practise: () => { const t = crewPractise(wk.mgr); wk.mgr.save(); return t; } } : null,
    note: wk.mgr ? 'What you run here is kept for the next visit.' : '',
    cars: mine.map((c) => { const st = tpSetupOf(c); return { name: c.name, color: c.color, team: c.team, x: st.x, runs: st.runs, k: wk.mgr && c.careerId ? engineerFx(wk.mgr, c.careerId).setupK : 1, sets: tpSetsOf(c), know: tpKnowOf(c), quali: wk.tpQuali?.[c.name] }; }),
    onDone: (res) => {
      wk.tpSetup = wk.tpSetup || {};
      for (const r of res) {
        const car = mine.find((c) => c.name === r.name), fb = r.runs ? r.sat : null;
        wk.tpSetup[r.name] = { x: r.x, runs: r.runs, shown: fb };
        (wk.tpKnow || (wk.tpKnow = {}))[r.name] = r.know; (wk.tpQuali || (wk.tpQuali = {}))[r.name] = r.quali;
        if (wk.mgr && car?.careerId) { const B = wk.mgr.setupBook || (wk.mgr.setupBook = {}); (B[W.def.id] || (B[W.def.id] = {}))[car.careerId] = r.x.slice(); }
      }
      if (wk.mgr) wk.mgr.save();
      wk.cars = buildField(wk.lapsTotal); wk.player = null;   // (qualifying on the new set-up)
      $('quali-info').textContent = `${W.track.def.name}: the cars are set up.${tpSetupLine()} Qualifying next - watch it on the feed, or simulate it.`;
      $('btn-practice').textContent = 'PRACTICE · CAR SET-UP'; $('quali-panel').classList.remove('hidden');
    } });
}
/** qualifying in the team principal's weekend: watched on the feed, or simulated */
function tpQuali(watch) {
  const wk = S.weekend, wet = wk.wet;
  $('quali-panel').classList.add('hidden');
  for (const c of wk.cars) c.fitTyres(wet > 0.5 ? 'WET' : wet > 0.2 ? 'INTER' : 'SOFT');
  // (the qualifying plans - one run or two, early or late, a tow - onto your cars; the sets they use: race/TeamWeekend.js)
  { const mine = tpCars(wk.cars); for (const c of mine) tpSetsOf(c); wk.qualiLines = applyQuali(mine, wk.tpQuali, wk.tpSets); }
  makeDirector('quali', wk.cars, null, {
    spectate: tpCars(wk.cars)[0],
    onFinish: () => {
      const all = wk.cars.map((c) => ({ car: c, time: c.bestLap })).sort((a, b) => a.time - b.time), names = all.map((e) => e.car.name);
      wk.cars = buildField(wk.lapsTotal); wk.player = null;
      wk.gridOrder = names.map((n) => wk.cars.find((c) => c.name === n)).filter(Boolean);
      for (const c of wk.cars) if (!wk.gridOrder.includes(c)) wk.gridOrder.push(c);
      // (the team principal's career: grid penalties for power-unit elements beyond the allocation - every car back as
      //  many places as it was given, from where it qualified)
      const pen = wk.mgr && !wk.shootout ? takePenalties(wk.mgr) : new Map(); wk.penText = '';   // (served on the Grand Prix's grid, not the sprint's)
      if (pen.size) {
        const key = (c, i) => i + (pen.get(c.name) || 0) + (pen.has(c.name) ? 0.5 : 0);
        wk.gridOrder = wk.gridOrder.map((c, i) => ({ c, k: key(c, i) })).sort((a, b) => a.k - b.k).map((x) => x.c);
        wk.penText = ` Grid penalties: ${[...pen].map(([n, k]) => `${surname(n)} +${k}`).join(', ')}.`;
      }
      const simmed = !watch || !!S.director?.simmed;
      tpStop();
      // (the hub's SIM QUALIFYING - RACE: no table to read - the strategy screen says where each car starts - straight on)
      if (wk.autoRace) { const f = wk.autoRace; wk.autoRace = null; wk.shootout = false; endSession(); $('quali-panel').classList.add('hidden'); runRace(); f(); return; }
      (simmed ? (car, title, then) => then() : startFinale)(all[0].car, wk.shootout ? 'SPRINT POLE' : 'POLE POSITION', () => {
        let html = '<table class="res"><tr><th>#</th><th>Driver</th><th>Time</th><th>Gap</th></tr>';
        all.forEach((e, i) => { html += `<tr class="${e.car.team === settings.tpTeam ? 'me' : ''}"><td>${i + 1}</td><td><span class="sw" style="background:${e.car.color}"></span>${htmlEsc(e.car.name)}</td><td>${fmtTime(e.time)}</td><td>${i === 0 ? '' : isFinite(e.time) ? '+' + (e.time - all[0].time).toFixed(3) : 'no time'}</td></tr>`; });
        $('quali-results').innerHTML = html + '</table>';
        const mine = all.map((e, i) => (e.car.team === settings.tpTeam ? `${surname(e.car.name)} P${i + 1}` : null)).filter(Boolean);
        if (!shootoutDone(all, `${settings.tpTeam} ${mine.join(', ')}`)) $('quali-info').textContent = `${settings.tpTeam}: ${mine.join(', ')}.${wk.qualiLines?.length ? ` ${wk.qualiLines.join(' ')}` : ''}${wk.penText || ''} The race next, from the pit wall.`;
        $('btn-quali-go').classList.add('hidden'); $('btn-practice').classList.add('hidden'); $('btn-quali-sim').classList.add('hidden'); $('btn-quali-done').classList.remove('hidden'); $('quali-panel').classList.remove('hidden');
        endSession();
      });
    },
  });
  tpStart();
  if (!watch) simToEnd();
}

/**
 * Tonight's invitations as the media pen knows them (career/Party.js: applyRace has made them by now) -> { team, club,
 * city, lean: null } | null (no night on). A winner is asked how he will celebrate; the answer's lean ('team' | 'club' |
 * 'hotel') is kept on the race's snapshot (c.party.race.lean) for the TONIGHT sheet (ui/PartyCards.js).
 */
function tonightCtx(C) {
  try {
    const L = typeof Party.partyOffers === 'function' ? Party.partyOffers(C) || [] : [];
    if (!L.length) return null;
    return { team: L.some((x) => x.host === 'team' && x.ok !== false), club: L.some((x) => x.host === 'club' && x.ok !== false), city: C.party?.race?.city || null, lean: null };
  } catch (e) { console.warn('[interview] tonight', e); return null; }
}
/**
 * The post-race interview's material (ui/Interview.js): your day, your team-mate, contacts, the championship - and off
 * the track: the scuffle on the grid (S.weekend.brawl, from the walk), a woman you are seeing who was here (o.seen:
 * Celebs.seeingAtRace before the round moved on), a licence near a ban, the night ahead (tonightCtx). o.grave: a race
 * that hurt someone (no press). Called after applyRace: C.round is the next race.
 */
function interviewCtx(C, rows, contacts, upgrade, o = {}) {
  const D = (id) => (id && C.drivers[id] ? { id, name: C.drivers[id].name } : null);
  const B = S.weekend?.brawl, bd = B && !B.aborted ? D(B.did || B.id) : null;
  const pid = (o.seen || []).find((id) => Celebs.CELEB?.[id]), pb = pid ? Celebs.bondOf(C, pid) : null, pn = pid ? Celebs.CELEB[pid].name : '';
  const pts = activePoints(C, C.playerId), ban = banText(C, C.playerId), nextId = C.round <= C.rounds ? C.calendar?.[C.round - 1] : null;
  const off = {
    grave: !!o.grave,
    strat: o.grave ? null : o.strat || null,
    orders: o.grave ? null : o.orders || null,   // (your team-order story today - race/TeamOrders.js: an order you or your team-mate obeyed or defied, a hold broken, held up, a collision)   // (your strategy story today - race/Calls.js: a pit wall's mistake, a stop before the safety car, an undercut)
    brawl: bd ? { d: bd, result: B.result || 'even', started: B.started !== false, escalated: !!B.escalated, walkedAway: !!B.walkedAway } : null,
    partner: pid && pb && !pb.grieving ? { id: pid, name: pn, first: pn.split(' ')[0], public: !!pb.public, secret: !!pb.secret } : null,
    points: ban || pts >= 8 ? { n: pts, ban: !!ban, next: nextId ? TRACKS[nextId]?.name.replace(/ (Strip )?Circuit$/, '') : null, max: LICENCE_MAX } : null,
    tonight: o.grave ? null : tonightCtx(C),
  };
  const meRow = rows.find((r) => r.car.careerId === C.playerId), idx = rows.indexOf(meRow), tm = C.teammate();
  const st = C.driverStandings().filter((d) => d.alive), mi = st.findIndex((d) => d.id === C.playerId);
  const tmRow = tm ? rows.findIndex((r) => r.car.careerId === tm.id) : -1;
  const pc = meRow?.car;
  return {
    me: D(C.playerId), teammate: tm ? D(tm.id) : null, pos: meRow?.pos ?? rows.length, retired: !!pc?.retired,
    crashed: !!pc && (pc.wreck || (pc.retired && /accident/i.test(pc.retireReason || ''))), track: W.track.def.name,
    winner: rows[0] && rows[0] !== meRow ? D(rows[0].car.careerId) : null, ahead: idx > 0 ? D(rows[idx - 1].car.careerId) : null,
    contacts: contacts.map((k) => ({ d: D(k.id), sev: k.sev, crash: k.crash })).filter((k) => k.d).sort((a, b) => b.sev - a.sev),
    leader: mi > 0 ? D(st[0].id) : null, champGap: mi > 0 ? st[0].points - st[mi].points : 0, leading: mi === 0 && st[0].points > 0,
    nearest: [st[mi - 1], st[mi + 1], st[mi - 2], st[mi + 2]].filter((d) => d && mi >= 0).map((d) => D(d.id)),
    grid: rows.map((r) => r.car.careerId).filter((id) => id && id !== C.playerId).map(D).filter(Boolean),
    juniors: Object.values(C.drivers).filter((d) => d.alive && !d.team && (d.from === 'F2' || d.from === 'Junior')).map((d) => D(d.id)),
    hostile: Object.entries(C.rapport).filter(([id, v]) => v <= -25 && C.drivers[id]?.alive && C.drivers[id].team).map(([id]) => D(id)),
    upgrade, tmAhead: tmRow >= 0 && idx >= 0 && tmRow < idx,
    // (the hurt and the lost of this race - their team-mates to answer to - and your kit for the pen)
    hurt: rows.map((r) => r.car).filter((c) => c.injured && c.careerId && c.careerId !== C.playerId).map((c) => {
      const mate = rows.map((r) => r.car).find((o) => o !== c && o.team === c.team && o.careerId && o.careerId !== C.playerId);
      return { d: D(c.careerId), dead: decideFate(c) === 'killed', contact: contacts.some((k) => k.id === c.careerId), mate: mate ? D(mate.careerId) : null };
    }).filter((h) => h.d),
    // (the kit of the team you drove for today - the team that has just let you go, too)
    look: (() => { const T = C.teams?.[pc?.team] || C.team; return { team: T.name, color: T.color, color2: T.color2, driver: C.me?.name, helmet: C.me?.helmet, number: C.me?.number }; })(),
    // (your seat - career/Seat.js: the team's faith in you, a warning, the final warning, dropped)
    seat: typeof C.seatCtx === 'function' ? C.seatCtx() : null,
    ...off,
  };
}
/**
 * What you said in the media pen about the woman you were seen with (the partner question): 'confirm' - you are
 * together (official, if the two of you are ready for it; if not, she hears it from the papers first), 'private' - a
 * private person is glad of it, 'deny' - 'just friends' protects a secret and stings anything that was not one ->
 * her affection's change (for the interview's chip). Celebs.js applies it all; after applyRace (C.round: the next race).
 */
function lifeAnswer(C, id, kind) {
  const K = Celebs.CELEB?.[id]; if (!C || !K) return 0;
  try {
    const b = Celebs.bondOf(C, id), T = K.traits || {}, f = K.name.split(' ')[0], others = Celebs.seeing(C).some((x) => x !== id);
    if (kind === 'confirm') {
      if (b.public) { Celebs.trustCeleb(C, id, 2); return Celebs.relateCeleb(C, id, 3, `You spoke warmly about ${f} in the media pen`); }
      if (b.secret) Celebs.setSecret(C, id, false);
      if (!Celebs.officialWhy(C, id)) { const r = Celebs.makeOfficial(C, id); if (r?.ok) { C.award?.({}); return Celebs.relateCeleb(C, id, 2, ''); } }
      // (not official yet: she reads it in the papers first - and so does anyone else you are seeing)
      if (others) Celebs.exposure(C, 'tipoff', [id], 1.2);
      const shy = (T.privacy || 0) >= 0.6;
      return Celebs.relateCeleb(C, id, shy ? -5 : 2, shy ? `${f} did not want it in the papers yet` : `${f} did not mind you saying it`);
    }
    if (kind === 'private') { if ((T.privacy || 0) >= 0.5 || b.secret) Celebs.trustCeleb(C, id, 3); return Celebs.relateCeleb(C, id, 1, ''); }
    if (kind === 'deny') {
      if (b.secret) { Celebs.trustCeleb(C, id, 1); return 0; }
      Celebs.trustCeleb(C, id, -6); return Celebs.relateCeleb(C, id, -5, `You told the press you and ${f} are just friends`);
    }
  } catch (e) { console.warn('[interview] life', e); }
  return 0;
}

function runTimeTrial() {
  const wk = S.weekend; wk.cars = buildField(wk.lapsTotal).filter((c) => c.isPlayer); wk.player = wk.cars[0];
  makeDirector('tt', wk.cars, wk.player, { onFinish: () => {} });
  hud.msg('TIME TRIAL · Esc to finish', '', 3);
}
// ---------------------------------------------------------------------------
// the news (ui/NewsBroadcast.js): after a race in which a driver was badly hurt, a TV news broadcast over the circuit
// as the race left it - the phone footage of the accident, the headlines, the prayers, a moment of silence - before
// the memorial card
// ---------------------------------------------------------------------------
/** the pre-race show (ui/PreRace.js): on while it plays, the race held on the grid */
const PRE = { on: false, show: null, walk: null };
const pitTiming = new PitTiming();   // (your stop: the pull-in to time, the pit light)
const NEWS = { on: false, cut: null, wait: 0, fading: false, abandoned: false, results: null, cancel: null, cancelled: false };
/**
 * What became of a driver hurt in an accident: in a career your own driver does not survive it (perma-death); anyone
 * else nearly always does - injured, out for a while - and dies only rarely, more likely the harder the impact.
 */
function decideFate(c) {
  if (c.fate) return c.fate;
  // the same for every driver, you included: the worse the accident, the less likely an injury and the more likely a
  // death (crashSeverity). Hurt: out for one to three rounds by how bad it was; killed: gone for good.
  const sev = crashSeverity(c), pDeath = 1 / (1 + Math.exp(-(sev - 97) / 10));
  c._sev = sev; c._pDeath = pDeath;
  c.fate = Math.random() < pDeath ? 'killed' : 'injured';
  if (c.fate === 'injured') c._out = sev < 45 ? 1 : sev < 72 ? 2 : 3;
  return c.fate;
}
/**
 * How bad an accident was, for the driver: the hardest pulse (g) first, then what makes the same g worse - the car torn
 * in two (the survival cell's integrity), fire, the car airborne or rolled, and how much speed went in that one hit
 * (from 220 km/h of it). On the death curve (decideFate: 50 % at 97), for a driver hurt at all (RaceDirector.injuries
 * - itself rare below ~45 g): a 29 g crash practically never kills (~0.1 %); a 51 g hit at the end of a 290 km/h
 * run-off (Silverstone 2021) about 2 % if hurt (~0.5 % in all); a 67 g hit that splits the car and sets it on fire
 * (Bahrain 2020) about 3 in 10 if hurt (~1 in 5 in all); 300 mph into a wall and nothing in between nearly always.
 */
function crashSeverity(c) {
  const dvKmh = (c.peakDv || 0) * 3.6;
  return (c.peakG || 0) + (c.split ? 12 : 0) + (c._burned ? 10 : 0) + (c._flew ? 6 : 0) + 0.1 * Math.max(0, dvKmh - 220);
}
/**
 * The long strings (assets/audio/strings.mp3) for everything after an incident: the drive back to the pits when a race
 * is cancelled, the memorial cards, the results and the interview after it, the career's In Memoriam. One at a time.
 */
const MUSIC = { strings: null };
function strings(on, o = {}) {
  if (on) {
    if (MUSIC.strings) return;
    audio.init(); audio.resume();
    MUSIC.strings = audio.music?.('strings', { gain: o.gain ?? 0.5, loop: true, offset: o.offset ?? 20 + Math.random() * 200, fadeIn: o.fadeIn ?? 3 }) || null;
  } else if (MUSIC.strings) { MUSIC.strings.stop(o.fade ?? 2.5); MUSIC.strings = null; }
}
/**
 * An accident has hurt a driver: straight away (a moment for the rest of the accident to play out), the screen fades
 * to black, the race is abandoned where it stands, and the news takes over - then the memorial, then the results. A
 * life lost is more: the race is cancelled first, and everyone brought back to the pits (beginCancel) before the news.
 */
function crashNews() {
  const d = S.director, hurt = S.cars.filter((c) => c.injured && !c._newsShown && !c.standInFor);
  if (!hurt.length) return;
  for (const c of hurt) { const k = S.contacts?.get(c); c._withYou = !!k && (d?.time ?? 0) - (k.t ?? -99) < 12; }   // (you, in the accident that hurt them: the funeral will know - funeralFor)
  if (S.hosp) { for (const c of hurt) { c._newsShown = true; c.fate = 'injured'; c._out = c._out || 1; HOSP.hurt.push(c); } return; }   // (on the hospital's TV: no news broadcast - hurt, and registered with the career after: hospRaceDone)
  for (const c of hurt) decideFate(c);
  for (const c of hurt) { c._newsShown = true; if (!c.injuryClip && d.replay) c.injuryClip = d.replay.clip(c); }
  NEWS.wait = 0;
  if (NEWS.cancel) { NEWS.cancel.hurt.push(...hurt); return; }   // (hurt in the same accident, or on the way back: in the same news)
  if (hurt.some((c) => c.isPlayer && c.fate === 'killed')) document.body.classList.add('f1-dead');   // (no timing tower over a death)
  if (d.mode === 'race' && hurt.some((c) => c.fate === 'killed')) { beginCancel(hurt); return; }
  newsNow(hurt);
}
/**
 * A life lost: red flag, RACE CANCELLED. No restart - every car comes slowly into the pit lane and stays at its garage.
 * You drive yours back to the strings (from the start of the piece), and the news begins once you are in the pit lane
 * (or, when your car cannot drive - you were in it - after a while at the scene).
 */
function beginCancel(hurt) {
  const d = S.director, p = d.player, mine = hurt.includes(p) && p.fate === 'killed';   // (you, killed - not hurt: through your eyes)
  NEWS.cancel = { hurt, t: 0, pitT: null }; NEWS.cancelled = true;
  d.cancelRace(); endFlashbackIfOpen();
  hud.msg('RED FLAG · RACE CANCELLED\nReturn to the pit lane', 'bad', 9);
  if (!mine && d.engineer) {
    engineer.queue = []; engineer.say("Red flag. The race will not be restarted. Bring it back to the pit lane, slowly. ... Just bring it home.", 5);
    clearTimeout(NEWS.muteT); NEWS.muteT = setTimeout(() => { if (S.director === d && NEWS.cancelled) d.engineer = null; }, 9000);   // (no more race chatter)
  }
  strings(true, { offset: 0, fadeIn: 6, gain: 0.55 });
  if (mine) povStart(p);   // (you were in it: through your own eyes)
}
// ---------------------------------------------------------------------------
// through the visor: the cockpit view framed by the helmet's eye-port (your own car's halo no longer drawn as bars
// across it), and - when your driver is lost - the last twelve seconds through their eyes
// ---------------------------------------------------------------------------
let visorEl = null;
function visor() {
  if (visorEl) return visorEl;
  const st = document.createElement('style'); st.textContent = `
#visor { position: fixed; inset: 0; pointer-events: none; display: none; overflow: hidden; }
#visor > div { position: absolute; inset: 0; }
#visor .port { left: 50%; top: 47%; right: auto; bottom: auto; width: 132vw; height: 78vh; transform: translate(-50%, -50%); border-radius: 50% / 46%; box-shadow: 0 0 0 100vmax #060607, inset 0 0 7vh 3vh rgba(0,0,0,.85); }
#visor .tint { background: linear-gradient(180deg, rgba(10,14,22,.38), rgba(10,14,22,0) 32%, rgba(0,0,0,0) 78%, rgba(10,14,22,.22)); }
#visor .glint { left: 9%; top: 19%; right: auto; bottom: auto; width: 32%; height: 3px; background: linear-gradient(90deg, transparent, rgba(255,255,255,.16), transparent); transform: rotate(-4deg); filter: blur(1px); }
#visor .fire { background: radial-gradient(120% 75% at 50% 112%, rgba(255,110,30,.6), rgba(255,60,0,0) 62%); opacity: 0; mix-blend-mode: screen; }
#visor .fog { top: auto; height: 42%; background: linear-gradient(0deg, rgba(225,228,232,.32), rgba(225,228,232,0)); opacity: 0; filter: blur(10px); }
#visor .tunnel { background: radial-gradient(circle at 50% 48%, rgba(0,0,0,0) 28%, #000 82%); opacity: 0; }
#visor .black { background: #000; opacity: 0; }
#visor.dying { pointer-events: auto; cursor: none; z-index: 30; }
#visor.dying .port { width: 116vw; height: 60vh; }`;
  document.head.appendChild(st);
  visorEl = document.createElement('div'); visorEl.id = 'visor';
  visorEl.innerHTML = '<div class="tint"></div><div class="fire"></div><div class="fog"></div><div class="glint"></div><div class="tunnel"></div><div class="port"></div><div class="black"></div>';
  canvas.after(visorEl);   // (right over the 3D view, under the HUD: the dash and the timing stay readable)
  return visorEl;
}
/** the cockpit view, every frame: the eye-port round it, your car's halo out of the way of the lens */
function cockpitVisor(p, on) {
  // (the cockpit view's helmet is real now - helmetFrame, camera/HelmetView.js: this picture of an eye-port is only
  //  the last seconds' - povStart)
  if (POV.on) return;
  if (visorEl) { visorEl.className = ''; visorEl.style.display = 'none'; }
}
const POV = { on: false, T: 12 };
// ---- inside the helmet (camera/HelmetView.js): the cockpit view you drive from and the broadcast's helmet camera -
// the car round the lens drawn whole from 3 cm, the helmet's lining and its visor's glass lit by the sun and the sky
// that are really there. Decided once a frame, here, from the camera in use; drawn in renderFrame.
const helmetView = new HelmetView(scene);
const HV = { n: -1, dt: 0, car: null, halo: false, shake: [0, 0] };
let FRAME_N = 0;
function helmetFrame(dt) {
  const d = S.director; let car = null, halo = false;
  if (d && !PHOTO.on && !POV.on && !FINALE.on && !crashCam.on && !TP.rep) {
    if (TP.on) { const sh = TP.tv?.shot; if (sh && sh.kind === 'helmet' && sh.car && !sh.car.hiddenAway) { car = sh.car; halo = true; } }   // (the broadcast's: the halo's pillar down the middle of it, as it is)
    else if (S.player && camCtl.mode === 'cockpit' && !d.done && !S.player.hiddenAway) car = S.player;
  }
  const m = car ? S.meshes.get(car) || null : null, was = helmetView.mesh;
  if (was && was !== m && was.halo && !POV.on) was.halo.visible = S.halo;   // (the car let go: its halo as the setting has it)
  helmetView.attach(m, POV.on);
  if (m) {
    m.halo.visible = S.halo && (halo || !!HV.haloAll);   // (haloAll: a test's switch)
    // (the helmet moves a little on the head: out with the corner's load, a fine buzz with the speed and the kerbs)
    const sp = Math.min(1, Math.abs(car.speed || 0) / 60), buzz = (car.onKerb ? 0.0016 : car.offTrack ? 0.0022 : 0.0005) * sp;
    const tx = Math.max(-0.004, Math.min(0.004, -(car.ay || 0) / 9.81 * 0.0011)) + (Math.random() - 0.5) * buzz, ty = (Math.random() - 0.5) * buzz * 1.4;
    HV.shake[0] += (tx - HV.shake[0]) * Math.min(1, dt * 14); HV.shake[1] += (ty - HV.shake[1]) * Math.min(1, dt * 20);   // (held still while the race is)
  }
  HV.n = FRAME_N; HV.dt = dt; HV.car = car;
}
// ---- rain on the glass in front of the camera (camera/LensRain.js): a broadcast camera's lens, the helmet's visor.
// Which glass this frame's camera looks through, its own drops (a seed), where the water is pushed; drawn in renderFrame
// with the picture - a cut has its own drops on its first frame.
const lensRain = new LensRain();
const LR = { n: -1, kind: null, dir: [0, -1], flow: 0 };
const LENS_KINDS = new Set(['track', 'pit', 'grid', 'tcam', 'rear', 'crowd', 'marshal', 'walk']);   // (the helicopter's ball and the cameras under a roof stay dry)
function lensFrame(dt) {
  const d = S.director; let kind = null, seed = 0, flow = 0; const dir = LR.dir; dir[0] = 0; dir[1] = -1;
  if (d && !PHOTO.on && !POV.on && !FINALE.on && !crashCam.on && !TP.rep) {
    if (helmetView.on && HV.car) {
      // (the visor: at speed the air pushes the water up and back over it)
      const sp = Math.min(1, Math.abs(HV.car.speed || 0) / 55); kind = 'visor'; seed = 5000 + (HV.car.id || 0) * 7; flow = 0.15 + 1.7 * sp; if (sp > 0.12) dir[1] = 1;
    } else if (TP.on) {
      const sh = TP.tv?.shot;
      if (sh && LENS_KINDS.has(sh.kind) && sh.car) {
        kind = 'lens';
        if (sh.kind === 'tcam' || sh.kind === 'rear') { const sp = Math.min(1, Math.abs(sh.car.speed || 0) / 55); seed = 3000 + (sh.car.id || 0) * 13 + (sh.kind === 'rear' ? 5 : 0); flow = 0.1 + 1.5 * sp; if (sp > 0.12) dir[1] = 1; }
        else seed = sh.pos ? 100 + Math.abs(Math.round(sh.pos.x * 0.37 + sh.pos.z * 0.91)) % 2000 : 2500 + (TP.tv.cuts % 97);   // (a camera that stands: the same drops when the director comes back to it)
      }
    }
  }
  if (LR.test && d && !helmetView.on) { kind = 'lens'; seed = LR.test.seed; flow = LR.test.flow || 0; dir[1] = LR.test.up ? 1 : -1; }   // (a test's camera)
  if (kind) lensRain.step(dt, Math.max(0, Math.min(1, (WXV.raw ?? WXV.r) * 1.25)), seed); else { lensRain.seed = -1; lensRain.amount = 0; }
  LR.kind = kind; LR.flow = flow; LR.n = FRAME_N;
}
const _sunTo = (x, y, z, dir) => tvClear(x, y, z, x + dir.x * 600, y + dir.y * 600, z + dir.z * 600, true);
const POVV = new THREE.Vector3(), POVO = new THREE.Vector3(), POVQ = new THREE.Quaternion(), POVQ2 = new THREE.Quaternion(), POVE = new THREE.Euler(0, 0, 0, 'YXZ');
const POVY = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -Math.PI / 2);
/**
 * Your driver lost: no drone over the wreck - the camera goes inside the helmet. First the accident again, through
 * their eyes: the car whole and at speed, then each hit - the head thrown about, the world blacking out for an
 * instant, the crunch, debris and parts torn away as they were - slowed through the worst of it, until it comes to
 * rest (povReplay). Then twelve seconds in the wreck: the head heavy and lolling in the cockpit, consciousness coming
 * and going in waves of black, the heartbeat slowing, the fire spreading from the engine forward over the car and the
 * light of it growing in the visor, until there is only black. The mouse (locked to the view) moves the head, a
 * little, slowly.
 */
function povStart(p) {
  const m = S.meshes.get(p); if (!m) return false;
  endCrash(); hud.hide(); $('hud').classList.add('hidden'); input.enabled = false; if (RL.group) RL.group.visible = false;
  Object.assign(POV, { on: true, t: 0, car: p, m, look: { x: 0, y: 0, tx: 0, ty: 0 }, beat: 0.5, fires: [], near: camera.near, fov: camera.fov });
  m.helmet.visible = false; m.halo.visible = false;
  camera.near = 0.04; camera.fov = 72; camera.updateProjectionMatrix();
  POV.light = new THREE.PointLight(0xff7a2a, 0, 10, 2); scene.add(POV.light);
  const v = visor(); v.className = 'dying'; v.style.display = 'block';
  POV.els = Object.fromEntries(['black', 'tunnel', 'fire', 'fog'].map((k) => [k, v.querySelector('.' + k)]));
  const lock = () => { try { const r = v.requestPointerLock?.(); r?.catch?.(() => {}); } catch (e) { /* needs a click */ } };
  lock(); v.onclick = lock;   // (the browser may want a click first: until then the cursor position steers the head)
  POV.onMove = (e) => {
    const L = POV.look;
    if (document.pointerLockElement === v) { L.tx += e.movementX * 0.0016; L.ty += e.movementY * 0.0016; }
    else { L.tx = (e.clientX / innerWidth - 0.5) * 0.7; L.ty = (e.clientY / innerHeight - 0.5) * 0.5; }
    L.tx = Math.max(-0.38, Math.min(0.38, L.tx)); L.ty = Math.max(-0.22, Math.min(0.3, L.ty));
  };
  window.addEventListener('mousemove', POV.onMove);
  // (SPACE: on - out of the accident replayed into the fire, out of the fire into the dark; no button)
  POV.onKey = (e) => { if (e.code !== 'Space' || e.repeat) return; e.preventDefault(); e.stopPropagation(); if (POV.rep) povReplayEnd(); else POV.t = POV.T + 0.5; };
  window.addEventListener('keydown', POV.onKey, true);
  // your driver is dead: no race around it any more - the timing tower and the HUD gone (body.f1-dead, until the next session)
  if (p.isPlayer) document.body.classList.add('f1-dead');
  // the accident again first, from the replay (a whole car for every one in it, the real ones out of sight meanwhile)
  const C = p.injuryClip, j = C ? C.cars.indexOf(p) : -1;
  if (C && j >= 0 && C.frames.length > 8 && C.pulses) {
    const imp = (C.impact?.k ?? 0) / C.hz;
    const Rp = POV.rep = { C, j, imp, tau: Math.max(0, imp - 3.2), t1: (C.frames.length - 1) / C.hz, reps: new Map(), lastK: -1, shake: 0, flash: 0, fires: new Map() };
    Rp.lastK = Math.floor(Rp.tau * C.hz);
    for (const c of C.cars) {
      const R = new CarMesh(c.color, c.tyres.compound, { color2: c.color2, team: c.team, livery: c.livery, helmet: c.helmet, driver: c.name, number: c.number, glove: People.lookOf(c.name).suit?.secondary, tcamColor: c.number % 2 ? 0xffd400 : 0x111111 });
      scene.add(R.group); Rp.reps.set(c, R); c._povHide = true; S.meshes.get(c)?.showPieces(false);
      Rp.peak = Math.max(1, ...C.pulses.map((pp) => pp[j] || 0));
    }
    fire.clear(); debris.clear(); fire.paused = true;   // (the real cars' pieces and halves out of sight meanwhile: showPieces)
    POV.m = Rp.reps.get(p); POV.m.helmet.visible = false; POV.m.halo.visible = false;
  }
  return true;
}
/** the accident again, through the driver's eyes (POV.rep): until the car comes to rest, then the wreck (povFrame) */
function povReplay(dt) {
  const P = POV, Rp = P.rep, C = Rp.C;
  Rp.tau += dt * (Math.abs(Rp.tau - Rp.imp) < 0.8 ? 0.4 : 1);   // (slowed through the worst of it)
  if (Rp.tau >= Rp.t1) { povReplayEnd(); return; }
  const u = Rp.tau * C.hz, k = Math.min(C.frames.length - 2, Math.floor(u)), a = u - k, A = C.frames[k], B = C.frames[k + 1];
  C.cars.forEach((c, jj) => {
    const R = Rp.reps.get(c), o = jj * 7;
    R.group.position.set(A[o] + (B[o] - A[o]) * a, A[o + 1] + (B[o + 1] - A[o + 1]) * a, A[o + 2] + (B[o + 2] - A[o + 2]) * a);
    R.group.quaternion.set(A[o + 3], A[o + 4], A[o + 5], A[o + 6]).slerp(POVQ2.set(B[o + 3], B[o + 4], B[o + 5], B[o + 6]), a);
    onGround(R.group);   // (recorded on the flat: on a hill, under it - and the eyes in its helmet with it)
    R.replay(c, C.t0 + Rp.tau);   // (its dents, the parts it had lost, its pieces in the air: as they were then)
  });
  // the hits as they came: debris and sparks, the parts torn off as the real cars lost them, the fire if one burned;
  // your own: the head thrown, the picture gone for an instant, the crunch
  for (let f = Rp.lastK + 1; f <= k; f++) C.cars.forEach((c, jj) => {
    const g = C.pulses[f]?.[jj] || 0; if (g < 6) return;
    const F0 = C.frames[f], F1 = C.frames[Math.max(0, f - 1)], o = jj * 7, x = F0[o], y = F0[o + 1], z = F0[o + 2], vx = (F0[o] - F1[o]) * C.hz, vz = (F0[o + 2] - F1[o + 2]) * C.hz;
    const R = Rp.reps.get(c), col = R.livery.color.getHex();
    debris.burst(x, z, vx, vz, Math.min(18, 2 + Math.round(g / 3)), col); fire.sparks(x, y + 0.3 + TERRAIN.at(x, z), z, Math.min(70, Math.round(g * 1.6)), vx, vz);
    if (g >= 18 && !Rp.fires.has(c) && (c._burned || g >= 45)) { const e = fire.add((out) => { if (!R.group.parent) return false; R.body.localToWorld(out.set(-1.3, 0.55, 0)); return true; }, 'fire', 0.5, () => false); e.replay = true; Rp.fires.set(c, e); }
    if (jj === Rp.j) { Rp.shake = Math.max(Rp.shake, Math.min(1, g / 35)); if (g >= 22) Rp.flash = Math.max(Rp.flash, Math.min(0.95, g / 50)); audio.crunch?.(Math.min(1, g / 30)); }
  });
  Rp.lastK = k;
  for (const e of Rp.fires.values()) e.k = Math.min(1.4, e.k + dt * 0.4);
  // the eyes, in the whole car's helmet - thrown about by the hits
  const m = P.m; m.group.updateMatrixWorld(true);
  Rp.shake = Math.max(0, Rp.shake - dt * 1.4); Rp.flash = Math.max(0, Rp.flash - dt * 2.2);
  const sh = Rp.shake, L = P.look, rn = () => Math.random() - 0.5; L.x += (L.tx - L.x) * Math.min(1, dt * 2); L.y += (L.ty - L.y) * Math.min(1, dt * 2);
  POVE.set(-L.y * 0.5 - 0.04 + rn() * 0.4 * sh, -L.x * 0.5 + rn() * 0.4 * sh, rn() * 0.55 * sh);
  m.body.getWorldQuaternion(POVQ).multiply(POVY).multiply(POVQ2.setFromEuler(POVE));
  m.body.localToWorld(POVO.copy(m.helmet.position).add(POVV.set(0.14 + rn() * 0.05 * sh, 0.09 + rn() * 0.05 * sh, rn() * 0.05 * sh)));
  camera.position.copy(POVO); camera.quaternion.copy(POVQ);
  const E = P.els; E.black.style.opacity = Rp.flash.toFixed(3); E.tunnel.style.opacity = (0.12 + 0.3 * sh).toFixed(3); E.fire.style.opacity = '0'; E.fog.style.opacity = '0';
  canvas.style.filter = sh > 0.02 ? `blur(${(sh * 3).toFixed(2)}px)` : '';
  audio.setMuffle?.(Math.min(0.85, 0.15 + 0.7 * sh));
}
/** the accident over, the car at rest: the wreck as it is (the real one, where it stopped), and the last twelve seconds */
function povReplayEnd() {
  const P = POV, Rp = P.rep; P.rep = null;
  for (const e of Rp.fires.values()) e.dead = true;
  for (const [c, R] of Rp.reps) { scene.remove(R.group); R.dispose(); c._povHide = false; S.meshes.get(c)?.showPieces(true); }
  fire.paused = false;
  P.m = S.meshes.get(P.car); P.m.helmet.visible = false; P.m.halo.visible = false; P.t = 0;
  P.els.black.style.opacity = '1';   // (an instant of black as it comes to rest)
}
/** a heartbeat, felt more than heard */
function thump(vol) {
  const A = audio; if (!A.ready || A.muted) return;
  const ctx = A.ctx, t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(68, t); o.frequency.exponentialRampToValueAtTime(36, t + 0.2);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.001, vol), t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
  o.connect(g); g.connect(A.fx); o.start(t); o.stop(t + 0.32);
}
// where the fire takes hold, in the car's frame [after s, x, y, z]: the engine, the sidepods, then up beside the cockpit and the nose
const POV_FIRES = [[0, -1.3, 0.55, 0], [1.5, -0.5, 0.5, 0.75], [1.8, -0.5, 0.5, -0.75], [4, 0.5, 0.45, 0.72], [4.6, 0.5, 0.45, -0.72], [7, 0.15, 0.6, 0.9], [7.6, 0.15, 0.6, -0.9], [9, 1.6, 0.38, 0]];
function povFrame(dt) {
  if (POV.rep) { povReplay(dt); return; }
  const P = POV, m = P.m; P.t += dt; const t = P.t, u = Math.min(1, t / P.T);
  if (crashCam.on) endCrash();
  // the fire: from the engine forward, ever bigger (no marshal reaches it in time)
  for (const s of POV_FIRES) if (t >= s[0] && !P.fires.some((e) => e.spot === s)) {
    const e = fire.add((out) => { if (!m.group.parent) return false; m.body.localToWorld(out.set(s[1], s[2], s[3])); return true; }, 'fire', 0.3, () => false);
    e.spot = s; P.fires.push(e);
  }
  for (const e of P.fires) e.k = Math.min(1.5, 0.25 + (t - e.spot[0]) * 0.17);
  m.group.updateMatrixWorld(true);
  m.body.localToWorld(POVV.set(0.5, 1.1, 0)); P.light.position.copy(POVV);
  P.light.intensity = (2 + 20 * u * u) * (0.75 + 0.25 * Math.sin(t * 23) * Math.sin(t * 7.1));
  // the head: inside the helmet, heavy, lolling forward and to the side, swaying - and wherever the mouse turns it, a little
  const L = P.look; L.x += (L.tx - L.x) * Math.min(1, dt * 1.4); L.y += (L.ty - L.y) * Math.min(1, dt * 1.4);
  const sway = 0.04 + 0.1 * u;
  POVE.set(-L.y - 0.03 - 0.34 * u * u + Math.sin(t * 0.53 + 1) * sway * 0.6, -L.x + Math.sin(t * 0.7) * sway * 0.8, Math.sin(t * 0.41) * (0.05 + 0.2 * u));
  m.body.getWorldQuaternion(POVQ).multiply(POVY).multiply(POVQ2.setFromEuler(POVE));
  m.body.localToWorld(POVO.copy(m.helmet.position).add(POVV.set(0.14, 0.09, 0)));   // (the eyes: forward in the helmet, above the cockpit rim)
  camera.position.copy(POVO); camera.quaternion.copy(POVQ);
  // consciousness: coming and going in waves of black, the edges closing in, the visor fogging with each slower breath
  const blink = Math.pow(Math.max(0, Math.sin(t * 1.15 + Math.sin(t * 0.43) * 2.2)), 8) * (0.35 + 0.65 * u);
  const base = Math.pow(u, 1.8) * 0.9;
  let black = base + (1 - base) * blink; if (t > P.T - 1.4) black = Math.max(black, (t - (P.T - 1.4)) / 1.4);
  const E = P.els; E.black.style.opacity = Math.min(1, black).toFixed(3); E.tunnel.style.opacity = (0.3 + 0.7 * u).toFixed(3);
  E.fire.style.opacity = Math.min(1, 0.15 + 1.1 * u * (0.8 + 0.2 * Math.sin(t * 17))).toFixed(3);
  E.fog.style.opacity = ((0.5 + 0.5 * Math.sin(t * (2.2 - 1.3 * u))) * (0.9 - 0.6 * u)).toFixed(3);
  canvas.style.filter = `blur(${(0.4 + 3.2 * u + blink * 3).toFixed(2)}px) saturate(${(1 - 0.55 * u).toFixed(2)}) brightness(${(1 - 0.2 * u).toFixed(2)})`;
  audio.setMuffle?.(0.35 + 0.6 * u);
  P.beat -= dt; if (P.beat <= 0 && t < P.T - 0.8) { const v = 0.55 * (1 - 0.7 * u); thump(v); setTimeout(() => thump(v * 0.7), 270); P.beat = 0.85 + 1.2 * u; }
}
function povEnd() {
  if (!POV.on) return;
  if (POV.rep) povReplayEnd();
  POV.on = false;
  window.removeEventListener('mousemove', POV.onMove); window.removeEventListener('keydown', POV.onKey, true); if (document.pointerLockElement) document.exitPointerLock();
  scene.remove(POV.light); POV.light.dispose?.();
  canvas.style.filter = ''; camera.near = POV.near; camera.fov = POV.fov; camera.updateProjectionMatrix();
  const f = blackout(); f.style.transition = 'none'; f.style.opacity = '1';   // (it ends in black; the news comes out of it)
  const v = visor(); v.style.display = 'none'; v.className = ''; v.onclick = null;
}
function endFlashbackIfOpen() { if (S.fb) endFlashback(false); }
/** out of the helmet (the last seconds through your eyes) and the black, the HUD back: a flashback is taken in it */
function cancelScreen() {
  if (POV.on) povEnd();
  blackout().style.opacity = '0'; if (visorEl) visorEl.style.display = 'none';
  hud.show(); $('hud').classList.remove('hidden'); input.enabled = true; if (RL.group) RL.group.visible = lineShown();
}
/**
 * A flashback out of a cancelled race: the state is back to before the accident (RaceDirector stops recording once a
 * race is cancelled, so it is still there), and the cancellation with it - the red flag, the drive back, the strings.
 * Back to just after it instead, the same fate stands and the news comes again (crashNews).
 */
function uncancel() {
  const d = S.director;
  cancelScreen(); NEWS.cancel = null; NEWS.cancelled = false; NEWS.wait = 0;
  clearTimeout(NEWS.muteT); if (d) d.engineer = engineer;
  strings(false, { fade: 1.5 });
}
/** each frame of a cancelled race, until the news */
function cancelFrame(dt) {
  const C = NEWS.cancel, p = S.director.player; C.t += dt;
  if (POV.on) { if (POV.t >= POV.T + 0.5) { povEnd(); NEWS.cancel = null; strings(false, { fade: 3 }); newsNow(C.hurt); } return; }
  const driving = p && !p.retired && !p.autopilot && !p.injured;
  if (driving && (p.pitLane || p.inPit) && C.pitT == null) C.pitT = C.t;
  const ready = driving ? C.pitT != null && C.t - C.pitT > 5 : C.t > 28;
  if (ready || C.t > 240) { NEWS.cancel = null; strings(false, { fade: 3 }); newsNow(C.hurt); }
}
function newsNow(hurt) {
  const d = S.director;
  NEWS.fading = true; NEWS.wait = 0; input.enabled = false;
  const f = blackout(); f.style.transition = 'opacity 1.1s ease-in'; f.style.opacity = '1';
  audio.setMuffle?.(0.9);
  setTimeout(() => {
    NEWS.fading = false; NEWS.abandoned = true; d.finish();
    playNews(hurt, () => {
      f.style.transition = 'none'; f.style.opacity = '0'; audio.setMuffle?.(0);
      // (you were killed: no results after it - a leaderboard of the race that killed you means nothing - back to the menu)
      const dead = hurt.some((c) => c.isPlayer && c.fate === 'killed');
      afterNews(hurt, () => { const r = NEWS.results; NEWS.results = null; if (r && !dead) r(); else toMenu(); });
    });
    f.style.transition = 'opacity .4s'; f.style.opacity = '0';
  }, 1150);
}
let blackEl = null;
function blackout() { if (!blackEl) { blackEl = document.createElement('div'); blackEl.style.cssText = 'position:fixed;inset:0;background:#000;opacity:0;pointer-events:none;z-index:54'; document.body.appendChild(blackEl); } return blackEl; }
/**
 * After the news: the memorial cards; your own driver killed in a career - the mourning screen instead, in silence,
 * and no results: the weekend is over, the driver gone for good, back to the career to choose who you are now.
 */
/**
 * A developer's code (the driver career): typed while your driver's death plays out - the fire, the news, the candle,
 * the Reckoning - HELL or HEAVEN, and that is where you go, whatever the scales said. A low toll for one, a chime for the
 * other, and the screen washed red or white for an instant, so you know it took.
 */
const FATE = { buf: '', force: null };
window.addEventListener('keydown', (e) => {
  if (!/^[a-z]$/i.test(e.key || '')) return;
  const dying = document.body.classList.contains('f1-dead') || document.getElementById('mourning') || document.getElementById('reckon') || document.getElementById('news');
  if (!dying || !S.weekend?.career) { FATE.buf = ''; return; }
  FATE.buf = (FATE.buf + e.key.toUpperCase()).slice(-6);
  const hit = FATE.buf.endsWith('HEAVEN') ? 'heaven' : FATE.buf.endsWith('HELL') ? 'hell' : null;
  if (!hit) return;
  FATE.force = hit; FATE.buf = '';
  try { if (hit === 'hell') { audio.beep?.(55, 1.6, 0.2); audio.beep?.(77.8, 1.6, 0.14); } else { audio.beep?.(1046.5, 0.9, 0.08); setTimeout(() => audio.beep?.(1568, 1.2, 0.07), 160); } } catch (err) { /* no sound */ }
  const w = document.createElement('div'); w.style.cssText = `position:fixed;inset:0;z-index:99;pointer-events:none;background:${hit === 'hell' ? 'rgba(160,0,0,.55)' : 'rgba(255,250,230,.6)'};opacity:1;transition:opacity .9s ease`;
  document.body.appendChild(w); requestAnimationFrame(() => requestAnimationFrame(() => { w.style.opacity = '0'; })); setTimeout(() => w.remove(), 1100);
}, true);
/** the verdict, with the code's say over it: forced to the bottom of the scales (HELL) or the top (HEAVEN) */
function fated(J) {
  if (!J || !FATE.force) return J;
  const heaven = FATE.force === 'heaven';
  return { ...J, heaven, sum: heaven ? Math.max(12, J.sum) : Math.min(-12, J.sum), lesson: J.lesson };
}
/** black under the whole of a death (from the end of the news until the career is back): nothing of the circuit seen between the scenes, or while the next one loads */
let deathVeilEl = null;
function deathVeil(on) {
  if (on) { if (!deathVeilEl) { deathVeilEl = document.createElement('div'); deathVeilEl.style.cssText = 'position:fixed;inset:0;background:#000;z-index:61;pointer-events:none'; } document.body.appendChild(deathVeilEl); }
  else deathVeilEl?.remove();
}
// ---------------------------------------------------------------------------
// THE HOSPITAL (ui/Hospital.js): your driver hurt in a career race, not killed - you wake in a room with a TV, and the
// races you are missing go on without you. Each one is yours to watch on that TV - the team principal's broadcast, the
// race run for real with your stand-in in your car - or to sleep through (simulated). Your phone keeps lighting up:
// the results, your standing in the championship sliding, the team's patience, the fans. Fit again: discharged, back to
// the career - and the corner that did it waiting for you (traumaFrame).
// ---------------------------------------------------------------------------
const HOSP = { ui: null, C: null, busy: false, day: 3, missed: 0, before: null, hurt: [], sleeping: false };
/** how bad, in words (a crash's severity, crashSeverity) */
function hospInjuries(sev = 50) {
  return sev < 45 ? 'Concussion. Two cracked ribs.' : sev < 72 ? 'Two fractured vertebrae. A broken collarbone. Concussion.' : 'A fractured pelvis. A collapsed lung. Burns to both hands.';
}
const hospPick = (a) => a[(Math.random() * a.length) | 0];
/** your place in the championship and the leader's points -> { pos, pts, lead, gapLead } */
function hospStanding(C) {
  const st = C.driverStandings(), i = st.findIndex((d) => d.id === C.playerId);
  return { pos: i + 1, pts: C.me?.points || 0, lead: st[0]?.points || 0, gap: (st[0]?.points || 0) - (C.me?.points || 0), n: st.length };
}
/** the TV between races: the championship as it stands, your row lit, how far you have fallen since the crash */
function hospCard(C, title = 'Drivers’ championship') {
  const st = C.driverStandings(), i = st.findIndex((d) => d.id === C.playerId), from = HOSP.fromPos || i + 1;
  const pick = st.slice(0, 6); if (i >= 6) pick.push(st[i]);
  const rows = pick.map((d) => ({ pos: st.indexOf(d) + 1, name: d.name, pts: `${d.points || 0} PTS`, me: d.id === C.playerId, col: C.teams[d.team]?.color, d: d.id === C.playerId && from !== i + 1 ? from - (i + 1) : 0 }));
  const news = (C.news || []).slice(0, 4).map((n) => n.text).join('   ·   ');
  return { title, sub: `Round ${Math.min(C.round, C.rounds)} of ${C.rounds} · ${C.season}`, rows, ticker: news || 'The paddock waits for news from the hospital.' };
}
/** open the room (or bring it back): o.wake - the waking first; o.crash - { sev, track } */
function hospOpen(C, o = {}) {
  HOSP.C = C; S.career = C;
  const me = C.me, T = C.team || {};
  $('menu').classList.add('hidden'); deathVeil(false); strings(false); audio.init(); audio.resume(); audio.silence?.(false);
  if (!HOSP.ui) {
    HOSP.ui = openHospital({ audio, name: me?.name, team: { name: T.name, color: T.color }, keys: { sleepRace: () => hospSleepRest() } });
    if (HOSP.fromPos == null) HOSP.fromPos = hospStanding(C).pos;
  }
  const ui = HOSP.ui; ui.day(HOSP.day);
  if (o.wake) {
    const first = String(me?.name || '').split(' ')[0] || 'Hey', n = Math.max(1, (me?.outUntil ?? C.round) - C.round + 1), where = o.crash?.track || me?.hurtAt || 'the circuit';
    ui.wake([
      ['Doctor', `${first}? ${first}, can you hear me? Don't try to move.`, 3.2],
      ['Doctor', `You were in an accident at ${where}. You've been out for two days.`, 3.4],
      [T.name ? `${T.name} · Team principal` : 'Team principal', 'You scared the hell out of all of us.', 3],
      ['Doctor', `${hospInjuries(o.crash?.sev)} ${n === 1 ? 'You will miss the next race.' : `${n} races, at least. If you're lucky.`}`, 4.2],
    ]).then(() => { hospWakeNews(C); hospRoom(); });
  } else hospRoom();
}
/** the phone, the first night: everyone at once */
function hospWakeNews(C) {
  const ui = HOSP.ui, T = C.team || {}, me = C.me, mate = C.teammate?.(), E = (() => { try { return C.entries(); } catch (e) { return []; } })(), si = E.find((e) => e.team === C.myTeam && e.standInFor === me?.name);
  const gp = shortTrack(C.calendar[C.round - 1]), sn = surname(me?.name);
  const L = [
    { app: 'Messages', from: 'Mum', text: 'I’m on the first flight. Don’t you ever do that to me again.', col: '#34c759', icon: '✉' },
    { app: T.name || 'Team', from: 'Team principal', text: 'Rest. Nothing else matters this week.', col: T.color || '#e10600', icon: 'TP' },
    si && { app: 'F1 News', from: 'Stand-in confirmed', text: `${si.name} will drive the ${T.name} car at the ${gp} GP.`, col: '#e10600', icon: 'F1' },
    mate && { app: 'Messages', from: mate.name, text: 'Heal up. I’ll keep your seat warm. Not too warm.', col: '#34c759', icon: '✉' },
    { app: 'Instagram', from: '@paddockfan_22', text: `Praying for ${sn} ❤️ get well soon`, col: '#c13584', icon: 'IG' },
    { app: 'X', from: '@realracingtakes', text: `Maybe this is the sign for ${sn} to hang up the helmet.`, col: '#111', icon: 'X', bad: true },
    { app: 'Mail', from: 'Sponsor relations', text: 'We’ve paused the campaign featuring you until further notice.', col: '#0a84ff', icon: '@', bad: true },
  ].filter(Boolean);
  L.forEach((n, i) => setTimeout(() => { if (HOSP.ui === ui) ui.notify(n); }, 600 + i * 1500));
}
/** between races: the TV's news, the choices (or, fit again, the way out) */
function hospRoom() {
  const C = HOSP.C, ui = HOSP.ui; if (!ui) return;
  ui.room({ day: HOSP.day }); ui.tvCard(hospCard(C));
  const me = C.me, out = !!me?.alive && C.outWhy?.(me) === 'injury';
  if (C.seasonOver || !out) { hospDischarge(); return; }
  const gp = shortTrack(C.calendar[C.round - 1]), left = Math.max(1, (me.outUntil ?? C.round) - C.round + 1);
  ui.help([['Space', `Watch the <b>${gp} GP</b> on the TV`], ['S', 'Sleep through it'], ['R', `Sleep until you’re fit <b>(${left} race${left > 1 ? 's' : ''})</b>`], ['Esc', 'Your phone and the career menu']]);
  ui.keys({ Space: () => hospWatch(), KeyS: () => hospSleep(false), KeyR: () => hospSleep(true), Escape: () => hospLeave(false) });
}
/** the race on the TV: qualifying simulated, the weekend run as the team principal's broadcast - nobody's car driven */
async function hospWatch() {
  const C = HOSP.C, ui = HOSP.ui; if (HOSP.busy || !ui) return; HOSP.busy = true;
  ui.keys({}); ui.help(null); ui.tvCard(null);
  const id = C.calendar[C.round - 1]; ui.tvLoading(true, `${shortTrack(id)} GP · the grid is forming`);
  HOSP.before = hospStanding(C); HOSP.hurt = [];
  try {
    try { if (isSprintRound(C) && !sprintRun(C)) applySprint(C, simSprintRows(C)); } catch (e) { console.warn('[hospital] sprint', e); }
    C.simQuali(); syncLooks(C);
    await new Promise((r) => setTimeout(r, 60));
    if (!W.def || W.def.id !== id || !W.track || W.home || PRE_TRACK.p) await switchTrack(id);
    if (!W.track || W.def?.id !== id) throw new Error('the circuit did not load');
    if (!S.savedSettings) S.savedSettings = { ...settings, custom: { ...settings.custom } };
    const fc = C.forecastAt(); settings.time = fc.time;
    Object.assign(settings, { mode: 'tp', tpTeam: C.myTeam, len: C.laps, diff: C.diff, grid: 'quali', weather: fc.weather, time: fc.time });
    S.hosp = true; S.noStrategy = true; S.career = C; document.body.classList.add('hosp');
    audio.init(); audio.resume(); startWeekend();
    if (!S.director) throw new Error('no race');
    ui.live([renderer.domElement, TP.gfx?.el]);
    // (the phone, while it runs)
    const d0 = S.director, T = C.team || {}, sn = surname(C.me?.name);
    const mid = [[45, { app: 'Messages', from: 'Mum', text: 'Are you watching? I can\u2019t. Tell me when it\u2019s over.', col: '#34c759', icon: '✉' }],
      [110, { app: 'X', from: '@boxboxbox', text: `Weird seeing that car without ${sn} in it.`, col: '#111', icon: 'X' }],
      [200, { app: T.name || 'Team', from: 'Race engineer', text: 'Thinking of you on the radio today. Same calls, wrong voice.', col: T.color || '#e10600', icon: 'RE' }]];
    for (const [s0, n] of mid) setTimeout(() => { if (S.hosp && S.director === d0 && !d0.done && HOSP.ui === ui) ui.notify(n); }, s0 * 1000);
    ui.help([['E', 'TV on / off'], ['↑ ↓', 'Volume'], ['Space', 'Watch it / look away'], ['Enter', 'Sleep through the rest']]);
  } catch (e) {
    console.warn('[hospital] the race on the TV', e); hospEndLive(); ui.tvLoading(false); HOSP.busy = false; hospSleep(false); return;
  }
  HOSP.busy = false;
}
/** Enter during the race on the TV: your eyes close; the rest of it simulated (and its end comes as any end does) */
function hospSleepRest() {
  const d = S.director; if (!S.hosp || !d || d.done || S.simming) return;
  HOSP.ui?.dark(1, 1.2); HOSP.ui?.help(null); setTimeout(() => { if (S.director === d && !d.done) simToEnd(); }, 900);
}
/** the race on the TV over: the session put away, the canvas back where it lives */
function hospEndLive() {
  HOSP.ui?.unlive(); document.body.classList.remove('hosp');
  if (S.director || S.weekend) { NEWS.abandoned = false; NEWS.results = null; NEWS.cancelled = false; endSession(); }
  S.weekend = null; S.hosp = false; S.noStrategy = false; restoreSettings();
}
/** the race just watched, scored (applyRace has run): the hurt in it registered, back to the room, the phone */
function hospRaceDone(rows) {
  const C = HOSP.C; if (!C) return;
  for (const c of HOSP.hurt) if (c.careerId) { try { C.injure(c.careerId, c._out || 1, W.track?.def?.name || ''); } catch (e) { /* not in the career */ } }
  HOSP.hurt = []; C.save();
  setTimeout(() => {
    hospEndLive(); HOSP.ui?.dark(0, 1);
    hospAfter(C, rows, shortTrack(W.def?.id));
    hospRoom();
  }, 2600);   // (a moment of the flag on the TV)
}
/** sleep through the next race (all: every race until you are fit), the phone after each */
function hospSleep(all) {
  const C = HOSP.C, ui = HOSP.ui; if (HOSP.busy || !ui) return; HOSP.busy = true; HOSP.sleeping = true;
  ui.keys({}); ui.help(null);
  const one = () => {
    if (!C.me?.alive || C.outWhy?.(C.me) !== 'injury' || C.seasonOver) { HOSP.busy = false; HOSP.sleeping = false; hospRoom(); return; }
    ui.dark(1, 0.9); const gp = shortTrack(C.calendar[C.round - 1]);
    setTimeout(() => {
      HOSP.before = hospStanding(C); let rows = null;
      try { rows = C.simWeekend(); } catch (e) { console.warn('[hospital] the weekend simulated', e); }
      HOSP.day += 12 + ((Math.random() * 5) | 0); ui.day(HOSP.day); ui.tvCard(hospCard(C, `${gp} GP · the championship`));
      ui.big(`Day ${HOSP.day}`, `${gp} GP`, 2.2);
      setTimeout(() => { ui.dark(0, 0.8); hospAfter(C, rows || [], gp); setTimeout(() => { if (all) one(); else { HOSP.busy = false; HOSP.sleeping = false; hospRoom(); } }, all ? 5200 : 600); }, 1500);
    }, 1300);
  };
  one();
}
/** after a race you missed: what it did to you - the result, the standings, the team, the fans, morale */
function hospAfter(C, rows, gp) {
  const ui = HOSP.ui, T = C.team || {}, me = C.me, sn = surname(me?.name), b = HOSP.before || hospStanding(C), a = hospStanding(C);
  HOSP.missed++;
  const R = (rows || []).map((r) => ({ pos: r.pos, name: r.car?.name || r.name, id: r.car?.careerId, team: r.car?.team, out: !!r.car?.retired, pts: r.pts }));
  const win = R.find((r) => !r.out) || R[0], mine = R.filter((r) => r.team === C.myTeam), mate = C.teammate?.(), si = mine.find((r) => r.id !== mate?.id) || mine[0];
  const notes = [];
  if (win) notes.push({ app: 'F1 TV', from: `${gp} GP`, text: `${win.name} wins.${si ? ` ${si.name} ${si.out ? 'out of the race' : `P${si.pos}`} in your car.` : ''}`, col: '#e10600', icon: 'F1' });
  if (!b.lead) notes.push({ app: 'Championship', from: `P${a.pos} in the championship`, text: `${a.pts ? `${a.pts} points.` : 'No points.'} ${a.gap} off the lead already.`, col: '#ff3b30', icon: 'P', bad: true });
  else if (a.pos > b.pos) notes.push({ app: 'Championship', from: `You drop to P${a.pos}`, text: `Down from P${b.pos}. ${a.gap} points off the lead now.`, col: '#ff3b30', icon: '▼', bad: true });
  else notes.push({ app: 'Championship', from: `Still P${a.pos}`, text: `${a.gap > b.gap ? `The gap to the lead grows to ${a.gap}.` : `${a.gap} points off the lead.`} For now.`, col: '#ff9f0a', icon: 'P', bad: a.gap > b.gap });
  const good = si && !si.out && si.pos <= 6;
  if (good) notes.push({ app: 'X', from: '@f1_hottakes', text: `${surname(si.name)} in that car >>> ${sn}. Just saying.`, col: '#111', icon: 'X', bad: true });
  else notes.push({ app: 'Instagram', from: '@grid_girl_ana', text: `The car looks lost without ${sn}. Come back soon \u{1F64F}`, col: '#c13584', icon: 'IG' });
  const tp = [
    'Good job from everyone this weekend. Focus on you.',
    'The sponsors keep asking when you’re back. I keep telling them soon.',
    good ? `${si ? surname(si.name) : 'The stand-in'} has done a solid job for us. We’ll talk when you’re fit.` : 'We’re losing points every weekend without you.',
    'The board wants a date. I don’t have one to give them.',
  ][Math.min(3, HOSP.missed - 1)];
  notes.push({ app: T.name || 'Team', from: 'Team principal', text: tp, col: T.color || '#e10600', icon: 'TP', bad: HOSP.missed > 1 });
  notes.push({ app: 'Health', from: 'Physio', text: hospPick([`Day ${HOSP.day}. You stood for forty seconds today. Tomorrow, a minute.`, `Day ${HOSP.day}. Grip strength 61% of the other hand. Keep squeezing.`, `Day ${HOSP.day}. Ten steps with the frame. Then you were sick. That counts.`, `Day ${HOSP.day}. The neck brace comes off on Thursday.`]), col: '#30d158', icon: '+' });
  notes.forEach((n, i) => setTimeout(() => { if (HOSP.ui === ui) ui.notify(n); }, 300 + i * 1100));
  // (it costs you: confidence, every race you watch from here)
  try { Morale.shiftMorale(C, C.playerId, good ? -5 : -3, `Watching from a hospital bed${good ? ` while ${surname(si.name)} impressed` : ''}`, 'confidence'); } catch (e) { /* no morale */ }
  C.save();
}
/** fit again (or the season over): the doctor's word, the way out */
function hospDischarge() {
  const C = HOSP.C, ui = HOSP.ui; if (!ui) return;
  const first = String(C.me?.name || '').split(' ')[0];
  ui.keys({}); ui.help(null); ui.tvCard(hospCard(C));
  if (C.seasonOver) ui.say('Doctor', `The season's over, ${first}. You'll be ready for the next one.`, 4);
  else {
    ui.say('Doctor', `You're cleared, ${first}. Don't make me regret it.`, 3.6);
    const T = C.team || {}, gp = shortTrack(C.calendar[C.round - 1]);
    setTimeout(() => HOSP.ui === ui && ui.notify({ app: T.name || 'Team', from: 'Team principal', text: `Welcome back. The car is yours in ${gp}.`, col: T.color || '#e10600', icon: 'TP' }), 1800);
  }
  setTimeout(() => { if (HOSP.ui !== ui) return; ui.help([['Space', 'Leave the hospital']]); ui.keys({ Space: () => hospLeave(true), Enter: () => hospLeave(true), Escape: () => hospLeave(true) }); }, 2400);
}
/** out of the room: to the career (still hurt: RACE brings you back here) */
function hospLeave(fit) {
  const ui = HOSP.ui; if (!ui || HOSP.busy) return;
  if (fit) { HOSP.fromPos = null; HOSP.missed = 0; HOSP.day = 3; }
  ui.dark(1, 2.4); ui.keys({}); ui.help(null);
  setTimeout(() => { ui.close(); if (HOSP.ui === ui) HOSP.ui = null; openCareerHub(); }, 700);
}
/** your crash in a career race, survived: the news is over - to the hospital (the results are not yours to read) */
function hospFromCrash(C, car) {
  NEWS.results = null; NEWS.abandoned = false; NEWS.cancelled = false; strings(false, { fade: 1.2 }); $('results').classList.add('hidden');
  const me = C.me; HOSP.fromPos = null; HOSP.missed = 0; HOSP.day = 3;
  // (the corner that did it: remembered - the first time you come back to it, it is waiting for you: traumaFrame)
  if (me && W.def && Number.isFinite(car.s)) { me.trauma = { track: W.def.id, s: car.s, season: C.season, sev: car._sev || 50 }; }
  const crash = { sev: car._sev, track: shortTrack(W.def?.id) };
  C.save();
  endSession(); S.weekend = null; restoreSettings();
  hospOpen(C, { wake: true, crash });
}

/**
 * A driver lost this season (not you) and not yet buried -> { l, ctx } for the funeral (ui/CineFuneral.js), marked
 * buried; else null. What happens to you there is what you were in it: in the accident, and the scales against you
 * (career/Conscience.js judge) - their mother says it to your face; in it, and decent - she forgives you; not in it -
 * grief, their team-mate beside you.
 */
function funeralFor(C) {
  const me = C.me; if (!me?.alive) return null;
  const l = (C.lost || []).filter((x) => x && x.id !== C.playerId && !x.buried && x.season === C.season).pop(); if (!l) return null;
  for (const x of C.lost) if (x && x.id !== C.playerId && x.season === C.season) x.buried = true;
  let sum = 0; try { sum = judge(C).sum || 0; } catch (e) { sum = 0; }
  const mood = l.withYou ? (sum < 0 ? 'blame' : 'forgive') : 'grief', T = C.teams[l.team] || {};
  C.save();
  return { l, mood, ctx: { lost: { name: l.name, number: l.number, team: l.team, color: l.color || T.color, color2: T.color2, helmet: l.helmet }, T: { name: l.team || 'Team', color: l.color || T.color || '#888888', color2: T.color2 || '#ffffff' },
    you: { name: me.name }, mood, mate: l.mate && l.mate !== me.name ? l.mate : null, mateRole: l.mate === me.name ? 'His engineer' : null, where: 'The funeral', date: l.at ? `a week after ${String(l.at).replace(/ (Strip )?Circuit$/, '')}` : 'a week later', season: C.season, round: C.round } };
}
/** what the funeral did to you */
function funeralAfter(C, fu) {
  const L = { blame: [-9, 'Turned away at the funeral'], forgive: [3, 'Forgiven at the funeral'], grief: [-3, 'The funeral'] }[fu.mood] || [-3, 'The funeral'];
  try { Morale.shiftMorale(C, C.playerId, L[0], L[1], 'composure'); } catch (e) { /* no morale */ }
  C.addNews(fu.mood === 'blame' ? `${fu.l.name}'s family turned ${C.me.name} away at the funeral.` : `The paddock said goodbye to ${fu.l.name}.`);
  C.save();
}
/** the number of the last driver lost this season, on your helmet (world/HelmetDesigns.js) - none: none */
function helmetTribute(C) {
  const me = C.me; if (!me) return;
  const l = (C.lost || []).filter((x) => x && x.id !== C.playerId && x.season === C.season).pop();
  setHelmetTribute(me.name, l ? { number: l.number } : null);
}

/**
 * THE CORNER THAT DID IT (a career's driver, back from the hospital): at the circuit where you crashed, as you come up
 * on the spot - the 450 m before it - your heart is in your ears, the edges of your sight close in and the world goes
 * grey and muffled, your hands shake on the wheel (the view does). Through it flat - near the speed the line takes
 * there - and it lets go of you, for good; lift, and it is there again next lap.
 */
const TRAUMA = { el: null, k: 0, beatT: 0, near: 0, flash: 0 };
function traumaFrame(dt) {
  const C = S.weekend?.career, p = S.player, d = S.director, tr = C?.me?.trauma;
  let want = 0;
  if (tr && !tr.done && p && p.isPlayer && !p.standInFor && !S.spectating && d && d.mode === 'race' && !d.done && W.def?.id === tr.track && !TP.on && dt > 0) {
    const L = W.track.length, ahead = ((tr.s - p.s) % L + L) % L;
    want = ahead < 450 ? 1 - ahead / 450 : 0;
    // (through it: how fast, against what the line takes there)
    if (TRAUMA.near > 0.8 && ahead > L - 60) {
      const i = Math.max(0, Math.min(W.profile.length - 1, Math.floor(tr.s / W.track.ds))), v = Math.abs(p.speed || 0), need = (W.profile[i] || 50) * 0.9;
      if (v >= need) { tr.done = true; C.save(); want = 0; try { audio.beep?.(196, 1.4, 0.05); engineer.say('That’s it. That’s the one. You’re back.', 3); } catch (e) { /* quiet */ } }
      else { try { engineer.say('Breathe. Next lap.', 2); } catch (e) { /* quiet */ } }
    }
    TRAUMA.near = want;
  }
  TRAUMA.k += (want - TRAUMA.k) * Math.min(1, dt * (want > TRAUMA.k ? 2.2 : 1.2));
  const k = TRAUMA.k;
  if (k < 0.005) { if (TRAUMA.el && TRAUMA.el.style.display !== 'none') { TRAUMA.el.style.display = 'none'; audio.setMuffle?.(0); } return; }
  if (!TRAUMA.el) { TRAUMA.el = document.createElement('div'); TRAUMA.el.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:6;transition:none'; document.body.appendChild(TRAUMA.el); }
  const pulse = 0.5 + 0.5 * Math.sin(performance.now() / 1000 * Math.PI * 2 * (1.1 + k * 1.4));
  TRAUMA.el.style.background = `radial-gradient(ellipse at 50% 52%, rgba(0,0,0,0) ${Math.round(62 - k * 34 - pulse * k * 6)}%, rgba(0,0,0,${(0.92 * k).toFixed(3)}) 100%)`;
  TRAUMA.el.style.backdropFilter = TRAUMA.el.style.webkitBackdropFilter = k > 0.02 ? `grayscale(${(k * 0.85).toFixed(2)})` : '';
  TRAUMA.el.style.display = '';
  audio.setMuffle?.(k * 0.55);
  // (the heart in your ears, quicker the closer)
  TRAUMA.beatT -= dt; if (k > 0.05 && TRAUMA.beatT <= 0) { TRAUMA.beatT = 60 / (80 + k * 90); try { audio.beep?.(52, 0.11, 0.05 + 0.2 * k); setTimeout(() => audio.beep?.(46, 0.1, 0.035 + 0.14 * k), 140); } catch (e) { /* quiet */ } }
  // (and for a frame, close to it: the moment again - white, and the hit)
  if (k > 0.9 && !TRAUMA.flash) { TRAUMA.flash = 1; const f = document.createElement('div'); f.style.cssText = 'position:fixed;inset:0;z-index:7;pointer-events:none;background:#fff;opacity:.85;transition:opacity .35s'; document.body.appendChild(f); requestAnimationFrame(() => requestAnimationFrame(() => { f.style.opacity = '0'; })); setTimeout(() => f.remove(), 500); try { audio.beep?.(60, 0.3, 0.3); } catch (e) { /* quiet */ } }
  if (k < 0.3) TRAUMA.flash = 0;
  // (your hands: the view shaking with them)
  if (k > 0.05) { const a = k * 0.0045; camera.rotation.z += (Math.random() - 0.5) * a; camera.rotation.x += (Math.random() - 0.5) * a * 0.6; }
}

/** your car, for Hell's circuit (ui/HellRace.js) */
function hellMe(C, d) { const l = (C.lost || []).find((x) => x.id === d.id) || {}, T = C.teams[l.team || d.team] || {}; return { name: d.name, color: l.color || T.color || '#e10600', color2: T.color2, team: l.team || d.team, number: d.number, helmet: d.helmet }; }
/** who haunts you on it: the drivers lost in your career first, then the ones you fell out with, then whoever is left */
function hellGhosts(C, d) {
  const out = [], seen = new Set([d.id]), add = (x, team) => { if (!x || seen.has(x.id) || out.length >= 5) return; seen.add(x.id); out.push({ name: x.name, number: x.number, color: C.teams[team || x.team]?.color || x.color || '#bfeee4' }); };
  for (const l of [...(C.lost || [])].reverse()) add(l, l.team);
  for (const x of Object.values(C.drivers).filter((y) => y.alive && y.team && C.rapportOf(y.id) < 0).sort((a, b) => C.rapportOf(a.id) - C.rapportOf(b.id))) add(x);
  for (const x of Object.values(C.drivers).filter((y) => y.alive && y.team).sort(() => Math.random() - 0.5)) add(x);
  return out;
}
/** back down to Hell (the career menu, dead and damned): the place as you left it - the portals, the circuit - and out again */
function openHell(C) {
  const d = C.me; if (!d || d.alive) { openCareerHub(); return; }
  let J = null; try { J = judge(C); } catch (e) { J = null; }
  const team = C.team || {}, cands = (team.none ? [] : C.seatsOf(team.name) || []).filter((x) => x && x.alive && x.id !== d.id).map((x) => ({ id: x.id, name: x.name, number: x.number, team: team.name, color: team.color, color2: team.color2 }));
  $('menu').classList.add('hidden'); deathVeil(true); audio.init(); audio.resume(); audio.silence?.(false);
  try { showAfterlife({ heaven: false, fell: true, sum: Math.min(-1, J?.sum ?? -5), name: d.name, good: J?.good || [], bad: J?.bad || [], life: { wins: d.wins, podiums: d.podiums, starts: d.starts }, mate: cands[0]?.name, candidates: cands, audio, me: hellMe(C, d), ghosts: hellGhosts(C, d),
    onDone: (id) => { deathVeil(false); if (id) { try { C.becomeDriver(id); C.damned = false; C.save(); } catch (e) { console.warn('[hell] the new driver', e); } } openCareerHub(); } }); }
  catch (e) { console.warn('[hell]', e); deathVeil(false); openCareerHub(); }
}
function afterNews(hurt, then) {
  const C = S.weekend?.career, items = memorialItems(hurt), mine = C && hurt.find((c) => c.careerId && c.careerId === C.playerId && c.fate === 'killed');   // (hurt, not killed: the cards, like anyone)
  if (!C) S.lastLost = (S.lastLost || []).concat(hurt.filter((c) => c.fate === 'killed').map((c) => ({ name: c.name, number: c.number, team: c.team, color: c.color, helmet: c.helmet })));   // (remembered before the next race)
  const hurtMe = !mine && C && C.me?.alive ? hurt.find((c) => c.careerId && c.careerId === C.playerId && c.fate !== 'killed') : null;   // (hurt and alive: the hospital - ui/Hospital.js)
  const others = mine || hurtMe ? items.filter((it) => !it.isPlayer) : items;
  const next = () => { if (hurtMe) { hospFromCrash(C, hurtMe); return; } if (!mine) { then(); return; }
    const d = C.drivers[mine.careerId], l = C.lost.find((x) => x.id === d.id) || {};
    NEWS.results = null; NEWS.abandoned = false; strings(false, { fade: 1.2 }); audio.silence?.(true); $('results').classList.add('hidden'); deathVeil(true);
    audio.play?.('horror', { gain: 1, delay: 0.5 });   // (the strings, as the helmet comes out of the dark - then the silence)
    // (then the afterlife - Heaven, or what looks like it - and back to the career. Nothing says which before you are in it)
    showMourning({ name: d.name, number: d.number, team: l.team, starts: d.starts, wins: d.wins, podiums: d.podiums }, helmetURL({ name: d.name, helmet: d.helmet, color: l.color, number: d.number }, { blood: true }), () => {
      let J = null; try { J = fated(judge(C)); } catch (e) { J = null; }
      let ended = false;
      const after = (id) => { audio.silence?.(false); deathVeil(false); if (!ended) { ended = true; endSession(); S.weekend = null; } if (id) { try { C.becomeDriver(id); C.damned = false; C.save(); } catch (e) { console.warn('[afterlife] the new driver', e); } } openCareerHub(); };
      // (then the afterlife - ui/Afterlife.js: Heaven or Hell as a place, the drivers you could become as portals in
      //  it, an exorcism to take one - ui/Exorcism.js - and your career goes on as them)
      const afterlife = () => {
        ended = true; endSession(); S.weekend = null; audio.silence?.(false);
        const team = C.team || {}, cands = (team.none ? [] : C.seatsOf(team.name) || []).filter((x) => x && x.alive && x.id !== d.id)
          .map((x) => ({ id: x.id, name: x.name, number: x.number, team: team.name, color: team.color, color2: team.color2 }));
        J = fated(J); FATE.force = null; FATE.buf = '';   // (the code, if typed as late as the candle)
        C.damned = !J.heaven; try { C.save(); } catch (e) { /* not saved */ }   // (Hell: yours to stay in - the career menu takes you back, openHell)
        try { showAfterlife({ heaven: J.heaven, sum: J.sum, name: d.name, good: J.good, bad: J.bad, life: { wins: d.wins, podiums: d.podiums, starts: d.starts }, mate: cands[0]?.name, candidates: cands, audio, me: hellMe(C, d), ghosts: hellGhosts(C, d), onDone: (id) => after(id) }); } catch (e) { console.warn('[afterlife]', e); after(null); }
      };
      if (J) { audio.silence?.(false); afterlife(); } else after();   // (no verdict shown: where you are going is found out there)
    }, { audio, helmet3d: { name: d.name, helmet: d.helmet, color: l.color, number: d.number } });
  };
  if (others.length) { strings(true); showMemorial(others, next, () => audio.beep?.(146.8, 2.4, 0.1)); } else next();
}
/** the memorial's cards: who, and (a championship with a round to come) who stands in for them in it */
function memorialItems(hurt) {
  const wk = S.weekend, next = wk && wk.mode === 'champ' && wk.round < wk.rounds;
  if (wk?.career) {
    // (a career: your own driver killed is gone for good - perma-death; an AI driver hurt misses the next two rounds,
    //  a stand-in in the car)
    const C = wk.career;
    const items = hurt.map((c) => {
      const mine = c.careerId === C.playerId, team = C.teams[C.drivers[c.careerId]?.team];
      const dead = decideFate(c) === 'killed', repl = dead ? C.lose(c.careerId, ` at ${W.track.def.name}`) : C.injure(c.careerId, c._out || 2, W.track.def.name);
      const mate = ROSTER.find((r) => r.team === c.team && r.name !== c.name) || ROSTER.find((r) => r.name !== c.name);
      if (dead && !mine) { const lr = C.lost[C.lost.length - 1]; if (lr && lr.id === c.careerId) { lr.withYou = !!c._withYou; lr.at = W.track.def.name; lr.mate = mate?.name || null; try { dmailLoss(C, lr); } catch (e) { console.warn('[mail] loss', e); } } }   // (for the funeral: funeralFor)
      const r1 = C.round <= C.rounds ? C.round : null, r2 = C.round + 1 <= C.rounds ? C.round + 1 : null;
      return { name: c.name, team: c.team, color: team?.color || c.color, number: c.number, isPlayer: mine, dead, track: W.track.def.name, round: repl && r1 ? r1 : null, round2: repl && r1 && !dead && (c._out || 2) > 1 ? r2 : null, mate: mate?.name, standIn: repl && r1 ? { name: repl.name, from: repl.from } : null };
    });
    C.save(); return items;
  }
  const taken = new Set(ROSTER.map((r) => r.name));
  if (next) for (const v of wk.out.values()) if (v.round === wk.round + 1) taken.add(v.standIn.name);
  return hurt.map((c) => {
    let si = null;
    const dead = decideFate(c) === 'killed';
    if (next || dead) { si = standIn(c.team, taken); taken.add(si.name); wk.out.set(c.name, { round: wk.round + 1, until: wk.round + (c._out || 1), forever: dead, standIn: si, at: W.track.def.name }); }
    if (dead) rememberLost(c, si);   // (gone for good: every quick race from now on - main.js buildField)
    // (a fellow driver's words: the team-mate, else another driver from the grid)
    const mate = ROSTER.find((r) => r.team === c.team && r.name !== c.name) || ROSTER.find((r) => r.name !== c.name);
    return { name: c.name, team: c.team, color: c.color, number: c.number, isPlayer: c.isPlayer, dead, track: W.track.def.name, round: next ? wk.round + 1 : null, mate: mate?.name, standIn: si };
  });
}
function playNews(hurt, then) {
  endCrash(); hud.hide(); $('hud').classList.add('hidden'); input.enabled = false; if (RL.group) RL.group.visible = false; W.pitBoxes?.update(0, false);
  // (the race around it, for the ticker: the winner, the other retirements, the safety cars and red flags)
  const d = S.director, winner = d.finishOrder?.[0] || null;
  const race = { abandoned: NEWS.abandoned, winner: winner && !hurt.includes(winner) ? winner.name : null, retired: d.cars.filter((x) => x.retired && !hurt.includes(x)).map((x) => ({ name: x.name, reason: x.retireReason })), sc: d.sc?.count?.sc || 0, vsc: d.sc?.count?.vsc || 0, red: d.sc?.redCount || 0 };
  NEWS.cut = new NewsBroadcast({ THREE, hurt, cars: S.cars, meshes: S.meshes, fx: { fire, debris, chunks }, track: W.track, stands: W.stands, obstacles: W.obstacles, pit: W.pit, trackName: W.track.def.name, race,
    // (a whole car for the replay of one torn in two, before it was)
    makeCarMesh: (c) => { const m = new CarMesh(c.color, c.tyres.compound, { color2: c.color2, team: c.team, livery: c.livery, helmet: c.helmet, driver: c.name, number: c.number, glove: People.lookOf(c.name).suit?.secondary, tcamColor: c.number % 2 ? 0xffd400 : 0x111111 }); m.setHalo(S.halo); return m; },
    scene, camera, renderer, audio, passes: { EffectComposer, RenderPass, ShaderPass, OutputPass },
    onDone: () => { NEWS.on = false; NEWS.cut = null; input.enabled = true; then(); } });
  NEWS.on = true;
}
/**
 * The build-up before lights out (skippable). After a death in the race before - a career's driver lost and not yet
 * remembered, or one earlier in this sitting - it opens with the grid's memorial and the crowd's banners.
 */
function startPreRace() {
  // (a build-up already running - a second start - taken away whole first, so nothing of it stays on the grid)
  if (PRE.walk) { PRE.walk.onDone = null; PRE.walk.kill(); PRE.walk = null; }
  if (PRE.show) { const s = PRE.show; s.onDone = null; s.finish(); s.dispose(); PRE.show = null; }
  const d = S.director, wk = S.weekend, C = wk?.career;
  let mem = [];
  if (C) { const L = (C.lost || []).filter((l) => !l.remembered); mem = L.map((l) => ({ name: l.name, number: l.number, team: l.team, color: l.color, helmet: l.helmet })); L.forEach((l) => { l.remembered = true; }); if (L.length) C.save(); }
  else { mem = S.lastLost || []; S.lastLost = []; }
  // back from injury this round: the comeback in the build-up (and, if it is you, the media pen before the race)
  const back = [];
  if (C) for (const dr of Object.values(C.drivers)) { if (!dr.alive || dr.returnRound !== C.round || dr.returnShown) continue; const car = d.cars.find((c) => c.careerId === dr.id); if (!car) continue; dr.returnShown = true; back.push({ name: car.name, team: car.team, number: car.number, rounds: dr.hurtRounds || 1, at: dr.hurtAt, isPlayer: car.isPlayer, id: dr.id }); }
  else if (wk?.out) for (const [name, v] of wk.out) { if (v.forever || v.shown || (v.until ?? v.round) !== wk.round - 1) continue; const car = d.cars.find((c) => c.name === name); if (!car) continue; v.shown = true; back.push({ name, team: car.team, number: car.number, rounds: (v.until ?? v.round) - v.round + 1, at: v.at, isPlayer: car.isPlayer }); }
  back.sort((a, b) => (b.isPlayer ? 1 : 0) - (a.isPlayer ? 1 : 0));
  if (C && back.length) C.save();
  const myComeback = back.find((b) => b.isPlayer) || null;
  hud.hide(); input.enabled = false;
  for (const c of S.cars) S.meshes.get(c)?.update(c, 0);   // (the cars onto their grid slots: no race frame has run yet)
  const toRaceNow = () => { PRE.on = false; PRE.show = null; PRE.walk = null; input.enabled = true; hud.show(); camCtl.mode = 'tcam'; if (S.player) for (let i = 0; i < 30; i++) camCtl.update(S.player, 1 / 30, W.track); formBriefing(); };
  // (your comeback: the media pen first - how you are, what you remember, what you want from the day)
  let pen = !!myComeback;
  const toRace = () => { if (!pen) { toRaceNow(); return; } pen = false; comebackInterview(myComeback, toRaceNow); };
  const night = W.time === 'night', str = (on) => strings(on, { gain: 0.4, fade: 2 });
  PRE.show = new PreRace({ scene, camera, track: W.track, stands: W.stands, pit: W.pit, cars: d.cars, player: d.player, trackName: W.track.def.name, night, weather: wxName(), memorial: mem, returning: back, audio, strings: str,
    walk: !!d.player, career: C || null, trackId: W.def.id,
    onDone: (walk) => {
      if (!walk) { toRace(); return; }
      // on foot on the grid first (ui/GridWalk.js), on the show's own grid; that taken away when you get in
      // (a scuffle on the walk - what it came to, walk.brawled - is kept with the weekend for the interview)
      const pre = PRE.show;
      PRE.walk = new GridWalk({ pre, scene, camera, canvas: renderer.domElement, track: W.track, cars: d.cars, player: d.player, career: C || null, trackName: W.track.def.name, night, weather: wxName(), audio, strings: str,
        onDone: () => { if (S.weekend) S.weekend.brawl = PRE.walk?.brawled || PRE.walk?.x?.brawled || null; pre.dispose(); toRace(); } });
    } });
  PRE.on = true;
}
/** your return from injury: the media pen before the race (ui/Interview.js, comeback questions) -> then() */
function comebackInterview(cb, then) {
  const wk = S.weekend, C = wk?.career, p = S.player;
  const D = (id) => (C && C.drivers[id] ? { id, name: C.drivers[id].name } : null);
  const me = C ? D(C.playerId) : { id: 'you', name: p?.name || 'You' };
  const mate = C ? (C.teammate() ? D(C.teammate().id) : null) : null;
  const ctx = { me, teammate: mate, pos: 0, track: W.track.def.name, contacts: [], nearest: [], grid: [], juniors: [], comeback: { rounds: cb.rounds, at: cb.at }, label: 'THE COMEBACK', look: { team: p?.team, color: p?.color, color2: p?.color2, driver: C?.me?.name || p?.name, helmet: C?.me?.helmet || p?.helmet, number: C?.me?.number ?? p?.number } };   // (you as you are - by name: your own face and look, never a stranger's)
  input.enabled = false; hud.hide();
  showInterview(ctx, (id, delta, why) => (C ? C.relate(id, delta, why) : 0), (id) => (C?.drivers[id]?.name) || id, () => { C?.save(); then(); });
}
/** the build-up gone at once (a quit, a restart): the show and any grid walk, and all they built */
function killPre() {
  const w = PRE.walk; PRE.walk = null; if (w) { w.kill(); input.enabled = true; }
  const s = PRE.show; if (s) { s.finish(); s.dispose(); }   // (finish() hands over to the race, which clears PRE.show)
  PRE.on = false; PRE.show = null;
}
/**
 * The grandstands in full 3D (world/StandCrowds.js) for a cutscene: on (with where the camera is) or off (the flat
 * sheet fans back). time: the crowd's own clock for the jumping, when no scene of its own sets it.
 */
function standsHD(on, dt, time) {
  if (!W.stands?.seats || !W.track) return;
  if (on && !W.standHD) W.standHD = new StandCrowds({ scene, stands: W.stands, night: W.time === 'night', teams: [...new Set(TEAMS.map((t) => t.color))] });
  const H = W.standHD; if (!H) return;
  if (on) H.night = W.time === 'night';
  H.setActive(on); if (!on) return;
  H.update(camera.position, dt); if (time != null) crowdTime(time);
}
function preFrame(dt) {
  if (PRE.walk) PRE.walk.update(dt); else PRE.show?.update(dt);
  if (!PRE.on) { standsHD(false); input.endFrame(); return; }
  standsHD(!PRE.walk, dt);   // (the show: every stand in shot full of people; on foot on the grid, the sheets)
  { const s = PRE.show, g = s?.seg; if (s && !PRE.walk && g && s.t - g.t0 > 2.6 && (s._shots = s._shots || {})[g.k] == null) { s._shots[g.k] = Math.random() < 0.6; const tag = { aerial: 'aerial', fans: 'crowd', stands: 'crowd', grid: 'grid' }[g.k]; if (tag && s._shots[g.k]) Gallery.want(tag, W.def.id); } }   // (some of the build-up kept for the loading screen)
  simTime += dt;
  if (W.lights) W.lights.update(camera.position, simTime);
  for (const m of S.meshes.values()) m.detail(camera.position, carZoom());
  if (W.stands) W.stands.update(simTime);
  W.scenery?.update?.(simTime, camera, S.player);
  if (W.landmarks) for (const fn of W.landmarks.anims) fn(simTime, dt);
  if (W.buildings) W.buildings.material.uniforms.uTime.value = simTime;
  cullBuildings(); env.sky.position.copy(camera.position);
  renderView(); input.endFrame();
}
function newsFrame(dt) {
  NEWS.cut.update(dt);
  if (!NEWS.on) { standsHD(false); input.endFrame(); return; }   // (it finished this frame: the memorial's turn)
  simTime += dt * (NEWS.cut.crowdRate || 1);   // (the grandstands erupting in the phone footage: the fans jump faster)
  standsHD(!NEWS.cut._standsBack, dt, simTime);   // (the vigil: the stands emptied)
  fire.update(dt, camera, renderer.domElement.height); debris.update(dt);
  rain.update(camera, dt);
  if (W.lights) W.lights.update(camera.position, simTime);
  for (const m of S.meshes.values()) m.detail(camera.position, carZoom());
  if (W.stands) W.stands.update(simTime);
  W.scenery?.update?.(simTime, camera);
  if (W.landmarks) for (const fn of W.landmarks.anims) fn(simTime, dt);
  if (W.buildings) W.buildings.material.uniforms.uTime.value = simTime;
  cullBuildings(); env.sky.position.copy(camera.position);
  { const undo = terrainLift(); try { NEWS.cut.render(); } finally { undo?.(); } }   // (its shots are placed on the flat too: lifted with what they are of)
  input.endFrame();
}

// ---------------------------------------------------------------------------
// an evening out (ui/Hangout.js) between rounds, inside the real world: the venue is staged in the city the race is run
// in - the same Las Vegas as on race night, its towers, its lights and the Sphere's shows, or the Silverstone
// countryside - with the main renderer, scene and camera (one more group in the scene, nothing else). The career hub
// hands over (onHangout), the world is built if it is not the one loaded, and the hub comes back where it was.
// ---------------------------------------------------------------------------
// (launch: the evening's descriptor - a night after a race (key 'party') may go on to a second venue; party: it is one;
//  pre: the scene's children before the venue was added (the venue's own group is what is new); sealed / hidden: a
//  windowless venue's world put out of sight, exactly what was hidden; amb: the ambient cars put away for the night;
//  prev: act 1's result while act 2 opens; curtain: the black between the two acts; cleared: the undo of clearGround -
//  the scenery's people kept out of the venue, and whatever of the scenery it stands in)
const HANG = { on: false, busy: false, api: null, result: null, end: false, wait: 0, cb: null, saved: null, venue: null, guests: null, c: null, token: null, launch: null, party: false, pre: null, sealed: false, hidden: null, amb: null, prev: null, curtain: null, cleared: null };
/**
 * An evening that could not be played, settled as the hub's SKIP settles it (Social.autoHangout) -> result. A night after
 * a race (launch.key 'party') is not Social's: a neutral failed result, which the hub sums up with Party.autoParty.
 */
function autoEvening(c, venue, guests, launch = null) {
  if (launch?.key !== 'party') { try { const r = Social.autoHangout(c, venue, guests || []); if (r) return r; } catch (e) { console.warn('[hangout] auto', e); } }
  return { venue, guests: [], score: 0.5, moments: [], minigames: { won: 0, lost: 0 }, seen: false, tones: {}, dur: 0, left: 'early', failed: true };
}
// (the night after a race at a venue sealed throughout - the London basement club: with its city not loaded it runs in
//  its own little scene rather than load a world nobody would see)
const SEALED_THROUGHOUT = new Set(['londonclub']);
/**
 * The hub's hand-off for an evening out (CareerHub's o.onHangout): launch = Agenda's descriptor { venue, guests, key,
 * mul, ... }, done(result) back to the hub (which settles it: Social.hangoutResult), c0: a career to read (else
 * launch.c, else the one saved - the hub saves before it hands over, and the evening only reads it). The world: the
 * venue's own city (the rooftop Las Vegas, the pub Silverstone), else the circuit loaded, else the next race's - built
 * behind the loading screen if it must be. Then the evening's light (the rooftop and the pub by night, else the race's
 * forecast), the venue's place (hangoutAnchor), the hub and the menus out of the way, and the frame handed to the venue
 * (HANG). With no world to be had: the venue's own overlay instead.
 * The night after a race (launch.key 'party', career/Party.js partyLaunch) keeps its own: the race's world (after a
 * driven race it is still loaded - no loading screen), always by night, and the London club with Silverstone not loaded
 * runs in its own scene (it is sealed throughout: a world would never be seen).
 */
async function careerHangout(launch, done, c0 = null) {
  const L0 = launch || {}, vid = typeof L0.venue === 'string' ? L0.venue : L0.venue?.id || null, V = VENUE_BY_ID[vid], party = L0.key === 'party';
  // (one evening at a time: a second asked for meanwhile is settled as SKIP settles it, so nothing waits on it)
  if (HANG.on || HANG.busy) { setTimeout(() => done?.(autoEvening(c0 || L0.c || Career.load(), vid, L0.guests, L0)), 0); return; }
  HANG.busy = true;
  const c = c0 || L0.c || Career.load() || S.career;
  if (c?.drivers) syncLooks(c);   // (you at the evening as your save has you: face, hair, skin)
  const next = c?.calendar?.[(c.round || 1) - 1];
  const id = (party ? [L0.track, W.track ? W.def?.id : null, 'lasvegas'] : [V?.where, W.track ? W.def?.id : null, next, 'lasvegas']).find((t) => t && TRACKS[t]);
  const fc = c?.forecastAt?.() || null, mode = party ? (L0.night === false || vid === 'dayclub' ? 'day' : 'night') : vid === 'dayclub' ? 'day' : vid === 'rooftop' || vid === 'pub' || vid === 'poolclub' ? 'night' : (id === next && fc?.time) || TRACKS[id]?.defaultTime || 'night';
  let sent = false;
  const back = (r) => { if (sent) return; sent = true; HANG.busy = false; try { done?.(r); } catch (e) { console.error('[hangout] hub', e); } };
  // (no world to stage it in: the venue in its own little scene, over the hub)
  const alone = () => {
    let api = null;
    try { api = showHangout({ ...L0, c, audio, night: mode === 'night', track: id, onDone: (r) => back(r && !r.failed ? r : autoEvening(c, vid, L0.guests, L0)) }); } catch (e) { console.error('[hangout]', e); }
    if (!api) setTimeout(() => back(autoEvening(c, vid, L0.guests, L0)), 1500);
  };
  audio.init(); audio.resume(); strings(false, { fade: 1 });   // (the evening has its own sound)
  try {
    if (!W.track || W.def?.id !== id || W.home || PRE_TRACK.p) {
      if (party && SEALED_THROUGHOUT.has(vid)) { alone(); return; }
      const names = (L0.guests || []).filter((g) => g?.name && (!party || g.tier === 'principal' || !g.tier)).map((g) => g.name);
      const who = names.length > 3 ? `With ${names.slice(0, 3).join(', ')} and ${names.length - 3} more` : names.length ? `With ${names.join(', ')}` : null;
      Loader.show({ track: id, kicker: party ? 'After the race · the night' : 'Between the races · an evening out', sub: [party ? L0.place || L0.title || 'The night' : V?.name || 'An evening out', who], news: [] });
      await switchTrack(id);
      if (!W.track || W.def?.id !== id) { Loader.kill(); alone(); return; }
      Loader.stage('Setting the scene', 94); await paint();
    }
    const hubEl = document.getElementById('career');
    HANG.saved = { time: W.time, fov: camera.fov, near: camera.near, far: camera.far, pos: camera.position.clone(), quat: camera.quaternion.clone(), menu: !$('menu').classList.contains('hidden'), hub: !!hubEl && hubEl.style.display !== 'none' };
    setTimeOfDay(mode); applyWeather(0);   // (a dry evening: the forecast is the race's business)
    // the hub and the menus out of the way - the hub kept as it is, to come back where it was
    closeCareer(); $('menu').classList.add('hidden'); $('shot-label').classList.add('hidden'); $('fade').style.opacity = '0'; hud.hide();
    Object.assign(HANG, { on: true, cb: back, c, prev: null });
    stageHosted(L0, c, id, mode);
    if (Loader.on) Loader.hide();
  } catch (e) {
    // (anything else gone wrong on the way in: the hub is never left waiting - the frame loop winds an open evening up,
    //  else it is settled here as SKIP settles it)
    console.error('[hangout] could not stage the evening', e);
    if (Loader.on) Loader.kill();
    if (HANG.on) HANG.end = true; else back(autoEvening(c, vid, L0.guests, L0));
  }
}
/**
 * The venue staged in the loaded world (HANG.on already): its place (hangoutAnchor), what the scene held before it (so
 * a sealed venue knows its own group), the ambient cars put away for a night after a race (the circuit is closed), and
 * the evening opened on the game's own scene, camera and renderer. Also the second act of a night (endHangout).
 */
function stageHosted(L0, c, id, mode) {
  const vid = typeof L0.venue === 'string' ? L0.venue : L0.venue?.id || null, party = L0.key === 'party';
  const anchor = hangoutAnchor(vid, { team: c?.team?.name || null });
  const token = {};   // (this evening's: a late word from an earlier one changes nothing)
  Object.assign(HANG, { api: null, result: null, end: false, wait: 0, venue: vid, guests: L0.guests || [], launch: L0, party, token, pre: new Set(scene.children), sealed: false, hidden: null });
  if (party && S.ambient && !HANG.amb) { HANG.amb = []; for (const m of S.ambient.meshes) if (m.group.visible) { m.group.visible = false; HANG.amb.push(m.group); } }
  // (the venue's ground cleared for the evening - an act 2 clears its own, act 1's put back first: clearGround)
  if (HANG.cleared) { try { HANG.cleared(); } catch (e) { console.warn('[hangout] ground back', e); } HANG.cleared = null; }
  try { HANG.cleared = clearGround(vid, anchor); } catch (e) { console.warn('[hangout] clear ground', e); }
  let api = null;
  try { api = showHangout({ ...L0, c, audio, night: mode === 'night', track: id, host: { scene, camera, renderer, anchor, trackId: id, night: mode === 'night' }, onDone: (r) => { if (HANG.token !== token || !HANG.on) return; HANG.result = r || HANG.result; HANG.end = true; } }); }
  catch (e) { console.error('[hangout]', e); }
  HANG.api = api || null; if (!api) HANG.end = true;
  return api;
}
/**
 * Each frame of an evening out: the venue (its people, its games, the camera - ui/Hangout.js) and the world around it
 * kept alive as the title shots keep it - the lights, the landmarks and the buildings' windows, the Sphere's shows when
 * it is in view, the cars lapping - then the frame. The 3D grandstand crowds stay off.
 * A night after a race: the circuit is closed (no ambient cars), and a windowless venue (api.seal - the clubs; off while
 * you are out on the Vegas club's terrace) has the world behind its walls hidden, and none of its per-frame upkeep runs.
 */
function hangFrame(dt, interval) {
  const H = HANG;
  if (H.api && !H.end) { try { H.api.update(dt); } catch (e) { console.error('[hangout]', e); H.end = true; } if (H.api?.done) H.end = true; }
  // (over: a moment for its result to arrive - the venue says goodbye on its own clock)
  if (H.end && (H.result || (H.wait += dt) > 1.5)) { endHangout(); input.endFrame(); return; }
  // (still building behind its opaque cover: no world drawn - each new person's shaders would otherwise compile in that
  // very frame, one stall after another; the venue's own compileAsync does them all at once before the reveal)
  if (H.api && H.api.ready === false && !H.end) { input.endFrame(); return; }
  // (an after-party is hours after the flag: the grandstands have emptied - a few stragglers and the cleaners stay)
  if (H.party && !H.standsOff && W.stands?.hide) { try { H.standsOff = W.stands.hide(() => Math.random() > 0.03); } catch (_) { H.standsOff = () => {}; } }
  const sealed = !!(H.api && H.api.seal);
  if (sealed !== H.sealed) { if (sealed) sealWorld(); else unsealWorld(); }
  simTime += dt; if (!H.party) stepAmbient(dt); standsHD(false);
  if (W.lights) W.lights.update(camera.position, simTime);
  if (W.buildings) W.buildings.material.uniforms.uTime.value = simTime;
  rain.update(camera, dt);
  if (sealed) input.endFrame();
  else {
    if (W.stands) W.stands.update(simTime);
    W.scenery?.update?.(simTime, camera);
    if (W.landmarks) for (const fn of W.landmarks.anims) fn(simTime, dt);
    const seen = sphereShow();
    input.endFrame(); sphereFeed(seen);
    cullBuildings();
  }
  env.sky.position.copy(camera.position);
  renderView();
  RES.calls = renderer.info.render.calls; RES.tris = renderer.info.render.triangles;
  dynamicResolution(interval);
}
/**
 * A sealed venue: every part of the world is put out of sight - each of the scene's visible children but the venue's own
 * group (what was not there before it opened: HANG.pre), the cameras and the lights - and exactly those are remembered.
 * A light is never hidden, nor anything holding one (the floodlights' SpotLights sit in the scene): one light fewer
 * changes the light count every world shader is built for, and they would all compile again on the way in and out.
 * So a child holding a light is gone into, and only its light-free children are hidden.
 */
function sealWorld() {
  const hid = HANG.hidden || (HANG.hidden = []), keep = HANG.pre;
  const walk = (o) => {
    for (const k of o.children) {
      if (!k.visible || k.isLight || k.isCamera) continue;
      if (o === scene && keep && !keep.has(k)) continue;   // (the venue itself, and anything it added)
      if (k.getObjectByProperty('isLight', true)) { walk(k); continue; }
      k.visible = false; hid.push(k);
    }
  };
  walk(scene);
  HANG.sealed = true;
}
/** the world back exactly as the seal found it, the buildings' distance culling brought up to date once */
function unsealWorld() {
  for (const o of HANG.hidden || []) o.visible = true;
  HANG.hidden = null; HANG.sealed = false;
  cullBuildings();
}
/**
 * The evening over: the venue gone, the camera and the light as they were, the hub back where it was, and the result to
 * it. A night after a race that goes on - act 1 ended 'moveon' ('On to the club') - opens its second venue at once behind
 * a black curtain: the hub never shows in between, the evening stays on (HANG.busy refuses any other meanwhile), and only
 * the whole night's result goes back, once (act 2's: career/Party.js carries act 1 into it). Should act 2 fail to open,
 * act 1's own result is what goes back.
 */
function endHangout() {
  // (an evening that never really opened is settled as SKIP settles it)
  const api = HANG.api, sv = HANG.saved, cb = HANG.cb, L0 = HANG.launch, c = HANG.c, got = HANG.result && !HANG.result.failed ? HANG.result : null;
  const r = got || HANG.prev || autoEvening(c, HANG.venue, HANG.guests, L0);
  const L2 = got && L0?.key === 'party' && (L0.act || 1) < 2 && (got.left === 'moveon' || got.party?.exit === 'moveon') ? secondAct(c, L0, got) : null;
  if (HANG.sealed) unsealWorld();
  if (L2) {
    const k = HANG.curtain = Kit.curtain('#000'); k.cover(0);
    try { api?.dispose?.(); } catch (e) { console.warn('[hangout] dispose', e); }
    HANG.prev = got;
    // (the team's party at Silverstone is in daylight, the club after it by night: the world's light follows, behind the curtain)
    const m2 = L2.night === false ? 'day' : 'night'; if (W.track && W.time !== m2) { try { setTimeOfDay(m2); } catch (e) { console.warn('[party] act 2 light', e); } }
    // (the club's own black cover is up by the time the curtain lifts onto it)
    if (stageHosted(L2, c, W.def?.id, m2)) setTimeout(() => { if (HANG.curtain === k) { HANG.curtain = null; k.reveal(200); } }, 320);
    return;
  }
  if (HANG.amb) for (const g of HANG.amb) g.visible = true;   // (the ambient cars back for the title screen)
  if (HANG.standsOff) { try { HANG.standsOff(); } catch (_) { /* */ } HANG.standsOff = null; }   // (the grandstands' fans back)
  // (the scenery's people, and whatever of it the venue stood in, back)
  if (HANG.cleared) { try { HANG.cleared(); } catch (e) { console.warn('[hangout] ground back', e); } }
  if (HANG.curtain) { HANG.curtain.reveal(260); }
  Object.assign(HANG, { on: false, api: null, result: null, end: false, wait: 0, cb: null, saved: null, venue: null, guests: null, c: null, token: null, launch: null, party: false, pre: null, sealed: false, hidden: null, amb: null, prev: null, curtain: null, cleared: null });
  try { api?.dispose?.(); } catch (e) { console.warn('[hangout] dispose', e); }
  if (document.pointerLockElement) document.exitPointerLock();
  canvas.style.cursor = '';
  if (sv) { camera.fov = sv.fov; camera.near = sv.near; camera.far = sv.far; camera.up.set(0, 1, 0); camera.position.copy(sv.pos); camera.quaternion.copy(sv.quat); camera.updateProjectionMatrix(); if (W.track) { setTimeOfDay(sv.time); applyWeather(weatherWetness(settings.weather)); } }
  CINE.look = null;
  // (the hub as it was - shown again only if it was showing; its own hand-back brings back its keys and its page)
  const hub = document.getElementById('career'); if (hub && sv?.hub) hub.style.display = '';
  if (sv?.menu) $('menu').classList.remove('hidden');
  cb?.(r);
  if (sv?.hub && innerWidth >= 700) window.__careerRoom?.start?.();   // (closeCareer stopped the hub's showroom - CareerHub keeps it on window - and it runs again)
}
/**
 * The night's second venue: the club's offer (career/Party.js) launched as act 2 with act 1's R.party carried (its
 * drinks, spend, clock and contacts) -> Launch | null (no club open to you tonight: the night ends with act 1)
 */
function secondAct(c, L0, r1) {
  if (!c || typeof Party.partyLaunch !== 'function') return null;
  try {
    const open = (L) => (L || []).find((o) => o && o.host === 'club' && o.ok !== false && o.id !== L0.partyId);
    const club = open(typeof Party.partyOffers === 'function' ? Party.partyOffers(c) : null) || open(c.party?.offers);
    if (!club) return null;
    const L = Party.partyLaunch(c, club.id, 2, r1.party || null, { travel: r1.party?.heli ? 'heli' : 'car' });
    return L && L.key === 'party' ? L : null;
  } catch (e) { console.warn('[party] the second act', e); return null; }
}

// ---- where an evening out stands in the world ----
const ANCHORS = new Map();   // (per circuit and venue: found once a world)
// (each venue's footprint about its anchor as ui/Hangout.js builds it - forward to its view side, back, half its width:
//  the karting hall is a big shed; the rooftop's and the flat's are their towers, down to the street)
const VENUE_FOOT = { rooftop: [5.9, 6.85, 7.3], apartment: [6.75, 9, 11], pub: [4.7, 4.7, 6.2], simlounge: [5.2, 5.2, 6.7], restaurant: [4.2, 4.2, 4.7], coffee: [3.7, 3.7, 4.7], karting: [11.7, 16.4, 22.7] };
// (the nights after a race as ui/PartyVenues.js builds them - PARTY_FOOTPRINT - and any other venue as Hangout publishes
//  its ground: HANGOUT_FOOTPRINT)
const footOf = (vid) => { if (VENUE_FOOT[vid]) return VENUE_FOOT[vid]; const F = PARTY_FOOTPRINT[vid] || HANGOUT_FOOTPRINT[vid]; return F ? [+F.front || 6, +F.back || 6, +F.side || 7] : [6, 6, 7]; };
const VENUE_SLOT = { pub: 0, restaurant: 1, simlounge: 2, karting: 3, coffee: 4, apartment: 5, rooftop: 0, londonclub: 1, teamparty: 2 };
/** an anchor at (x, y, z) looking at (lx, ly, lz) -> { x, y, z, yaw (the view faces (sin yaw, 0, cos yaw)), face (the same as a heading: atan2(dz, dx)), look, raised } */
const anchorAt = (x, y, z, lx, ly, lz) => ({ x, y, z, yaw: Math.atan2(lx - x, lz - z), face: Math.atan2(lz - z, lx - x), look: { x: lx, y: ly, z: lz }, raised: y > 0 });
/**
 * Where an evening out stands in the loaded world -> { x, y, z, yaw, face, look: { x, y, z }, raised, trackId, venue }.
 * The venue's view - the rooftop's glass balustrade, a window wall - faces look: yaw as ui/Hangout.js reads it (the view
 * faces world (sin yaw, 0, cos yaw); it turns its own frame's view side onto it), face the same direction as a heading
 * (atan2(dz, dx), the game's convention). In Las Vegas the rooftop, the flat and the casino-resort club (vegasclub, 60 m
 * up a resort tower, its terrace facing the Sphere) are up high by the Sphere (skyAnchor); the team's party is in the
 * paddock behind its own garage (paddockAnchor; o.team: the team's name); everything else stands on the ground beside a
 * long straight (groundAnchor). Never in the track corridor or the pit lane, never on a footprint, a grandstand or a
 * landmark. Kept per world and venue (and team).
 * On a circuit that is not flat (Austin: world/Terrain.js) everything round it was raised onto the ground, and so is the
 * venue: y is its floor's height in the world, ground the ground's own height under it (the street a raised venue's
 * building goes down to - ui/Hangout.js reads E.ay as the height over it); raised: up off the ground.
 */
function hangoutAnchor(venueId, o = {}) {
  const tr = W.track; if (!tr) return { ...anchorAt(0, 0, 0, 0, 0, -50), trackId: W.def?.id || null, venue: venueId };
  const key = `${W.def.id}|${venueId}${venueId === 'teamparty' && o.team ? `|${o.team}` : ''}`, got = ANCHORS.get(key); if (got) return { ...got, look: { ...got.look } };
  let a = null;
  if (W.sphereInfo && (venueId === 'rooftop' || venueId === 'apartment' || venueId === 'vegasclub')) { try { a = skyAnchor(venueId); } catch (e) { console.warn('[hangout] sky anchor', e); } }
  if (!a && venueId === 'teamparty') { try { a = paddockAnchor(venueId, o.team); } catch (e) { console.warn('[hangout] paddock anchor', e); } }
  // (the pool club: the roof of the resort's podium, 7 m up - at street level the world's ground covered its sunken basin)
  if (!a) { try { a = groundAnchor(venueId, venueId === 'rooftop' ? 70 : venueId === 'apartment' ? 9 : venueId === 'vegasclub' ? 60 : venueId === 'poolclub' || venueId === 'dayclub' ? 7 : 0); } catch (e) { console.warn('[hangout] anchor', e); } }
  if (!a) { const f = tr.sample(0, tr.wallAt(0, 1) + 40); a = anchorAt(f.x, 0, f.z, tr.px[0], 0, tr.pz[0]); }
  a.ground = footGround(venueId, a); a.y += a.ground;
  a.trackId = W.def.id; a.venue = venueId; ANCHORS.set(key, a);
  return { ...a, look: { ...a.look } };
}
/** the lowest and the highest of the ground under a venue's footprint (anchor a, its view toward a.look), a point every
 *  4 m or less -> [lo, hi] ([0, 0] on a flat circuit: world/Terrain.js) */
function footHeights(vid, a) {
  if (!TERRAIN.on) return [0, 0];
  const [f, b, w] = footOf(vid), L = Math.hypot(a.look.x - a.x, a.look.z - a.z) || 1, fx = (a.look.x - a.x) / L, fz = (a.look.z - a.z) / L;
  const nu = Math.ceil((2 * w) / 4), nv = Math.ceil((f + b) / 4);
  let lo = Infinity, hi = -Infinity;
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const u = -w + (2 * w * i) / nu, v = -b + ((f + b) * j) / nv, h = TERRAIN.at(a.x + fx * v - fz * u, a.z + fz * v + fx * u); lo = Math.min(lo, h); hi = Math.max(hi, h); }
  return [lo, hi];
}
/**
 * The height a venue's floor stands at on a circuit that is not flat: the highest of the ground under its footprint, so
 * no corner of the room is under the grass, and 12 cm over it - its own paving (2 cm under its floor) well over the
 * paving the scenery lays on the ground (Austin's paddock, 4.5 cm up), never in a fight with it for the same pixels.
 * 0 on a flat circuit.
 */
function footGround(vid, a) { return TERRAIN.on ? footHeights(vid, a)[1] + 0.12 : 0; }
/**
 * An evening's venue's ground cleared for as long as it runs (stageHosted; endHangout puts it all back): whatever of the
 * scenery's own it stands in, folded away by the scenery itself (its makeRoom: Austin's motorhome in the paddock, where
 * the team's party stands instead), and the scenery's people out of sight round it - the walkers whose way passes within
 * r (world/FanCutouts.js walkerMesh: each walks to and fro between its two ends aA and aB, sunk out of sight here) and
 * the cut-outs standing about within r (fanMesh: their instance squashed to nothing) - so nobody strolls through the
 * party or stands in the room. r: the venue's footprint and 25 m round it -> undo
 */
function clearGround(vid, a) {
  const [f, b, w] = footOf(vid), inner = Math.hypot(Math.max(f, b), w), r = inner + 25, undo = [];
  let room = false, nW = 0, nS = 0;
  try { const u = W.scenery?.makeRoom?.(a.x, a.z, inner); if (u) { undo.push(u); room = true; } } catch (e) { console.warn('[hangout] make room', e); }
  W.scenery?.group?.updateMatrixWorld(true);
  W.scenery?.group?.traverse((m) => {
    // (people only: walkers and cut-outs carry their trousers' colour)
    const G = m.isInstancedMesh ? m.geometry.attributes : null; if (!G?.aPants) return;
    // (the venue in the mesh's own frame - a crowd on a tower's deck is laid out in the tower's)
    const p = _clrP.set(a.x, 0, a.z).applyMatrix4(_clrM.copy(m.matrixWorld).invert()), x = p.x, z = p.z;
    const bs = m.boundingSphere; if (bs && Math.hypot(bs.center.x - x, bs.center.z - z) > bs.radius + r) return;
    if (G.aA && G.aB) {
      const A = G.aA, B = G.aB, kept = [];
      for (let k = 0; k < A.count; k++) {
        const ax = A.getX(k), az = A.getZ(k), dx = B.getX(k) - ax, dz = B.getZ(k) - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
        if (Math.hypot(ax + dx * t - x, az + dz * t - z) >= r) continue;
        kept.push([k, A.getY(k), B.getY(k)]); A.setY(k, -1e4); B.setY(k, -1e4);
      }
      if (!kept.length) return;
      nW += kept.length; A.needsUpdate = B.needsUpdate = true;
      undo.push(() => { for (const [k, ya, yb] of kept) { A.setY(k, ya); B.setY(k, yb); } A.needsUpdate = B.needsUpdate = true; });
    } else {
      const M = m.instanceMatrix, E = M.array, kept = [];
      for (let k = 0; k < m.count; k++) {
        if (Math.hypot(E[k * 16 + 12] - x, E[k * 16 + 14] - z) >= r) continue;
        kept.push([k, E.slice(k * 16, k * 16 + 16)]); E.fill(0, k * 16, k * 16 + 16);
      }
      if (!kept.length) return;
      nS += kept.length; M.needsUpdate = true;
      undo.push(() => { for (const [k, e] of kept) E.set(e, k * 16); M.needsUpdate = true; });
    }
  });
  if (nW || nS || room) console.info(`[hangout] ${vid}'s ground cleared: ${nW} walking and ${nS} standing out of sight within ${Math.round(r)} m${room ? ', and what of the scenery it stands in folded away' : ''}`);
  return () => { for (const u of undo.reverse()) u(); };
}
const _clrP = new THREE.Vector3(), _clrM = new THREE.Matrix4();
/**
 * A venue's footprint, standing at (x, z) with its view toward (tx, tz), is clear - margin off the circuit and the pit
 * lane, on no building, grandstand or landmark: its middle and corners first, then a point every 5 m or less, a metre of
 * slack all round
 */
function footClear(vid, x, z, tx, tz, margin) {
  const [f, b, w] = footOf(vid), L = Math.hypot(tx - x, tz - z) || 1, fx = (tx - x) / L, fz = (tz - z) / L, oh = {};
  const at = (u, v) => { const px = x + fx * v - fz * u, pz = z + fz * v + fx * u; return corridorSigned(W.track, W.pit, px, pz, margin) >= 0 && !W.obstacles?.hit(px, pz, 0, oh) && !onVenueBuilding(px, pz) && !W.scenery?.blocked?.(px, pz); };
  if (!at(0, 0) || !at(-w - 1, f + 1) || !at(w + 1, f + 1) || !at(-w - 1, -b - 1) || !at(w + 1, -b - 1)) return false;
  const nu = Math.ceil((2 * w + 2) / 5), nv = Math.ceil((f + b + 2) / 5);
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) if (!at(-w - 1 + (2 * w + 2) * i / nu, -b - 1 + (f + b + 2) * j / nv)) return false;
  return true;
}
/** within r of the pit lane (its garages, and the pit building beside them) */
function nearPit(x, z, r) { const ps = W.pit?.samples; if (!ps) return false; for (let i = 0; i < ps.n; i += 3) if ((ps.px[i] - x) ** 2 + (ps.pz[i] - z) ** 2 < r * r) return true; return false; }
/** nothing solid on the ground between (x, z) and (tx, tz), from the venue's own wall out: its windows see the circuit */
function groundView(x, z, tx, tz, from = 9) { const L = Math.hypot(tx - x, tz - z), oh = {}; for (let d = from; d < L - 2; d += 4) { const f = d / L; if (W.obstacles?.hit(x + (tx - x) * f, z + (tz - z) * f, 1, oh)) return false; } return true; }
const _ray = new THREE.Raycaster(), _ro = new THREE.Vector3(), _rd = new THREE.Vector3();
/** how far a line of sight runs from (x, y, z) toward (tx, ty, tz) before a building or a landmark (not skip) stands in it -> metres (Infinity: clear for far) */
function sightRun(x, y, z, tx, ty, tz, far, skip = null) {
  const occ = [...(W.buildings?.children || []), ...(W.landmarks?.group.children || []).filter((o) => o !== skip), W.venue?.group].filter(Boolean);
  _ro.set(x, y, z); _rd.set(tx - x, ty - y, tz - z).normalize(); _ray.set(_ro, _rd); _ray.near = 0; _ray.far = far; _ray.camera = camera;
  for (const h of _ray.intersectObjects(occ, true)) if (h.object.isMesh) return h.distance;
  return Infinity;
}
/** the middle of the Strip (the circuit's 'THE STRIP' title shot, else turn 13 on the map) -> { x, z } | null */
function stripPoint() {
  const tr = W.track, sh = (W.def.shots || []).find((x) => x.s != null && /STRIP/.test(x.label || ''));
  if (sh) { const f = tr.sample(tr.wrapS(sh.s), 0); return { x: f.x, z: f.z }; }
  const k = (W.def.corners || []).find((x) => x.n === 13);
  if (k && W.geo?.proj) { const [x, z] = W.geo.proj.toXZ(k.ll[0], k.ll[1]); return { x, z }; }
  return null;
}
/**
 * Up high in Las Vegas, by the Sphere: the rooftop 70 m up and 130-210 m from its centre, the deck looking at it with
 * the Strip beyond (so on the side of the Sphere away from the Strip); the flat 95 m up, looking at the Strip with the
 * Sphere some 25 degrees to one side. The footprint below must be clear (the venue's own building goes down to the
 * street) and so must the line of sight - a raycast through the city's buildings and landmarks, the best two dozen
 * places at most; else the best clear footprint -> anchor | null
 */
function skyAnchor(vid) {
  // (the club looks at the Sphere as the rooftop does - its terrace on that side - from a lower floor of its tower)
  const sp = W.sphereInfo, c = sp.center, R = sp.radius, roof = vid === 'rooftop' || vid === 'vegasclub', y = vid === 'vegasclub' ? 60 : roof ? 70 : 95;
  const st = stripPoint(), ts = st ? Math.atan2(st.z - c.z, st.x - c.x) : 0, sphereObj = W.landmarks?.group.children.find((o) => o.name === 'lm:sphere') || null;
  const cand = [];
  for (let k = 0; k < 36; k++) {
    const a = (k / 36) * Math.PI * 2;
    for (const dist of roof ? [210, 190, 170, 150, 130] : [260, 235, 210, 185]) {
      const x = c.x + Math.cos(a) * dist, z = c.z + Math.sin(a) * dist;
      let s = 0;
      if (roof) s = (st ? 3 * Math.cos(a - ts - Math.PI) : 0) + (dist - 130) / 80;
      else if (st) { const toS = Math.atan2(st.z - z, st.x - x), toP = Math.atan2(c.z - z, c.x - x), off = Math.abs(((toP - toS + 3 * Math.PI) % (2 * Math.PI)) - Math.PI); s = 3 - Math.abs(off - 0.45) * 4 - Math.hypot(st.x - x, st.z - z) / 1500; }
      cand.push({ x, z, s });
    }
  }
  cand.sort((p, q) => q.s - p.s);
  const look = roof ? { x: c.x, y: c.y, z: c.z } : { x: st ? st.x : c.x, y: 60, z: st ? st.z : c.z };
  let fall = null, tried = 0;
  for (const p of cand) {
    if (!footClear(vid, p.x, p.z, look.x, look.z, 14)) continue;
    fall = fall || p;
    if (tried++ >= 24) break;
    const D = Math.hypot(look.x - p.x, look.y - y - 1.7, look.z - p.z), need = roof ? D - R - 2 : Math.min(D, 450);
    if (sightRun(p.x, y + 1.7, p.z, look.x, look.y, look.z, need, roof ? sphereObj : null) >= need) return anchorAt(p.x, y, p.z, look.x, look.y, look.z);
  }
  return fall ? anchorAt(fall.x, y, fall.z, look.x, look.y, look.z) : null;
}
/**
 * On the ground beside a long straight, looking at the circuit (the pub at Silverstone; anywhere the restaurant, the sim
 * lounge, the karting hall and the café; y: a few floors up for a flat away from the Strip): beyond the barrier and its
 * run-off (its own depth and a dozen metres more back from the barrier), off the pit lane, on clear ground and with
 * nothing between its windows and the track. The best places are checked in order, kept apart, and shared out so each
 * venue has its own -> anchor | null
 */
function groundAnchor(vid, y = 0) {
  const tr = W.track, n = tr.n, ds = tr.length / n, step = Math.max(1, Math.round(10 / ds)), flat = (i) => Math.abs(tr.curv[((i % n) + n) % n]) < 1 / 500;
  const f0 = footOf(vid)[0], off = Math.max(y > 0 ? 30 : 24, f0 + 14), cand = [];
  for (let i = 0; i < n; i += Math.max(1, Math.round(20 / ds))) {
    if (!flat(i)) continue;
    // (a long straight, and not at either end of it)
    let fw = 0, bw = 0;
    for (let j = i; fw < 600 && flat(j); j += step) fw += step * ds;
    for (let j = i; bw < 600 && flat(j); j -= step) bw += step * ds;
    if (fw + bw < 300 || Math.min(fw, bw) < 80) continue;
    for (const side of [1, -1]) cand.push({ i, side, score: Math.min(fw + bw, 1200) + Math.min(fw, bw) * 0.5 });
  }
  cand.sort((p, q) => q.score - p.score);
  const picks = [];
  // (where the ground just behind the barrier is taken all round - Austin's general-admission banks behind their fences
  //  and the walkway behind them, the scenery's blocked - the same straights again from further back, behind the crowds)
  for (const backs of [[0], [15, 30, 45, 60, 80]]) {
    for (const k of cand) {
      const wall = tr.wallAt(k.i, k.side), e = tr.sample(tr.s[k.i], k.side * wall);
      for (const bk of backs) {
        const f = tr.sample(tr.s[k.i], k.side * (wall + off + bk));
        if (picks.some((q) => Math.hypot(q.x - f.x, q.z - f.z) <= 250)) break;
        if (nearPit(f.x, f.z, 70) || !footClear(vid, f.x, f.z, e.x, e.z, y > 0 ? 10 : 5) || !groundView(f.x, f.z, e.x, e.z, f0 + 1)) continue;
        picks.push({ x: f.x, z: f.z, tx: e.x, tz: e.z }); break;
      }
      if (picks.length >= 6) break;
    }
    if (picks.length) break;
  }
  if (!picks.length) {
    // (nowhere ideal: any clear ground just beyond a barrier)
    for (let i = 0; i < n && !picks.length; i += Math.max(1, Math.round(20 / ds))) for (const side of [1, -1]) {
      const f = tr.sample(tr.s[i], side * (tr.wallAt(i, side) + off + 6)), e = tr.sample(tr.s[i], 0);
      if (!nearPit(f.x, f.z, 50) && footClear(vid, f.x, f.z, e.x, e.z, 3)) { picks.push({ x: f.x, z: f.z, tx: e.x, tz: e.z }); break; }
    }
  }
  const p = picks[(VENUE_SLOT[vid] ?? 0) % Math.max(1, picks.length)];
  return p ? anchorAt(p.x, y, p.z, p.tx, 0, p.tz) : null;
}
/**
 * The team's hospitality in the paddock (the night's team party): behind the pit building, on the paddock side - from
 * the pit lane by your team's garage, out past the building's back wall (world/PitLane.js: its front at the lane's half
 * width + 1.2 m, 6 m deep) by 15 m or more and the venue's own front, looking back at the garages' back doors, on clear
 * ground (footClear). Your garage first, then its neighbours along the building -> anchor | null (then groundAnchor)
 * A circuit whose scenery lays out a paddock of its own says where a team's hospitality stands (its paddockSpot): at
 * Austin, behind a pit building 23 m deep, the paddock is a row of motorhomes - one per team, all of it scenery the
 * footprint test above would refuse - and the party stands in the slot of the one nearest your garage (on level ground),
 * that motorhome folded away while it runs (clearGround).
 */
function paddockAnchor(vid, team) {
  const pit = W.pit, ps = pit?.samples; if (!ps || !pit.boxes?.length) return null;
  const gs = -pit.trackSide, back = pit.halfWidth + 1.2 + 6.0, F0 = footOf(vid), f = F0[0];
  // (a team of your own making has the last garage, the 'Independent' one)
  const kt = pit.boxes.findIndex((b) => b.team?.name === team), k0 = kt >= 0 ? kt : Math.max(0, pit.boxes.findIndex((b) => b.team?.name === 'Independent'));
  // (the scenery's slot nearest your garage on level ground: one on the seam where the land climbs from the pit straight
  //  to the next part of the lap would leave the room's front on stilts - the next nearest instead, else the most level
  //  of the four nearest. paved: the scenery's paddock is paved round it - the party lays no paving of its own there,
  //  which could not follow the slope: ui/PartyVenues.js)
  if (W.scenery?.paddockSpot) {
    let best = null;
    for (let k = 0; k < 4; k++) {
      const sp = W.scenery.paddockSpot(pit.boxes[k0].i, f, F0[1], k); if (!sp) break;
      if (corridorSigned(W.track, W.pit, sp.x, sp.z, 3) < 0) continue;
      const a = anchorAt(sp.x, 0, sp.z, sp.tx, 0, sp.tz), [lo, hi] = footHeights(vid, a); a.paved = true;
      if (hi - lo <= 0.25) return a;
      if (!best || hi - lo < best.d) best = { a, d: hi - lo };
    }
    if (best) return best.a;
  }
  const order = pit.boxes.map((_, k) => k).sort((a, b) => Math.abs(a - k0) - Math.abs(b - k0)).slice(0, 10);
  for (const k of order) {
    const i = pit.boxes[k].i, nx = ps.nx[i] * gs, nz = ps.nz[i] * gs, tx = ps.px[i] + nx * back, tz = ps.pz[i] + nz * back;
    for (const gap of [15, 21, 28, 36, 48, 62, 78, 95]) {
      const d = back + gap + f, x = ps.px[i] + nx * d, z = ps.pz[i] + nz * d;
      if (footClear(vid, x, z, tx, tz, 3) && !footRoofed(vid, x, z, tx, tz)) return anchorAt(x, 0, z, tx, 0, tz);
    }
  }
  return null;
}
/**
 * Anything built over a venue's footprint that the ground tests cannot see - a landmark that reaches over the pit lane
 * (Las Vegas's four-storey pit building is one: it is never an obstacle, its box touches the circuit) or the venue's own
 * map buildings: a ray straight down at the footprint's middle, corners and every 6 m, hitting something above 1.5 m.
 * pad: metres of open ground kept all round (a walk round the outside, not a wall against the pit building's)
 */
function footRoofed(vid, x, z, tx, tz, pad = 4) {
  const occ = [W.landmarks?.group, W.venue?.group].filter(Boolean); if (!occ.length) return false;
  const F0 = footOf(vid), f = F0[0] + pad, b = F0[1] + pad, w = F0[2] + pad, L = Math.hypot(tx - x, tz - z) || 1, fx = (tx - x) / L, fz = (tz - z) / L;
  const nu = Math.ceil((2 * w) / 6), nv = Math.ceil((f + b) / 6);
  _rd.set(0, -1, 0); _ray.near = 0; _ray.far = 120;
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
    const u = -w + (2 * w * i) / nu, v = -b + ((f + b) * j) / nv;
    _ro.set(x + fx * v - fz * u, 120, z + fz * v + fx * u); _ray.set(_ro, _rd);
    for (const h of _ray.intersectObjects(occ, true)) if (h.object.isMesh && h.point.y > 1.5) return true;
  }
  return false;
}
/** (x, z) inside one of the venue's own buildings from the map (Silverstone's Wing: world/Venue.js keeps its ring) */
function onVenueBuilding(x, z) {
  for (const g of W.venue?.group.children || []) {
    const r = g.userData.ring; if (!r || r.length < 3) continue;
    let inside = false;
    for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, zi] = r[i], [xj, zj] = r[j]; if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside; }
    if (inside) return true;
  }
  return false;
}

function nextAfterResults() {
  const wk = S.weekend;
  // anyone hurt in the race's last moments, not yet covered (the news and the memorial came straight after the rest)
  const fresh = wk ? (wk.cars || []).filter((c) => c.injured && !c.standInFor && !c._newsShown) : [];
  for (const c of fresh) { c._newsShown = true; decideFate(c); if (!c.injuryClip && S.director?.replay) c.injuryClip = S.director.replay.clip(c); }
  if (fresh.length && S.director && W.track) { playNews(fresh, () => afterNews(fresh, () => (fresh.some((c) => c.isPlayer && c.fate === 'killed') && !wk?.career ? toMenu() : afterResults()))); return; }
  afterResults();
}
function afterResults() {
  const wk = S.weekend, next = wk && wk.mode === 'champ' && wk.round < wk.rounds;
  NEWS.abandoned = false; NEWS.results = null; NEWS.cancelled = false;
  endSession();
  if (wk?.afterSprint) { wk.afterSprint = false; const b = $('btn-quali-done'); delete b.dataset.sprint; b.firstChild.textContent = 'TO THE GRID'; startRound(); return; }   // (the sprint run: qualifying and the race)
  if (wk?.mgr) { S.weekend = null; S.mgr = null; restoreSettings(); $('menu').classList.remove('hidden'); $('step-setup').classList.add('hidden'); $('step-mode').classList.remove('hidden'); openMgrHub(); return; }   // (the team principal's career: back to the HQ)
  if (wk?.career) {   // (a career: the interview, then back to the hub)
    const C = wk.career, ctx = wk.interview; S.weekend = null;
    if (ctx && wk.incident) strings(true); else strings(false);
    // (the press: what each answer's tone makes of you - career/PR.js; never after a race that hurt someone)
    const onTone = (tone, k, outlet, about) => {
      if (ctx.grave) return;
      const data = { tone, topic: k, outlet: outletByName(outlet), ...(about ? { did: about.id, name: about.name } : {}) };
      try { if (typeof C.prEvent === 'function') C.prEvent('interview', data); else prEvent(C, 'interview', data); } catch (e) { console.warn('[interview] PR', e); }
      C.save();
    };
    const onLife = (kind) => { const g = ctx.partner ? lifeAnswer(C, ctx.partner.id, kind) : 0; C.save(); return g; };
    // (what you told the pen about tonight: the hub's TONIGHT sheet opens on that card - tonightCtx)
    const toHub = () => { const lean = ctx?.tonight?.lean; if (lean && C.party?.race) { C.party.race.lean = lean; C.save(); } openCareerHub(); };
    if (ctx && C.me?.alive) showInterview(ctx, (id, dv, why) => { const r = C.relate(id, dv, why); C.save(); return r; }, (id) => C.drivers[id]?.name.split(' ').pop() || id, toHub, onTone, onLife);
    else openCareerHub();
    return;
  }
  if (!next) { toMenu(); return; }
  wk.round++; startRound();   // (the hurt sit it out: their stand-ins were named on the memorial card)
}

// ---------------------------------------------------------------------------
// dynamic racing line (L, on by default): dashes painted along the racing line for the next ~250 m, as in the F1
// games. Green, and red wherever your current speed is too high to make that point's braking (you need to be on the
// brakes now). With a pit stop called it swaps to a guide into the pit lane and up to your box.
// ---------------------------------------------------------------------------
const RL = { on: true, group: null, main: null, pitGuide: null };
const RL_RANGE = 280, RL_GREEN = [0.12, 0.92, 0.3], RL_RED = [1.0, 0.1, 0.06];
/**
 * Dashes along a polyline (pts: {x, z, s | pitU}): `dash` metres painted every `period` metres, `width` wide, each
 * bent over three points so it follows the curve. Colour (RGBA, per vertex) is written by colourLine.
 */
function dashLine(pts, width = 1.2, dash = 2.8, period = 7) {
  const n = pts.length, cum = new Float64Array(n);
  for (let i = 1; i < n; i++) cum[i] = cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z);
  let j = 0;
  const at = (d, out) => {   // point + tangent at distance d (d only grows: the pointer walks forward)
    while (j < n - 2 && cum[j + 1] < d) j++;
    const a = pts[j], b = pts[j + 1], f = Math.min(1, Math.max(0, (d - cum[j]) / ((cum[j + 1] - cum[j]) || 1)));
    let tx = b.x - a.x, tz = b.z - a.z; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
    out.x = a.x + (b.x - a.x) * f; out.z = a.z + (b.z - a.z) * f; out.nx = tz; out.nz = -tx; return out;
  };
  const pos = [], idx = [], dashes = [], q = {};
  for (let d0 = 0; d0 + dash <= cum[n - 1]; d0 += period) {
    const v0 = pos.length / 3;
    for (const d of [d0, d0 + dash / 2, d0 + dash]) { at(d, q); const y = 0.04 + TERRAIN.at(q.x, q.z); pos.push(q.x + q.nx * width / 2, y, q.z + q.nz * width / 2, q.x - q.nx * width / 2, y, q.z - q.nz * width / 2); }   // (on the road's own height: world/Terrain.js)
    // wound to face UP (counter-clockwise seen from above: the old ribbon faced down and was back-face culled, which
    // is why the racing line never showed)
    idx.push(v0, v0 + 1, v0 + 2, v0 + 1, v0 + 3, v0 + 2, v0 + 2, v0 + 3, v0 + 4, v0 + 3, v0 + 5, v0 + 4);
    dashes.push({ p: pts[j], v0 });
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(pos.length / 3 * 4), 4));   // RGBA: alpha fades the far dashes, hides the rest
  g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, toneMapped: false, fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
  m.material.userData.glow = false; m.frustumCulled = false; m.renderOrder = 2; m.userData.dashes = dashes; return m;
}
function ensureRacingLine() {
  if (RL.group || !W.track) return;
  const tr = W.track;
  RL.group = new THREE.Group(); RL.group.name = 'racingline';
  const RLn = W.showLine || W.line;   // (a driver's own line where the circuit has one: makeRacingLine)
  const pts = []; for (let i = 0; i < tr.n; i++) { const f = tr.sample(tr.s[i], RLn.offset[i]); pts.push({ x: f.x, z: f.z, s: tr.s[i] }); }
  pts.push({ ...pts[0], s: tr.length });   // close the lap
  RL.main = dashLine(pts); RL.group.add(RL.main);
  if (W.pit) {
    // guide: racing line from 250 m before the pit entry, blending onto the pit-lane centre, ending at the player's box
    const P = W.pit, gp = []; const s0 = tr.wrapS(P.entryS - 250);
    for (let d = 0; d < 250; d += 2) { const s = tr.wrapS(s0 + d); const f = tr.sample(s, RLn.offsetAt(s) * (1 - d / 250) + (P.sideSign * (tr.halfWidth - 2)) * (d / 250)); gp.push({ x: f.x, z: f.z, s }); }
    const ps = P.samples; for (let i = 0; i < ps.n; i++) gp.push({ x: ps.px[i], z: ps.pz[i], pitU: ps.s[i] });
    RL.pitGuide = dashLine(gp); RL.pitGuide.visible = false; RL.group.add(RL.pitGuide);
  }
  scene.add(RL.group);
}
/**
 * Colour every dash from where it is relative to the car (sFn: metres ahead), as in the F1 games: red where the
 * circuit's speed profile (corner speeds and the braking curves into them, scaled for your tyres' grip) is lower
 * than the speed you are doing now, so the braking zone and the corner ahead show red until you have slowed
 * enough; green everywhere else. Faded out toward 250 m, invisible behind the car. forceRed: null, or a boolean
 * for every dash (the pit-lane limiter).
 */
function colourLine(mesh, sFn, car, gripF, forceRed = null) {
  const col = mesh.geometry.getAttribute('color'), arr = col.array, v = car.speed;
  for (const dsh of mesh.userData.dashes) {
    const ds = sFn(dsh.p); let a = 0, red = false;
    if (ds > -2 && ds < RL_RANGE) {
      if (forceRed != null) red = forceRed;
      else red = v > (W.lineSpeed || W.profile)[W.track.idxAtS(dsh.p.s ?? car.s)] * gripF * 1.03;
      a = 0.88 * Math.min(1, (RL_RANGE - ds) / 40);                              // fade over the last 40 m
    }
    const c = red ? RL_RED : RL_GREEN;
    for (let k = dsh.v0 * 4, e = (dsh.v0 + 6) * 4; k < e; k += 4) { arr[k] = c[0]; arr[k + 1] = c[1]; arr[k + 2] = c[2]; arr[k + 3] = a; }
  }
  col.needsUpdate = true;
}
/** is the racing line drawn on the road? driving: your setting (L); the team principal's broadcast: off unless asked for there (L) */
function lineShown() { return TP.on ? !!TP.line : RL.on; }
function updateRacingLine(car) {
  if (!lineShown() || !RL.group || !car) return;
  const now = performance.now(); if (now - (RL.lastT || 0) < 50) return; RL.lastT = now;   // recolouring ~3000 points: 20 Hz is enough
  const tr = W.track, L = tr.length;
  const aB = Math.sqrt(car.tyres.grip(car.wetness) / 1.0) * (1 - 0.1 * car.wetness);   // corner speeds scale with the root of the grip (cold, worn or wet tyres: slower)
  const toPit = car.pitRequested && W.pit; let ds0 = 0;
  if (toPit) { let d = W.pit.entryS - 250 - car.s; if (d > L / 2) d -= L; if (d < -L / 2) d += L; ds0 = d; }
  const showGuide = toPit && ds0 < 60 && ds0 > -900 || car.pitLane;
  RL.pitGuide && (RL.pitGuide.visible = showGuide); RL.main.visible = !showGuide;
  if (showGuide) {
    const lim = W.pit.limiter; const s0 = tr.wrapS(W.pit.entryS - 250);
    // in the lane the guide is simply "at the limiter": red when over it
    colourLine(RL.pitGuide, (p) => {
      if (p.pitU != null) return car.pitLane ? p.pitU - car.pitU : (250 - ds0carS(car, s0)) + p.pitU;
      let d = p.s - car.s; if (d > L / 2) d -= L; if (d < -L / 2) d += L; return d;
    }, car, aB, car.pitLimiter ? car.speed > lim + 0.5 : null);
  } else {
    colourLine(RL.main, (p) => { let d = p.s - car.s; if (d > L / 2) d -= L; if (d < -L / 2) d += L; return d; }, car, aB);
  }
}
function ds0carS(car, s0) { const L = W.track.length; let d = car.s - s0; if (d > L / 2) d -= L; if (d < -L / 2) d += L; return d; }

// ---------------------------------------------------------------------------
// title-screen cinematics: landmark orbits, track fly-bys and a grid crane, crossfaded every ~9 s
// ---------------------------------------------------------------------------
// Static tripod shots: landmark beauty shots framed with the track in view, and trackside shots where the
// ambient cars pass through. Each shot holds ~10 s with a very slow push-in, then crossfades.
const CINE = { shots: null, i: -1, t: 0, dur: 10, box: new THREE.Box3(), aim: new THREE.Vector3() };   // (aim: what the shot is of, on the flat - terrainLift)
function buildShots() {
  const tr = W.track, shots = [];
  const objShot = (o, label, rMul = 1.0, azOff = 0.6) => {
    if (!o) return; CINE.box.setFromObject(o); if (CINE.box.isEmpty()) return;
    const c = new THREE.Vector3(); CINE.box.getCenter(c); const size = new THREE.Vector3(); CINE.box.getSize(size);
    // put the camera on the track side of the landmark so cars can cross the frame
    const q = tr.nearest(c.x, c.z); const f = tr.sample(q.s); const azTrack = Math.atan2(f.z - c.z, f.x - c.x);
    shots.push({ type: 'static', label, c, r: (Math.max(size.x, size.z) * 0.8 + 60) * rMul, h: Math.max(6, Math.min(90, size.y * 0.32)), lookY: size.y * 0.42, az: azTrack + azOff });
  };
  // the shot list comes from the track definition: landmark / venue-building beauty shots and trackside tripods
  // (by arc length, negative = before the line, or by turn number: the tripod stands 90 m before the corner)
  for (const sh of (W.def.shots || [])) {
    if (sh.lm) objShot(W.landmarks?.group.children.find((c) => c.name === `lm:${sh.lm}`), sh.label, sh.rMul, sh.az);
    else if (sh.scene) objShot(W.scenery?.group.children.find((c) => c.name === `mtl:${sh.scene}` || c.name === `scene:${sh.scene}`), sh.label, sh.rMul, sh.az);
    else if (sh.building) objShot(W.venue?.group.children.find((c) => c.name === 'venue:wing'), sh.label, sh.rMul, sh.az);
    else {
      let s = sh.s ?? 0;
      if (sh.turn != null) { const c = W.def.corners.find((k) => k.n === sh.turn); s = (c && c.s != null ? c.s : 0) - 90; }
      shots.push({ type: 'trackside', label: sh.label, s: tr.wrapS(s), sd: sh.side || 1 });
    }
  }
  if (!shots.length) shots.push({ type: 'trackside', label: W.def.name.toUpperCase(), s: tr.wrapS(-160), sd: 1 });
  return shots;
}
function cinematic(dt) {
  if (!W.track) return;
  if (!CINE.shots) CINE.shots = buildShots();
  const fade = $('fade'), label = $('shot-label');
  CINE.t += dt;
  if (CINE.i < 0 || CINE.t >= CINE.dur) {
    CINE.i = (CINE.i + 1) % CINE.shots.length; CINE.t = 0;
    fade.style.opacity = '0'; label.textContent = CINE.shots[CINE.i].label; label.classList.remove('hidden');
  } else if (CINE.t > CINE.dur - 0.5 && fade.style.opacity !== '1') fade.style.opacity = '1';
  const sh = CINE.shots[CINE.i], tr = W.track, u = CINE.t / CINE.dur;
  let fov = 46;
  if (sh.type === 'static') {
    const r = sh.r * (1.0 - 0.05 * u), sway = Math.sin(CINE.t * 0.25) * 0.01;   // slow push-in, barely-there sway
    camera.position.set(sh.c.x + Math.cos(sh.az + sway) * r, sh.h + u * 2, sh.c.z + Math.sin(sh.az + sway) * r);
    camera.up.set(0, 1, 0); camera.lookAt(sh.c.x, sh.lookY, sh.c.z); CINE.aim.set(sh.c.x, sh.lookY, sh.c.z);
  } else {
    // tripod at the barrier, looking down the road; a passing car gets a gentle pan
    const f = tr.sample(sh.s, sh.sd * (tr.wallAt(tr.idxAtS(sh.s), sh.sd) + 5)); camera.position.set(f.x, 3.2, f.z); camera.up.set(0, 1, 0);   // just behind the barrier, wherever the run-off puts it
    const cars = S.ambient ? S.ambient.cars : []; let best = null, bd = 140;
    for (const c of cars) { const L = tr.length; let ds = c.s - sh.s; if (ds > L / 2) ds -= L; if (ds < -L / 2) ds += L; if (Math.abs(ds) < bd) { bd = Math.abs(ds); best = c; } }
    const a = tr.sample(sh.s + 140, 0); const tx = best ? best.x * 0.6 + a.x * 0.4 : a.x, tz = best ? best.z * 0.6 + a.z * 0.4 : a.z;
    if (!CINE.look) CINE.look = new THREE.Vector3(tx, 1.2, tz); CINE.look.lerp(new THREE.Vector3(tx, 1.2, tz), Math.min(1, dt * 2));
    camera.lookAt(CINE.look); CINE.aim.copy(CINE.look); fov = 42;
  }
  if (Math.abs(camera.fov - fov) > 0.01) { camera.fov = fov; camera.updateProjectionMatrix(); }
}

// ambient cars lapping the circuit behind the title screen (and feeding the Sphere's onboards)
function ensureAmbient() {
  if (S.ambient || !W.track) return;
  const picks = [0, 4, 8, 14, 20].map((i) => ROSTER[i]);
  const cars = [], ais = [], meshes = [];
  picks.forEach((e, k) => {
    const car = new Car(W.track, { name: e.name, short: e.short, team: e.team, color: e.color, perf: e.perf, rating: e.rating, number: e.number, compound: 'MEDIUM', raceLaps: 50, assists: { tc: true, abs: true } });
    car.wetness = weatherWetness(settings.weather); car.placeOnTrack(k * (W.track.length / picks.length) + 300, W.line.offsetAt(k * (W.track.length / picks.length) + 300), 60);
    const mesh = new CarMesh(e.color, 'MEDIUM', { color2: e.color2, team: e.team, helmet: e.helmet, driver: e.name, number: e.number }); scene.add(mesh.group);
    cars.push(car); ais.push(new AIDriver(car, W.line, W.profile, W.track, { aggression: 0.5 })); meshes.push(mesh);
  });
  S.ambient = { cars, ais, meshes, world: { cars, time: 0, racing: true, lapsTotal: 999, wetness: 0, raceStart: -100 }, acc: 0, sub: 0 };
}
function stepAmbient(dt) {
  const A = S.ambient; if (!A) return;
  A.acc = Math.min(A.acc + dt, 0.1);
  while (A.acc >= 1 / 120) {
    A.acc -= 1 / 120; A.sub++; A.world.time += 1 / 120;
    if (A.sub % 2 === 0) for (const ai of A.ais) ai.update(1 / 60, A.world);
    for (const c of A.cars) { c.step(1 / 120, A.world); c.tyres.wear = Math.min(c.tyres.wear, 0.3); }
  }
  A.cars.forEach((c, i) => { A.meshes[i].update(c, dt); A.meshes[i].detail(camera.position, carZoom()); });
}
function clearAmbient() {
  const A = S.ambient; if (!A) return;
  for (const m of A.meshes) { scene.remove(m.group); m.dispose(); } S.ambient = null;
}

/**
 * The Sphere's F1 stream: the world feed - an onboard T-cam, the director cutting to another car every 8 s (the leader,
 * you when racing, then down the order) - or, with no cars on track, the trackside cameras -> [pose], the car on screen
 */
function feedCars() {
  const d = S.director;
  return d ? d.positions.filter((c) => !c.inPit && !c.retired) : (S.ambient ? S.ambient.cars : []);
}
function feedCar(cars) {
  if (!cars.length) return null;
  const k = Math.floor(simTime / 8), you = S.director && S.player && cars.includes(S.player) ? S.player : null;
  const order = [cars[0], you || cars[1], cars[1], cars[2], cars[0], cars[3], you || cars[4]].filter(Boolean);
  return order[k % order.length];
}
function feedPoses() {
  const tr = W.track, cars = feedCars(), car = feedCar(cars);
  if (!car) return [POSES.trackside(tr, [3900, 1800, 180][Math.floor(simTime / 8) % 3], -1, [])];
  return [POSES.onboard(car)];
}
/** the stream's graphics: the order down the two towers, the lap, the caption of the car on screen */
function feedInfo() {
  const d = S.director, cars = feedCars(), car = feedCar(cars);
  if (!d) return { rows: [], cap: null, lap: 0, laps: 0 };
  const P = d.positions, lead = P[0];
  const code = (c) => String(c.short || c.name || '???').slice(0, 3).toUpperCase();
  const rows = P.slice(0, 20).map((c, i) => {
    const g = i === 0 ? 'Leader' : c.retired ? 'OUT' : c.inPit || c.pitLane ? 'PIT' : (() => { const x = d.radio?.gap?.(c, lead); const v = x != null ? Math.abs(x) : Math.abs(lead.totalDist - c.totalDist) / Math.max(12, lead.speed || 60); return v > 99 ? '+1 LAP' : `+${v.toFixed(1)}`; })();
    return { pos: i + 1, code: code(c), gap: g, color: c.color };
  });
  const cap = car ? { pos: P.indexOf(car) + 1, name: car.name, team: car.team, color: car.color } : null;
  return { rows, cap, lap: lead ? lead.lap + 1 : 0, laps: d.lapsTotal || 0 };
}
function tr0() { return W.track.length - 200; }

// ---------------------------------------------------------------------------
// frame loop
// ---------------------------------------------------------------------------
let last = performance.now(); let simTime = 0;
// dynamic resolution (below): the render scale steps down while the frame rate is under ~48 fps and back up when the
// display's rate holds; the pixel ratio is clamped to 1.5 at the top, 0.6 of that at the bottom
const RES = { base: Math.min(window.devicePixelRatio, 1.5), scale: 1, ema: 16, t: 0, calls: 0, tris: 0, frames: 0, msSum: 0 };
function applyResolution() { renderer.setPixelRatio(RES.base * RES.scale); renderer.setSize(VIEW.w, VIEW.h, false); }
/**
 * Dynamic resolution, without the stutter it used to cause. It goes by the time between frames (what the player
 * sees: the GPU's work holds the next frame back - the main thread's own share of a frame is a few ms, so timing that
 * alone never saw a GPU-bound machine struggle). Changing the canvas's size reallocates the whole anti-aliased drawing
 * buffer (80-400 ms frozen at 1440p), so the scale moves rarely: down after 4 s below ~48 fps (two steps at once below
 * ~33), up again after 10 s held at the display's rate - and if that trial is too slow, it is not tried again for a
 * minute. Hitch frames (a resize, a shader compiling) don't count.
 */
function dynamicResolution(intervalMs) {
  RES.frames++; RES.msSum += intervalMs;
  if (document.hidden || S.paused) return;   // (a background tab is throttled by the compositor, not by our workload)
  if (intervalMs > 80) return;               // (a one-off hitch, not the workload)
  const now = performance.now();
  RES.ema += (intervalMs - RES.ema) * 0.05; RES.t += intervalMs; RES.since = (RES.since || 0) + intervalMs;
  if (RES.t < 1000) return; RES.t = 0;
  RES.slow = RES.ema > 21 ? (RES.slow || 0) + 1 : 0; RES.fast = RES.ema < 17.8 ? (RES.fast || 0) + 1 : 0;
  if (RES.slow >= 4 && RES.since > 4000 && RES.scale > 0.6 && !(HANG.api && HANG.party)) {   // (never blurs a party: people are checked against photos at talk distance)
    if (RES.trialAt && now - RES.trialAt < 20000) RES.noTrialUntil = now + 60000;   // (the last step up was one too far)
    RES.scale = Math.max(0.6, +(RES.scale - (RES.ema > 30 ? 0.2 : 0.1)).toFixed(2)); RES.since = 0; RES.slow = 0; RES.trialAt = 0; applyResolution();
  } else if (RES.fast >= 10 && RES.since > 10000 && RES.scale < 1 && now > (RES.noTrialUntil || 0)) {
    RES.scale = Math.min(1, +(RES.scale + 0.1).toFixed(2)); RES.since = 0; RES.fast = 0; RES.trialAt = now; applyResolution();
  }
}
/** where the fireworks are fired from: beyond the barriers either side of the straight after the line */
function fireworkSites() {
  const tr = W.track, out = [];
  for (const s of [60, 200, 340, 480]) for (const side of [-1, 1]) { const f = tr.sample(tr.wrapS(s), side * (tr.wallAt(tr.idxAtS(tr.wrapS(s)), side) + 40)); out.push({ x: f.x, z: f.z }); }
  return out;
}
/** the Sphere's shell is inside the camera's view (and not lost in the fog) */
const _frus = new THREE.Frustum(), _pm = new THREE.Matrix4(), _sph = new THREE.Sphere();
function sphereInView() {
  const s = W.landmarks?.sphere, info = W.sphereInfo; if (!s || !info) return false;
  _sph.center.copy(info.center); _sph.radius = info.radius * 1.15;
  if (_sph.center.distanceTo(camera.position) - _sph.radius > 4000) return false;   // (the fog has 86 % of it there)
  camera.updateMatrixWorld(); _pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); _frus.setFromProjectionMatrix(_pm);
  return _frus.intersectsSphere(_sph);
}
/**
 * Sphere canvas content: draw whichever canvas show is on (or fading in) right now - only while the Sphere is in the
 * picture (a 1024 px canvas drawn and uploaded 20 times a second is not free); its face turns with simTime -> the
 * Sphere is in view this frame
 */
function sphereShow() {
  const sphereSeen = sphereInView();
  if (W.landmarks?.sphere) {
    const u = W.landmarks.sphere.material.uniforms;
    // (where its face looks: the content turns slowly round, one revolution in 5 minutes, so it faces every part of the
    //  circuit over a race - but the emoji turns its face to the car you watch (else the nearest), and its eyes follow it)
    const k0 = Math.floor((simTime % (SPHERE_SEQUENCE.length * SHOW_SECONDS)) / SHOW_SECONDS), cur0 = SPHERE_SEQUENCE[k0], nxt0 = SPHERE_SEQUENCE[(k0 + 1) % SPHERE_SEQUENCE.length];
    const emojiOn = cur0 === 'smiley' || cur0 === 'helmet' || ((nxt0 === 'smiley' || nxt0 === 'helmet') && simTime % SHOW_SECONDS > SHOW_SECONDS - 3);
    const aRot = (W.faceAngle0 || 0) + simTime * (2 * Math.PI / 300);
    let car = null;
    if (W.sphereInfo) {
      const sc = W.sphereInfo.center; car = S.player && !S.player.retired ? S.player : null;
      if (!car) { let bd = Infinity; for (const c of (S.director ? S.director.cars : S.ambient?.cars) || []) { const d = (c.x - sc.x) ** 2 + (c.z - sc.z) ** 2; if (d < bd) { bd = d; car = c; } } }
    }
    const sc = W.sphereInfo?.center, aCar = car && sc ? Math.atan2(car.z - sc.z, car.x - sc.x) : null, target = emojiOn && aCar != null ? aCar : aRot;
    if (W.faceA == null) W.faceA = target;
    W.faceA += Math.atan2(Math.sin(target - W.faceA), Math.cos(target - W.faceA)) * (emojiOn ? 0.035 : 0.02);
    const a = W.faceA;
    u.uFace.value.set(Math.cos(a), 0, Math.sin(a)); u.uRight.value.set(Math.sin(a), 0, -Math.cos(a));
    if (car && sc) {
      const dx = car.x - sc.x, dz = car.z - sc.z, l = Math.hypot(dx, dz) || 1, lr = (dx * Math.sin(a) - dz * Math.cos(a)) / l, lf = (dx * Math.cos(a) + dz * Math.sin(a)) / l;
      show.look = { x: Math.max(-1, Math.min(1, lf < 0 ? Math.sign(lr || 1) : lr * 2.2)), y: -0.45 - 0.3 * Math.min(1, 300 / Math.max(80, l)) };
    }
    const k = Math.floor((simTime % (SPHERE_SEQUENCE.length * SHOW_SECONDS)) / SHOW_SECONDS);
    const cur = SPHERE_SEQUENCE[k], next = SPHERE_SEQUENCE[(k + 1) % SPHERE_SEQUENCE.length];
    const cs = FINALE.on ? 'champion' : CANVAS_SHOWS.has(cur) ? cur : CANVAS_SHOWS.has(next) ? next : null;
    if (cs && (sphereSeen || FINALE.on)) { show.draw(cs, simTime); const u = W.landmarks.sphere.material.uniforms; u.uShowBg.value.set(SHOW_BG[cs]); u.uTwoSided.value = SIDES[cs]; }
  }
  return sphereSeen;
}
/**
 * The broadcast atlas is only refreshed while the F1 stream is on the Sphere (or fading in) and the Sphere is in the
 * picture (seen): each tile is a full extra scene render (one every other frame: each view still moves 7-8 times a
 * second)
 */
function sphereFeed(seen) {
  if (W.landmarks?.sphere && seen && (RES.frames & 1) === 0) {
    const k = Math.floor((simTime % (SPHERE_SEQUENCE.length * SHOW_SECONDS)) / SHOW_SECONDS);
    const cur = SPHERE_SEQUENCE[k], next = SPHERE_SEQUENCE[(k + 1) % SPHERE_SEQUENCE.length], tin = simTime % SHOW_SECONDS;
    if (cur === 'broadcast' || (next === 'broadcast' && tin > SHOW_SECONDS - 4)) { feed.update(renderer, scene, feedPoses(), [W.stands?.group].filter(Boolean)); bcast?.draw(feedInfo(), simTime); }
  }
}
/** distant generic buildings (cells) are skipped entirely: the fog has faded them anyway */
const BUILDING_CUTOFF = 1800;
function cullBuildings(cp = camera.position) {
  cullDetail(cp);
  const b = W.buildings; if (!b) return;
  for (const m of b.children) { const s = m.geometry.boundingSphere; m.visible = s.center.distanceTo(cp) - s.radius < BUILDING_CUTOFF; }
  // (a circuit's own scenery cells - car parks, cars, scrub - each with its own cut-off)
  const sg = W.scenery?.group; if (sg) for (const m of sg.children) { const cut = m.userData.cut; if (!cut) continue; const s = m.boundingSphere || m.geometry.boundingSphere; if (s) m.visible = s.center.distanceTo(cp) - s.radius < cut; }
}
/** thin track details (lines, kerbs, banners, pit paint) are not drawn beyond their cut-off (TrackBuilder DETAIL_CUT) */
function cullDetail(cp = camera.position) {
  const t = W.trackMesh; if (!t) return;
  for (const ch of t.children) {
    const cut = ch.userData.cut; if (!cut) continue;
    if (ch.isMesh) { const s = ch.geometry.boundingSphere, c = s.center, p = ch.position; ch.visible = Math.hypot(c.x + p.x - cp.x, c.y + p.y - cp.y, c.z + p.z - cp.z) - s.radius < cut; continue; }
    for (const m of ch.children) { const s = m.geometry.boundingSphere; m.visible = s.center.distanceTo(cp) - s.radius < cut; }
  }
}
/** the engine was heard live this frame (you driving, or the car you watch): any frame it isn't - paused, photo mode, a
 *  flashback, the pit menu, the crash camera, a replay or the news, the menus - it fades out instead of droning on */
let audioLive = false;
// ---------------------------------------------------------------------------
// the theatre (ui/Theatre.js): the race just run, watched again from its tape (race/RaceTape.js) - REPLAY on the
// results. The cars' models are made again and put where each frame of the tape had them (wheels turned and steered,
// the damage each had by then), the theatre moves the camera; paused on a frame, TAB or PHOTO opens the photo mode
// on it. Nothing of a session is running: closing it gives the results back.
// ---------------------------------------------------------------------------
const TH = { on: false, th: null, tape: null, photo: false, fov: 60, px: null, d: null, crews: null, em: null, fxI: 0, wx: null, rec: null };
const _thQ = new THREE.Quaternion();
function theatreOpen(tape = S.tape) {
  if (!tape || TH.on || S.director) return false;
  $('results').classList.add('hidden'); stopRadioReplays();
  TH.on = true; TH.tape = tape; TH.photo = false; TH.fov = camera.fov;
  for (const c of tape.cars) { if (c.events) c.events.length = 0; }
  spawnMeshes(tape.cars); thFxOpen(tape);
  const last = tape.order[tape.order.length - 1], me = tape.cars.findIndex((c) => c.isPlayer || (settings.mode === 'tp' && c.team === settings.tpTeam));
  TH.th = new Theatre({ camera, track: W.track, terrain: TERRAIN, clear: (px, py, pz, tx, ty, tz) => tvClear(px, py, pz, tx, ty, tz, true), pose: thPose, group: (i) => S.meshes.get(tape.cars[i])?.group || null,
    render: renderView, photo: thPhoto, onClose: theatreClose, keys: input, after: thAfter, save: thSave, clip: thClip }, tape, { car: me >= 0 ? me : last ? last.o[0] : 0 });
  if (RL.group) RL.group.visible = false; audio.quiet?.(0.2);
  return true;
}
function theatreClose() {
  if (!TH.on) return;
  if (PHOTO.on) thPhoto(false);
  const loaded = !!TH.tape?.loaded;
  TH.th?.dispose(); TH.th = null; if (TH.rec) thClip(false); thFxClose(); TH.on = false; TH.tape = null;
  for (const m of S.meshes.values()) { scene.remove(m.group); m.dispose(); } S.meshes.clear();
  if (scMesh) { scene.remove(scMesh.group); scMesh.dispose(); scMesh = null; }
  camera.fov = TH.fov; camera.up.set(0, 1, 0); camera.updateProjectionMatrix();
  if (loaded) toMenu(); else $('results').classList.remove('hidden');   // (a replay opened from a file: back to the home screen)
}
/** slot i of the tape put where the frame has it: a car's model (its wheels, its tyres, the damage it had by then) or the safety car's */
function thPose(i, s, T, jumped) {
  const tape = TH.tape;
  if (i >= tape.cars.length) {
    const show = !(s.flags & 32); if (show && !scMesh) { scMesh = new SafetyCarMesh(); scene.add(scMesh.group); }
    if (scMesh) { scMesh.group.visible = show; if (show) { scMesh.group.position.set(s.x, s.y, s.z); scMesh.group.quaternion.set(s.qx, s.qy, s.qz, s.qw); onGround(scMesh.group); } }
    return;
  }
  const c = tape.cars[i]; let m = S.meshes.get(c); if (!m) return;
  // (wound back to before a car was torn in two: a torn model cannot be made whole - a new one)
  if (jumped && m._thT != null && T < m._thT - 0.01 && c.split) { respawnMesh(c); m = S.meshes.get(c); if (!m) return; }
  _thQ.set(s.qx, s.qy, s.qz, s.qw); m.pose(s.x, s.y, s.z, _thQ, s.spin, s.steer, s.v, (s.flags & 1) === 1, (s.flags & 2) === 2); onGround(m.group);
  m.group.visible = !(s.flags & 32);
  // (the stand-in car for the crews and the spray: where it is, which way it points, how fast, how wet the road under it)
  const p = TH.px?.[i]; if (p) { _thF.set(1, 0, 0).applyQuaternion(_thQ); p.x = s.x; p.z = s.z; p.th = Math.atan2(_thF.z, _thF.x); p.speed = Math.abs(s.v); p.wetness = s.wet || 0; p.retired = !!(s.flags & 8); p.inPit = !!(s.flags & 4); p.wreck = !!(s.flags & 16); p.hiddenAway = !!(s.flags & 32); }
  if (m._thTyre !== s.tyre) { m._thTyre = s.tyre; try { m.setCompound(s.tyre); } catch (e) { /* as it is */ } }
  if (m._thT == null || jumped || Math.abs(T - m._thT) > 0.5) { m._thT = T; try { m.replay(c, T); } catch (e) { /* as it is */ } }
}
/** the photo mode on the frame the theatre is paused at (and back) */
function thPhoto(on) {
  if (!TH.on || on === PHOTO.on) return;
  if (on) {
    TH.th.play = false; TH.th.el.style.display = 'none';
    const g = S.meshes.get(TH.tape.cars[TH.th.car])?.group;
    if (g) { const f = new THREE.Vector3(1, 0, 0).applyQuaternion(g.quaternion), r = new THREE.Vector3(0, 0, 1).applyQuaternion(g.quaternion); camera.position.copy(g.position).addScaledVector(f, 5.2).addScaledVector(r, 3.1); camera.position.y = Math.max(g.position.y + 1.25, TERRAIN.at(camera.position.x, camera.position.z) + 0.6); camera.up.set(0, 1, 0); camera.lookAt(g.position.x, g.position.y + 0.55, g.position.z); camera.fov = 42; camera.updateProjectionMatrix(); }
    enterPhoto(); S.paused = false; $('photo-play').style.display = 'none'; TH.photo = true;
  } else { exitPhoto(); $('photo-play').style.display = ''; $('pause').classList.add('hidden'); $('hud').classList.add('hidden'); TH.th.el.style.display = ''; TH.photo = false; TH.th.first = true; S.paused = false; }
}
function theatreFrame(dt) {
  if (PHOTO.on) {
    if (input.pressed('Escape') || input.pressed('Tab')) thPhoto(false);
    else { updatePhoto(dt); camera.position.y = Math.max(camera.position.y, TERRAIN.at(camera.position.x, camera.position.z) + 0.3); renderView(); }
  } else TH.th.frame(dt);
  input.endFrame();
}
// ---- what is round the cars in the theatre: the pit crews at every stop, what burned and smoked, the debris, the
// weather as it changed (the tape has each: race/RaceTape.js). The crews are the race's own (world/PitCrew.js) given
// stand-in cars that say where they are in their stop; fire, debris, spray and rain are the race's own too.
const _thF = new THREE.Vector3();
function thFxOpen(tape) {
  TH.px = tape.cars.map((c, i) => ({ i, name: c.name, short: c.short, team: c.team, color: c.color, color2: c.color2, number: c.number, id: c.id, boxIdx: c.boxIdx ?? undefined, x: 0, z: 0, th: 0, speed: 0, wetness: 0,
    retired: false, inPit: false, parked: false, wreck: false, hiddenAway: false, cleared: false, _crew: null, tyres: { compound: 'SOFT' }, pitPlan: null, _stopAt: null, _stopDur: 0, _stopServe: 0, _stopPlan: null }));
  TH.d = { pit: W.pit, cancelled: false, cars: TH.px, track: W.track };
  TH.crews = W.pit ? new PitCrews(scene, 4, { get: (p) => S.meshes.get(tape.cars[p.i]) }, W.time === 'night') : null; if (TH.crews) TH.crews.safe = true;
  TH.em = new Map(); TH.fxI = 0; TH.wx = null;
  fire.clear(); debris.clear(); chunks.clear(); spray.clear();
  const X = tape.wx;
  if (X && X.snaps.length) {
    const data = new Uint8Array(X.n * 4), tex = new THREE.DataTexture(data, X.n, 1, THREE.RGBAFormat); tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearFilter; tex.wrapS = THREE.RepeatWrapping;
    const sky = { cells: X.cells || [], cellAt: Weather.prototype.cellAt };
    const wx = TH.wx = { tex, data, fixed: !!X.fixed, avgOff: 0, wt: 0, snap: null, rainAt: (x, z) => Weather.prototype.rainAt.call(sky, x, z, wx.wt), cloudAt: (x, z) => Weather.prototype.cloudAt.call(sky, x, z, wx.wt) };
  }
}
function thFxClose() {
  TH.crews?.dispose(); TH.crews = null; TH.px = null; TH.d = null;
  for (const e of TH.em?.values() || []) e.it.gone = true; TH.em = null;
  fire.clear(); debris.clear(); spray.clear();
  if (TH.wx) { WXU.uWxOn.value = 0; TH.wx.tex.dispose(); TH.wx = null; }
}
/** a burst of the tape's debris, thrown again */
function thBurst(e) {
  if (e.k === 'strip') { for (let k = 0; k < (e.n || 3); k++) debris.part('strip', e.x, 0.25, e.z, e.vx, e.vz, 0x0c0c0c, 2.5); return; }
  debris.burst(e.x, e.z, e.vx, e.vz, e.n || 6, S.meshes.get(TH.tape.cars[e.i])?.livery.color.getHex() ?? 0x111111);
}
/** after the cars are posed for race time T (dt: race seconds since the last frame, 0 paused; jumped: wound to another moment) */
function thAfter(T, dt, jumped) {
  const tape = TH.tape, px = TH.px; if (!px) return;
  // (heard: every car near the camera, where the tape has it - its speed and revs from how its model moves; paused, silent)
  if (dt > 0 && !PHOTO.on) { try { audio.listen({ cam: camera, cars: px, own: null, inside: false, motion: true, engineOf, posOf: (p) => S.meshes.get(tape.cars[p.i])?.group.position || null, dt }); audioLive = true; } catch (e) { /* silent */ } }
  // ---- the stops: each stand-in car says where it is in its stop, the crews do the rest
  for (const p of px) {
    const st = tape.stopAt(p.i, T);
    if (!st) { p._crew = null; continue; }
    p._crew = T >= st.t ? 'stop' : { ahead: Math.hypot(p.x - st.x, p.z - st.z) };
    p._stopAt = st.t; p._stopDur = st.dur; p._stopServe = st.serve; p._stopPlan = { repair: st.rep }; p.pitPlan = { compound: st.comp }; p.tyres.compound = st.old;
  }
  if (TH.crews) { if (jumped) TH.crews.cut(); TH.crews.update(TH.d, camera, T, dt); }
  // ---- what burns and smokes: the sources the tape has for this second, each on its car
  if (jumped) { for (const e of TH.em.values()) e.it.gone = true; TH.em.clear(); fire.clear(); debris.clear(); spray.clear(); }
  const seen = new Set();
  for (const [i, kd, k, bx, by, out] of tape.srcAt(T)) {
    const key = `${i}|${kd}|${bx}`; seen.add(key); let e = TH.em.get(key);
    if (!e || e.dead) {
      const it = { gone: false };
      e = fire.add((o) => { const m = S.meshes.get(tape.cars[i]); if (it.gone || !TH.on || !m || !m.group.parent) return false; m.body.localToWorld(o.set(bx, by, 0)); return true; }, TAPE_SRC[kd] || 'smoke', k / 100, () => false);
      e.life = Infinity; e.marshal = Infinity; e.it = it; TH.em.set(key, e);
    }
    e.k = Math.max(0.03, k / 100); e.out = !!out;
  }
  for (const [key, e] of TH.em) if (!seen.has(key)) { e.it.gone = true; TH.em.delete(key); }
  // ---- the debris: every burst as it happened; wound to a moment, the last 25 s of it thrown and let fall
  const FX = tape.fx || [];
  if (jumped) {
    let a = 0; while (a < FX.length && FX[a].t < T - 25) a++; TH.fxI = a;
    let tc = FX[a] ? FX[a].t : T, steps = 0;
    while (TH.fxI < FX.length && FX[TH.fxI].t <= T) { const e = FX[TH.fxI++]; for (; tc < e.t && steps < 500; tc += 0.05, steps++) debris.update(0.05); thBurst(e); }
    if (TH.fxI > a) for (; tc < T && steps < 500; tc += 0.05, steps++) debris.update(0.05);
  } else while (TH.fxI < FX.length && FX[TH.fxI].t <= T) thBurst(FX[TH.fxI++]);
  fire.update(dt, camera, renderer.domElement.height); debris.update(dt);
  // ---- the weather: the road's water as it was, the showers where they were, the spray off the cars
  const wx = TH.wx;
  if (wx) { const s = tape.waterAt(T); if (s) { if (s !== wx.snap) { wx.snap = s; wx.data.set(s.d); wx.tex.needsUpdate = true; wx.avgOff = s.avg; } wx.wt = s.wt + (T - s.t); } }
  wxFrame(dt, wx, px, jumped); rain.update(camera, dt);
}
// ---- out of the game: the replay as a file (SAVE), what plays as a video (CLIP), a saved replay opened from the home screen
function saveBlob(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 30000); }
const thName = (ext) => `f1-replay-${TH.tape?.meta.track || 'race'}-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}.${ext}`;
async function thSave() { try { const b = await TH.tape.save(); TH.saved = { size: b.size, name: thName('f1replay') }; saveBlob(b, TH.saved.name); return true; } catch (e) { console.warn('[replay] not saved', e); return false; } }
/** CLIP on / off: the canvas recorded as it is drawn (the theatre's buttons are not on the canvas) -> false where the browser cannot */
function thClip(on) {
  if (!on) { const r = TH.rec; TH.rec = null; try { r?.stop(); } catch (e) { /* stopped */ } return true; }
  if (typeof MediaRecorder === 'undefined' || !renderer.domElement.captureStream) return false;
  const type = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm', 'video/mp4;codecs=avc1', 'video/mp4'].find((t) => { try { return MediaRecorder.isTypeSupported(t); } catch (e) { return false; } });
  if (!type) return false;
  try {
    const parts = [], rec = new MediaRecorder(renderer.domElement.captureStream(60), { mimeType: type, videoBitsPerSecond: 16e6 });
    rec.ondataavailable = (ev) => { if (ev.data && ev.data.size) parts.push(ev.data); };
    rec.onstop = () => { rec.stream.getTracks().forEach((t) => t.stop()); const b = new Blob(parts, { type: type.split(';')[0] }); TH.clipped = { size: b.size, type }; if (b.size) saveBlob(b, thName(type.includes('mp4') ? 'mp4' : 'webm')); else TH.th?.caption('Nothing was recorded: this browser gave no video', 5); };
    rec.start(1000); TH.rec = rec; return true;
  } catch (e) { console.warn('[replay] no clip', e); return false; }
}
/** a replay file chosen on the home screen: its circuit built, the theatre on it */
async function replayFromFile(file) {
  const say = (t) => { const el = $('replay-open')?.querySelector('span'); if (el) { el.textContent = t; setTimeout(() => { el.textContent = 'A saved replay file'; }, 5000); } };
  if (!file || S.director || W.loading || Loader.on || TH.on || swapping) return false;
  let tape; try { tape = await RaceTape.load(file); } catch (e) { console.warn('[replay]', e); say('That file is not a replay'); return false; }
  const id = tape.meta.track; if (!TRACKS[id] || !tape.N) { say('That replay is of a circuit this version does not have'); return false; }
  say('Building the circuit…');
  await switchTrack(id); if (!W.track || W.def?.id !== id || S.director) return false;
  setTimeOfDay(tape.meta.time === 'day' || tape.meta.time === 'night' ? tape.meta.time : W.def.defaultTime || 'night'); applyWeather(0);
  $('menu').classList.add('hidden');
  return theatreOpen(tape);
}
$('replay-open')?.addEventListener('click', () => $('replay-file')?.click());
$('replay-file')?.addEventListener('change', (ev) => { const f = ev.target.files?.[0]; ev.target.value = ''; replayFromFile(f); });
$('btn-theatre')?.addEventListener('click', () => { if (!theatreOpen()) hud.msg('NO REPLAY OF THIS RACE', '', 2); });

function frame(now) {
  requestAnimationFrame(frame); FRAME_N++;
  if (!audioLive) audio?.quiet?.(0.06); audioLive = false;   // (cut, not a long fade)
  const interval = now - last, dt = Math.max(0, Math.min(0.1, interval / 1000)); last = now;   // never negative (tab switches, manual frame calls)
  fitViewport();   // an embedding frame may resize the canvas without a window resize event
  if (NEWS.on) { newsFrame(dt); return; }   // (the news broadcast has the screen)
  if (PRE.on) { preFrame(dt); return; }     // (the pre-race show: the race waits on the grid)
  if (HANG.on) { hangFrame(dt, interval); return; }   // (an evening out, in the world: ui/Hangout.js drives the camera)
  if (TH.on) { theatreFrame(dt); return; }            // (the theatre: a race watched again from its tape)
  const d = S.director, p = S.player;

  if (PHOTO.on) {
    // photo mode: the world is frozen, the camera flies free
    // (leaving: nothing of the free camera may run after exitPhoto has put the camera back on the car this frame)
    if (input.pressed('Escape')) exitPhoto();
    else {
      if (input.pressed('KeyH')) { PHOTO.hud = !PHOTO.hud; $('hud').classList.toggle('hidden', !PHOTO.hud); }
      if (input.pressed('KeyP') || input.pressed('Space')) setPhotoLive(!PHOTO.live);
      if (RL.group) RL.group.visible = false;   // (kept hidden all through, whatever else turns it on)
      updatePhoto(dt);
    }
  } else {
    releasePhotoAI();
    if (telView.open) { if (input.pressed('Escape') || input.pressed('KeyT')) telView.close(); }   // the report sits over the game
    else if (input.pressed('KeyT') && d && !hud.pit.open) openTelemetry(!S.paused);
    else if (!S.fb && input.pressed('Escape') && d && !d.done && !hud.pit.open) setPaused(!S.paused);
    if (S.fb) updateFlashback(dt);
    else if (d && !S.paused && !d.done && !hud.pit.open && !FINALE.on && !NEWS.fading && input.pressed('Backspace')) startFlashback();   // (a red flag too: back to before the accident, and it never happened)
    if (input.pressed('KeyV') && !TP.on) camCtl.toggle();   // (the team principal's race is the broadcast's cameras only: no camera following a car)
    camCtl.lookIn = input.look; camCtl.back = input.lookBack;   // Q / E look left / right, C look back (updated with the input below)
    if (input.pressed('KeyL') && d && TP.on) {
      // (the broadcast's own switch: it never comes on by itself - not with the session, not when the formation lap ends - and it is not your driving setting)
      TP.line = !TP.line; ensureRacingLine(); RL.group.visible = TP.line; RL.lastT = 0; hud.msg(TP.line ? 'RACING LINE ON' : 'RACING LINE OFF', '', 1.2);
    } else if (input.pressed('KeyL') && d) {
      RL.on = !RL.on; ensureRacingLine(); RL.group.visible = RL.on; hud.msg(RL.on ? 'RACING LINE ON' : 'RACING LINE OFF', '', 1.2);
      for (const b of document.querySelectorAll('#opt-line button')) b.classList.toggle('sel', b.dataset.v === (RL.on ? 'on' : 'off'));   // the setup option follows
    }
    if (input.pressed('KeyH')) { S.halo = !S.halo; for (const m of S.meshes.values()) m.setHalo(S.halo); }
    if (input.pressed('KeyM')) audio.toggleMute();
    if (TP.on && d && !S.paused && !S.simming) tpKeys();   // (the team principal's race: its own keys)
    if (S.spectating && !TP.on && d && !S.paused && input.pressed('Enter')) { S.ff = !S.ff; hud.msg(S.ff ? 'FAST-FORWARD ×6' : 'NORMAL SPEED', '', 1.2); }
    if (S.spectating && !TP.on && d && !d.done && !S.paused && !S.simming) { if (input.pressed('Tab')) watchNext(); if (input.pressed('KeyF')) simToEnd(); }
    if (d && !d.done && !S.spectating && !S.paused && d.mode === 'quali' && p && !p.autopilot && (p.qLaps || 0) >= 1 && input.pressed('KeyF')) simToEnd();   // (one timed lap in: skip the second)
    if (d && p && !S.paused && !d.done && !S.spectating) {
      if (hud.pit.open) { for (const k of ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit7', 'Digit8', 'Digit9', 'Enter']) if (input.pressed(k)) hud.handlePitKey(k); }
      if (p.pitAuto && p._pull && !p._pull.done && (input.pressed('Space') || input.pressed('Enter') || input.padATap)) d.pullIn(p);   // (the pull-in into your box, timed)
      // team orders (race/TeamOrders.js): Y copy / N refuse an order to let your team-mate by; G ask for your team-mate ahead to be moved over
      if (d.mode === 'race' && d.orders && !p.autopilot) { if (d.orders.ask?.Y === p) { if (input.pressed('KeyY')) d.orders.reply(p, true); else if (input.pressed('KeyN')) d.orders.reply(p, false); } if (input.pressed('KeyG')) d.orders.request(p); }
      if (input.pressed('KeyP') && d.mode !== 'quali') {
        const on = d.requestPit(p);
        if (on) { hud.openPit(p, (plan) => { p.pitPlan = plan; engineer.say(`Copy, box this lap for ${plan.compound.toLowerCase()}s${plan.repair !== 'none' ? ' and repairs' : ''}. Follow the line into the pit entry, the limiter is automatic.`, 3); }); hud.msg('PIT REQUESTED · choose tyres & repairs', 'warn', 3); }   // the action pauses while the menu is open
        else { hud.closePit(); hud.msg('PIT REQUEST CANCELLED', '', 2); engineer.say('Understood, staying out.', 2); }
      }
      // (no reset: drive it back - hold the brake at a standstill for reverse; beached, hold R to retire)
    }
  }
  // (a driver hurt: a second and a half for the rest of the accident to play out - three with a flashback to hand, the
  //  time to take it - then the news: crashNews. Never while a flashback is open: it would shut it)
  if (d && d.mode === 'race' && !d.done && !NEWS.fading && !S.paused && !S.fb && S.cars.some((c) => c.injured && !c.standInFor && !c._newsShown && (c.injuryClip || c._clipAt == null))) {
    const fbOk = d.flashback?.uses > 0 && d.flashback.buf.length > 1;
    if (!NEWS.wait && fbOk && !NEWS.cancel) hud.msg('MAJOR ACCIDENT\nBACKSPACE · FLASHBACK', 'bad', 3);
    NEWS.wait += dt; if (NEWS.wait > (fbOk ? 3 : 1.5)) crashNews();
  }
  if (NEWS.cancel && d && !d.done && !S.paused && !NEWS.fading && !S.fb) cancelFrame(dt);   // (a race cancelled: the drive back, then the news)
  const halted = (PHOTO.on ? !PHOTO.live : S.paused) || hud.pit.open || !!S.fb || NEWS.fading || !!S.simming || (TP.on && (TP.paused || !!TP.form)) || (!!TP.rep && !TP.rep.win) || !!TP.hl;   // (TP.form: the formation lap - the race itself waits on the grid)   // (a whole-picture replay - the highlights: the race holds; one in its window does not)

  if (d && !halted) {
    input.classic = settings.steer === 'classic'; input.update(dt, p ? p.speed : 0);
    // the crash director slows the race (the camera and the screen keep real time); the player's controls are off
    // while the wreck is still moving - the steering nudges it (aftertouch)
    const ts = crashCam.on ? crashCam.timeScale : 1, sdt = dt * ts, crashing = crashCam.on && !crashCam.resolved;
    if (crashing) crashCam.aftertouch(input.steer, sdt);
    let simN = TP.on ? TP.speed : S.spectating && S.ff ? 6 : 1;
    if (TP.on && TP.skip && !crashing) {
      // (SKIP: as quick as the frame allows - never slower than x16, steps for up to 20 ms of it, 48 at most - until the next of the action)
      const t0 = performance.now(); simN = 0;
      while (TP.skip && simN < 48 && (simN < 16 || performance.now() - t0 < 20)) { d.update(sdt, input); simN++; tpSkipCheck(d); }
    } else for (let k = simN; k > 0; k--) d.update(sdt, crashing ? CRASH_INPUT : input);   // (TP.speed: the team principal's x1 / x2 / x4 / x8 / x16)
    TP.rate = simN;
    if (p && p.crashLog && p.crashLog.length && !S.spectating) {
      for (const e of p.crashLog.splice(0)) { if (!crashCam.on) { if ((e.kind === 'launch' || e.g >= CRASH_G) && !d.done) startCrash(p, e); } else if (!crashCam.resolved) crashHit(p, e); }
    }
    if (crashing && (p.air || p.speed > 4) && Math.random() < sdt * 8) debris.burst(p.x, p.z, p.air ? p.wvx : p.worldVel()[0], p.air ? p.wvz : p.worldVel()[1], 2, S.meshes.get(p)?.livery.color.getHex() ?? 0x111111);   // (it sheds pieces as it goes)
    // (a player out of the race: the session does not end while the crash plays out, nor for 3 s of the orbit after)
    if (crashCam.on && d.endTimer > 0 && (!crashCam.resolved || crashCam.endT < 3)) d.endTimer = Math.max(d.endTimer, 0.5);
    // (control back only once the car has settled on its wheels and can drive on; a wreck keeps the slow orbit)
    if (crashCam.on && crashCam.resolved && p && !p.air && !p.wreck && !p.retired && crashCam.endT > 0.9) endCrash();
    simTime += sdt;
    for (const c of S.cars) { const m = S.meshes.get(c); m.update(c, sdt); if (c.hiddenAway || c._povHide) m.group.visible = false; }   // (hiddenAway: a car recovered to its garage in qualifying)   // a stopped retired car stays where the marshals set it down (RaceDirector)
    syncSafetyCar(d, sdt);
    S.crews?.update(d, camera, d.time, sdt * simN); S.flags?.update(d, camera, d.time);   // (the crews in the race's time: at x2 / x4 they were a quarter as fast as the cars - out late, every stop)
    if (S.fireworks) {
      // Las Vegas: the fireworks go up over the start/finish straight the moment the winner crosses the line (not for
      // a race stopped by an accident)
      if (d.leaderFinished && !d.cancelled && !NEWS.cancel && !S.fireworks.fired) { S.fireworks.fired = true; S.fireworks.start(fireworkSites(), 26, audio); }
      S.fireworks.update(sdt, camera);
    }
    debris.update(sdt); fire.update(sdt, camera, renderer.domElement.height); chunks.update(sdt);
    updateGive(d.time);   // (the barriers that give, pushed back round a car in them: world/BarrierGive.js)
    if (p) updateRacingLine(p);
    pitTiming.update(p, d.time, sdt, camCtl.mode === 'cockpit'); if (p && !S.spectating) strategyCalls(d, p);
    // (the turn-in point for your pull-in, painted across the lane: you can time it by eye from the cockpit)
    {
      const P = W.pit, pl = p?._pull;
      if (pl && !pl.done && P) {
        if (!S.pullMark) {
          // a band across the lane and a lit post at either side of it: seen over the nose from the cockpit
          const mat = new THREE.MeshBasicMaterial({ color: 0xffb000, transparent: true, opacity: 0.85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 });
          const g = new THREE.Group(), band = new THREE.Mesh(new THREE.PlaneGeometry(1, 1.4).rotateX(-Math.PI / 2), mat); g.add(band); g.userData = { band, mat, posts: [] };
          for (const s of [-1, 1]) { const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.2, 0.12).translate(0, 0.6, 0), new THREE.MeshBasicMaterial({ color: 0xffb000 })); g.add(post); g.userData.posts.push([post, s]); }
          S.pullMark = g; scene.add(g);
        }
        const ps = P.samples, i = Math.max(0, Math.min(ps.n - 1, Math.round(pl.at / ps.ds))), m = S.pullMark;
        m.visible = true; m.position.set(ps.px[i], 0.03 + TERRAIN.at(ps.px[i], ps.pz[i]), ps.pz[i]); m.rotation.set(0, Math.atan2(-ps.nz[i], ps.nx[i]), 0); m.userData.band.scale.set(P.halfWidth * 2, 1, 1);
        for (const [post, s] of m.userData.posts) post.position.x = s * (P.halfWidth + 0.2);
        m.userData.mat.opacity = 0.55 + 0.4 * Math.abs(Math.sin(d.time * 6));
      } else if (S.pullMark) S.pullMark.visible = false;
    }
    if (p && W.pit && !TP.on) {   // pit-box cue: floating marker over your garage while a stop is called / you are in the lane, distance readout in the HUD
      const box = W.pit.boxFor(p.boxIdx ?? 0); const show = (p.pitRequested || p.pitLane) && !p.inPit && !p.retired;
      W.pitBoxes?.update(simTime, show);
      hud.boxCue(p.pitLane && p.pitLaneState !== 'out' ? box.u - p.pitU : null, p.color);
    }
    if (FINALE.on) { updateFinale(dt); cockpitVisor(p, false); }
    else if (POV.on) povFrame(dt);
    else if (TP.on && p && !PHOTO.on) { tpCamera(dt); tpListen(dt); audioLive = true; }   // (the team principal's race: the world feed - camera/TVDirector.js)
    else if (p && !PHOTO.on) { if (crashCam.on) crashCam.update(dt, dt * crashCam.timeScale); else camCtl.update(p, dt, W.track); cockpitVisor(p, camCtl.mode === 'cockpit' && !crashCam.on && !d.done); hud.update(p, { mode: d.mode, lapsTotal: d.lapsTotal, positions: d.positions, time: d.time, qualiStarted: d.qualiStarted, sectors: d.sectors, delta: (c) => d.telemetry?.liveDelta(c, d.time), sc: d.sc?.hudState(), gap: (a, b) => d.radio?.gap(a, b), drs: (c) => d.drs?.state(c) }, dt); hud.drawMinimap(S.cars, p); crowdFrame(dt, d, camera.position, !crashCam.on && (camCtl.mode === 'cockpit' || camCtl.mode === 'tcam')); audio.listen({ cam: camera, cars: S.cars, own: p, inside: !crashCam.on && (camCtl.mode === 'cockpit' || camCtl.mode === 'tcam'), sc: d.sc?.car, scWarm: d.sc?.phase === 'sc', engineOf, rain: d.weather?.rainAt?.(camera.position.x, camera.position.z) || 0, dt }); audioLive = true; }   // (every car near you heard: audio/Audio.js listen)
    else if (p && PHOTO.hud) { hud.update(p, { mode: d.mode, lapsTotal: d.lapsTotal, positions: d.positions, time: d.time, qualiStarted: d.qualiStarted, sectors: d.sectors, delta: (c) => d.telemetry?.liveDelta(c, d.time), sc: d.sc?.hudState(), gap: (a, b) => d.radio?.gap(a, b), drs: (c) => d.drs?.state(c) }, dt); hud.drawMinimap(S.cars, p); }
  } else if (d && hud.pit.open && p) {
    hud.update(p, { mode: d.mode, lapsTotal: d.lapsTotal, positions: d.positions, time: d.time, qualiStarted: d.qualiStarted, sectors: d.sectors, delta: (c) => d.telemetry?.liveDelta(c, d.time), sc: d.sc?.hudState(), gap: (a, b) => d.radio?.gap(a, b), drs: (c) => d.drs?.state(c) }, dt);
  } else if (!d && !W.home) {
    // (the ambient field only behind the menus themselves: not between a weekend's sessions, not under the results)
    simTime += dt; if (!S.weekend && !PRE.show && !PRE.walk) { ensureAmbient(); stepAmbient(dt); } else clearAmbient(); cinematic(dt);
  }
  if (TP.hl) { TP.hlT = (TP.hlT || 0) + dt; if (TP.hlT > 90) TP.hlEnd?.(); }
  if (TP.on && TP.form && d && !PHOTO.on && !FINALE.on) tpFormFrame(S.paused || TP.paused || S.simming ? 0 : dt);   // (the formation lap: the cars driven round by it, the director's cameras on them)
  else if (d && TP.rep && !TP.rep.win && !PHOTO.on && !FINALE.on) { tpReplayFrame(dt); if (TP.rep) { tpListen(dt, true); audioLive = true; } }   // (the replay's cars heard as they move in it)   // (the highlights: the cars and the camera from the record)
  else if (TP.on && d && halted && !PHOTO.on && !FINALE.on && !POV.on) tpCamera(0);   // (paused: a camera chosen still cuts)
  if (TP.on) tpUi(dt);
  if (d && S.ambient) clearAmbient();
  standsHD(FINALE.on || (!d && !W.home), dt, simTime);   // (the finale's shots, the title shots behind the menus: the stands full of people)
  if (W.home || !W.track) { input.endFrame(); return; }   // home screen / building: no 3D scene to draw
  { const rp = !!TP.rep && !TP.rep.win && !PHOTO.on; wxFrame(halted && !rp ? 0 : dt, undefined, undefined, false, rp ? sprayPosOf : null); }   // (a whole-picture replay: the weather goes on, the spray off the replayed cars)
  rain.update(camera, halted ? 0 : dt);
  if (W.lights) W.lights.update(camera.position, simTime);
  for (const m of S.meshes.values()) m.detail(camera.position, carZoom());
  if (W.stands) W.stands.update(simTime);
  W.scenery?.update?.(simTime, camera, S.player, S.director);   // (the TV helicopter covers the car you follow, whatever the camera does; Montreal's hairpin screen shows the session)
  if (W.landmarks) for (const fn of W.landmarks.anims) fn(simTime, halted ? 0 : dt);
  if (W.buildings) W.buildings.material.uniforms.uTime.value = simTime;
  const sphereSeen = sphereShow();
  input.endFrame();
  sphereFeed(sphereSeen);   // (paused or in photo mode too: the frozen race on the Sphere's screen, not the black of a feed never drawn)
  cullBuildings();
  helmetFrame(halted ? 0 : dt); lensFrame(halted ? 0 : dt); traumaFrame(halted ? 0 : dt);
  env.sky.position.copy(camera.position);   // the dome travels with the camera: its far side never crosses the far plane (that showed as a flat "mountain")
  renderView();
  RES.calls = renderer.info.render.calls; RES.tris = renderer.info.render.triangles;
  dynamicResolution(interval);
}

// ---------------------------------------------------------------------------
{
  document.body.classList.add('home');   // (also in index.html; an Artifact host supplies its own <body>)
  window.__F1 = { hell: { openHell, hellMe, hellGhosts }, hosp: { open: hospOpen, HOSP, Career, fromCrash: hospFromCrash, funeralFor, helmetTribute, careerRace },  PRE, W, S, settings, scene, camera, renderer, input, hud, camCtl, spray, show, audio, AIDriver, AI_TUNE, AI_CAL, applyCalibration, chunks, debris, fire, respawnMesh,
    /** (tests: one frame drawn as the crash camera draws it - through its composer - and the programs that compiled) */
    crashFrame() { const n0 = renderer.info.programs.length; ensureCrashComposer(); crashPass.uniforms.uBlur.value = 0.6; crashPass.uniforms.uSat.value = 1.5; crashComposer.render(); return renderer.info.programs.length - n0; },
    /** (tests: the crash director, and the camera as drawn - terrainLift() lifts it for the frame and returns the undo; renderView() draws a frame through it) */
    crashCam, terrainLift, renderView,
    /** (tests: the team principal's race - main.js TP; the circuit built ahead in the menus) */
    TP, PIP, tpReplayCams, cullBuildings, tpAct, tpFormStart, tpFormEnd, tpAway, tpAwayWall, PRE_TRACK, preloadWanted, playScene, tvClear, tvTreeHit, tvInside, tvTrees, tpMoment, tpMomentsCut, mgrRace, FINALE, ManagerCareer, tpReplayStart, tpReplayFull, tpHighlights, tpReplayPose, tpReplayRestore, endSession, theatreOpen, get scMesh() { return scMesh; }, tvRay: _tvRay, tvGround: (x, z) => TERRAIN.at(x, z),
    /** (tests - tools/regress.mjs: the optimisations that must not change a pixel, switched off and on) */
    fastMatrix, SHADOW_CULL,
    /** (tests: the show clock - simTime - set, so the Sphere's loop can be put on any show) */
    setSimTime(t) { simTime = t; },
    /** (tests: the Sphere's F1 stream drawn now - its feed rendered, its graphics drawn - and the show forced onto it) */
    feedNow() { if (!feed || !W.landmarks?.sphere) return false; const u = W.landmarks.sphere.material.uniforms; u.uForce.value = SHOW_ID.broadcast; feed.update(renderer, scene, feedPoses(), [W.stands?.group].filter(Boolean)); bcast.last = -1; bcast.draw(feedInfo(), simTime); return feed; },
    /** (tests: the safety car's model brought up to date with the race - main loop: frame) */
    syncSafetyCar(dt = 1 / 60) { syncSafetyCar(S.director, dt); },
    /** (tools: a calibration applied, the racing line and the speed profile rebuilt from it - the next session's AI drives them) */
    rebuildLine(cal) { applyCalibration(W.track, cal === undefined ? AI_CAL[W.def.id] : cal); const r = makeRacingLine(W.track, W.def); W.line = r.line; W.profile = r.profile; W.lineSpeed = r.shown; W.showLine = r.showLine; if (RL.group) { scene.remove(RL.group); RL.group = null; } return { fixed: !!r.line.fixed }; }, camCtl, setTimeOfDay, corridorSigned, CINE, cinematic, get feed() { return feed; }, get show() { return show; }, frame, ensureAmbient, PHOTO, TRACKS, switchTrack, NEWS, playNews, nextAfterResults, crashNews, helmetURL, openCareerHub, simToEnd, strings, get audio() { return audio; },
    restart() { if (settings.driver == null) settings.driver = 0; /* test hook: the field needs a player */ S.noStrategy = !window.__keepStrategy; endSession(); $('results').classList.add('hidden'); $('quali-panel').classList.add('hidden'); $('pause').classList.add('hidden'); S.paused = false; startWeekend(); if (PRE.show && !window.__keepPre) PRE.show.finish(); },   // (tests: no pre-race show unless asked for)
    // the driver's life (tests): the engines as modules, the career class, the scuffle module, the walk, the evening out.
    // Test switches read where they matter: window.__forceStars (ui/PreRace.js), window.__forceJab, window.__qteAuto,
    // window.__qteChoice (ui/Brawl.js), window.__hangoutBuzz / __hangoutPaps / __hangoutFast (ui/Hangout.js), and for the
    // night after a race window.__partyDrunk (start at a drink level), __partyBrawl (the drama goes to the scuffle),
    // __partyPaps (the exit's photo roll always hits), __partyFast (the night's clock runs fast) - ui/PartyPlay.js
    Morale, PR, Celebs, Licence, Agenda, TechTree, Social, People, Career, BrawlMod, Party, get walk() { return PRE.walk; }, HANG, hangoutAnchor, paddockAnchor, careerHangout, formBriefing, interviewCtx, lifeAnswer, Avatar, syncLooks,
    /** an evening out from the console: hangout('rooftop', [{ kind: 'driver', id: 'lando-norris', name: 'Lando Norris' }]) -> the result, once it is over */
    hangout(venue = 'rooftop', guests = [], c = null) { return new Promise((res) => careerHangout({ venue, guests, key: 'hangout' }, res, c)); },
    /**
     * The night after a race from the console: party('vegasclub' | 'teamparty' | 'londonclub', { c, launch, act, carry,
     * drunk, brawl, paps, fast }) -> the Hangout result once it is over (not settled: Party.partyResult(c, r) does that).
     * The launch: o.launch, else Party.partyLaunch for the save's offer at that venue, else a bare one for the venue (no
     * guests, no drama). drunk / brawl / paps / fast set the window switches above.
     */
    party(venue = 'vegasclub', o = {}) {
      for (const [k, w] of [['drunk', '__partyDrunk'], ['brawl', '__partyBrawl'], ['paps', '__partyPaps'], ['fast', '__partyFast']]) if (o[k] != null) window[w] = o[k];
      const c = o.c || Career.load() || null;
      let L = o.launch || null;
      if (!L && c && typeof Party.partyOffers === 'function') { try { const off = (Party.partyOffers(c) || []).find((x) => x.venue === venue); if (off) L = Party.partyLaunch(c, off.id, o.act || 1, o.carry || null); } catch (e) { console.warn('[party] launch', e); } }
      if (!L) L = { key: 'party', partyId: `test|${venue}`, venue, host: venue === 'teamparty' ? 'team' : 'club', track: o.track || (venue === 'londonclub' ? 'silverstone' : venue === 'vegasclub' ? 'lasvegas' : W.def?.id || 'lasvegas'), night: true, act: o.act || 1, carry: o.carry || null, guests: o.guests || [], drama: [] };
      return new Promise((res) => careerHangout(L, res, c));
    },
    /** headless fast-forward (testing/telemetry): advances the active session by `sec` seconds without rendering */
    get TH() { return TH; }, theatreOpen, theatreClose, endSession, frame, replayFromFile, RaceTape, TVDirector, tvClear, helmetView, HV, lensRain, LR, WXV, env, setTimeOfDay, applyWeather,   /* (the theatre; a frame of the game's own loop: test hooks) */
    stepSim(sec, step = 1 / 60) { const d = S.director; if (!d) return 'no session'; const n = Math.round(sec / step); for (let i = 0; i < n && !d.done; i++) { input.update(step, S.player ? S.player.speed : 0); d.update(step, input); } return d.time; },
    /** render stats: draw calls / triangles of the last frame, average CPU ms per frame since the last call, current render scale */
    perf() { const r = { calls: RES.calls, triangles: RES.tris, avgFrameMs: +(RES.msSum / Math.max(1, RES.frames)).toFixed(2), frames: RES.frames, renderScale: RES.scale, pixelRatio: renderer.getPixelRatio() }; RES.frames = 0; RES.msSum = 0; console.info('[perf]', r); return r; },
  };
  requestAnimationFrame(frame);
  // (the cutscenes' renderer and the car's model ready a few seconds into the menus: no scene waits for them - ui/Cine.js)
  setTimeout(() => { try { cineWarm(); } catch (e) { /* made when first needed */ } }, 5000);
}
