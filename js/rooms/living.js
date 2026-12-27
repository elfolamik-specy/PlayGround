// DEADWEIGHT — Room: Sector A, Living Quarters (galley / bunks).
import * as THREE from 'three';
import { Room } from '../room.js';

const PI = Math.PI;

export function buildLiving(g) {
  const k = g.kit, s = g.shiftState, sh = g.shiftId;
  const room = new Room(g, 'living', {
    x1: -6.2, x2: 6.2, z1: -8.2, z2: 8.2, title: 'LIVING QUARTERS', fadeTitle: 'SECTOR A // LIVING QUARTERS',
    baseBrightness: 0.36, power: sh === 2 && !s.powerOn ? 0.5 : 0.92,
    fogColor: 0x0b0d08, fogDensity: 0.028, background: 0x040503,
    ambientColor: 0xffd3a0, ambientIntensity: 0.28, depth: 920, surface: 'metal',
  });
  const G = room.group;
  room.defaultSpawn = { x: 0, z: 6.6, yaw: 0 };

  // ---------------------------------------------------------------- shell
  k.plane(G, 12.8, 16.8, k.mat('floorTiles', 4, 5), 0, 0, 0, { rx: -PI / 2 });
  k.plane(G, 12.8, 16.8, k.mat('ceiling', 4, 4), 0, 3.36, 0, { rx: PI / 2 });
  k.box(G, 12.9, 3.5, 0.2, k.mat('wallGreen', 3, 1), 0, 1.75, -8.35);
  k.box(G, 12.9, 3.5, 0.2, k.mat('wallGreen', 3, 1), 0, 1.75, 8.35);
  k.box(G, 0.2, 3.5, 16.8, k.mat('wallCream', 2, 3), -6.35, 1.75, 0);
  k.box(G, 0.2, 3.5, 16.8, k.mat('wallGreen', 2, 3), 6.35, 1.75, 0);
  // wainscot + trim
  for (const [w, d, x, z] of [[12.5, 0.08, 0, -8.22], [12.5, 0.08, 0, 8.22], [0.08, 16.5, -6.22, 0], [0.08, 16.5, 6.22, 0]]) {
    k.box(G, w, 0.95, d, k.mat('wallDark', 2, 0.4), x, 0.48, z);
    k.box(G, w, 0.07, d, 'brassDark', x, 0.97, z);
    k.box(G, w, 0.1, d, 'metalDark', x, 3.12, z);
  }
  // ceiling ribs and conduits
  for (const z of [-6.2, -3.4, -0.4, 2.6, 5.6]) k.box(G, 12.5, 0.14, 0.18, 'metalDark', 0, 3.24, z);
  for (const x of [-4.4, 0, 4.4]) k.box(G, 0.14, 0.12, 16.4, 'metalDark', x, 3.27, 0);
  k.pipe(G, -0.6, 3.08, -8.2, -0.6, 3.08, 8.2, 0.07, 'copper', { flanges: true, flangeGap: 3 });
  k.pipe(G, 1.2, 3.12, -8.2, 1.2, 3.12, 8.2, 0.05, 'pipeGreen');

  // ---------------------------------------------------------------- galley (left wall)
  k.box(G, 0.78, 0.9, 5.6, 'metalMid', -5.68, 0.45, -3.0);
  k.box(G, 0.86, 0.07, 5.7, 'metal', -5.66, 0.93, -3.0);
  for (let i = 0; i < 4; i++) {
    const z = -5.25 + i * 1.4;
    k.box(G, 0.04, 0.62, 1.22, 'metalDark', -5.27, 0.48, z);
    k.box(G, 0.05, 0.06, 0.36, 'brass', -5.23, 0.58, z);
  }
  k.box(G, 0.5, 0.5, 5.6, 'metalDark', -6.05, 2.55, -3.0);
  for (let i = 0; i < 4; i++) k.box(G, 0.04, 0.44, 1.22, 'metalMid', -5.79, 2.55, -5.25 + i * 1.4);
  // sink + stove
  k.box(G, 0.62, 0.04, 0.82, 'metalBlack', -5.62, 0.95, -4.5);
  k.pipe(G, -5.95, 1.05, -4.5, -5.72, 1.28, -4.5, 0.028, 'brass');
  k.pipe(G, -5.72, 1.28, -4.5, -5.68, 1.2, -4.5, 0.028, 'brass');
  k.box(G, 0.66, 0.05, 0.86, 'metalBlack', -5.62, 0.98, -2.9);
  for (const [dx, dz] of [[-0.16, -0.2], [0.16, -0.2], [-0.16, 0.2], [0.16, 0.2]]) {
    k.torus(G, 0.09, 0.018, 'brassDark', -5.62 + dx, 1.01, -2.9 + dz, { rx: PI / 2, seg: 12, tub: 5 });
  }
  // fridge + pantry
  k.box(G, 0.78, 2.05, 0.95, 'whitePaint', -5.82, 1.02, 0.55);
  k.box(G, 0.05, 0.76, 0.86, 'metalMid', -5.4, 1.45, 0.55);
  k.box(G, 0.05, 0.76, 0.86, 'metalMid', -5.4, 0.56, 0.55);
  k.box(G, 0.05, 0.38, 0.07, 'brass', -5.34, 1.42, 0.18);
  k.box(G, 0.05, 0.38, 0.07, 'brass', -5.34, 0.54, 0.18);
  k.addSign(G, { title: 'GALLEY', sub: 'ONE HOT MEAL PER SHIFT', w: 512, h: 140, bg: '#14120a', accent: '#f2b24b', border: true, titlePx: 70, subPx: 24, align: 'center', bar: false }, 1.5, 0.41, -6.22, 2.62, -1.1, { ry: PI / 2 });
  room.collider(-6.2, -5.9, -5.2, 1.1);

  // fuse drawer + fuse prop
  k.box(G, 0.62, 0.27, 0.62, 'metalDark', -5.55, 1.42, -4.5);
  const fuseDrawer = k.box(G, 0.5, 0.2, 0.52, 'redPaint', -5.28, 1.42, -4.5);
  const fuseMesh = k.cyl(G, 0.045, 0.045, 0.19, 'glowAmber', -5.08, 1.5, -4.5, { rz: PI / 2, seg: 8 });
  k.cyl(G, 0.055, 0.055, 0.04, 'metal', -5.16, 1.5, -4.5, { rz: PI / 2, seg: 8 });
  k.cyl(G, 0.055, 0.055, 0.04, 'metal', -4.99, 1.5, -4.5, { rz: PI / 2, seg: 8 });
  room.refs.fuseDrawer = fuseDrawer;
  room.refs.fuseMesh = fuseMesh;
  k.addSign(G, { title: 'EMERGENCY BUS', sub: 'CERAMIC FUSE 60A — JUNCTION 04', w: 640, h: 165, bg: '#17110a', accent: '#ffb54a', border: true, titlePx: 64, subPx: 24, align: 'center', bar: false }, 1.45, 0.37, -6.22, 2.12, -4.5, { ry: PI / 2 });
  if (sh === 2 && s.fuseTaken) {
    fuseMesh.visible = false;
    fuseDrawer.position.x = -5.0;
  }

  // ---------------------------------------------------------------- mess table
  const tx = -1.75, tz = -1.1;
  k.box(G, 2.1, 0.09, 1.15, 'metalMid', tx, 0.78, tz);
  k.box(G, 2.2, 0.05, 1.25, 'brassDark', tx, 0.72, tz);
  for (const [dx, dz] of [[-0.86, -0.42], [0.86, -0.42], [-0.86, 0.42], [0.86, 0.42]]) {
    k.cyl(G, 0.055, 0.055, 0.72, 'metalDark', tx + dx, 0.36, tz + dz, { seg: 8 });
  }
  room.collider(tx - 1.15, tz - 0.68, tx + 1.15, tz + 0.68);
  // bolted stools
  for (const [sx, sz] of [[-2.75, -1.1], [-0.75, -1.1], [-1.75, -2.05], [-1.75, -0.15]]) {
    k.cyl(G, 0.06, 0.07, 0.44, 'metalDark', sx, 0.22, sz, { seg: 8 });
    k.cyl(G, 0.19, 0.19, 0.07, 'redPaint', sx, 0.47, sz, { seg: 14 });
  }
  // table clutter: trays, mugs, tape recorder
  k.box(G, 0.46, 0.025, 0.32, 'metal', tx - 0.45, 0.84, tz + 0.1, { ry: 0.15 });
  k.cyl(G, 0.055, 0.048, 0.1, 'whitePaint', tx + 0.32, 0.87, tz - 0.2, { seg: 10 });
  k.torus(G, 0.04, 0.012, 'whitePaint', tx + 0.37, 0.87, tz - 0.2, { seg: 10, tub: 5 });
  k.box(G, 0.34, 0.1, 0.24, 'metalDark', tx + 0.5, 0.86, tz + 0.22, { ry: -0.2 });
  k.cyl(G, 0.065, 0.065, 0.02, 'glowAmber', tx + 0.45, 0.92, tz + 0.24, { seg: 10 });
  k.cyl(G, 0.055, 0.055, 0.02, 'brassDark', tx + 0.6, 0.92, tz + 0.2, { seg: 10 });
  k.plane(G, 0.34, 0.46, 'paper', tx - 0.15, 0.83, tz - 0.15, { rx: -PI / 2, rz: 0.25 });

  // hanging table lamp
  k.cyl(G, 0.02, 0.02, 0.95, 'metalDark', tx, 2.88, tz, { seg: 6 });
  k.cyl(G, 0.36, 0.16, 0.24, 'metalDark', tx, 2.32, tz, { seg: 14 });
  k.cyl(G, 0.26, 0.26, 0.03, 'glowWarm', tx, 2.2, tz, { seg: 14 });
  k.glowSprite(G, 0xffc281, 1.4, tx, 2.16, tz, 0.3);
  const tableLight = new THREE.PointLight(0xffbe78, 19, 7.5, 1.7);
  tableLight.position.set(tx, 2.05, tz);
  room.addLight(tableLight, { mode: 'slow' });

  // ---------------------------------------------------------------- bunks (right wall)
  const bunks = [[-5.9, 0], [-3.75, 1], [-1.6, 0]];
  bunks.forEach(([z], bi) => {
    for (const y of [0.52, 1.46]) {
      k.box(G, 0.98, 0.09, 1.95, 'metalDark', 5.58, y, z);
      k.box(G, 0.88, 0.16, 1.8, 'mattress', 5.58, y + 0.12, z);
      k.box(G, 0.7, 0.07, 1.35, bi % 2 ? 'blanket' : 'fabric', 5.56, y + 0.22, z + 0.16);
      k.box(G, 0.62, 0.12, 0.34, 'whitePaint', 5.58, y + 0.24, z - 0.72, { ry: 0.04 });
    }
    for (const dz of [-0.92, 0.92]) k.box(G, 0.08, 2.0, 0.08, 'metalDark', 6.02, 1.0, z + dz);
    for (const y of [0.92, 1.86]) k.box(G, 0.86, 0.03, 0.03, 'brassDark', 5.58, y, z + 0.95);
    k.box(G, 0.04, 0.7, 1.86, 'fabric', 6.15, 1.46, z);
    // small reading lamp
    k.sphere(G, 0.055, bi === 1 ? 'glowOff' : 'glowAmber', 6.0, 1.9, z - 0.78, { seg: 8 });
  });
  room.collider(4.95, -6.95, 6.2, -0.55);
  k.addSign(G, { title: 'BUNK 04', sub: 'SLEEP IS A TOOL — USE IT', w: 512, h: 140, bg: '#0d1411', accent: '#c7a355', border: true, titlePx: 70, subPx: 24, align: 'center', bar: false }, 1.25, 0.34, 6.22, 2.62, -3.75, { ry: -PI / 2 });

  // lockers near the entrance
  for (let i = 0; i < 3; i++) {
    const z = 2.7 + i * 1.15;
    k.box(G, 0.7, 2.05, 0.92, i === 1 ? 'greenPaint' : 'metalMid', 5.82, 1.02, z);
    k.box(G, 0.04, 1.86, 0.78, i === 1 ? 'tealPaint' : 'metalDark', 5.44, 1.02, z);
    for (let v = 0; v < 3; v++) k.box(G, 0.02, 0.035, 0.5, 'metalBlack', 5.41, 1.55 + v * 0.11, z);
    k.box(G, 0.05, 0.24, 0.07, 'brass', 5.4, 1.0, z + 0.26);
    k.box(G, 0.04, 0.16, 0.3, 'paper', 5.4, 1.62, z - 0.14);
  }
  room.collider(5.35, 2.1, 6.2, 6.0);
  // life ring + noticeboards
  k.torus(G, 0.36, 0.09, 'orangePaint', 6.24, 2.15, 5.2, { ry: PI / 2, seg: 22, tub: 8 });
  for (let i = 0; i < 4; i++) { const a = i / 4 * PI * 2; k.box(G, 0.03, 0.12, 0.16, 'whitePaint', 6.21, 2.15 + Math.sin(a) * 0.36, 5.2 + Math.cos(a) * 0.36); }
  k.box(G, 0.03, 0.8, 1.6, 'brassDark', -6.24, 1.95, 3.5, { ry: 0 });
  k.addSign(G, { title: 'STANDING ORDERS', sub: 'NO WAKE AFTER 22:00 // REPORT LEAKS // REPORT VOICES', w: 640, h: 300, bg: '#d0c5a4', accent: '#2c2a22', fg: '#25241e', subColor: '#3a3528', border: true, titlePx: 62, subPx: 24, align: 'center', bar: false }, 1.48, 0.7, -6.14, 1.95, 3.5, { ry: PI / 2 });
  k.addSign(G, { title: 'DAY 38', sub: 'THE KNOCKING IS NOT THE HULL', w: 512, h: 190, bg: '#c5b894', accent: '#4a2a1b', fg: '#2a1a12', subColor: '#4a2a1b', border: true, titlePx: 70, subPx: 24, align: 'center', bar: false }, 0.7, 0.27, -6.14, 1.95, 3.5, { ry: PI / 2 });
  k.addSign(G, { title: 'SECTOR A', sub: 'LIVING QUARTERS // GALLEY // BUNKS', w: 768, h: 200, bg: '#0b1415', accent: '#7fd7d0', border: true, titlePx: 84, subPx: 27, align: 'center', bar: false }, 2.6, 0.68, 0, 2.82, -8.25 });

  // ---------------------------------------------------------------- entrance / portal
  const backWallBits = new THREE.Group(); G.add(backWallBits);
  for (const x of [-0.9, 0.9]) k.box(backWallBits, 0.16, 2.9, 0.2, 'metalDark', x, 1.45, 8.25);
  k.box(backWallBits, 2.0, 0.18, 0.24, 'metalDark', 0, 2.95, 8.25);
  k.addSign(G, { title: 'MOON POOL', sub: '← DECK ACCESS', w: 512, h: 130, bg: '#0b1415', accent: '#f2b24b', border: true, titlePx: 64, subPx: 23, align: 'center', bar: false }, 1.5, 0.38, 2.35, 2.65, 8.22, { ry: PI });
  room.addPortal({ id: 'moonpool', x: 0, z: 8.25, ry: PI, title: 'MOON POOL', sub: 'DECOMPRESSION LEVEL', dest: 'moonpool' });
  k.box(G, 2.4, 0.04, 1.1, k.mat('hazard', 2, 0.4), 0, 0.02, 6.9);

  // ---------------------------------------------------------------- lighting
  const fixtures = [[-2.2, 3.5, 'flicker'], [2.6, -4.2, 'flicker'], [2.2, 6.2, 'steady']];
  fixtures.forEach(([x, z, mode], i) => {
    k.box(G, 1.15, 0.08, 0.26, 'metalDark', x, 3.26, z);
    k.box(G, 1.0, 0.04, 0.16, i === 2 ? 'glowWhite' : 'glowWarm', x, 3.2, z);
    k.glowSprite(G, i === 2 ? 0xd8efe8 : 0xffd6a0, 1.3, x, 3.16, z, 0.22);
    const L = new THREE.PointLight(i === 2 ? 0xcfe9df : 0xffd09a, i === 2 ? 20 : 26, 11, 1.7);
    L.position.set(x, 3.0, z);
    room.addLight(L, { mode });
  });
  // red night lamp over the bunks
  k.sphere(G, 0.07, 'glowRed', 5.0, 2.72, -3.75, { seg: 8 });
  const redL = new THREE.PointLight(0xff3c1d, 3.2, 5, 2);
  redL.position.set(4.8, 2.6, -3.75); room.addLight(redL, { mode: 'slow' });

  k.addDust(G, { bounds: { x1: -6, x2: 6, y1: 0.3, y2: 3.2, z1: -8, z2: 8 }, count: 74, color: 0xffe0b8, size: 0.032, opacity: 0.24 });

  // ---------------------------------------------------------------- interactions
  room.interact({
    id: 'living-fuse', pos: new THREE.Vector3(-5.25, 1.46, -4.5), radius: 2.2, dot: 0.1, priority: 4,
    enabled: () => sh === 2 && !s.fuseTaken,
    prompt: () => (sh === 2 && !s.fuseTaken ? 'Take the ceramic bus fuse' : null),
    onPress: () => g.takeFuse(room),
  });
  room.interact({
    id: 'living-recorder', pos: new THREE.Vector3(tx + 0.5, 0.92, tz + 0.22), radius: 1.9, dot: 0.2, priority: 2,
    enabled: () => !s.logPlayed,
    prompt: () => (!s.logPlayed ? 'Play the last galley tape' : null),
    onPress: () => { s.logPlayed = true; g.playLog('galley'); },
  });
  room.interact({
    id: 'living-bunks', pos: new THREE.Vector3(5.3, 1.3, -3.75), radius: 2.0, dot: 0.2, priority: 1,
    prompt: () => 'Bunks — stripped and cold',
    onPress: () => g.status('BUNK 04 — MATTRESS STILL WARM'),
  });

  // ---------------------------------------------------------------- The Bent
  if (sh === 2) {
    room.bentSpawns.push({ x: 3.4, z: -5.7, yaw: 0.55, state: 'DORMANT', pose: 'slump', tag: 'living-bent' });
  }

  return room;
}
