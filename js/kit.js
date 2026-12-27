// DEADWEIGHT — material, sign, mesh and hard-suit prop kit.
import * as THREE from 'three';
import { buildTextures } from './textures.js';
import { softDotTexture } from './fx.js';

const TAU = Math.PI * 2;

function fitFont(ctx, text, maxW, startPx, weight, family) {
  let px = startPx;
  do {
    ctx.font = `${weight} ${px}px ${family}`;
    if (ctx.measureText(text).width <= maxW) break;
    px -= 2;
  } while (px > 8);
  return px;
}

function drawHazard(ctx, x, y, w, h, step = 22, a = '#d0942d', b = '#111615') {
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.fillStyle = a; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = b;
  for (let i = x - h; i < x + w + h; i += step * 2) {
    ctx.beginPath(); ctx.moveTo(i, y + h); ctx.lineTo(i + step, y + h); ctx.lineTo(i + step + h, y); ctx.lineTo(i + h, y); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

export class WorldKit {
  constructor(scene, renderer, fx) {
    this.scene = scene;
    this.fx = fx;
    this.textures = buildTextures(renderer);
    this.cache = new Map();
    this.signCache = new Map();
    this.defs = {
      wallBell: { tex: 'wallBell', roughness: 0.78, metalness: 0.32 },
      wallTeal: { tex: 'wallTeal', roughness: 0.8, metalness: 0.36 },
      wallGreen: { tex: 'wallGreen', roughness: 0.84, metalness: 0.24 },
      wallCream: { tex: 'wallCream', roughness: 0.9, metalness: 0.08 },
      wallDark: { tex: 'wallDark', roughness: 0.82, metalness: 0.42 },
      wallRust: { tex: 'wallRust', roughness: 0.68, metalness: 0.5 },
      ceiling: { tex: 'ceiling', roughness: 0.88, metalness: 0.28 },
      floorSteel: { tex: 'floorSteel', roughness: 0.64, metalness: 0.55 },
      floorGrate: { tex: 'floorGrate', roughness: 0.7, metalness: 0.5 },
      floorTiles: { tex: 'floorTiles', roughness: 0.9, metalness: 0.05 },
      hazard: { tex: 'hazard', roughness: 0.72, metalness: 0.25 },
      rust: { tex: 'rust', roughness: 0.9, metalness: 0.2 },
      trenchFloor: { tex: 'trenchFloor', roughness: 0.96, metalness: 0.02 },
      metal: { color: 0x52605e, roughness: 0.44, metalness: 0.8 },
      metalMid: { color: 0x364443, roughness: 0.55, metalness: 0.65 },
      metalDark: { color: 0x1a2526, roughness: 0.56, metalness: 0.62 },
      metalBlack: { color: 0x080c0d, roughness: 0.62, metalness: 0.5 },
      brass: { color: 0xb28b4a, roughness: 0.32, metalness: 0.85 },
      brassDark: { color: 0x6c5730, roughness: 0.46, metalness: 0.75 },
      copper: { color: 0xa8623e, roughness: 0.42, metalness: 0.8 },
      redPaint: { color: 0xa3301c, roughness: 0.52, metalness: 0.34 },
      orangePaint: { color: 0xcc6420, roughness: 0.54, metalness: 0.3 },
      yellowPaint: { color: 0xc0932e, roughness: 0.55, metalness: 0.3 },
      greenPaint: { color: 0x3d684c, roughness: 0.6, metalness: 0.28 },
      tealPaint: { color: 0x2d6a6e, roughness: 0.56, metalness: 0.35 },
      whitePaint: { color: 0xb8b3a2, roughness: 0.66, metalness: 0.2 },
      pipeGreen: { color: 0x335148, roughness: 0.5, metalness: 0.62 },
      pipeTeal: { color: 0x285361, roughness: 0.46, metalness: 0.62 },
      pipeRust: { color: 0x6b4027, roughness: 0.62, metalness: 0.5 },
      rubber: { color: 0x111616, roughness: 0.94, metalness: 0.02 },
      black: { color: 0x030607, roughness: 0.78, metalness: 0.2 },
      fabric: { color: 0x6c614d, roughness: 0.98, metalness: 0 },
      mattress: { color: 0x99907a, roughness: 0.98, metalness: 0 },
      blanket: { color: 0x4a5948, roughness: 0.98, metalness: 0 },
      paper: { color: 0xc8bea4, roughness: 0.95, metalness: 0, side: THREE.DoubleSide },
      rope: { color: 0x8c7c5d, roughness: 0.92, metalness: 0.02 },
      rock: { color: 0x263a3a, roughness: 0.96, metalness: 0.02, flatShading: true },
      rockDark: { color: 0x142324, roughness: 0.98, metalness: 0.02, flatShading: true },
      glass: { color: 0x03171f, roughness: 0.16, metalness: 0.25, emissive: 0x0b3540, emissiveIntensity: 0.8, transparent: true, opacity: 0.86 },
      glassDark: { color: 0x020a0d, roughness: 0.18, metalness: 0.3, emissive: 0x061e27, emissiveIntensity: 0.5 },
      glowAmber: { color: 0x2a1906, emissive: 0xffab3d, emissiveIntensity: 3.4, roughness: 0.45, metalness: 0.1 },
      glowWarm: { color: 0x2a2418, emissive: 0xffdda6, emissiveIntensity: 3.6, roughness: 0.4, metalness: 0.1 },
      glowCyan: { color: 0x062224, emissive: 0x55e0d6, emissiveIntensity: 3.0, roughness: 0.4, metalness: 0.1 },
      glowGreen: { color: 0x062010, emissive: 0x6cff9f, emissiveIntensity: 3.0, roughness: 0.4, metalness: 0.1 },
      glowRed: { color: 0x2a0904, emissive: 0xff3d1d, emissiveIntensity: 3.6, roughness: 0.4, metalness: 0.1 },
      glowOrange: { color: 0x2a1004, emissive: 0xff7b22, emissiveIntensity: 3.8, roughness: 0.4, metalness: 0.1 },
      glowWhite: { color: 0x292720, emissive: 0xfff2d8, emissiveIntensity: 3.4, roughness: 0.4, metalness: 0.1 },
      glowOff: { color: 0x141919, emissive: 0x000000, emissiveIntensity: 0, roughness: 0.5, metalness: 0.2 },
      suitCanvas: { tex: 'suitCanvas', roughness: 0.94, metalness: 0.02 },
    };
  }

  mat(name, rx = 1, ry = 1) {
    const key = `${name}@${rx.toFixed(2)}x${ry.toFixed(2)}`;
    let m = this.cache.get(key);
    if (m) return m;
    const def = this.defs[name];
    if (!def) throw new Error('Unknown material: ' + name);
    const params = { ...def };
    if (def.tex) {
      let t = this.textures[def.tex];
      if (rx !== 1 || ry !== 1) { t = t.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); }
      params.map = t;
    }
    delete params.tex;
    m = new THREE.MeshStandardMaterial(params);
    this.cache.set(key, m);
    return m;
  }

  ownMat(name, rx = 1, ry = 1) { return this.mat(name, rx, ry).clone(); }

  // ------------------------------------------------------------------ primitives
  _mat(mat) { return typeof mat === 'string' ? this.mat(mat) : mat; }
  _rot(o, m) { if (o.rx) m.rotation.x = o.rx; if (o.ry) m.rotation.y = o.ry; if (o.rz) m.rotation.z = o.rz; return m; }

  box(parent, w, h, d, mat, x = 0, y = 0, z = 0, o = {}) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), this._mat(mat));
    m.position.set(x, y, z); this._rot(o, m); parent.add(m); return m;
  }
  cyl(parent, rTop, rBot, h, mat, x = 0, y = 0, z = 0, o = {}) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, o.seg || 12, 1, !!o.open), this._mat(mat));
    m.position.set(x, y, z); this._rot(o, m); parent.add(m); return m;
  }
  sphere(parent, r, mat, x = 0, y = 0, z = 0, o = {}) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, o.seg || 12, o.seg ? Math.max(5, (o.seg * 0.7) | 0) : 8, 0, TAU, 0, o.theta || Math.PI), this._mat(mat));
    m.position.set(x, y, z);
    if (o.sx || o.sy || o.sz) m.scale.set(o.sx || 1, o.sy || 1, o.sz || 1);
    this._rot(o, m); parent.add(m); return m;
  }
  torus(parent, R, tube, mat, x = 0, y = 0, z = 0, o = {}) {
    const m = new THREE.Mesh(new THREE.TorusGeometry(R, tube, o.tub || 8, o.seg || 20, o.arc || TAU), this._mat(mat));
    m.position.set(x, y, z); this._rot(o, m); parent.add(m); return m;
  }
  plane(parent, w, h, mat, x = 0, y = 0, z = 0, o = {}) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h, o.segX || 1, o.segY || 1), this._mat(mat));
    m.position.set(x, y, z); this._rot(o, m); parent.add(m); return m;
  }
  capsule(parent, r, len, mat, x = 0, y = 0, z = 0, o = {}) {
    const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 4, 10), this._mat(mat));
    m.position.set(x, y, z); if (o.sx || o.sy || o.sz) m.scale.set(o.sx || 1, o.sy || 1, o.sz || 1);
    this._rot(o, m); parent.add(m); return m;
  }
  ico(parent, r, mat, x = 0, y = 0, z = 0, o = {}) {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, o.detail ?? 1), this._mat(mat));
    m.position.set(x, y, z); if (o.sx || o.sy || o.sz) m.scale.set(o.sx || 1, o.sy || 1, o.sz || 1);
    this._rot(o, m); parent.add(m); return m;
  }
  pipe(parent, ax, ay, az, bx, by, bz, radius, mat, o = {}) {
    const a = new THREE.Vector3(ax, ay, az), b = new THREE.Vector3(bx, by, bz);
    const dir = b.clone().sub(a), len = dir.length();
    const m = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, len, o.seg || 10, 1, false), this._mat(mat));
    m.position.copy(a).add(b).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    parent.add(m);
    if (o.flanges) {
      const n = Math.max(2, Math.round(len / (o.flangeGap || 2.6)));
      for (let i = 0; i <= n; i++) {
        const f = new THREE.Mesh(new THREE.CylinderGeometry(radius * 1.45, radius * 1.45, 0.09, o.seg || 10), this.mat(o.flangeMat || 'metalDark'));
        f.position.copy(a).lerp(b, i / n); f.quaternion.copy(m.quaternion); parent.add(f);
      }
    }
    return m;
  }
  tube(parent, pts, radius, mat, o = {}) {
    const curve = new THREE.CatmullRomCurve3(pts.map(p => p.isVector3 ? p : new THREE.Vector3(...p)), !!o.closed, 'catmullrom', 0.4);
    const geo = new THREE.TubeGeometry(curve, o.seg || 24, radius, o.radial || 5, !!o.closed);
    const m = new THREE.Mesh(geo, this._mat(mat)); parent.add(m); return m;
  }

  // ------------------------------------------------------------------ signs
  signTexture(spec) {
    const s = typeof spec === 'string' ? { title: spec } : spec;
    const key = JSON.stringify(s);
    if (this.signCache.has(key)) return this.signCache.get(key);
    const w = s.w || 512, h = s.h || 256;
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    const bg = s.bg || '#0d1718', fg = s.fg || '#ebe2cd', accent = s.accent || '#f2b24b';
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    // painted-metal grunge
    for (let i = 0; i < 110; i++) {
      const x = Math.random() * w, y = Math.random() * h, r = 2 + Math.random() * 22;
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,240,210,.035)' : 'rgba(0,0,0,.07)';
      ctx.beginPath(); ctx.ellipse(x, y, r, r * (0.3 + Math.random() * 0.7), Math.random() * 3, 0, 7); ctx.fill();
    }
    const top = s.hazard ? Math.round(h * 0.105) : 0;
    if (top) { drawHazard(ctx, 0, 0, w, top, Math.max(14, Math.round(h * 0.065))); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(0, top, w, 4); }
    const pad = Math.round(h * 0.12);
    if (s.border !== false) {
      ctx.strokeStyle = accent; ctx.globalAlpha = 0.55; ctx.lineWidth = Math.max(2, h * 0.012);
      ctx.strokeRect(Math.max(8, h * 0.035), Math.max(8, h * 0.035), w - Math.max(16, h * 0.07), h - Math.max(16, h * 0.07)); ctx.globalAlpha = 1;
    }
    const align = s.align || 'left';
    const x = align === 'center' ? w / 2 : pad + (s.bar === false ? 0 : Math.round(h * 0.03));
    if (align === 'left' && s.bar !== false) { ctx.fillStyle = accent; ctx.fillRect(0, top, Math.max(7, Math.round(h * 0.042)), h - top); }
    ctx.textBaseline = 'middle'; ctx.textAlign = align;
    const avail = w - (align === 'center' ? pad * 2 : pad * 2 + h * 0.05);
    const hasTitle = !!s.title, hasSub = !!s.sub, hasFoot = !!s.foot;
    const bodyTop = top + Math.max(top, 6);
    const bodyH = h - bodyTop;
    let titleY, subY, footY;
    if (hasTitle && hasSub && hasFoot) { titleY = bodyTop + bodyH * 0.33; subY = bodyTop + bodyH * 0.66; footY = h - Math.max(18, bodyH * 0.1) - (hasFoot ? 0 : 0); }
    else if (hasTitle && hasSub) { titleY = bodyTop + bodyH * 0.38; subY = bodyTop + bodyH * 0.76; footY = h - 20; }
    else if (hasTitle) { titleY = top + (h - top) * 0.5; subY = 0; footY = h - 20; }
    else { titleY = 0; subY = top + (h - top) * 0.45; footY = top + (h - top) * 0.78; }
    if (hasTitle) {
      const start = s.titlePx || Math.round(bodyH * (hasSub ? 0.52 : 0.62));
      ctx.fillStyle = fg;
      const px = fitFont(ctx, s.title, avail, start, 800, '"Barlow Condensed", "Arial Narrow", sans-serif');
      ctx.fillText(s.title, x, titleY);
    }
    if (hasSub) {
      ctx.fillStyle = s.subColor || accent;
      const px = fitFont(ctx, s.sub, avail, s.subPx || Math.round(bodyH * (hasFoot ? 0.18 : 0.23)), 600, '"IBM Plex Mono", monospace');
      ctx.fillText(s.sub, x, subY);
    }
    if (hasFoot) {
      ctx.fillStyle = s.footColor || '#93a09a';
      const px = fitFont(ctx, s.foot, avail, Math.round(bodyH * 0.12), 400, '"IBM Plex Mono", monospace');
      ctx.fillText(s.foot, x, footY);
    }
    // edge wear
    ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = Math.max(3, h * 0.025); ctx.strokeRect(0, 0, w, h);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    this.signCache.set(key, tex);
    return tex;
  }

  signMaterial(spec) {
    const key = 'mat:' + JSON.stringify(spec);
    if (this.signCache.has(key)) return this.signCache.get(key);
    const m = new THREE.MeshBasicMaterial({ map: this.signTexture(spec), toneMapped: false, transparent: true });
    this.signCache.set(key, m);
    return m;
  }

  addSign(parent, spec, w, h, x, y, z, o = {}) {
    const m = this.plane(parent, w, h, this.signMaterial({ ...spec, w: spec.w || 512, h: spec.h || Math.round(512 * h / w) }), x, y, z, o);
    m.renderOrder = 1;
    return m;
  }

  // soft glow plane (billboard not needed for wall lights)
  glowSprite(parent, color, size, x, y, z, opacity = 0.6) {
    const mat = new THREE.SpriteMaterial({ color, map: softDotTexture(), transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, toneMapped: false });
    const s = new THREE.Sprite(mat); s.scale.setScalar(size); s.position.set(x, y, z); s.renderOrder = 3; parent.add(s); return s;
  }

  addDust(parent, opts) { const d = makeDustLazy(opts); parent.add(d); return d; }
}

