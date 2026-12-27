// DEADWEIGHT — Room: Sector B, Ballast Control.
import * as THREE from 'three';
import { Room } from '../room.js';
import { Plume, damp } from '../fx.js';

const PI = Math.PI;

export function buildBallast(g) {
  const k = g.kit, s = g.shiftState, sh = g.shiftId;
  const room = new Room(g, 'ballast', {
    x1: -7.2, x2: 7.2, z1: -6.2, z2: 6.2, title: 'BALLAST CONTROL', fadeTitle: 'SECTOR B // BALLAST CONTROL',
    baseBrightness: 0.36, power: sh === 3 && s.drained ? 0.34 : 0.9,
    fogColor: 0x061012, fogDensity: 0.032, background: 0x020607,
    ambientColor: 0x81b6b8, ambientIntensity: 0.27, depth: 920, surface: 'wet',
  });
  const G = room.group;
  room.defaultSpawn = { x: -4.6, z: 4.7, yaw: 0 };

  // ---------------------------------------------------------------- shell
  const W = 14.4, D = 12.4, H = 4.9;
  k.plane(G, W, D, k.mat('floorGrate', 5, 4), 0, 0, 0, { rx: -PI / 2 });
  k.plane(G, W, D, k.mat('ceiling', 4, 4), 0, H, 0, { rx: PI / 2 });
  k.box(G, W + 0.2, H, 0.24, k.mat('wallTeal', 4, 2), 0, H / 2, -D / 2 - 0.1);
  k.box(G, W + 0.2, H, 0.24, k.mat('wallTeal', 4, 2), 0, H / 2, D / 2 + 0.1);
  k.box(G, 0.24, H, D + 0.2, k.mat('wallDark', 3, 2), -W / 2 - 0.1, H / 2, 0);
  k.box(G, 0.24, H, D + 0.2, k.mat('wallDark', 3, 2), W / 2 + 0.1, H / 2, 0);
  // wainscot + hazard skirting
  for (const [w, d, x, z] of [[W, 0.1, 0, -D / 2 + 0.06], [W, 0.1, 0, D / 2 - 0.06], [0.1, D, -W / 2 + 0.06, 0], [0.1, D, W / 2 - 0.06, 0]]) {
    k.box(G, w, 1.05, d, k.mat('wallDark', 3, 0.4), x, 0.52, z);
    k.box(G, w, 0.12, d, k.mat('hazard', 4, 0.12), x, 0.06, z);
    k.box(G, w, 0.08, d, 'brassDark', x, 1.08, z);
  }
  // wall ribs
  for (const x of [-5.4, -2.7, 0, 2.7, 5.4]) {
    k.box(G, 0.22, H, 0.26, 'metalDark', x, H / 2, -D / 2 + 0.14);
    k.box(G, 0.22, H, 0.26, 'metalDark', x, H / 2, D / 2 - 0.14);
  }
  for (const z of [-3.4, -0.6, 2.2, 4.6]) {
    k.box(G, 0.26, H, 0.22, 'metalDark', -W / 2 + 0.14, H / 2, z);
    k.box(G, 0.26, H, 0.22, 'metalDark', W / 2 - 0.14, H / 2, z);
  }
  // ceiling beams + pipe runs
  for (const z of [-4.2, -1.4, 1.4, 4.2]) k.box(G, W, 0.3, 0.26, 'metalDark', 0, H - 0.24, z);
  k.pipe(G, -6.8, 4.25, -5.9, -6.8, 4.25, 5.9, 0.17, 'pipeGreen', { flanges: true, flangeGap: 2.6 });
  k.pipe(G, -6.3, 4.52, -5.9, -6.3, 4.52, 5.9, 0.07, 'copper', { flanges: true, flangeGap: 3.4 });
  k.pipe(G, 6.8, 4.25, -5.9, 6.8, 4.25, 5.9, 0.16, 'pipeRust', { flanges: true, flangeGap: 2.8 });
  k.pipe(G, 6.15, 4.55, 5.0, 6.15, 4.55, -5.0, 0.06, 'pipeTeal');
  // floor drain channel across the middle
  k.box(G, 13.2, 0.035, 0.72, k.mat('hazard', 10, 0.15), 0, 0.018, 1.4);
  for (let i = 0; i < 12; i++) k.box(G, 0.5, 0.045, 0.06, 'metalBlack', -6 + i, 0.03, 1.4 + (i % 3 - 1) * 0.2);

  // ---------------------------------------------------------------- ballast tanks (rear)
  const tanks = [[-4.6, -4.65], [4.6, -4.65]];
  tanks.forEach(([x, z], i) => {
    k.cyl(G, 0.92, 0.92, 3.5, 'metalMid', x, 1.9, z, { seg: 22 });
    k.sphere(G, 0.92, 'metalMid', x, 3.65, z, { theta: PI / 2, seg: 22 });
    k.cyl(G, 0.98, 0.98, 0.16, 'brassDark', x, 0.22, z, { seg: 22 });
    for (const y of [1.1, 2.1, 3.1]) k.torus(G, 0.94, 0.045, 'brassDark', x, y, z, { rx: PI / 2, seg: 22, tub: 6 });
    for (let a = 0; a < 10; a++) {
      const an = a / 10 * PI * 2;
      k.sphere(G, 0.045, 'metal', x + Math.cos(an) * 0.96, 0.22, z + Math.sin(an) * 0.96, { seg: 6 });
    }
    k.pipe(G, x, 4.6, z, x, 4.2, z, 0.26, 'pipeGreen', { flanges: true, flangeGap: 1 });
    k.addSign(G, { title: i ? 'TANK B-2' : 'TANK B-1', sub: i ? 'STBD // 40 TON' : 'PORT // 40 TON', w: 512, h: 170, bg: '#0b1314', accent: '#f2b24b', border: true, titlePx: 76, subPx: 24, align: 'center', bar: false }, 1.3, 0.43, x, 2.55, z + 0.94);
  });
  room.collider(-5.7, -5.75, -3.5, -3.55);
  room.collider(3.5, -5.75, 5.7, -3.55);

  // ---------------------------------------------------------------- central manifold
  k.box(G, 2.4, 3.1, 0.75, 'metalDark', 0, 1.55, -5.75);
  k.box(G, 2.1, 2.7, 0.08, 'metalMid', 0, 1.55, -5.34);
  k.pipe(G, 0, 0.2, -5.75, 0, 4.5, -5.75, 0.3, 'pipeGreen', { flanges: true, flangeGap: 1.3 });
  k.pipe(G, -0.9, 2.85, -5.2, -0.9, 2.85, -3.7, 0.22, 'pipeTeal', { flanges: true, flangeGap: 0.9 });
  k.pipe(G, 0.9, 2.85, -5.2, 0.9, 2.85, -3.7, 0.22, 'pipeTeal', { flanges: true, flangeGap: 0.9 });
  k.pipe(G, -0.9, 2.85, -3.7, -4.0, 2.85, -3.7, 0.2, 'pipeTeal');
  k.pipe(G, 0.9, 2.85, -3.7, 4.0, 2.85, -3.7, 0.2, 'pipeTeal');
  room.collider(-1.25, -6.2, 1.25, -5.15);
  k.addSign(G, { title: 'SEA CHEST MANIFOLD', sub: 'CLOSE ALL THREE BEFORE VENTING', w: 768, h: 180, bg: '#12110a', accent: '#f2b24b', border: true, titlePx: 72, subPx: 25, align: 'center', bar: false }, 2.0, 0.48, 0, 3.5, -5.3);
  k.addSign(G, { title: 'DANGER', sub: 'NO VENTING WITH CHESTS OPEN', w: 512, h: 150, bg: '#b88826', accent: '#141a19', fg: '#121615', subColor: '#121615', border: true, titlePx: 74, subPx: 22, align: 'center', bar: false }, 1.2, 0.36, 0, 3.02, -5.3);

  // ---------------------------------------------------------------- valve wheels
  const valveGroup = (x, y, z, ry) => {
    const grp = new THREE.Group(); grp.position.set(x, y, z); grp.rotation.y = ry; G.add(grp);
    k.cyl(grp, 0.14, 0.14, 0.14, 'brassDark', 0, 0, 0.02, { rx: PI / 2, seg: 14 });
    k.torus(grp, 0.42, 0.055, 'redPaint', 0, 0, 0.14, { seg: 26, tub: 8 });
    k.torus(grp, 0.42, 0.03, 'brass', 0, 0, 0.16, { seg: 26, tub: 6 });
    for (let i = 0; i < 3; i++) k.box(grp, 0.82, 0.055, 0.055, 'redPaint', 0, 0, 0.15, { rz: i * PI / 3 });
    k.cyl(grp, 0.09, 0.09, 0.18, 'brass', 0, 0, 0.14, { rx: PI / 2, seg: 12 });
    return grp;
  };
  const valves = [
    valveGroup(-6.92, 1.5, -1.8, PI / 2),
    valveGroup(-0.4, 1.5, -5.22, 0),
    valveGroup(6.92, 1.5, -1.8, -PI / 2),
  ];
  room.refs.valves = valves;
  room.refs.valvePos = [
    new THREE.Vector3(-5.6, 1.5, -1.8),
    new THREE.Vector3(-0.4, 1.5, -4.65),
    new THREE.Vector3(5.6, 1.5, -1.8),
  ];
  // pipe stubs behind the wall valves
  k.pipe(G, -6.9, 1.5, -1.8, -6.1, 1.5, -1.8, 0.17, 'pipeTeal', { flanges: true, flangeGap: 0.8 });
  k.pipe(G, 6.9, 1.5, -1.8, 6.1, 1.5, -1.8, 0.17, 'pipeTeal', { flanges: true, flangeGap: 0.8 });
  k.pipe(G, -6.1, 1.5, -1.8, -6.1, 3.2, -1.8, 0.17, 'pipeTeal');
  k.pipe(G, 6.1, 1.5, -1.8, 6.1, 3.2, -1.8, 0.17, 'pipeTeal');
  k.addSign(G, { title: 'CHEST A', sub: 'PORT SIDE', w: 256, h: 120, bg: '#0b1314', accent: '#f2b24b', border: true, titlePx: 68, subPx: 22, align: 'center', bar: false }, 0.72, 0.34, -6.72, 2.22, -1.8, { ry: PI / 2 });
  k.addSign(G, { title: 'CHEST B', sub: 'CENTER', w: 256, h: 120, bg: '#0b1314', accent: '#f2b24b', border: true, titlePx: 68, subPx: 22, align: 'center', bar: false }, 0.72, 0.34, -0.4, 2.22, -5.24 });
  k.addSign(G, { title: 'CHEST C', sub: 'STBD SIDE', w: 256, h: 120, bg: '#0b1314', accent: '#f2b24b', border: true, titlePx: 68, subPx: 22, align: 'center', bar: false }, 0.72, 0.34, 6.72, 2.22, -1.8, { ry: -PI / 2 });
  if (sh === 3) {
    valves.forEach((v, i) => { if (s.valves[i]) v.rotation.z = PI * 1.35; });
  }

  // ---------------------------------------------------------------- steam leak hazard (right rear)
  const steamPos = new THREE.Vector3(5.65, 1.25, -3.15);
  k.cyl(G, 0.14, 0.14, 0.2, 'metalDark', 5.65, 1.2, -3.35, { rz: PI / 2, seg: 10 });
  const steam = new Plume({ count: 26, radius: 0.08, spread: 0.55, height: 1.7, color: 0xd8f6ff, size: 0.2, opacity: 0.48, speed: 0.9, drift: [-0.25, 0.15, 0.1] });
  steam.points.position.copy(steamPos); G.add(steam.points); room.animated.push(steam);
  const steamL = new THREE.PointLight(0xbfe6ff, 3, 4, 2); steamL.position.set(5.4, 1.6, -3.0); G.add(steamL);
  k.addSign(G, { title: 'STEAM LEAK', sub: 'HOT — 140°C', w: 384, h: 190, bg: '#b88826', accent: '#141a19', fg: '#121615', subColor: '#121615', border: true, titlePx: 68, subPx: 26, align: 'center', bar: false, hazard: true }, 0.8, 0.4, 6.9, 2.3, -3.15, { ry: -PI / 2 });

  // ---------------------------------------------------------------- vent console (front right)
  const conX = 5.1, conZ = 4.65;
  k.box(G, 1.75, 0.86, 0.72, 'metalDark', conX, 0.43, conZ);
  k.box(G, 1.85, 0.08, 0.82, 'metalMid', conX, 0.9, conZ);
  k.box(G, 1.55, 0.9, 0.16, 'metalMid', conX, 1.42, conZ + 0.28);
  k.box(G, 1.62, 0.14, 0.45, 'metalDark', conX, 1.0, conZ - 0.2, { rx: -0.45 });
  // big pressure gauge
  const gauge = new THREE.Group(); gauge.position.set(conX, 1.72, conZ + 0.12); gauge.rotation.y = PI; G.add(gauge);
  k.cyl(gauge, 0.34, 0.34, 0.08, 'brassDark', 0, 0, 0, { rx: PI / 2, seg: 22 });
  k.cyl(gauge, 0.28, 0.28, 0.09, 'glowWhite', 0, 0, 0.015, { rx: PI / 2, seg: 22 });
  const gaugeNeedle = new THREE.Group(); gaugeNeedle.position.set(0, 0, 0.07); gauge.add(gaugeNeedle);
  k.box(gaugeNeedle, 0.035, 0.23, 0.025, 'glowRed', 0, 0.09, 0);
  k.sphere(gaugeNeedle, 0.05, 'metalDark', 0, 0, 0.01, { seg: 10 });
  room.refs.gaugeNeedle = gaugeNeedle;
  room.refs.gauge = gauge;
  // annunciator lamps
  const lampA = k.sphere(G, 0.055, sh === 3 && s.drained ? 'glowGreen' : 'glowRed', conX - 0.52, 1.28, conZ - 0.34, { seg: 10 });
  const lampB = k.sphere(G, 0.055, sh === 3 && s.valves.every(Boolean) ? 'glowGreen' : 'glowRed', conX, 1.28, conZ - 0.34, { seg: 10 });
  const lampC = k.sphere(G, 0.055, 'glowAmber', conX + 0.52, 1.28, conZ - 0.34, { seg: 10 });
  room.refs.consoleLampB = lampB;
  // vent lever
  const ventLever = new THREE.Group(); ventLever.position.set(conX + 0.55, 1.42, conZ - 0.3); G.add(ventLever);
  k.box(ventLever, 0.07, 0.42, 0.09, 'brass', 0, 0.16, 0);
  k.sphere(ventLever, 0.075, 'redPaint', 0, 0.38, 0, { seg: 10 });
  ventLever.rotation.x = 0.5;
  room.refs.ventLever = ventLever;
  k.addSign(G, { title: 'BALLAST VENT', sub: 'HOLD TO DUMP TANK PRESSURE', w: 640, h: 160, bg: '#0b1314', accent: '#f2b24b', border: true, titlePx: 70, subPx: 24, align: 'center', bar: false }, 1.5, 0.38, conX, 2.38, conZ + 0.34, { ry: PI });
  k.addSign(G, { title: 'PRESSURE', sub: 'PSI × 100', w: 256, h: 96, bg: '#0b1314', accent: '#f2b24b', border: false, titlePx: 54, subPx: 20, align: 'center', bar: false }, 0.48, 0.18, conX, 2.12, conZ + 0.12, { ry: PI });
  room.collider(conX - 0.95, conZ - 0.22, conX + 0.95, conZ + 0.48);
  // drain grate spray point
  const drainSpray = new Plume({ count: 30, radius: 0.35, spread: 1.1, height: 2.4, color: 0xcdf5ef, size: 0.2, opacity: 0.5, speed: 1.4, drift: [0, 0.2, 0], additive: false });
  drainSpray.points.position.set(0, 0.15, 1.4); drainSpray.points.visible = false; G.add(drainSpray.points); room.animated.push(drainSpray);
  room.refs.drainSpray = drainSpray;
  if (sh === 3 && s.drained) {
    drainSpray.points.visible = true;
    ventLever.rotation.x = -0.6;
  }

  // ---------------------------------------------------------------- clutter
  // tool rack & spares along the left front wall
  k.box(G, 0.16, 1.2, 2.4, 'metalDark', -7.0, 1.55, 2.6, { ry: 0.0 });
  for (let i = 0; i < 4; i++) {
    k.cyl(G, 0.025, 0.025, 0.7, 'metal', -6.86, 1.7, 1.75 + i * 0.52, { rz: 0.12, seg: 6 });
    k.box(G, 0.08, 0.16, 0.18, ['redPaint', 'yellowPaint', 'tealPaint', 'greenPaint'][i], -6.86, 1.36, 1.75 + i * 0.52);
  }
  k.addSign(G, { title: 'BALLAST CONTROL', sub: 'SECTOR B // FLOOD & TRIM', w: 768, h: 210, bg: '#0b1415', accent: '#f2b24b', border: true, titlePx: 88, subPx: 28, align: 'center', bar: false }, 3.0, 0.82, 0, 3.15, -6.2 });
  // crates near center-left
  k.box(G, 0.9, 0.78, 0.9, 'greenPaint', -2.9, 0.39, 3.4, { ry: 0.22 });
  k.box(G, 0.72, 0.5, 0.72, 'metalMid', -2.86, 1.03, 3.42, { ry: -0.12 });
  room.collider(-3.5, 2.8, -2.3, 4.0);
  k.box(G, 0.95, 0.9, 0.95, 'metalMid', 2.2, 0.45, -3.2, { ry: 0.1 });
  room.collider(1.65, -3.75, 2.75, -2.65);
  // coiled hoses
  for (let i = 0; i < 3; i++) k.torus(G, 0.34 - i * 0.04, 0.04, 'rubber', -5.4, 0.05 + i * 0.07, 3.6, { rx: PI / 2, seg: 18, tub: 6 });
  // ladder to upper catwalk
  for (const x of [-2.1, -1.5]) k.pipe(G, x, 0.1, -3.9, x, 4.4, -3.9, 0.035, 'yellowPaint');
  for (let y = 0.4; y < 4.4; y += 0.42) k.pipe(G, -2.1, y, -3.9, -1.5, y, -3.9, 0.028, 'yellowPaint');

  // portal home (south wall, left of center)
  room.addPortal({ id: 'moonpool', x: -4.6, z: 6.25, ry: PI, title: 'MOON POOL', sub: 'DECOMPRESSION LEVEL', dest: 'moonpool' });
  k.addSign(G, { title: 'SECTOR B', sub: 'BALLAST CONTROL // HEARING PROTECTION', w: 640, h: 170, bg: '#0b1415', accent: '#7fd7d0', border: true, titlePx: 72, subPx: 24, align: 'center', bar: false }, 2.6, 0.66, 3.2, 2.95, 6.23, { ry: PI });

  // ---------------------------------------------------------------- lighting
  const fixtures = [[-4.4, 1.2, 0xffd2a0, 28, 'flicker'], [3.6, -2.2, 0xb9ded6, 30, 'flicker'], [1.8, 4.2, 0xffd2a0, 22, 'steady']];
  fixtures.forEach(([x, z, color, inten, mode]) => {
    k.box(G, 1.25, 0.1, 0.3, 'metalDark', x, 4.68, z);
    k.box(G, 1.05, 0.04, 0.2, 'glowWarm', x, 4.61, z);
    k.glowSprite(G, color, 1.5, x, 4.56, z, 0.24);
    const L = new THREE.PointLight(color, inten, 12, 1.65);
    L.position.set(x, 4.36, z);
    room.addLight(L, { mode });
  });
  overlayRedBeacon(G, k, room);
  k.addDust(G, { bounds: { x1: -7, x2: 7, y1: 0.2, y2: 4.6, z1: -6, z2: 6 }, count: 96, color: 0xa8d6d2, size: 0.036, opacity: 0.24 });

  // ---------------------------------------------------------------- interactions
  for (let i = 0; i < 3; i++) {
    room.interact({
      id: 'ballast-valve-' + i, pos: room.refs.valvePos[i], radius: 2.15, dot: 0.12, priority: 3,
      kind: 'hold', hold: 1.15,
      enabled: () => sh === 3 && !s.valves[i],
      prompt: () => (sh === 3 && !s.valves[i] ? `Hold E — close sea-chest valve ${'ABC'[i]}` : null),
      onPress: () => g.closeBallastValve(i, room),
    });
  }
  room.interact({
    id: 'ballast-vent', pos: new THREE.Vector3(conX, 1.3, conZ - 0.42), radius: 2.25, dot: 0.12, priority: 4,
    kind: 'hold', hold: 2.0,
    canHold: () => s.valves.every(Boolean),
    enabled: () => sh === 3,
    prompt: () => {
      if (sh !== 3 || s.drained) return null;
      const n = s.valves.filter(Boolean).length;
      return n >= 3 ? 'Hold E — vent the ballast tank' : `Sea chests still open (${n}/3)`;
    },
    onPress: () => g.ventBallast(room),
  });

  // ---------------------------------------------------------------- gauge + hazard tickers
  room.tick((dt, t) => {
    let target = 1.15 - s.valves.filter(Boolean).length * 0.28;
    if (s.drained) target = 0.28;
    target += Math.sin(t * 2.1) * 0.025;
    gaugeNeedle.rotation.z = damp(gaugeNeedle.rotation.z, target, 3.2, dt);
    lampB.material = k.mat(sh === 3 && s.valves.every(Boolean) ? 'glowGreen' : 'glowRed');
    if (sh === 3 && g.mode === 'playing' && !s.drained) {
      const p = g.player;
      const dx = p.x - 5.6, dz = p.z - 3.15;
      if (dx * dx + dz * dz < 0.95 * 0.95) {
        g.damage(dt * 13, 'A steam jet cut through your suit seals.');
      }
    }
  });

  // ---------------------------------------------------------------- The Bent
  if (sh === 3) {
    room.bentSpawns.push({ x: 2.4, z: -4.25, yaw: -0.4, state: 'DORMANT', pose: 'slump', tag: 'ballast-bent' });
  }

  return room;
}

function overlayRedBeacon(G, k, room) {
  k.cyl(G, 0.09, 0.11, 0.16, 'glowRed', 0.2, 3.88, 5.1, { seg: 12 });
  k.cyl(G, 0.12, 0.12, 0.06, 'metalDark', 0.2, 3.77, 5.1, { seg: 12 });
  const L = new THREE.PointLight(0xff3e1c, 4, 7, 2);
  L.position.set(0.2, 3.7, 5.1);
  room.addLight(L, { mode: 'alarm', emergency: true });
}
