// DEADWEIGHT — Room: The Diving Bell (decompression chamber / tutorial start).
import * as THREE from 'three';
import { Room } from '../room.js';

const PI = Math.PI;

export function buildBell(g) {
  const k = g.kit, s = g.shiftState;
  const room = new Room(g, 'bell', {
    x1: -2.88, x2: 2.88, z1: -2.98, z2: 2.98, title: 'DIVING BELL', fadeTitle: 'BELL 03 // 920 FT',
    baseBrightness: 0.3, power: 0.3, fogColor: 0x100b06, fogDensity: 0.04, background: 0x050403,
    ambientColor: 0xffc98a, ambientIntensity: 0.4, depth: 920, surface: 'metal',
  });
  const G = room.group;
  room.defaultSpawn = { x: 0, z: 1.35, yaw: 0 };
  room.menuCamera = { pos: [-0.72, 1.58, 1.72], look: [1.05, 1.33, -2.5], fov: 60, bob: 0.03 };

  // ---------------------------------------------------------------- shell
  k.plane(G, 6.9, 6.9, k.mat('floorSteel', 3, 3), 0, 0, 0, { rx: -PI / 2 });
  k.plane(G, 6.9, 6.9, k.mat('ceiling', 2, 2), 0, 3.36, 0, { rx: PI / 2 });
  k.box(G, 6.9, 3.4, 0.2, k.mat('wallBell', 2, 1), 0, 1.7, -3.25);
  k.box(G, 6.9, 3.4, 0.2, k.mat('wallBell', 2, 1), 0, 1.7, 3.25);
  k.box(G, 0.2, 3.4, 6.9, k.mat('wallBell', 2, 1), -3.25, 1.7, 0);
  k.box(G, 0.2, 3.4, 6.9, k.mat('wallBell', 2, 1), 3.25, 1.7, 0);
  // wainscot + trim
  for (const [w, d, x, z] of [[6.3, 0.07, 0, -3.13], [6.3, 0.07, 0, 3.13], [0.07, 6.3, -3.13, 0], [0.07, 6.3, 3.13, 0]]) {
    k.box(G, w, 0.62, d, k.mat('wallRust', 2, 0.35), x, 0.31, z);
    k.box(G, w, 0.07, d, 'metalDark', x, 0.64, z);
    k.box(G, w, 0.1, d, 'metalMid', x, 3.06, z);
  }
  // ribs & corner bolts
  for (const [x, z] of [[-3.07, -3.07], [3.07, -3.07], [-3.07, 3.07], [3.07, 3.07]]) {
    k.box(G, 0.2, 3.3, 0.2, 'metalDark', x, 1.65, z);
    k.box(G, 0.28, 0.12, 0.28, 'brassDark', x, 2.5, z);
    k.box(G, 0.28, 0.12, 0.28, 'brassDark', x, 1.0, z);
  }
  for (const z of [-1.35, 1.45]) {
    k.box(G, 0.11, 3.05, 0.2, 'metalMid', -3.09, 1.6, z);
    k.box(G, 0.11, 3.05, 0.2, 'metalMid', 3.09, 1.6, z);
  }
  // ceiling structural ribs and conduits
  for (const z of [-2.1, -0.7, 0.9, 2.2]) k.box(G, 6.3, 0.13, 0.16, 'metalDark', 0, 3.23, z);
  k.pipe(G, -2.25, 3.04, -3.1, -2.25, 3.04, 3.1, 0.085, 'pipeGreen', { flanges: true, flangeGap: 1.8 });
  k.pipe(G, 2.35, 3.09, -3.1, 2.35, 3.09, 3.1, 0.06, 'copper', { flanges: true, flangeGap: 2.4 });
  k.pipe(G, 2.62, 3.14, -2.6, 2.62, 3.14, 1.8, 0.035, 'rubber');

  // ---------------------------------------------------------------- porthole (back-left)
  const porthole = new THREE.Group(); porthole.position.set(-1.74, 1.88, -3.12); G.add(porthole);
  k.torus(porthole, 0.48, 0.09, 'brass', 0, 0, 0.02, { seg: 28, tub: 9 });
  k.torus(porthole, 0.6, 0.032, 'brassDark', 0, 0, 0.03, { seg: 28, tub: 6 });
  k.cyl(porthole, 0.425, 0.425, 0.07, 'glass', 0, 0, 0.0, { rx: PI / 2, seg: 28 });
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; k.cyl(porthole, 0.032, 0.032, 0.045, 'metal', Math.cos(a) * 0.535, Math.sin(a) * 0.535, 0.075, { rx: PI / 2, seg: 6 }); }
  // faint window glow behind the glass
  const pane = new THREE.Mesh(new THREE.CircleGeometry(0.38, 24), new THREE.MeshBasicMaterial({ color: 0x0f3a48, transparent: true, opacity: 0.55, toneMapped: false }));
  pane.position.set(0, 0, 0.045); porthole.add(pane);
  k.addSign(G, { title: 'OBSERVATION PORT', sub: 'NORTH ATLANTIC // 920 FT', w: 512, h: 150, bg: '#0b0e0d', accent: '#c89a4b', border: false, align: 'center', titlePx: 54, subPx: 25, foot: '' }, 1.25, 0.36, -1.74, 1.2, -3.13);
  const portholeLight = new THREE.PointLight(0x3f9ab0, 3.2, 3.6, 2);
  portholeLight.position.set(-1.74, 1.86, -2.82); G.add(portholeLight);

  // ---------------------------------------------------------------- trunk hatch + manual wheel
  const hatch = new THREE.Group(); hatch.position.set(0.38, 1.46, -3.12); G.add(hatch);
  k.torus(hatch, 0.93, 0.115, 'metalDark', 0, 0, 0.02, { seg: 28, tub: 10 });
  k.torus(hatch, 0.82, 0.05, 'brassDark', 0, 0, 0.06, { seg: 28, tub: 7 });
  k.cyl(hatch, 0.8, 0.8, 0.15, 'metalMid', 0, 0, 0.03, { rx: PI / 2, seg: 28 });
  k.torus(hatch, 0.66, 0.035, 'brass', 0, 0, 0.12, { seg: 24, tub: 6 });
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + 0.2; k.cyl(hatch, 0.036, 0.036, 0.07, 'metal', Math.cos(a) * 0.82, Math.sin(a) * 0.82, 0.115, { rx: PI / 2, seg: 6 }); }
  const wheel = new THREE.Group(); wheel.position.set(0, 0, 0.3); hatch.add(wheel);
  k.torus(wheel, 0.39, 0.05, 'redPaint', 0, 0, 0, { seg: 24, tub: 8 });
  k.torus(wheel, 0.39, 0.026, 'brass', 0, 0, 0.018, { seg: 24, tub: 6 });
  for (let i = 0; i < 3; i++) k.box(wheel, 0.77, 0.052, 0.055, 'redPaint', 0, 0, 0, { rz: i * PI / 3 });
  k.cyl(wheel, 0.1, 0.1, 0.16, 'brass', 0, 0, 0.05, { rx: PI / 2, seg: 14 });
  room.refs.wheel = wheel;
  room.refs.hatch = hatch;
  k.addSign(G, { title: 'ORPHEUS-4', sub: 'DIVING BELL // DSV-03', w: 1024, h: 220, bg: '#161107', accent: '#f2b24b', fg: '#f4e6c8', hazard: false, titlePx: 96, subPx: 30, border: true, bar: false, align: 'center' }, 3.1, 0.66, 0.25, 2.98, -3.13);
  k.addSign(G, { title: 'TRUNK 03', sub: 'MANUAL EQUALIZE', w: 512, h: 150, bg: '#0b0f0d', accent: '#e2a33e', border: true, titlePx: 68, subPx: 27, align: 'center', bar: false }, 1.35, 0.4, 0.38, 2.57, -3.11);
  // pressure equalization wheel
  const eqNeedle = new THREE.Group(); eqNeedle.position.set(-0.58, 2.48, -3.09); G.add(eqNeedle);
  k.cyl(eqNeedle, 0.16, 0.16, 0.05, 'brassDark', 0, 0, 0, { rx: PI / 2, seg: 20 });
  k.cyl(eqNeedle, 0.135, 0.135, 0.055, 'metalBlack', 0, 0, 0.02, { rx: PI / 2, seg: 20 });
  const needle = k.box(eqNeedle, 0.018, 0.115, 0.018, 'glowAmber', 0, 0.045, 0.06, { rz: 0.9 });
  room.refs.eqNeedle = eqNeedle;

  // ---------------------------------------------------------------- breaker panel (right wall)
  const panel = new THREE.Group(); panel.position.set(3.08, 1.48, 0.3); G.add(panel);
  k.box(panel, 0.15, 1.3, 2.16, 'metalDark', 0, 0, 0);
  k.box(panel, 0.05, 1.12, 1.94, 'metalMid', -0.075, 0, 0);
  k.box(panel, 0.05, 0.08, 1.85, 'brassDark', -0.1, 0.57, 0);
  k.box(panel, 0.05, 0.08, 1.85, 'brassDark', -0.1, -0.57, 0);
  k.addSign(panel, { title: 'MAIN BUS — 440V', sub: 'THROW ALL THREE BREAKERS', w: 768, h: 180, bg: '#0a0e0d', accent: '#f2b24b', border: true, titlePx: 70, subPx: 28, align: 'center', bar: false, hazard: false }, 1.84, 0.43, -0.1, 0.88, 0, { ry: -PI / 2 });
  k.addSign(panel, { title: 'A', sub: 'LIFE SUPPORT', w: 256, h: 128, bg: '#0b0f0e', accent: '#f2b24b', titlePx: 54, subPx: 20, align: 'center', bar: false, border: true }, 0.3, 0.15, -0.11, 0.66, 0.64, { ry: -PI / 2 });
  k.addSign(panel, { title: 'B', sub: 'COMMS', w: 256, h: 128, bg: '#0b0f0e', accent: '#f2b24b', titlePx: 54, subPx: 20, align: 'center', bar: false, border: true }, 0.3, 0.15, -0.11, 0.66, 0.0, { ry: -PI / 2 });
  k.addSign(panel, { title: 'C', sub: 'TRUNK', w: 256, h: 128, bg: '#0b0f0e', accent: '#f2b24b', titlePx: 54, subPx: 20, align: 'center', bar: false, border: true }, 0.3, 0.15, -0.11, 0.66, -0.64, { ry: -PI / 2 });
  // breaker hero lettering stays above the levers array

  const levers = [], lamps = [];
  const zs = [0.64, 0.0, -0.64];
  zs.forEach((z, i) => {
    k.box(panel, 0.08, 0.56, 0.36, 'metalBlack', -0.11, -0.06, z);
    k.box(panel, 0.035, 0.4, 0.1, 'black', -0.16, -0.06, z);
    const lever = new THREE.Group(); lever.position.set(-0.17, -0.06, z); panel.add(lever);
    k.box(lever, 0.055, 0.46, 0.085, 'brass', -0.06, 0.17, 0);
    k.box(lever, 0.11, 0.11, 0.12, 'brassDark', -0.06, 0.38, 0);
    k.sphere(lever, 0.065, 'brass', -0.105, 0.47, 0, { seg: 10 });
    lever.rotation.z = -0.82;
    const lamp = k.sphere(panel, 0.048, 'glowOff', -0.14, 0.25, z + 0.22, { seg: 10 });
    lamps.push(lamp); levers.push(lever);
  });
  const panelLamp = k.sphere(panel, 0.04, 'glowOff', -0.13, 0.87, 0.86, { seg: 8 });
  room.refs.breakerLevers = levers;
  room.refs.breakerLamps = lamps;
  room.refs.panelLamp = panelLamp;
  room.refs.panel = panel;

  // ---------------------------------------------------------------- umbilical tether (right wall, rear)
  const tether = new THREE.Group(); tether.position.set(3.05, 1.55, -1.45); G.add(tether);
  k.box(tether, 0.08, 0.9, 0.95, 'metalDark', 0.04, 0, 0);
  k.box(tether, 0.04, 0.7, 0.76, 'wallRust', -0.02, 0, 0);
  const clip = k.torus(tether, 0.13, 0.032, 'brass', -0.1, 0.28, 0.05, { ry: PI / 2, seg: 18, tub: 7 });
  k.box(tether, 0.045, 0.16, 0.06, 'brass', -0.1, 0.43, 0.05);
  for (let i = 0; i < 3; i++) {
    k.torus(tether, 0.27 + i * 0.045, 0.036, i === 1 ? 'rubber' : 'orangePaint', -0.13, -0.24 - i * 0.03, -0.02 + i * 0.05, { ry: PI / 2, seg: 20, tub: 7, sx: 0.86, sy: 1.25 });
  }
  const tetherLamp = k.sphere(tether, 0.045, 'glowOff', -0.06, 0.52, -0.32, { seg: 8 });
  k.addSign(G, { title: 'UMBILICAL TETHER', sub: 'CLIP IN BEFORE TRUNK', w: 640, h: 190, bg: '#0b0e0d', accent: '#f2b24b', border: true, titlePx: 64, subPx: 28, align: 'center', bar: false }, 1.45, 0.43, 3.0, 2.38, -1.45, { ry: -PI / 2 });
  room.refs.tetherGroup = tether;
  room.refs.tetherLamp = tetherLamp;

  // ---------------------------------------------------------------- bench (left wall)
  k.box(G, 0.7, 0.11, 2.5, 'metalMid', -2.76, 0.56, 0.45);
  for (const z of [-0.6, 0.45, 1.55]) k.box(G, 0.09, 0.52, 0.09, 'metalDark', -2.62, 0.26, z);
  k.box(G, 0.1, 0.7, 0.1, 'metalDark', -3.02, 0.35, 0.1);
  room.collider(-3.12, -0.82, -2.38, 1.74);
  // bench clutter
  k.box(G, 0.32, 0.2, 0.5, 'redPaint', -2.7, 0.72, 0.9, { ry: 0.12 });
  k.box(G, 0.05, 0.06, 0.36, 'metal', -2.55, 0.83, 0.9, { ry: 0.12 });
  const hardhat = k.sphere(G, 0.16, 'yellowPaint', -2.68, 0.74, -0.2, { theta: PI / 2, sy: 0.85, seg: 12 });
  k.cyl(G, 0.215, 0.215, 0.025, 'yellowPaint', -2.68, 0.71, -0.2, { seg: 16 });
  k.plane(G, 0.34, 0.46, 'paper', -2.72, 0.62, 0.15, { rx: -PI / 2, ry: 0.15, rz: 0.1 });
  k.plane(G, 0.3, 0.4, 'paper', -2.82, 0.62, 0.3, { rx: -PI / 2, ry: -0.2, rz: -0.08 });
  k.cyl(G, 0.052, 0.042, 0.1, 'whitePaint', -2.62, 0.67, 0.56, { seg: 10 });
  k.torus(G, 0.04, 0.012, 'whitePaint', -2.57, 0.67, 0.56, { seg: 10, tub: 5 });
  k.addSign(G, { title: 'GRAVEYARD SHIFT', sub: '03:17 // NORTH ATLANTIC', w: 768, h: 190, bg: '#141007', accent: '#f2b24b', border: true, titlePx: 74, subPx: 29, align: 'center', bar: false }, 1.9, 0.47, -3.13, 2.25, 0.45, { ry: PI / 2 });
  // clipboard hanging near bench
  k.box(G, 0.03, 0.44, 0.34, 'brassDark', -3.12, 1.55, 1.82, { rx: 0.05 });
  k.plane(G, 0.28, 0.38, 'paper', -3.09, 1.55, 1.82, { ry: PI / 2 });

  // ---------------------------------------------------------------- south wall dressing
  k.addSign(G, { title: 'BELL 03', sub: 'O2 MIX — HELIOX 80/20', w: 640, h: 200, bg: '#121008', accent: '#f2b24b', border: true, titlePx: 78, subPx: 28, align: 'center', bar: false }, 1.7, 0.53, -1.28, 2.25, 3.12, { ry: PI });
  // emergency air bottles
  for (const x of [1.5, 1.86]) {
    k.cyl(G, 0.12, 0.12, 0.95, 'orangePaint', x, 1.1, 3.0, { seg: 12 });
    k.sphere(G, 0.12, 'orangePaint', x, 1.58, 3.0, { theta: PI / 2, seg: 12 });
    k.cyl(G, 0.05, 0.05, 0.12, 'brass', x, 1.7, 3.0, { seg: 8 });
    k.box(G, 0.06, 0.78, 0.35, 'metalDark', x, 1.05, 3.09);
  }
  k.box(G, 0.62, 0.06, 0.12, 'metalDark', 1.68, 1.32, 2.94);
  k.box(G, 0.62, 0.06, 0.12, 'metalDark', 1.68, 0.82, 2.94);

  // ceiling caged lamp
  const lampG = new THREE.Group(); lampG.position.set(0, 3.1, 0.4); G.add(lampG);
  k.cyl(lampG, 0.3, 0.42, 0.2, 'metalDark', 0, 0.08, 0, { seg: 16 });
  k.cyl(lampG, 0.31, 0.31, 0.035, 'glowAmber', 0, -0.03, 0, { seg: 16 });
  k.torus(lampG, 0.28, 0.018, 'metalDark', 0, -0.11, 0, { rx: PI / 2, seg: 16, tub: 5 });
  k.torus(lampG, 0.21, 0.018, 'metalDark', 0, -0.11, 0, { rx: PI / 2, seg: 16, tub: 5 });
  k.box(lampG, 0.03, 0.12, 0.72, 'metalDark', 0, -0.05, 0);
  const mainLight = new THREE.PointLight(0xffb057, 36, 9.5, 1.7);
  mainLight.position.set(0, 2.78, 0.35);
  room.addLight(mainLight, { mode: 'flicker' });
  room.refs.mainLight = mainLight;
  const fill = new THREE.PointLight(0xff8f3a, 5.5, 4.2, 2);
  fill.position.set(-1.5, 2.0, -1.5); G.add(fill);

  k.addDust(G, { bounds: { x1: -3, x2: 3, y1: 0.2, y2: 3.2, z1: -3, z2: 3 }, count: 46, color: 0xffd7a0, size: 0.028, opacity: 0.28 });

  // ---------------------------------------------------------------- interactions
  const breakerZ = [0.94, 0.3, -0.34];
  zs.forEach((z, i) => {
    room.interact({
      id: 'breaker-' + i, pos: new THREE.Vector3(2.7, 1.5, z), radius: 1.75, dot: 0.18, priority: 2,
      enabled: () => g.shiftId === 1,
      prompt: () => (g.shiftId === 1 && !s.breakers.includes(i) ? `Throw breaker ${'ABC'[i]}` : null),
      onPress: () => g.pullBreaker(i, room),
    });
  });
  room.interact({
    id: 'tether', pos: new THREE.Vector3(2.66, 1.58, -1.45), radius: 1.85, dot: 0.18, priority: 3,
    enabled: () => g.shiftId === 1,
    prompt: () => (g.shiftId === 1 && s.breakers.length >= 3 && !s.tether ? 'Clip into the umbilical tether' : null),
    onPress: () => g.clipTether(room),
  });
  room.interact({
    id: 'trunk-wheel', pos: new THREE.Vector3(0.38, 1.46, -2.72), radius: 2.25, dot: 0.1, priority: 4,
    enabled: () => g.shiftId === 1,
    prompt: () => (g.shiftId === 1 && s.breakers.length >= 3 && s.tether && !s.wheelStarted ? 'Turn the manual wheel — equalize the trunk' : null),
    onPress: () => g.turnBellWheel(room),
  });

  // close the hatch once the sequence starts
  room.refs.closeTrunk = () => {
    room.refs.hatch.position.z = -3.12;
  };

  return room;
}
