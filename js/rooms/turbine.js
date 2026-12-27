// DEADWEIGHT — Room: Sector C, Turbine Core.
import * as THREE from 'three';
import { Room } from '../room.js';
import { Plume, damp } from '../fx.js';

const PI = Math.PI;

export function buildTurbine(g) {
  const k = g.kit, s = g.shiftState, sh = g.shiftId;
  const room = new Room(g, 'turbine', {
    x1: -8.2, x2: 8.2, z1: -8.2, z2: 8.2, title: 'TURBINE CORE', fadeTitle: 'SECTOR C // TURBINE CORE',
    baseBrightness: 0.34, power: sh === 4 && s.brake ? 0.4 : 0.92,
    fogColor: 0x0d0d09, fogDensity: 0.03, background: 0x050504,
    ambientColor: 0xffc98f, ambientIntensity: 0.27, depth: 920, surface: 'grate',
  });
  const G = room.group;
  room.defaultSpawn = { x: 6.5, z: 5.0, yaw: PI / 2 };

  // ---------------------------------------------------------------- shell
  const W = 16.8, D = 16.8, H = 5.9;
  k.plane(G, W, D, k.mat('floorGrate', 6, 6), 0, 0, 0, { rx: -PI / 2 });
  k.plane(G, W, D, k.mat('ceiling', 6, 6), 0, H, 0, { rx: PI / 2 });
  k.box(G, W + 0.2, H, 0.26, k.mat('wallDark', 5, 2), 0, H / 2, -D / 2 - 0.1);
  k.box(G, W + 0.2, H, 0.26, k.mat('wallDark', 5, 2), 0, H / 2, D / 2 + 0.1);
  k.box(G, 0.26, H, D + 0.2, k.mat('wallTeal', 5, 2), -W / 2 - 0.1, H / 2, 0);
  k.box(G, 0.26, H, D + 0.2, k.mat('wallTeal', 5, 2), W / 2 + 0.1, H / 2, 0);
  // steel floor runs + hazard edge around the turbine
  k.box(G, 3.0, 0.035, 15.6, k.mat('floorSteel', 1.4, 7), 6.2, 0.02, 0);
  k.box(G, 2.4, 0.035, 15.6, k.mat('floorSteel', 1.2, 7), -6.6, 0.02, 0);
  k.box(G, 9.4, 0.04, 1.2, k.mat('hazard', 6, 0.6), -1.8, 0.025, -0.2);
  k.box(G, 9.4, 0.04, 1.0, k.mat('hazard', 6, 0.5), -1.8, 0.025, -5.45);
  // wall ribs + wainscot
  for (const [w, d, x, z] of [[W, 0.12, 0, -D / 2 + 0.08], [W, 0.12, 0, D / 2 - 0.08], [0.12, D, -W / 2 + 0.08, 0], [0.12, D, W / 2 - 0.08, 0]]) {
    k.box(G, w, 1.25, d, k.mat('wallDark', 4, 0.5), x, 0.62, z);
    k.box(G, w, 0.1, d, 'brassDark', x, 1.28, z);
  }
  for (const x of [-6.2, -3.1, 3.1, 6.2]) {
    k.box(G, 0.26, H, 0.34, 'metalDark', x, H / 2, -D / 2 + 0.2);
    k.box(G, 0.26, H, 0.34, 'metalDark', x, H / 2, D / 2 - 0.2);
  }
  for (const z of [-5.6, -2.2, 2.0, 5.6]) {
    k.box(G, 0.34, H, 0.26, 'metalDark', -W / 2 + 0.2, H / 2, z);
    k.box(G, 0.34, H, 0.26, 'metalDark', W / 2 - 0.2, H / 2, z);
  }
  // ceiling trusses & pipes
  for (const z of [-6.0, -2.4, 1.2, 4.8]) k.box(G, W, 0.38, 0.3, 'metalDark', 0, H - 0.3, z);
  for (const x of [-5.6, -0.8, 5.0]) k.box(G, 0.28, 0.3, D, 'metalDark', x, H - 0.28, 0);
  k.pipe(G, 7.7, 5.1, -7.8, 7.7, 5.1, 7.8, 0.22, 'pipeGreen', { flanges: true, flangeGap: 2.6 });
  k.pipe(G, 7.05, 5.45, 7.5, 7.05, 5.45, -7.5, 0.09, 'copper', { flanges: true, flangeGap: 3.4 });
  k.pipe(G, -7.75, 5.15, -7.8, -7.75, 5.15, 7.8, 0.2, 'pipeRust', { flanges: true, flangeGap: 2.8 });
  k.pipe(G, -7.1, 5.5, -5.0, -7.1, 5.5, 5.0, 0.07, 'pipeTeal');

  // ---------------------------------------------------------------- turbine assembly
  const TX = -1.8, TY = 2.6, TZ = -3.15;
  // cradle and housing
  k.box(G, 2.6, 0.9, 1.0, 'metalDark', TX, 0.45, -2.1);
  k.box(G, 2.6, 0.9, 1.0, 'metalDark', TX, 0.45, -4.3);
  k.cyl(G, 2.15, 2.15, 3.9, 'metalMid', TX, TY, TZ, { rx: PI / 2, seg: 28 });
  k.cyl(G, 2.2, 2.2, 0.24, 'metalDark', TX, TY, -5.05, { rx: PI / 2, seg: 28 });
  k.cyl(G, 2.2, 2.2, 0.28, 'brassDark', TX, TY, -1.3, { rx: PI / 2, seg: 28 });
  for (const z of [-4.3, -3.1, -2.0]) k.torus(G, 2.17, 0.085, 'brassDark', TX, TY, z, { seg: 30, tub: 7 });
  // front ring + bolts
  k.torus(G, 1.92, 0.17, 'brass', TX, TY, -1.16, { seg: 32, tub: 9 });
  k.torus(G, 1.72, 0.06, 'metalDark', TX, TY, -1.15, { seg: 30, tub: 6 });
  for (let i = 0; i < 14; i++) {
    const a = i / 14 * PI * 2;
    k.sphere(G, 0.07, 'metal', TX + Math.cos(a) * 2.08, TY + Math.sin(a) * 2.08, -1.12, { seg: 8 });
  }
  // open core mouth (shadowed drum + rotor)
  k.cyl(G, 1.82, 1.82, 0.2, 'metalBlack', TX, TY, -1.28, { rx: PI / 2, seg: 28 });
  const rotor = new THREE.Group(); rotor.position.set(TX, TY, -1.12); G.add(rotor);
  k.cyl(rotor, 0.42, 0.48, 0.52, 'brassDark', 0, 0, 0, { rx: PI / 2, seg: 18 });
  k.cyl(rotor, 0.22, 0.22, 0.62, 'metal', 0, 0, 0.05, { rx: PI / 2, seg: 14 });
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * PI * 2;
    const blade = k.box(rotor, 0.3, 1.32, 0.09, i % 2 ? 'metal' : 'metalMid', 0, 0, 0);
    blade.position.set(Math.cos(a) * 0.93, Math.sin(a) * 0.93, 0.03);
    blade.rotation.z = a - PI / 2 + 0.32;
  }
  k.torus(rotor, 1.38, 0.035, 'brassDark', 0, 0, 0.06, { seg: 28, tub: 6 });
  room.refs.rotor = rotor;
  room.refs.rotorSpeed = sh === 4 && s.brake ? 0 : 1;
  // exhaust stack
  k.pipe(G, TX, TY + 1.9, -3.6, TX, H - 0.1, -3.6, 0.55, 'pipeGreen', { flanges: true, flangeGap: 1.1 });
  k.pipe(G, -6.0, 3.5, -4.2, TX - 1.8, 3.5, -4.2, 0.24, 'pipeTeal', { flanges: true, flangeGap: 1.2 });
  k.pipe(G, 1.6, 4.4, -4.0, 7.4, 4.4, -4.0, 0.28, 'pipeRust', { flanges: true, flangeGap: 1.6 });
  // heat shimmer plume in front of rotor
  const heat = new Plume({ count: 22, radius: 1.0, spread: 0.6, height: 2.2, color: 0xffc47a, size: 0.22, opacity: 0.15, speed: 0.8, drift: [0, 0.2, 0.2], additive: true, swirl: 0.5 });
  heat.points.position.set(TX, 1.1, -1.0); G.add(heat.points); room.animated.push(heat);
  room.collider(TX - 2.35, -5.4, TX + 2.35, -0.72);
  // warning signs on the housing
  k.addSign(G, { title: 'TURBINE 02', sub: 'MAIN POWER // 4.2 MW', w: 768, h: 190, bg: '#121008', accent: '#f2b24b', border: true, titlePx: 84, subPx: 27, align: 'center', bar: false }, 1.8, 0.46, TX, 4.86, -1.2);
  k.addSign(G, { title: 'RADIANT HEAT', sub: 'KEEP CLEAR OF THE ROTOR', w: 768, h: 150, bg: '#b88826', accent: '#141a19', fg: '#121615', subColor: '#121615', border: true, titlePx: 78, subPx: 24, align: 'center', bar: false, hazard: true }, 1.7, 0.38, TX, 4.32, -1.15 });

  // ---------------------------------------------------------------- governor access panel (left wall)
  const panelGrp = new THREE.Group(); panelGrp.position.set(-8.24, 1.5, 2.8); panelGrp.rotation.y = PI / 2; G.add(panelGrp);
  k.box(panelGrp, 1.55, 1.75, 0.22, 'metalDark', 0, 0, 0.04);
  k.box(panelGrp, 1.3, 1.5, 0.06, 'metalBlack', 0, 0, 0.17);
  // interior: brake lever, lamps, nameplate
  const brakeLever = new THREE.Group(); brakeLever.position.set(0.3, -0.42, 0.25); panelGrp.add(brakeLever);
  k.box(brakeLever, 0.09, 0.62, 0.1, 'brass', 0, 0.26, 0);
  k.sphere(brakeLever, 0.1, 'redPaint', 0, 0.58, 0, { seg: 12 });
  k.box(panelGrp, 0.14, 0.64, 0.12, 'metalBlack', 0.3, -0.12, 0.19);
  brakeLever.rotation.z = -0.55;
  k.sphere(panelGrp, 0.075, sh === 4 && s.brake ? 'glowRed' : 'glowGreen', -0.32, 0.34, 0.23, { seg: 10 });
  k.sphere(panelGrp, 0.055, 'glowAmber', -0.12, 0.34, 0.23, { seg: 8 });
  k.addSign(panelGrp, { title: 'EMERGENCY', sub: 'GOVERNOR BRAKE', w: 512, h: 160, bg: '#141008', accent: '#ffb54a', border: true, titlePx: 72, subPx: 26, align: 'center', bar: false }, 0.88, 0.28, 0, 0.46, 0.22);
  room.refs.brakeLever = brakeLever;
  // cover plate on hinge
  const panelHinge = new THREE.Group(); panelHinge.position.set(-0.62, 0, 0.24); panelGrp.add(panelHinge);
  k.box(panelHinge, 1.24, 1.44, 0.075, 'metalMid', 0.62, 0, 0);
  k.box(panelHinge, 1.08, 0.12, 0.05, 'hazard', 0.62, -0.48, 0.055);
  k.box(panelHinge, 0.08, 0.38, 0.07, 'brass', 0.62, 0.05, 0.07);
  k.addSign(panelHinge, { title: 'GOVERNOR', sub: 'ACCESS — PRYBAR ONLY', w: 512, h: 170, bg: '#101817', accent: '#f2b24b', border: true, titlePx: 70, subPx: 22, align: 'center', bar: false }, 0.95, 0.31, 0.62, 0.4, 0.05);
  if (sh === 4 && s.panelOpen) panelHinge.rotation.y = -2.05;
  room.refs.panelHinge = panelHinge;
  const panelSign = k.addSign(G, { title: 'GOVERNOR', sub: 'MANUAL TRIP', w: 512, h: 150, bg: '#0b1415', accent: '#f2b24b', border: true, titlePx: 70, subPx: 24, align: 'center', bar: false }, 1.15, 0.34, -8.22, 2.68, 2.8, { ry: PI / 2 });
  room.refs.panelHingeGroup = panelHinge;

  // ---------------------------------------------------------------- control desk / gauges (east front)
  const desk = new THREE.Group(); desk.position.set(4.2, 0, 6.3); G.add(desk);
  k.box(desk, 3.0, 0.9, 0.8, 'metalDark', 0, 0.45, 0);
  k.box(desk, 3.1, 0.08, 0.92, 'metalMid', 0, 0.92, 0);
  k.box(desk, 2.9, 0.75, 0.18, 'metalMid', 0, 1.35, 0.34);
  k.box(desk, 2.6, 0.14, 0.5, 'metalDark', 0, 0.98, -0.3, { rx: -0.5 });
  for (let i = 0; i < 5; i++) {
    k.sphere(desk, 0.055, i < 2 ? 'glowAmber' : i === 2 ? 'glowRed' : 'glowGreen', -0.9 + i * 0.42, 1.35, 0.45, { seg: 8 });
  }
  for (let i = 0; i < 3; i++) {
    k.cyl(desk, 0.16, 0.16, 0.06, 'brassDark', -0.85 + i * 0.85, 1.65, 0.37, { rx: PI / 2, seg: 16 });
    k.cyl(desk, 0.12, 0.12, 0.065, 'glowWhite', -0.85 + i * 0.85, 1.65, 0.38, { rx: PI / 2, seg: 16 });
    k.box(desk, 0.02, 0.1, 0.02, 'glowRed', -0.85 + i * 0.85, 1.68, 0.42, { rz: 0.6 + i * 0.4 });
  }
  room.collider(2.6, 5.8, 5.8, 6.8);
  k.addSign(G, { title: 'TURBINE CONTROL', sub: 'GOVERNOR // VIBRATION // BEARING TEMP', w: 768, h: 170, bg: '#0b1415', accent: '#ff9a4d', border: true, titlePx: 74, subPx: 24, align: 'center', bar: false }, 2.3, 0.51, 4.2, 2.35, 6.55, { ry: PI });

  // ---------------------------------------------------------------- clutter & details
  // crates back-right
  k.box(G, 1.1, 1.0, 1.1, 'metalMid', 6.9, 0.5, -6.7, { ry: 0.1 });
  k.box(G, 0.85, 0.62, 0.85, 'greenPaint', 6.85, 1.31, -6.72, { ry: -0.18 });
  room.collider(6.2, -7.4, 7.6, -6.0);
  // tool rack right wall
  k.box(G, 0.16, 1.3, 2.6, 'metalDark', 8.05, 1.55, -1.2);
  for (let i = 0; i < 5; i++) {
    k.cyl(G, 0.026, 0.026, 0.72, 'metal', 7.9, 1.65, -2.2 + i * 0.5, { rz: 0.14, seg: 6 });
    k.box(G, 0.08, 0.16, 0.16, ['redPaint', 'yellowPaint', 'tealPaint', 'greenPaint', 'orangePaint'][i], 7.9, 1.32, -2.2 + i * 0.5);
  }
  k.addSign(G, { title: 'SECTOR C', sub: 'TURBINE CORE // HEARING PROTECTION REQUIRED', w: 768, h: 190, bg: '#0b1415', accent: '#ff9a4d', border: true, titlePx: 82, subPx: 26, align: 'center', bar: false }, 2.7, 0.67, -3.2, 3.0, -8.2 });
  k.addSign(G, { title: 'TURBINE 02', sub: 'AUTHORIZED START-UP ONLY', w: 512, h: 140, bg: '#101817', accent: '#f2b24b', border: true, titlePx: 68, subPx: 23, align: 'center', bar: false }, 1.4, 0.38, -8.22, 2.85, -3.6, { ry: PI / 2 });
  // fire extinguisher & chain
  k.cyl(G, 0.11, 0.11, 0.6, 'redPaint', 7.86, 1.1, 3.2, { seg: 12 });
  k.sphere(G, 0.11, 'redPaint', 7.86, 1.42, 3.2, { theta: PI / 2, seg: 12 });
  k.box(G, 0.06, 0.2, 0.12, 'metalDark', 7.86, 1.55, 3.2);
  // floor cables
  k.tube(G, [[4.8, 0.05, 5.0], [3.2, 0.05, 4.2], [2.0, 0.05, 2.4], [2.2, 0.05, 0.8]], 0.04, 'rubber', { seg: 30 });
  k.tube(G, [[-6.6, 0.05, 5.2], [-5.0, 0.05, 4.2], [-4.6, 0.05, 2.4], [-5.4, 0.05, 1.0]], 0.045, 'rubber', { seg: 30 });
  // steam vent plume near exhaust
  const vent = new Plume({ count: 20, radius: 0.12, spread: 0.4, height: 1.6, color: 0xe3f6ff, size: 0.16, opacity: 0.32, speed: 0.7, drift: [0.2, 0.1, 0.2] });
  vent.points.position.set(2.4, 3.4, -4.2); G.add(vent.points); room.animated.push(vent);

  // portal home (east wall)
  room.addPortal({ id: 'moonpool', x: 8.25, z: 5.0, ry: -PI / 2, title: 'MOON POOL', sub: 'DECOMPRESSION LEVEL', dest: 'moonpool' });
  k.addSign(G, { title: 'MOON POOL', sub: 'EXIT ←', w: 512, h: 130, bg: '#0b1415', accent: '#f2b24b', border: true, titlePx: 68, subPx: 24, align: 'center', bar: false }, 1.4, 0.36, 8.22, 2.68, 3.1, { ry: -PI / 2 });

  // ---------------------------------------------------------------- lighting
  const fixtures = [[-5.6, 2.4, 0xffc68a, 34, 'flicker'], [5.4, -2.4, 0xbfe0d8, 30, 'flicker'], [3.6, 6.0, 0xffc68a, 24, 'steady'], [-4.8, -6.0, 0xff8c4a, 18, 'pulse']];
  fixtures.forEach(([x, z, color, inten, mode]) => {
    k.box(G, 1.4, 0.1, 0.34, 'metalDark', x, 5.62, z);
    k.box(G, 1.15, 0.045, 0.22, mode === 'pulse' ? 'glowOrange' : 'glowWarm', x, 5.54, z);
    k.glowSprite(G, color, 1.7, x, 5.48, z, 0.24);
    const L = new THREE.PointLight(color, inten, 15, 1.65);
    L.position.set(x, 5.25, z);
    room.addLight(L, { mode });
  });
  // hazard beacon on the turbine front
  const beaconMat = new THREE.MeshStandardMaterial({ color: 0x2a1407, emissive: 0xff8a2a, emissiveIntensity: sh === 4 && s.brake ? 0 : 3.4, roughness: 0.4 });
  const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.18, 12), beaconMat);
  beacon.position.set(TX, 4.86, -1.05); G.add(beacon); beacon.userData.ownMat = true;
  room.refs.beaconMat = beaconMat;
  k.addDust(G, { bounds: { x1: -8, x2: 8, y1: 0.2, y2: 5.6, z1: -8, z2: 8 }, count: 110, color: 0xffd2a0, size: 0.038, opacity: 0.24 });

  // ---------------------------------------------------------------- interactions
  room.interact({
    id: 'turbine-panel', pos: new THREE.Vector3(-7.35, 1.5, 2.8), radius: 2.35, dot: 0.1, priority: 4,
    kind: 'hold', hold: 1.7,
    canHold: () => g.toolId === 2,
    enabled: () => sh === 4 && !s.panelOpen,
    prompt: () => {
      if (sh !== 4 || s.panelOpen) return null;
      return g.toolId === 2 ? 'Hold E — pry open the governor access panel' : 'Equip PRYBAR [3] to force the governor panel';
    },
    onPress: () => {
      if (sh !== 4 || s.panelOpen) return;
      if (g.toolId !== 2) g.flashToolHint('PRYBAR is in chest slot 3 — press [3] to equip');
      else g.pryTurbinePanel(room);
    },
  });
  room.interact({
    id: 'turbine-brake', pos: new THREE.Vector3(-7.35, 1.5, 2.8), radius: 2.35, dot: 0.1, priority: 5,
    enabled: () => sh === 4 && s.panelOpen && !s.brake,
    prompt: () => (sh === 4 && s.panelOpen && !s.brake ? 'Pull the emergency governor brake' : null),
    onPress: () => g.pullTurbineBrake(room),
  });
  room.interact({
    id: 'turbine-desk', pos: new THREE.Vector3(4.2, 1.4, 5.9), radius: 2.2, dot: 0.15, priority: 1,
    prompt: () => 'Bearing temp 91°C — still climbing',
    onPress: () => g.status('TURBINE 02 — BEARING TEMP 91°C'),
  });

  // ---------------------------------------------------------------- tickers
  room.tick((dt, t) => {
    const target = sh === 4 && s.brake ? 0 : 1;
    room.refs.rotorSpeed = damp(room.refs.rotorSpeed, target, 1.5, dt);
    rotor.rotation.z += dt * room.refs.rotorSpeed * 2.4;
    if (beaconMat) beaconMat.emissiveIntensity = (sh === 4 && s.brake) ? 0.15 : 2.8 + 1.4 * Math.sin(t * 6.2);
    if (sh === 4 && g.mode === 'playing' && !s.brake) {
      const p = g.player;
      const dx = p.x - TX, dz = p.z - 0.05;
      if (dx * dx + dz * dz < 1.25 * 1.25) g.damage(dt * 9, 'Radiant heat from the turbine core cooked your seals.');
    }
  });

  // ---------------------------------------------------------------- The Bent
  if (sh === 4) {
    room.bentSpawns.push({ x: 4.6, z: -5.6, yaw: 1.1, state: 'DORMANT', pose: 'slump', tag: 'turbine-bent' });
  }

  return room;
}
