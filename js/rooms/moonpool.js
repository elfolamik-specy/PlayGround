// DEADWEIGHT — Room: Moon Pool (hub / decompression level).
import * as THREE from 'three';
import { Room } from '../room.js';
import { makeWaterMaterial, Plume } from '../fx.js';
import { createSuit } from '../kit.js';

const PI = Math.PI;

export function buildMoonpool(g) {
  const k = g.kit, s = g.shiftState, sh = g.shiftId;
  const basePower = sh === 2 ? (s.powerOn ? (s.fuseFitted ? 1 : 0.68) : 0.44) : sh === 1 ? 0.8 : 0.96;
  const room = new Room(g, 'moonpool', {
    x1: -11.8, x2: 11.8, z1: -10.8, z2: 10.8, title: 'MOON POOL', fadeTitle: 'MOON POOL // DECOMPRESSION LEVEL',
    baseBrightness: 0.52, power: basePower, fogColor: 0x041012, fogDensity: 0.019, background: 0x020607,
    ambientColor: 0x7fb3ae, ambientIntensity: 0.32, depth: 920, surface: 'metal',
  });
  const G = room.group;
  room.defaultSpawn = { x: 0, z: 8.5, yaw: 0 };
  room.spawns.fromBallast = { x: -5.2, z: -9.3, yaw: PI };
  room.spawns.fromLiving = { x: -10.5, z: 4.8, yaw: -PI / 2 };
  room.spawns.fromTurbine = { x: 10.5, z: 4.2, yaw: PI / 2 };
  room.spawns.fromTrench = { x: -5.5, z: 9.2, yaw: 0 };

  // ---------------------------------------------------------------- shell
  const W = 24, D = 22, H = 7.5;
  k.box(G, W + 0.5, 0.3, 9.5, k.mat('floorSteel', 5, 2), 0, -0.15, 6.3);
  k.box(G, W + 0.5, 0.3, 6.2, k.mat('floorSteel', 5, 1.3), 0, -0.15, -7.9);
  k.box(G, 8.8, 0.3, 6.4, k.mat('floorSteel', 2, 1.4), -7.6, -0.15, -1.6);
  k.box(G, 8.8, 0.3, 6.4, k.mat('floorSteel', 2, 1.4), 7.6, -0.15, -1.6);
  k.plane(G, W + 0.4, D + 0.4, k.mat('ceiling', 6, 6), 0, H - 0.02, 0, { rx: PI / 2 });
  k.box(G, W + 0.6, H, 0.2, k.mat('wallTeal', 6, 2), 0, H / 2, -D / 2 - 0.1);
  k.box(G, W + 0.6, H, 0.2, k.mat('wallTeal', 6, 2), 0, H / 2, D / 2 + 0.1);
  k.box(G, 0.2, H, D + 0.6, k.mat('wallTeal', 6, 2), -W / 2 - 0.1, H / 2, 0);
  k.box(G, 0.2, H, D + 0.6, k.mat('wallTeal', 6, 2), W / 2 + 0.1, H / 2, 0);
  // wainscot bands
  k.box(G, W, 1.15, 0.1, k.mat('wallDark', 5, 0.5), 0, 0.58, -10.96);
  k.box(G, W, 1.15, 0.1, k.mat('wallDark', 5, 0.5), 0, 0.58, 10.96);
  k.box(G, 0.1, 1.15, D, k.mat('wallDark', 5, 0.5), -11.96, 0.58, 0);
  k.box(G, 0.1, 1.15, D, k.mat('wallDark', 5, 0.5), 11.96, 0.58, 0);
  // structural pilasters
  for (const [x, z] of [[-9.4, -10.84], [8.6, -10.84], [-9.4, 10.84], [1.8, 10.84], [9.8, 10.84], [-11.84, -8.6], [-11.84, 8.8], [11.84, -8.6], [11.84, 8.8]]) {
    k.box(G, x === 11.84 || x === -11.84 ? 0.34 : 0.5, H, x === 11.84 || x === -11.84 ? 0.5 : 0.34, 'metalDark', x, H / 2, z);
  }
  // ceiling beams, pipes & crane runway
  for (const z of [-8.2, -3.4, 1.2, 5.8, 9.6]) k.box(G, W, 0.46, 0.3, 'metalDark', 0, H - 0.36, z);
  for (const x of [-8.2, -2.7, 3.0, 8.4]) k.box(G, 0.26, 0.38, D, 'metalDark', x, H - 0.34, 0);
  k.pipe(G, -10.7, 6.2, -10.9, -10.7, 6.2, 10.9, 0.2, 'pipeGreen', { flanges: true, flangeGap: 3.2 });
  k.pipe(G, -10.1, 6.62, -10.9, -10.1, 6.62, 10.9, 0.085, 'copper', { flanges: true, flangeGap: 4 });
  k.pipe(G, 10.7, 6.35, -10.9, 10.7, 6.35, 10.9, 0.17, 'pipeRust', { flanges: true, flangeGap: 3.6, flangeMat: 'rust' });
  k.pipe(G, 10.15, 6.72, 10.5, 10.15, 6.72, -10.5, 0.07, 'pipeGreen');
  k.pipe(G, -10.95, 5.1, -3.0, -10.95, 5.1, -10.9, 0.11, 'pipeTeal', { flanges: true, flangeGap: 2.4 });
  k.pipe(G, -10.95, 1.3, -3.0, -6.55, 1.3, -2.7, 0.2, 'pipeGreen', { flanges: true, flangeGap: 2.2 });
  k.pipe(G, -6.9, 1.3, -2.7, -6.7, 1.3, -2.7, 0.14, 'pipeGreen');

  // overhead gantry crane
  k.box(G, 23.4, 0.5, 0.55, 'yellowPaint', 0, 5.92, -5.0);
  k.box(G, 0.7, 0.85, 0.75, 'metalDark', -11.35, 5.75, -5.0);
  k.box(G, 0.7, 0.85, 0.75, 'metalDark', 11.35, 5.75, -5.0);
  const trolley = new THREE.Group(); trolley.position.set(1.8, 0, -5.0); G.add(trolley);
  k.box(trolley, 1.35, 0.42, 1.15, 'orangePaint', 0, 5.5, 0);
  k.box(trolley, 0.6, 0.32, 0.72, 'metalDark', 0.35, 5.82, 0);
  k.cyl(trolley, 0.035, 0.035, 3.0, 'metal', 0, 3.82, 0, { seg: 6 });
  k.cyl(trolley, 0.05, 0.05, 0.38, 'yellowPaint', 0, 5.25, 0.15, { rx: PI / 2, seg: 10 });
  k.box(trolley, 0.36, 0.36, 0.3, 'yellowPaint', 0, 2.32, 0);
  k.torus(trolley, 0.17, 0.05, 'metal', 0, 2.0, 0, { seg: 16, tub: 6 });
  for (let i = 0; i < 4; i++) k.torus(trolley, 0.09, 0.022, 'metalMid', 0, 2.65 + i * 0.25, 0, { rx: PI / 2, seg: 10, tub: 4 });
  k.addSign(trolley, { title: 'GANTRY 02 // SWL 12T', sub: 'KEEP CLEAR OF MOON POOL', w: 640, h: 130, bg: '#b88826', accent: '#141a19', fg: '#121615', subColor: '#121615', border: true, titlePx: 58, subPx: 23, align: 'center', bar: false }, 2.2, 0.44, 0, 5.92, 0.31);

  // ---------------------------------------------------------------- moon pool
  const PX = 0, PZ = -1.6, PW = 6.4, PD = 6.4, poolY = -2.35;
  // shaft walls
  k.box(G, 0.14, 2.5, PD + 0.2, k.mat('wallDark', 2, 1), PX - PW / 2 - 0.07, -1.18, PZ);
  k.box(G, 0.14, 2.5, PD + 0.2, k.mat('wallDark', 2, 1), PX + PW / 2 + 0.07, -1.18, PZ);
  k.box(G, PW + 0.2, 2.5, 0.14, k.mat('wallDark', 2, 1), PX, -1.18, PZ - PD / 2 - 0.07);
  k.box(G, PW + 0.2, 2.5, 0.14, k.mat('wallDark', 2, 1), PX, -1.18, PZ + PD / 2 + 0.07);
  k.plane(G, PW, PD, new THREE.MeshBasicMaterial({ color: 0x0d5057 }), PX, poolY, PZ, { rx: -PI / 2 });
  const waterMat = makeWaterMaterial({ deep: 0x021519, shallow: 0x39a6a0, opacity: 0.9, wave: 1.15, foam: 0.9 });
  k.plane(G, PW, PD, waterMat, PX, -0.5, PZ, { rx: -PI / 2 });
  room.tickers.push((dt, t) => { waterMat.uniforms.uTime.value = t; });
  // rim + railings
  k.box(G, PW + 1.2, 0.045, 0.36, k.mat('hazard', 4, 0.25), PX, 0.024, PZ + PD / 2 + 0.2);
  k.box(G, PW + 1.2, 0.045, 0.36, k.mat('hazard', 4, 0.25), PX, 0.024, PZ - PD / 2 - 0.2);
  k.box(G, 0.36, 0.045, PD + 0.1, k.mat('hazard', 0.25, 4), PX - PW / 2 - 0.2, 0.024, PZ);
  k.box(G, 0.36, 0.045, PD + 0.1, k.mat('hazard', 0.25, 4), PX + PW / 2 + 0.2, 0.024, PZ);
  const railMat = 'yellowPaint';
  const railPosts = [];
  for (const x of [-3.42, -1.15, 1.15, 3.42]) { railPosts.push([x, PZ - PD / 2 - 0.24], [x, PZ + PD / 2 + 0.24]); }
  railPosts.push([-3.42, PZ], [3.42, PZ]);
  railPosts.forEach(([x, z]) => { k.cyl(G, 0.045, 0.05, 1.1, railMat, x, 0.55, z, { seg: 8 }); k.sphere(G, 0.065, railMat, x, 1.11, z, { seg: 8 }); });
  for (const y of [1.05, 0.58]) {
    k.pipe(G, -3.42, y, PZ - PD / 2 - 0.24, 3.42, y, PZ - PD / 2 - 0.24, 0.04, railMat, { seg: 8 });
    k.pipe(G, -3.42, y, PZ + PD / 2 + 0.24, 3.42, y, PZ + PD / 2 + 0.24, 0.04, railMat, { seg: 8 });
    k.pipe(G, -3.42, y, PZ - PD / 2 - 0.24, -3.42, y, PZ + PD / 2 + 0.24, 0.04, railMat, { seg: 8 });
    k.pipe(G, 3.42, y, PZ - PD / 2 - 0.24, 3.42, y, PZ + PD / 2 + 0.24, 0.04, railMat, { seg: 8 });
  }
  room.collider(PX - 3.55, PZ - 3.55, PX + 3.55, PZ + 3.55);
  // pool ladder
  for (const x of [-1.35, -0.78]) k.pipe(G, x, 1.0, PZ + PD / 2 + 0.34, x, -0.6, PZ + PD / 2 + 0.1, 0.032, 'brass', { seg: 8 });
  for (const y of [0.8, 0.4, 0.0, -0.4]) k.pipe(G, -1.35, y, PZ + PD / 2 + 0.28 - (0.8 - y) * 0.14, -0.78, y, PZ + PD / 2 + 0.28 - (0.8 - y) * 0.14, 0.025, 'brass', { seg: 8 });
  // danger sign on a little stand
  k.cyl(G, 0.028, 0.028, 1.45, 'metalDark', 4.4, 0.72, 2.2, { seg: 8 });
  k.box(G, 0.72, 0.92, 0.05, 'metalDark', 4.4, 1.09, 2.18);
  k.addSign(G, { title: 'DANGER', sub: 'OPEN MOON POOL', foot: 'NO SWIMMING // 920 FT', w: 384, h: 460, bg: '#c28f2d', accent: '#121615', fg: '#111514', subColor: '#111514', footColor: '#1a1b17', hazard: true, titlePx: 92, subPx: 31, align: 'center', bar: false }, 0.68, 0.87, 4.4, 1.09, 2.21);
  // puddles
  for (const [x, z, r] of [[2.0, 3.1, 0.9], [-4.2, 2.5, 0.65], [5.9, -0.2, 0.7]]) k.cyl(G, r, r, 0.008, 'glassDark', x, 0.012, z, { seg: 18, sx: 1.5, sz: 0.8 });
  // pool glow
  const poolLight = new THREE.PointLight(0x4bd6ca, 30, 17, 1.55);
  poolLight.position.set(0, 0.75, PZ); poolLight.userData.pool = true;
  room.addLight(poolLight, { mode: 'slow', emergency: true });

  // ---------------------------------------------------------------- portals
  const portal = (id, opts) => {
    const dest = opts.dest;
    room.addPortal({
      id, ...opts, dest,
      active: () => g.portalActive(dest),
      label: () => g.portalLabel(dest),
      lockedMsg: () => g.portalLockedMsg(dest),
    });
  };
  portal('living', { x: -11.82, z: 4.8, ry: PI / 2, title: 'SECTOR A', sub: 'LIVING QUARTERS', dest: 'living' });
  portal('ballast', { x: -5.2, z: -10.82, ry: 0, title: 'SECTOR B', sub: 'BALLAST CONTROL', dest: 'ballast' });
  portal('turbine', { x: 11.82, z: 4.2, ry: -PI / 2, title: 'SECTOR C', sub: 'TURBINE CORE', dest: 'turbine' });
  portal('bell', { x: 5.8, z: 10.82, ry: PI, title: 'BELL 03', sub: 'DECOMPRESSION', dest: 'bell' });
  portal('trench', { x: -5.5, z: 10.82, ry: PI, title: 'OUTER LOCK', sub: 'SEABED ACCESS', dest: 'trench' });

  // ---------------------------------------------------------------- wall signage
  k.addSign(G, { title: 'MOON POOL', sub: 'ORPHEUS-4 // DECOMPRESSION LEVEL // 920 FT', w: 1024, h: 240, bg: '#0a1415', accent: '#f2b24b', fg: '#e9dfc9', hazard: true, titlePx: 120, subPx: 32, border: true, bar: false, align: 'center' }, 9.6, 2.25, 3.0, 5.35, -10.9);
  k.addSign(G, { title: 'NOTICE', sub: 'BULKHEADS SEAL AUTOMATICALLY ON PRESSURE LOSS', foot: 'ORPHEUS-4 OPERATING PROCEDURE 12-C', w: 640, h: 250, bg: '#101817', accent: '#f2b24b', border: true, titlePx: 62, subPx: 27, footPx: 21 }, 3.0, 1.17, 9.25, 4.9, -10.9);
  k.addSign(G, { title: 'SECTOR A', sub: 'LIVING QUARTERS // GALLEY // BUNKS', w: 640, h: 170, bg: '#0b1415', accent: '#7fd7d0', border: true, titlePx: 70, subPx: 25, bar: false, align: 'center' }, 3.0, 0.8, -11.9, 4.72, 4.8, { ry: PI / 2 });
  k.addSign(G, { title: 'SECTOR C', sub: 'TURBINE CORE // HEARING PROTECTION REQUIRED', w: 640, h: 170, bg: '#0b1415', accent: '#ff9a4d', border: true, titlePx: 70, subPx: 25, bar: false, align: 'center' }, 3.0, 0.8, 11.9, 4.72, 4.2, { ry: -PI / 2 });
  k.addSign(G, { title: 'BELL 03', sub: 'DECOMPRESSION CHAMBER', w: 512, h: 170, bg: '#0b1415', accent: '#f2b24b', border: true, titlePx: 72, subPx: 25, bar: false, align: 'center' }, 2.2, 0.73, 5.8, 4.72, 10.9, { ry: PI });
  k.addSign(G, { title: 'OUTER LOCK', sub: 'SEABED ACCESS — SHIFT 05 ONLY', w: 512, h: 170, bg: '#1a1308', accent: '#ff7f3a', border: true, titlePx: 68, subPx: 25, bar: false, align: 'center' }, 2.2, 0.73, -5.5, 4.72, 10.9, { ry: PI });

  // ---------------------------------------------------------------- junction pipe, weld seam
  const seam = new THREE.Group(); seam.position.set(-8.55, 1.3, -2.7); G.add(seam);
  k.cyl(seam, 0.29, 0.29, 0.34, 'metalDark', 0, 0, 0, { rz: PI / 2, seg: 14 });
  k.cyl(seam, 0.315, 0.315, 0.075, 'rust', -0.2, 0, 0, { rz: PI / 2, seg: 14 });
  k.cyl(seam, 0.315, 0.315, 0.075, 'rust', 0.2, 0, 0, { rz: PI / 2, seg: 14 });
  const seamRing = k.torus(seam, 0.295, 0.032, 'rust', 0, 0, 0, { ry: PI / 2, seg: 20, tub: 7 });
  room.refs.seamRing = seamRing;
  // support bracket
  k.box(G, 0.16, 1.9, 0.16, 'metalDark', -8.55, 0.95, -2.7);
  room.refs.seamPos = new THREE.Vector3(-8.55, 1.3, -2.7);
  const seamPlume = new Plume({ count: 24, radius: 0.1, spread: 0.55, height: 2.1, color: 0xd9f3ff, size: 0.19, opacity: 0.5, speed: 0.75, drift: [0.15, 0.15, 0] });
  seamPlume.points.position.set(-8.32, 1.32, -2.62); G.add(seamPlume.points); room.animated.push(seamPlume);
  const seamLight = new THREE.PointLight(0x9fd7ff, 4.5, 5, 1.8); seamLight.position.set(-8.3, 1.5, -2.4); G.add(seamLight);
  const weldLight = new THREE.PointLight(0xc6e9ff, 0, 13, 1.55); weldLight.position.set(-8.25, 1.45, -2.45); G.add(weldLight);
  room.refs.seamPlume = seamPlume; room.refs.seamLight = seamLight; room.refs.weldLight = weldLight; room.refs.weldPower = 0;
  room.tickers.push(() => {
    weldLight.intensity = (room.refs.weldPower || 0) * (0.72 + Math.random() * 0.34);
  });
  k.addSign(G, { title: 'JUNCTION 04', sub: 'HIGH PRESSURE COOLANT // WELD LEAK', w: 640, h: 200, bg: '#1b1408', accent: '#ffb54a', fg: '#f1e4c8', border: true, titlePx: 68, subPx: 25 }, 2.2, 0.69, -11.88, 2.35, -2.7, { ry: PI / 2 });
  // warning beacon near seam
  const warnLamp = k.cyl(G, 0.08, 0.1, 0.14, 'glowOrange', -8.55, 2.32, -2.7, { seg: 12 });
  k.cyl(G, 0.11, 0.11, 0.05, 'metalDark', -8.55, 2.23, -2.7, { seg: 12 });
  room.refs.warnLamp = warnLamp;

  // ---------------------------------------------------------------- junction breaker box (shift 2)
  const pillar = new THREE.Group(); pillar.position.set(-8.35, 0, -7.1); G.add(pillar);
  k.box(pillar, 0.55, H, 0.55, k.mat('wallDark', 0.6, 2), 0, H / 2, 0);
  k.box(pillar, 0.62, 0.28, 0.62, 'metalDark', 0, 0.14, 0);
  room.collider(-8.75, -7.5, -7.95, -6.7);
  k.box(pillar, 0.26, 1.18, 1.0, 'metalDark', 0.3, 1.42, 0);
  k.box(pillar, 0.06, 1.02, 0.86, 'metalMid', 0.44, 1.42, 0);
  k.addSign(pillar, { title: 'JUNCTION 04', sub: 'MOON POOL POWER', w: 512, h: 165, bg: '#0b1212', accent: '#f2b24b', border: true, titlePx: 64, subPx: 26, bar: false, align: 'center' }, 1.35, 0.45, 0.28, 2.25, 0, { ry: PI / 2 });
  const jLever = new THREE.Group(); jLever.position.set(0.48, 1.36, 0.22); pillar.add(jLever);
  k.box(jLever, 0.06, 0.46, 0.1, 'brass', 0.04, 0.18, 0);
  k.sphere(jLever, 0.07, 'brass', 0.08, 0.42, 0, { seg: 10 });
  jLever.rotation.z = -0.78;
  k.box(pillar, 0.05, 0.58, 0.34, 'metalBlack', 0.46, 1.38, 0.22);
  const jLamp = k.sphere(pillar, 0.055, sh === 2 ? (s.fuseFitted ? 'glowGreen' : s.powerOn ? 'glowAmber' : 'glowRed') : 'glowOff', 0.49, 1.82, -0.24, { seg: 10 });
  const jLamp2 = k.sphere(pillar, 0.04, sh === 2 && s.powerOn ? 'glowGreen' : sh === 2 ? 'glowRed' : 'glowOff', 0.49, 1.0, -0.24, { seg: 8 });
  k.box(pillar, 0.05, 0.3, 0.84, 'metalDark', 0.48, 0.88, 0);
  room.refs.junctionLever = jLever;
  room.refs.junctionLamp = jLamp;
  room.refs.junctionLamp2 = jLamp2;

  // ---------------------------------------------------------------- empty hard-suit in the corner
  const empty = createSuit(k, { withCore: false, pose: 'slump', suitNumber: '04' });
  empty.root.position.set(-10.35, 0, -8.85); empty.root.rotation.y = 0.95; G.add(empty.root);
  room.refs.emptySuit = empty.root;
  k.box(G, 1.5, 0.08, 0.12, 'brassDark', -10.5, 1.78, -9.35);
  k.addSign(G, { title: 'SUIT 04', sub: 'RETURN TO LOCKER', w: 512, h: 150, bg: '#0c1211', accent: '#c7a355', border: true, titlePx: 66, subPx: 25, bar: false, align: 'center' }, 1.25, 0.37, -11.88, 2.4, -8.85, { ry: PI / 2 });
  room.collider(-11.3, -9.8, -9.55, -7.95);

  // ---------------------------------------------------------------- clutter & props
  const crates = new THREE.Group(); G.add(crates);
  const crate = (x, y, z, w, h, d, mat, ry = 0) => { k.box(crates, w, h, d, mat, x, y, z, { ry }); k.box(crates, w + 0.05, 0.07, d + 0.05, 'metalDark', x, y + h / 2 - 0.08, z, { ry }); k.box(crates, w + 0.05, 0.07, d + 0.05, 'metalDark', x, y - h / 2 + 0.08, z, { ry }); };
  crate(8.8, 0.52, 6.9, 1.08, 1.04, 1.08, k.mat('wallRust', 0.5, 0.5), 0.12); crate(8.72, 1.32, 6.86, 0.8, 0.56, 0.8, 'greenPaint', -0.18);
  room.collider(8.05, 6.15, 9.55, 7.65);
  crate(9.55, 0.56, -8.55, 1.25, 1.12, 1.15, 'metalMid', -0.08); crate(9.5, 1.44, -8.55, 0.9, 0.62, 0.9, 'tealPaint', 0.1);
  room.collider(8.7, -9.35, 10.4, -7.75);
  crate(-3.9, 0.38, 7.6, 0.75, 0.76, 0.8, 'greenPaint', 0.25);
  room.collider(-4.4, 7.1, -3.4, 8.1);
  // barrels by outer lock wall
  for (const [x, z, m] of [[-9.9, 9.2, 'pipeTeal'], [-10.65, 9.25, 'orangePaint'], [-10.2, 9.85, 'pipeRust']]) {
    k.cyl(G, 0.33, 0.33, 1.0, m, x, 0.5, z, { seg: 14 });
    k.torus(G, 0.335, 0.025, 'metalDark', x, 0.22, z, { rx: PI / 2, seg: 14, tub: 5 });
    k.torus(G, 0.335, 0.025, 'metalDark', x, 0.78, z, { rx: PI / 2, seg: 14, tub: 5 });
  }
  room.collider(-11.05, 8.75, -9.45, 10.25);
  // welding cart by the seam
  k.box(G, 0.65, 0.72, 0.85, 'redPaint', -10.9, 0.48, 0.1);
  k.box(G, 0.72, 0.09, 0.92, 'metalDark', -10.9, 0.88, 0.1);
  k.cyl(G, 0.11, 0.11, 1.0, 'tealPaint', -10.92, 1.38, -0.05, { rz: 0.06, seg: 12 });
  k.torus(G, 0.09, 0.028, 'brass', -10.86, 1.9, -0.05, { rx: PI / 2, seg: 12, tub: 5 });
  k.cyl(G, 0.02, 0.02, 0.6, 'rubber', -10.55, 1.15, 0.28, { rz: -0.7, seg: 6 });
  room.collider(-11.55, -0.5, -10.3, 0.7);
  k.addSign(G, { title: 'WELD BAY', sub: 'ARC 200 // EPOXY TAPE IN DRAWER', w: 512, h: 155, bg: '#141008', accent: '#f2b24b', border: true, titlePx: 68, subPx: 25, bar: false, align: 'center' }, 1.3, 0.4, -11.88, 2.1, 0.1, { ry: PI / 2 });

  // cable coils & floor details
  for (let i = 0; i < 3; i++) k.torus(G, 0.35 - i * 0.04, 0.032, 'rubber', 6.4, 0.04 + i * 0.06, 8.5, { rx: PI / 2, seg: 18, tub: 6 });
  k.tube(G, [[-7.3, 0.04, 4.1], [-6.8, 0.04, 3.2], [-5.7, 0.04, 2.7], [-4.6, 0.04, 2.9], [-4.0, 0.04, 3.8]], 0.035, 'rubber', { seg: 30 });

  // ---------------------------------------------------------------- hanging work lights
  const fixtures = [];
  function hangingLamp(x, z, colorMat, color, intensity, mode) {
    k.cyl(G, 0.025, 0.025, 1.0, 'metalDark', x, 6.6, z, { seg: 6 });
    k.cyl(G, 0.36, 0.22, 0.28, 'metalDark', x, 6.02, z, { seg: 14 });
    k.cyl(G, 0.3, 0.3, 0.035, colorMat, x, 5.86, z, { seg: 14 });
    k.glowSprite(G, color, 1.5, x, 5.82, z, 0.35);
    const L = new THREE.PointLight(color, intensity, 24, 1.65); L.position.set(x, 5.55, z);
    room.addLight(L, { mode });
    fixtures.push(L);
  }
  hangingLamp(-5.8, -3.2, 'glowWhite', 0xb9d9cf, 44, 'flicker');
  hangingLamp(6.3, -3.8, 'glowWarm', 0xffc281, 36, 'flicker');
  hangingLamp(0.3, 7.6, 'glowWhite', 0xa9cfc8, 28, 'steady');
  // warm work lamp over the seam
  k.pipe(G, -7.3, 0.02, -1.0, -7.3, 2.05, -1.0, 0.035, 'metalDark', { seg: 6 });
  k.cyl(G, 0.05, 0.09, 0.22, 'metalDark', -7.3, 2.1, -1.0, { seg: 10 });
  k.sphere(G, 0.085, 'glowAmber', -7.3, 2.0, -1.0, { seg: 10 });
  const workLamp = new THREE.PointLight(0xffad5e, 13, 8, 1.75); workLamp.position.set(-7.3, 1.95, -1.0); room.addLight(workLamp, { mode: 'flicker' });

  k.addDust(G, { bounds: { x1: -11.5, x2: 11.5, y1: 0.3, y2: 7, z1: -10.5, z2: 10.5 }, count: 110, color: 0x9fd6d0, size: 0.04, opacity: 0.26 });

  // ---------------------------------------------------------------- interactions
  room.interact({
    id: 'weld-seam', pos: new THREE.Vector3(-8.35, 1.32, -2.55), radius: 3.15, dot: 0.35, priority: 3, kind: 'weld',
    enabled: () => sh === 1,
    prompt: () => {
      if (sh !== 1 || s.seamWeld >= 1) return null;
      return g.toolId === 1 ? 'Hold LMB — weld the leaking seam' : 'Equip ARC WELDER [2] to seal the seam';
    },
    onPress: () => { if (sh === 1 && s.seamWeld < 1 && g.toolId !== 1) g.flashToolHint('Arc Welder is in chest slot 2 — look down at your rig or press [2]'); },
  });
  room.interact({
    id: 'mp-breaker', pos: new THREE.Vector3(-7.68, 1.45, -7.1), radius: 2.0, dot: 0.15, priority: 2,
    enabled: () => sh === 2,
    prompt: () => {
      if (sh !== 2) return null;
      if (!s.powerOn) return 'Reset the Moon Pool junction breaker';
      if (s.fuseTaken && !s.fuseFitted) return 'Fit the ceramic bus fuse into junction 04';
      return null;
    },
    onPress: () => {
      if (sh !== 2) return;
      if (!s.powerOn) g.restoreMoonpoolPower(room);
      else if (s.fuseTaken && !s.fuseFitted) g.fitFuse(room);
    },
  });

  // ---------------------------------------------------------------- shift-specific bent placements
  if (sh === 2) room.bentSpawns.push({ x: 8.15, z: -7.25, yaw: 0.5, state: 'DORMANT', pose: 'slump', tag: 'mp-dormant' });
  if (sh === 1) room.refs.scareBentPos = new THREE.Vector3(3.7, 0, -3.3);

  // sync visuals with state on fresh build
  if (sh === 1) {
    if (s.seamWeld >= 1) {
      seamPlume.points.visible = false; seamLight.intensity = 0; seamRing.material = k.mat('glowOrange'); warnLamp.material = k.mat('glowGreen');
    }
  }
  if (sh === 2 && s.powerOn) { jLever.rotation.z = 0.72; }
  if (sh === 2) room.refs.jLever = jLever;

  return room;
}
