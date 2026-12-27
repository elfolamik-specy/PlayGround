// DEADWEIGHT — Room: Outer Lock & Seabed (Shift 5, escape / containment).
import * as THREE from 'three';
import { Room } from '../room.js';
import { Plume, makeDust } from '../fx.js';

const PI = Math.PI;

function rock(k, parent, x, y, z, r, mat = 'rock', o = {}) {
  return k.ico(parent, r, mat, x, y, z, {
    detail: o.detail ?? 1, sx: o.sx ?? 1.25, sy: o.sy ?? 0.85, sz: o.sz ?? 1.15,
    rx: o.rx ?? 0, ry: o.ry ?? (x * 0.37 + z * 0.21), rz: o.rz ?? 0,
  });
}

export function buildTrench(g) {
  const k = g.kit, s = g.shiftState, sh = g.shiftId;
  const room = new Room(g, 'trench', {
    x1: -9.2, x2: 9.2, z1: -23.5, z2: 12.0, title: 'OUTER LOCK', fadeTitle: 'OUTER LOCK // SEABED — 920 FT',
    baseBrightness: 0.24, power: 0.86,
    fogColor: 0x031014, fogDensity: 0.034, background: 0x02080a,
    ambientColor: 0x5f9fa8, ambientIntensity: 0.42,
    hemiSky: 0x2d6b76, hemiGround: 0x020709, hemiIntensity: 0.4,
    depth: 920, surface: 'sand',
  });
  const G = room.group;
  room.defaultSpawn = { x: 0, z: 10.3, yaw: 0 };
  room.tetherAnchor = { x: 0, z: 10.2 };
  room.tetherMax = 33.5;

  // ================================================================ outer lock chamber
  k.box(G, 8.4, 0.3, 5.8, k.mat('floorSteel', 2.2, 1.6), 0, -0.15, 9.25);
  k.plane(G, 8.4, 5.8, k.mat('ceiling', 2.4, 1.8), 0, 3.62, 9.25, { rx: PI / 2 });
  k.box(G, 0.26, 3.7, 5.8, k.mat('wallTeal', 1.8, 1.2), -4.07, 1.82, 9.25);
  k.box(G, 0.26, 3.7, 5.8, k.mat('wallTeal', 1.8, 1.2), 4.07, 1.82, 9.25);
  k.box(G, 8.4, 3.7, 0.26, k.mat('wallDark', 2.2, 1.2), 0, 1.82, 12.12);
  // ceiling ribs / conduits
  for (const z of [7.2, 8.7, 10.2, 11.4]) k.box(G, 8.2, 0.16, 0.22, 'metalDark', 0, 3.42, z);
  k.pipe(G, -3.72, 3.25, 6.7, -3.72, 3.25, 11.9, 0.1, 'copper', { flanges: true, flangeGap: 1.6 });
  k.pipe(G, 3.72, 3.2, 6.7, 3.72, 3.2, 11.9, 0.12, 'pipeRust', { flanges: true, flangeGap: 1.8 });
  // interior wainscot + hazard edge
  for (const x of [-3.92, 3.92]) {
    k.box(G, 0.08, 0.95, 5.2, k.mat('wallDark', 2, 0.4), x, 0.48, 9.3);
    k.box(G, 0.1, 0.07, 5.2, 'brassDark', x, 0.98, 9.3);
  }
  k.box(G, 3.2, 0.045, 0.4, k.mat('hazard', 2, 0.25), 0, 0.025, 6.72);
  k.box(G, 3.2, 0.045, 0.32, k.mat('hazard', 2, 0.2), 0, 0.025, 11.35);

  // bulkhead wall around the open outer lock passage
  k.box(G, 2.65, 3.7, 0.42, k.mat('wallDark', 1.2, 1.4), -2.78, 1.82, 6.5);
  k.box(G, 2.65, 3.7, 0.42, k.mat('wallDark', 1.2, 1.4), 2.78, 1.82, 6.5);
  k.box(G, 3.0, 0.72, 0.42, 'metalDark', 0, 3.36, 6.5);
  k.box(G, 0.34, 3.1, 0.5, 'metalDark', -1.56, 1.54, 6.5);
  k.box(G, 0.34, 3.1, 0.5, 'metalDark', 1.56, 1.54, 6.5);
  k.box(G, 3.1, 0.3, 0.5, 'metalDark', 0, 3.05, 6.5);
  // exterior lock ring
  k.torus(G, 1.62, 0.24, 'metalMid', 0, 1.56, 6.48, { seg: 30, tub: 10 });
  k.torus(G, 1.28, 0.07, 'brassDark', 0, 1.56, 6.3, { seg: 28, tub: 6 });
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * PI * 2;
    k.sphere(G, 0.065, 'metal', Math.cos(a) * 1.62, 1.56 + Math.sin(a) * 1.62, 6.24, { seg: 7 });
  }
  k.addSign(G, { title: 'OUTER LOCK', sub: 'SEABED ACCESS // 920 FT', w: 768, h: 200, bg: '#1a1308', accent: '#ff8a3a', fg: '#f0e3ca', hazard: true, titlePx: 82, subPx: 26, align: 'center', bar: false }, 3.0, 0.78, 0, 3.78, 6.7, { ry: PI });
  k.addSign(G, { title: 'MOON POOL', sub: 'DECOMPRESSION LEVEL — BELL 03', w: 640, h: 170, bg: '#0b1415', accent: '#f2b24b', titlePx: 70, subPx: 24, align: 'center', bar: false }, 2.4, 0.64, -2.2, 2.75, 11.95, { ry: PI });
  // wall storage / umbilical reel inside the lock
  k.box(G, 0.36, 0.74, 1.2, 'metalDark', -3.76, 1.28, 9.9);
  k.torus(G, 0.34, 0.09, 'orangePaint', -3.5, 1.28, 9.9, { ry: PI / 2, seg: 20, tub: 7 });
  k.torus(G, 0.22, 0.05, 'rubber', -3.5, 1.28, 9.9, { ry: PI / 2, seg: 18, tub: 6 });
  k.addSign(G, { title: 'UMBILICAL', sub: 'MAX PAYOUT 33 M // DO NOT EXCEED', w: 512, h: 150, bg: '#0b1212', accent: '#f2b24b', titlePx: 64, subPx: 21, align: 'center', bar: false }, 1.1, 0.32, -3.9, 1.92, 9.9, { ry: PI / 2 });
  room.collider(-4.3, 9.25, -3.4, 10.55);
  // supply crates / tank pair inside
  k.box(G, 0.85, 0.8, 0.85, 'greenPaint', 3.35, 0.4, 10.6, { ry: -0.14 });
  k.box(G, 0.72, 0.08, 0.72, 'metalDark', 3.35, 0.82, 10.6, { ry: -0.14 });
  room.collider(2.85, 10.1, 3.85, 11.15);
  for (const z of [7.5, 7.95]) {
    k.cyl(G, 0.13, 0.13, 1.0, 'orangePaint', 3.55, 0.56, z, { seg: 12 });
    k.sphere(G, 0.13, 'orangePaint', 3.55, 1.06, z, { theta: PI / 2, seg: 12 });
  }

  // chamber colliders (bounds keep the diver inside the chamber until the lock mouth)
  room.collider(-9.6, 6.3, -4.0, 12.2);
  room.collider(4.0, 6.3, 9.6, 12.2);
  room.collider(-4.2, 6.28, -1.52, 6.86);
  room.collider(1.52, 6.28, 4.2, 6.86);

  // ================================================================ seabed shell
  k.plane(G, 18.4, 30.4, k.mat('trenchFloor', 5, 8), 0, -0.03, -8.8, { rx: -PI / 2 });
  // buried steel walkway from the lock to the manifold
  k.box(G, 3.05, 0.07, 23.6, k.mat('floorSteel', 1.5, 10), 0, 0.015, -5.4);
  for (const x of [-1.5, 1.5]) {
    k.box(G, 0.16, 0.065, 23.6, k.mat('hazard', 0.1, 12), x, 0.02, -5.4);
    for (let z = 6.0; z > -17; z -= 4.0) {
      k.box(G, 0.05, 0.02, 0.72, 'glowCyan', x * 0.9, 0.07, z - 1.2);
    }
  }
  // cracked / displaced plates for texture
  k.box(G, 1.45, 0.075, 2.2, k.mat('floorSteel', 0.8, 1), -1.0, 0.012, -9.6, { ry: 0.06 });
  k.box(G, 1.3, 0.075, 2.4, k.mat('floorSteel', 0.8, 1), 1.05, 0.01, -4.2, { ry: -0.05 });

  // guide posts with low lights along the walk
  const posts = [[-1.95, 3.8], [1.95, 0.2], [-1.95, -3.6], [1.95, -7.4], [-1.95, -11.2], [1.95, -15.0]];
  posts.forEach(([x, z], i) => {
    k.cyl(G, 0.045, 0.06, 1.3, 'metalDark', x, 0.65, z, { seg: 7 });
    k.cyl(G, 0.075, 0.1, 0.18, 'metalDark', x, 1.28, z, { seg: 8 });
    k.sphere(G, 0.06, i % 2 ? 'glowAmber' : 'glowCyan', x, 1.35, z, { seg: 8 });
    k.glowSprite(G, i % 2 ? 0xffb14a : 0x65e6e0, 0.9, x, 1.35, z, 0.35);
    if (i % 2 === 0 || i === 3) {
      const L = new THREE.PointLight(i % 2 ? 0xffb14a : 0x5bd8d4, 6.5, 6.5, 1.8);
      L.position.set(x, 1.45, z);
      room.addLight(L, { mode: i === 3 ? 'flicker' : 'slow' });
    }
  });

  // seabed boulders and trench walls
  const rocks = [
    [-7.9, -2.5, 2.9, 'rock'], [8.1, -1.2, 3.1, 'rockDark'],
    [-8.3, -8.0, 3.5, 'rockDark'], [8.4, -7.2, 3.6, 'rock'],
    [-7.9, -13.8, 3.2, 'rock'], [8.2, -13.0, 3.4, 'rockDark'],
    [-8.5, -19.6, 3.8, 'rockDark'], [8.3, -20.2, 3.7, 'rock'],
    [-5.7, 1.0, 1.15, 'rock'], [5.9, 3.9, 1.25, 'rockDark'],
    [5.8, -4.2, 1.0, 'rock'], [-5.4, -9.8, 1.05, 'rockDark'],
    [5.5, -12.2, 1.3, 'rock'], [-5.6, -15.4, 0.95, 'rock'],
    [2.9, -21.6, 1.4, 'rockDark'], [-3.0, -22.2, 1.25, 'rock'],
    [-6.8, 4.7, 1.5, 'rockDark'], [6.9, -17.6, 1.2, 'rockDark'],
  ];
  for (const [x, z, r, m] of rocks) {
    rock(k, G, x, r * 0.32, z, r, m, { sy: 0.72 });
    if (Math.abs(x) < 5.2) room.collider(x - r * 0.72, z - r * 0.62, x + r * 0.72, z + r * 0.62);
  }
  // tall canyon silhouettes well outside the path
  for (const [x, z, r, h] of [[-10.6, -5, 4.0, 3.0], [10.8, -9, 4.4, 3.4], [-10.4, -16, 4.2, 3.2], [10.6, -18, 4.0, 3.0], [-9.8, 3.2, 3.2, 2.2], [10.0, 1.8, 3.0, 2.1]]) {
    const rk = rock(k, G, x, h * 0.55, z, r, x < 0 ? 'rockDark' : 'rock', { sy: h, sx: 0.82, sz: 0.9 });
    rk.position.y = h * 0.85;
  }
  // old pipeline snaking across the silt
  k.pipe(G, -7.2, 0.32, 5.6, -5.6, 0.28, 2.0, 0.26, 'pipeRust', { flanges: true, flangeGap: 1.6 });
  k.pipe(G, -5.6, 0.28, 2.0, -6.0, 0.24, -3.4, 0.26, 'pipeRust', { flanges: true, flangeGap: 1.6 });
  k.pipe(G, -6.0, 0.24, -3.4, -4.9, 0.2, -6.8, 0.2, 'pipeGreen', { flanges: true, flangeGap: 1.4 });
  k.pipe(G, 6.4, 0.15, -10.0, 4.4, 0.18, -14.8, 0.24, 'pipeTeal', { flanges: true, flangeGap: 1.8, flangeMat: 'rust' });
  // vent plumes rising from the seabed
  const ventA = new Plume({ count: 30, radius: 0.18, spread: 0.55, height: 4.2, color: 0xbdefff, size: 0.17, opacity: 0.36, speed: 0.5, drift: [0.2, 0.2, 0.1], additive: false, swirl: 0.4 });
  ventA.points.position.set(-6.9, 0.12, -6.2); G.add(ventA.points); room.animated.push(ventA);
  const ventB = new Plume({ count: 22, radius: 0.12, spread: 0.4, height: 3.2, color: 0xd7f8ff, size: 0.15, opacity: 0.32, speed: 0.6, drift: [0.12, 0.15, -0.1], additive: false });
  ventB.points.position.set(6.4, 0.1, -15.6); G.add(ventB.points); room.animated.push(ventB);
  const seabedSnow = makeDust({ bounds: { x1: -8.5, x2: 8.5, y1: 0.4, y2: 5.4, z1: -23, z2: 6.4 }, count: 180, color: 0x86d2d2, size: 0.045, opacity: 0.26, additive: true });
  seabedSnow.userData.update = (dt, t) => { seabedSnow.position.y = Math.sin(t * 0.2) * 0.12; seabedSnow.rotation.y += dt * 0.006; };
  room.animate(seabedSnow);

  // ================================================================ the Orpheus-4 manifold
  const MX = 0, MZ = -21.2;
  k.box(G, 5.8, 0.12, 5.4, k.mat('floorSteel', 2.2, 2), 0, 0.045, -20.4);
  k.box(G, 6.2, 0.06, 0.4, k.mat('hazard', 4, 0.25), 0, 0.075, -17.72);
  // central riser stack
  k.cyl(G, 1.15, 1.3, 4.6, 'pipeGreen', MX, 2.3, MZ - 0.5, { seg: 18 });
  k.cyl(G, 1.42, 1.45, 0.34, 'brassDark', MX, 0.44, MZ - 0.5, { seg: 18 });
  for (const y of [1.15, 2.3, 3.45]) k.torus(G, 1.2, 0.12, 'metalDark', MX, y, MZ - 0.5, { rx: PI / 2, seg: 22, tub: 7 });
  k.cyl(G, 1.75, 1.75, 0.28, 'metalDark', MX, 4.65, MZ - 0.5, { seg: 20 });
  k.cyl(G, 1.18, 1.18, 0.4, 'metalMid', MX, 4.92, MZ - 0.5, { seg: 16 });
  // big manifold valve wheels
  for (const [x, y, z] of [[-1.55, 1.55, -19.6], [1.65, 1.9, -19.6]]) {
    k.torus(G, 0.42, 0.055, 'redPaint', x, y, z, { seg: 24, tub: 8 });
    for (let i = 0; i < 3; i++) k.box(G, 0.8, 0.05, 0.05, 'redPaint', x, y, z, { rz: i * PI / 3 });
    k.cyl(G, 0.1, 0.1, 0.28, 'brassDark', x, y, z - 0.12, { rx: PI / 2, seg: 10 });
  }
  // horizontal pipes and flanges
  k.pipe(G, -6.8, 0.8, MZ, -1.2, 0.8, MZ, 0.42, 'pipeTeal', { flanges: true, flangeGap: 1.4 });
  k.pipe(G, 1.2, 0.8, MZ, 6.8, 0.8, MZ, 0.42, 'pipeTeal', { flanges: true, flangeGap: 1.4 });
  k.pipe(G, MX, 3.9, MZ - 0.5, -5.0, 3.1, MZ + 3.4, 0.28, 'pipeGreen', { flanges: true, flangeGap: 1.4 });
  k.pipe(G, MX, 4.1, MZ - 0.5, 5.0, 2.9, MZ + 3.7, 0.26, 'pipeRust', { flanges: true, flangeGap: 1.5 });
  k.pipe(G, MX, 5.1, MZ - 0.5, MX, 8.2, MZ - 0.5, 0.42, 'pipeGreen', { flanges: true, flangeGap: 1.2 });
  // manifold housing / charge cradle
  k.box(G, 3.4, 1.75, 1.2, 'metalDark', 0, 1.05, -19.45);
  k.box(G, 2.9, 0.24, 1.3, 'metalMid', 0, 1.95, -19.45);
  k.box(G, 2.6, 0.16, 1.1, 'metalBlack', 0, 0.2, -19.3);
  // abandonment charge unit on the manifold face
  const chargeGrp = new THREE.Group(); chargeGrp.position.set(0, 1.42, -18.78); G.add(chargeGrp);
  k.box(chargeGrp, 0.98, 0.86, 0.46, 'metalMid', 0, 0, 0);
  k.box(chargeGrp, 0.82, 0.68, 0.06, 'metalBlack', 0, 0, 0.25);
  k.box(chargeGrp, 0.76, 0.1, 0.05, 'hazard', 0, -0.33, 0.29);
  k.box(chargeGrp, 0.76, 0.1, 0.05, 'hazard', 0, 0.33, 0.29);
  for (const [x, y] of [[-0.4, -0.37], [0.4, -0.37], [-0.4, 0.37], [0.4, 0.37]]) k.sphere(chargeGrp, 0.05, 'brass', x, y, 0.28, { seg: 7 });
  k.addSign(chargeGrp, { title: 'CHARGE', sub: '40 KG // ABANDONMENT', w: 384, h: 150, bg: '#170e08', accent: '#ff7a35', fg: '#f5e8d0', titlePx: 74, subPx: 21, align: 'center', bar: false }, 0.62, 0.25, 0, 0.06, 0.31);
  k.cyl(chargeGrp, 0.11, 0.11, 0.22, 'brassDark', 0.58, 0.1, 0.12, { rz: PI / 2, seg: 10 });
  const chargeHandle = new THREE.Group(); chargeHandle.position.set(0.68, 0.1, 0.16); chargeGrp.add(chargeHandle);
  k.box(chargeHandle, 0.055, 0.42, 0.07, 'redPaint', 0, 0.1, 0);
  k.sphere(chargeHandle, 0.07, 'redPaint', 0, 0.32, 0, { seg: 10 });
  chargeHandle.rotation.z = -0.9;
  const chargeMat = new THREE.MeshStandardMaterial({ color: 0x2a0b05, emissive: 0xff3d1c, emissiveIntensity: 1.0, roughness: 0.4 });
  const chargeLamp = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 9), chargeMat);
  chargeLamp.position.set(-0.34, 0.18, 0.3); chargeLamp.userData.ownMat = true; chargeGrp.add(chargeLamp);
  const chargeGlow = k.glowSprite(chargeGrp, 0xff4a20, 1.5, -0.34, 0.18, 0.42, 0.3);
  const chargeLight = new THREE.PointLight(0xff4a20, 4.5, 5.5, 2); chargeLight.position.set(0, 1.6, -18.2); G.add(chargeLight);
  room.refs.chargeHandle = chargeHandle;
  room.refs.chargeMat = chargeMat;
  room.refs.chargeGlow = chargeGlow;
  room.refs.chargeLight = chargeLight;
  if (sh === 5 && s.chargeArmed) {
    chargeHandle.rotation.z = 0.9;
    chargeMat.emissive.setHex(0xffb03a);
    chargeLamp.material = chargeMat;
  }
  // manifold floodlights
  for (const [x, col] of [[-2.8, 0xffb45e], [2.9, 0xa6ded8]]) {
    k.box(G, 1.4, 0.14, 0.26, 'metalDark', x, 3.45, -19.85);
    k.box(G, 1.05, 0.05, 0.16, col === 0xa6ded8 ? 'glowCyan' : 'glowWarm', x, 3.36, -19.7);
    k.glowSprite(G, col, 1.8, x, 3.32, -19.6, 0.28);
    const L = new THREE.PointLight(col, 20, 12, 1.65);
    L.position.set(x, 3.1, -19.2);
    room.addLight(L, { mode: 'flicker' });
  }
  k.addSign(G, { title: 'ORPHEUS-4', sub: 'SEABED MANIFOLD // 920 FT', w: 768, h: 200, bg: '#0b1314', accent: '#f2b24b', fg: '#ece2cc', hazard: true, titlePx: 92, subPx: 27, align: 'center', bar: false }, 3.1, 0.8, 0, 3.5, -19.98 });
  k.addSign(G, { title: 'ABANDONMENT CHARGE', sub: 'ARM AT MANIFOLD FACE', w: 768, h: 170, bg: '#1b1208', accent: '#ff7f3a', fg: '#f3e4cb', titlePx: 72, subPx: 24, align: 'center', bar: false }, 2.0, 0.44, 0, 2.42, -18.82 });
  room.collider(-2.95, -23.4, 2.95, -19.15);
  k.addSign(G, { title: 'MANIFOLD', sub: 'KEEP CLEAR — LIVE PRESSURE', w: 512, h: 140, bg: '#b88826', accent: '#141a19', fg: '#121615', subColor: '#121615', titlePx: 74, subPx: 22, align: 'center', bar: false, hazard: true }, 1.25, 0.34, -2.9, 0.78, -18.8, { ry: 0 });

  // ================================================================ abandonment console (right of the walk)
  const CONX = 3.85, CONZ = -17.9;
  k.box(G, 2.35, 0.92, 0.82, 'metalDark', CONX, 0.46, CONZ);
  k.box(G, 2.45, 0.09, 0.92, 'metalMid', CONX, 0.94, CONZ);
  k.box(G, 2.1, 0.86, 0.18, 'metalMid', CONX, 1.46, CONZ - 0.3);
  k.box(G, 2.2, 0.14, 0.52, 'metalDark', CONX, 1.04, CONZ + 0.24, { rx: -0.5 });
  k.addSign(G, { title: 'ABANDONMENT CONSOLE', sub: 'SEAL — OR — BLOW OUTER LOCK', w: 768, h: 180, bg: '#0b1415', accent: '#f2b24b', border: true, titlePx: 66, subPx: 25, align: 'center', bar: false }, 1.85, 0.44, CONX, 2.28, CONZ - 0.18);
  k.addSign(G, { title: 'SEAL', sub: 'CONTAIN', w: 256, h: 120, bg: '#1b1508', accent: '#ffb24a', fg: '#f4e7cd', titlePx: 72, subPx: 22, align: 'center', bar: false }, 0.54, 0.26, CONX - 0.55, 1.66, CONZ + 0.36);
  k.addSign(G, { title: 'BLOW', sub: 'ESCAPE', w: 256, h: 120, bg: '#071a1c', accent: '#7fe0da', fg: '#e6fbf8', titlePx: 72, subPx: 22, align: 'center', bar: false }, 0.54, 0.26, CONX + 0.55, 1.66, CONZ + 0.36);
  const mkLever = (x, mat) => {
    k.box(G, 0.5, 0.2, 0.38, 'metalBlack', x, 1.05, CONZ + 0.34);
    const lever = new THREE.Group(); lever.position.set(x, 1.06, CONZ + 0.34); G.add(lever);
    k.box(lever, 0.065, 0.48, 0.085, 'brass', 0, 0.2, 0);
    k.sphere(lever, 0.085, mat, 0, 0.48, 0, { seg: 10 });
    lever.rotation.x = 0.55;
    return lever;
  };
  const sealLever = mkLever(CONX - 0.55, 'glowAmber');
  const blowLever = mkLever(CONX + 0.55, 'glowCyan');
  // small status lamps
  const conLampL = k.sphere(G, 0.05, 'glowOff', CONX - 0.9, 1.2, CONZ - 0.12, { seg: 8 });
  const conLampR = k.sphere(G, 0.05, 'glowOff', CONX + 0.9, 1.2, CONZ - 0.12, { seg: 8 });
  room.refs.sealLever = sealLever;
  room.refs.blowLever = blowLever;
  room.refs.conLampL = conLampL;
  room.refs.conLampR = conLampR;
  if (sh === 5 && s.chargeArmed) {
    conLampL.material = k.mat('glowAmber');
    conLampR.material = k.mat('glowCyan');
  }
  room.collider(CONX - 1.25, CONZ - 0.56, CONX + 1.25, CONZ + 0.56);
  // a cable run from the lock to the console
  k.tube(G, [[3.6, 0.06, 5.6], [3.2, 0.06, 1.0], [4.6, 0.06, -4.2], [4.25, 0.06, -10.5], [4.4, 0.06, -16.9]], 0.05, 'rubber', { seg: 60 });
  // guide sign at the seabed threshold
  k.cyl(G, 0.035, 0.045, 1.5, 'metalDark', 2.35, 0.75, 4.7, { seg: 7 });
  k.addSign(G, { title: 'MANIFOLD', sub: '← CHARGE & CONSOLE', w: 384, h: 140, bg: '#0b1415', accent: '#7fd7d0', fg: '#ece2cc', titlePx: 68, subPx: 23, align: 'center', bar: false }, 1.05, 0.38, 2.35, 1.62, 4.67);

  // ================================================================ lighting inside outer lock
  const lockLights = [[0, 3.15, 9.3, 0xffb45e, 22, 'flicker'], [-2.4, 2.9, 7.6, 0x8fd8d2, 10, 'slow']];
  lockLights.forEach(([x, y, z, col, inten, mode]) => {
    k.box(G, 0.9, 0.08, 0.24, 'metalDark', x, y + 0.2, z);
    k.box(G, 0.74, 0.04, 0.14, col === 0x8fd8d2 ? 'glowCyan' : 'glowWarm', x, y + 0.15, z);
    k.glowSprite(G, col, 1.2, x, y + 0.1, z, 0.22);
    const L = new THREE.PointLight(col, inten, 9, 1.75);
    L.position.set(x, y, z);
    room.addLight(L, { mode });
  });

  // ================================================================ portal home
  room.addPortal({ id: 'moonpool', x: 0, z: 11.86, ry: PI, title: 'MOON POOL', sub: 'DECOMPRESSION LEVEL', dest: 'moonpool', w: 2.0, h: 2.8 });

  // ================================================================ interactions
  room.interact({
    id: 'trench-charge', pos: new THREE.Vector3(0, 1.5, -18.2), radius: 2.85, dot: 0.08, priority: 4,
    kind: 'hold', hold: 2.6,
    enabled: () => g.shiftId === 5 && !g.shiftState.chargeArmed,
    prompt: () => (g.shiftId === 5 && !g.shiftState.chargeArmed ? 'Hold E — arm the abandonment charge' : null),
    onPress: () => g.armCharge(room),
  });
  room.interact({
    id: 'trench-seal', pos: new THREE.Vector3(CONX - 0.55, 1.2, CONZ + 0.52), radius: 1.75, dot: 0.12, priority: 5,
    kind: 'hold', hold: 1.35,
    enabled: () => g.shiftId === 5 && g.shiftState.chargeArmed && !g.shiftState.choice,
    prompt: () => (g.shiftId === 5 && g.shiftState.chargeArmed && !g.shiftState.choice ? 'Hold E — SEAL the manifold and contain The Bent' : null),
    onPress: () => g.triggerEnding('seal'),
  });
  room.interact({
    id: 'trench-blow', pos: new THREE.Vector3(CONX + 0.55, 1.2, CONZ + 0.52), radius: 1.75, dot: 0.12, priority: 5,
    kind: 'hold', hold: 1.35,
    enabled: () => g.shiftId === 5 && g.shiftState.chargeArmed && !g.shiftState.choice,
    prompt: () => (g.shiftId === 5 && g.shiftState.chargeArmed && !g.shiftState.choice ? 'Hold E — BLOW the outer lock and ride the umbilical up' : null),
    onPress: () => g.triggerEnding('blowout'),
  });

  // ================================================================ tickers
  room.tick((dt, t) => {
    if (g.player) room.surface = g.player.z > 6.35 ? 'metal' : 'sand';
    const armed = !!(g.shiftState.chargeArmed && sh === 5);
    const searching = armed && !g.shiftState.choice;
    if (searching) {
      chargeMat.emissiveIntensity = 2.1 + 1.8 * Math.sin(t * 8.5 + Math.sin(t * 3.1));
      chargeLight.intensity = 5.5 + 2.5 * Math.sin(t * 8.5);
      chargeGlow.material.opacity = 0.38 + 0.16 * Math.sin(t * 8.5);
    } else {
      chargeMat.emissiveIntensity = armed ? 3.2 : 0.8 + 0.35 * Math.sin(t * 1.8);
      chargeLight.intensity = armed ? 6.5 : 3.2 + 1.2 * Math.sin(t * 1.8);
      chargeGlow.material.opacity = armed ? 0.42 : 0.22 + 0.08 * Math.sin(t * 1.8);
    }
  });

  // ================================================================ The Bent — active contact
  if (sh === 5) {
    room.bentSpawns.push({ x: -4.6, z: -8.1, yaw: 0.8, state: 'DISTRACTED', active: true, pose: 'stand', suitNumber: '04', tag: 'trench-bent' });
  }

  return room;
}