// Lazy import indirection avoided: tiny local helper mirrors fx.makeDust.
import { makeDust } from './fx.js';
function makeDustLazy(opts) { return makeDust(opts); }

// --------------------------------------------------------------------------
// Vintage canvas hard-suit. Local forward is -Z. Origin at the boots.
// --------------------------------------------------------------------------
export function createSuit(kit, { withCore = false, pose = 'stand', suitNumber = '03' } = {}) {
  const root = new THREE.Group();
  const canvasMat = kit.mat('suitCanvas', 2, 2);
  const canvasDark = kit.mat('brassDark');
  const canvas = kit.mat('suitCanvas', 2, 2);

  const body = new THREE.Group(); root.add(body);
  // hips / weight belt
  kit.cyl(body, 0.32, 0.3, 0.24, 'rubber', 0, 0.98, 0, { seg: 12, sz: 0.74 });
  kit.cyl(body, 0.335, 0.335, 0.085, 'brassDark', 0, 1.03, 0, { seg: 12, sz: 0.76 });
  kit.box(body, 0.15, 0.13, 0.06, 'brass', 0, 1.03, -0.26);
  // torso
  const torso = kit.capsule(body, 0.3, 0.52, canvas, 0, 1.34, 0, { sz: 0.74 });
  // chest breastplate + valve + patch
  kit.box(body, 0.43, 0.29, 0.075, 'brassDark', 0, 1.45, -0.2);
  kit.box(body, 0.33, 0.035, 0.03, 'brass', 0, 1.545, -0.24);
  kit.cyl(body, 0.055, 0.062, 0.09, 'brass', -0.11, 1.36, -0.25, { rx: Math.PI / 2, seg: 10 });
  kit.torus(body, 0.075, 0.022, 'copper', -0.11, 1.36, -0.3, { seg: 12, tub: 6 });
  kit.addSign(body, { title: 'ORPHEUS-4', sub: `DIVER ${suitNumber}`, w: 256, h: 128, bg: '#161c19', accent: '#c69a4e', fg: '#e8d9b5', border: true, bar: false, align: 'center', titlePx: 50, subPx: 23 }, 0.2, 0.1, 0.09, 1.45, -0.243, { ry: Math.PI });
  // back rebreather hump
  kit.box(body, 0.42, 0.46, 0.17, 'brassDark', 0, 1.38, 0.25);
  kit.cyl(body, 0.075, 0.075, 0.5, 'metal', -0.14, 1.38, 0.34, { seg: 10 });
  kit.cyl(body, 0.075, 0.075, 0.5, 'metal', 0.14, 1.38, 0.34, { seg: 10 });
  // harness straps
  kit.box(body, 0.075, 0.88, 0.04, 'rubber', -0.21, 1.38, -0.2, { rz: 0.14 });
  kit.box(body, 0.075, 0.88, 0.04, 'rubber', 0.21, 1.38, -0.2, { rz: -0.14 });
  kit.box(body, 0.1, 0.09, 0.055, 'brass', -0.18, 1.27, -0.225);
  // neck ring — empty, no helmet
  kit.cyl(body, 0.235, 0.255, 0.15, 'brassDark', 0, 1.71, 0, { seg: 16 });
  kit.torus(body, 0.255, 0.055, 'brass', 0, 1.79, 0, { rx: Math.PI / 2, seg: 20, tub: 8 });
  kit.cyl(body, 0.2, 0.2, 0.04, 'black', 0, 1.785, 0, { seg: 16 });
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; kit.sphere(body, 0.028, 'metal', Math.cos(a) * 0.255, 1.79, Math.sin(a) * 0.255, { seg: 7 }); }
  // corrugated chest hose looping to the back
  const hosePts = [[-0.12, 1.37, -0.3], [-0.34, 1.22, -0.25], [-0.42, 1.02, -0.05], [-0.3, 0.98, 0.24], [0.0, 1.12, 0.35], [0.13, 1.36, 0.34]];
  kit.tube(body, hosePts, 0.036, 'rubber', { seg: 26, radial: 6 });

  // arms
  function makeArm(side) {
    const arm = new THREE.Group(); arm.position.set(side * 0.41, 1.58, 0); body.add(arm);
    kit.sphere(arm, 0.175, canvas, 0, 0.03, 0, { sx: 1.05, sy: 0.9, sz: 0.9, seg: 10 });
    kit.cyl(arm, 0.122, 0.108, 0.42, canvas, 0, -0.22, 0, { seg: 10 });
    kit.torus(arm, 0.12, 0.032, 'brassDark', 0, -0.42, 0, { rx: Math.PI / 2, seg: 14, tub: 6 });
    const elbow = new THREE.Group(); elbow.position.set(0, -0.43, 0); arm.add(elbow);
    kit.cyl(elbow, 0.112, 0.095, 0.38, canvas, 0, -0.19, 0, { seg: 10 });
    kit.torus(elbow, 0.105, 0.032, 'brass', 0, -0.36, 0, { rx: Math.PI / 2, seg: 14, tub: 6 });
    kit.sphere(elbow, 0.125, 'brassDark', 0, -0.43, -0.01, { sy: 0.82, sz: 1.25, seg: 10 });
    return { arm, elbow };
  }
  const L = makeArm(-1), R = makeArm(1);
  // legs
  function makeLeg(side) {
    const leg = new THREE.Group(); leg.position.set(side * 0.165, 0.92, 0); root.add(leg);
    kit.cyl(leg, 0.155, 0.135, 0.42, canvas, 0, -0.21, 0, { seg: 10 });
    kit.torus(leg, 0.14, 0.034, 'brassDark', 0, -0.4, 0, { rx: Math.PI / 2, seg: 14, tub: 6 });
    const knee = new THREE.Group(); knee.position.set(0, -0.42, 0); leg.add(knee);
    kit.sphere(knee, 0.14, canvas, 0, 0, 0, { sz: 1.05, seg: 9 });
    kit.cyl(knee, 0.135, 0.115, 0.38, canvas, 0, -0.19, 0, { seg: 10 });
    kit.torus(knee, 0.122, 0.034, 'brassDark', 0, -0.36, 0, { rx: Math.PI / 2, seg: 14, tub: 6 });
    // weighted magnetic boot
    kit.box(knee, 0.255, 0.17, 0.4, 'rubber', 0, -0.395, -0.07);
    kit.box(knee, 0.27, 0.09, 0.43, 'metalDark', 0, -0.445, -0.075);
    kit.box(knee, 0.275, 0.058, 0.11, 'brass', 0, -0.445, -0.25);
    return { leg, knee };
  }
  const LL = makeLeg(-1), RL = makeLeg(1);

  // The Bent: pale siphonophore colony curled inside the empty neck ring
  const coreGroup = new THREE.Group(); coreGroup.position.set(0, 1.83, 0); root.add(coreGroup);
  const coreMat = new THREE.MeshStandardMaterial({ color: 0xffe9df, emissive: 0x7de6da, emissiveIntensity: 1.15, roughness: 0.22, metalness: 0.05, transparent: true, opacity: 0.9 });
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.205, 1), coreMat); core.position.y = 0.05; coreGroup.add(core);
  const inner = new THREE.Mesh(new THREE.IcosahedronGeometry(0.12, 1), new THREE.MeshBasicMaterial({ color: 0xeafff8, transparent: true, opacity: 0.8, toneMapped: false })); inner.position.set(0.02, 0.09, -0.04); coreGroup.add(inner);
  for (let i = 0; i < 7; i++) {
    const a = i / 7 * TAU, r = 0.16 + (i % 3) * 0.035;
    const ten = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.2 + (i % 2) * 0.1, 3, 6), coreMat);
    ten.position.set(Math.cos(a) * r, 0.02 + (i % 3) * 0.055, Math.sin(a) * r);
    ten.rotation.set(0.6 + Math.sin(a) * 0.7, a, a + 0.5 * Math.cos(a));
    coreGroup.add(ten);
  }
  const glowMat = new THREE.SpriteMaterial({ color: 0x9ff4e8, map: softDotTexture(), transparent: true, opacity: 0.34, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const glow = new THREE.Sprite(glowMat); glow.scale.setScalar(0.95); glow.position.y = 0.05; coreGroup.add(glow);
  coreGroup.visible = false;

  const model = {
    root, body, armL: L.arm, armR: R.arm, elbowL: L.elbow, elbowR: R.elbow,
    legL: LL.leg, legR: RL.leg, kneeL: LL.knee, kneeR: RL.knee,
    coreGroup, coreMat, core, inner, glow, glowMat, coreScale: 1, pose: '',
  };
  setSuitPose(model, pose);
  if (withCore) { coreGroup.visible = true; coreScale = 1; }

  function coreScale(v) { coreGroup.scale.setScalar(v); model.coreScale = v; }
  model.setCore = (v) => { coreGroup.scale.setScalar(v); model.coreScale = v; model._coreSet = true; };
  model.setCore(0);
  if (withCore) model.setCore(1);
  return model;
}

export function setSuitPose(model, pose) {
  if (model.pose === pose) return;
  model.pose = pose;
  const set = (o, x, y, z) => o.rotation.set(x, y, z);
  if (pose === 'slump') {
    model.body.position.y = -0.3; set(model.body, 0.1, 0, 0.08);
    set(model.legL, 1.28, 0.08, 0.16); set(model.legR, 1.12, -0.1, -0.26);
    set(model.kneeL, -1.2, 0, 0); set(model.kneeR, -1.32, 0, 0);
    set(model.armL, 0.42, 0.1, 0.22); set(model.armR, 0.55, -0.1, -0.2);
    set(model.elbowL, 0.65, 0, 0); set(model.elbowR, 0.8, 0, 0);
  } else if (pose === 'reach') {
    model.body.position.y = 0; set(model.body, -0.14, 0, 0);
    set(model.legL, 0.12, 0, 0.08); set(model.legR, -0.16, 0, -0.08);
    set(model.kneeL, 0.16, 0, 0); set(model.kneeR, 0.22, 0, 0);
    set(model.armL, 1.28, 0.12, 0.24); set(model.armR, 1.14, -0.12, -0.24);
    set(model.elbowL, 0.34, 0, 0); set(model.elbowR, 0.48, 0, 0);
  } else {
    model.body.position.y = 0; set(model.body, 0, 0, 0);
    set(model.legL, 0, 0, 0.055); set(model.legR, 0, 0, -0.055);
    set(model.kneeL, 0.04, 0, 0); set(model.kneeR, 0.04, 0, 0);
    set(model.armL, 0.12, 0, 0.15); set(model.armR, 0.12, 0, -0.15);
    set(model.elbowL, 0.3, 0, 0); set(model.elbowR, 0.3, 0, 0);
  }
}
