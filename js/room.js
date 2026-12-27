// DEADWEIGHT — room instance: collision bounds, lights, portals, interactables.
import * as THREE from 'three';

const TAU = Math.PI * 2;

export class Room {
  constructor(game, key, opts = {}) {
    this.game = game;
    this.kit = game.kit;
    this.key = key;
    this.group = new THREE.Group();
    this.group.name = 'room-' + key;
    game.scene.add(this.group);

    this.bounds = { x1: opts.x1 ?? -10, x2: opts.x2 ?? 10, z1: opts.z1 ?? -10, z2: opts.z2 ?? 10 };
    this.colliders = [];
    this.interactables = [];
    this.portals = {};
    this.lights = [];
    this.tickers = [];
    this.animated = [];
    this.bentSpawns = [];
    this.refs = {};
    this.props = {};
    this.spawns = {};
    this.defaultSpawn = { x: 0, z: 0, yaw: 0 };
    this.surface = opts.surface || 'metal';
    this.depth = opts.depth ?? 920;

    this.background = opts.background ?? 0x020506;
    this.fogColor = opts.fogColor ?? 0x030809;
    this.fogDensity = opts.fogDensity ?? 0.034;
    this.ambientColor = opts.ambientColor ?? 0x9db7b0;
    this.ambientIntensity = opts.ambientIntensity ?? 0.34;
    this.hemiSky = opts.hemiSky ?? null;
    this.hemiGround = opts.hemiGround ?? 0x061010;
    this.hemiIntensity = opts.hemiIntensity ?? 0;

    this.baseBrightness = opts.baseBrightness ?? 0.5;
    this.power = opts.power ?? 1;
    this.power0 = this.power;
    this.lightMul = 1;
    this.blackout = 0;
    this.lightLevel = this.baseBrightness;
    this.title = opts.title || key;
    this.fadeTitle = opts.fadeTitle || key.toUpperCase();

    game.scene.background = new THREE.Color(this.background);
    game.scene.fog = new THREE.FogExp2(this.fogColor, this.fogDensity);

    this.ambient = new THREE.AmbientLight(this.ambientColor, this.ambientIntensity);
    this.group.add(this.ambient);
    this.hemi = null;
    if (this.hemiSky !== null) {
      this.hemi = new THREE.HemisphereLight(this.hemiSky, this.hemiGround, this.hemiIntensity);
      this.group.add(this.hemi);
    }
    this.applyScene();
  }

  applyScene() {
    const s = this.game.scene;
    s.background = new THREE.Color(this.background);
    if (!s.fog) s.fog = new THREE.FogExp2(this.fogColor, this.fogDensity);
    else { s.fog.color.set(this.fogColor); s.fog.density = this.fogDensity; }
    if (this.ambient) this.ambient.intensity = this.ambientIntensity;
    if (this.hemi) this.hemi.intensity = this.hemiIntensity;
  }

  // ---------------------------------------------------------------- collision
  collider(x1, z1, x2, z2) {
    this.colliders.push({ x1: Math.min(x1, x2), x2: Math.max(x1, x2), z1: Math.min(z1, z2), z2: Math.max(z1, z2) });
  }
  boxCollider(cx, cz, w, d) { this.collider(cx - w / 2, cz - d / 2, cx + w / 2, cz + d / 2); }

  blocked(x, z, r = 0.32) {
    if (x < this.bounds.x1 + r || x > this.bounds.x2 - r || z < this.bounds.z1 + r || z > this.bounds.z2 - r) return true;
    for (const c of this.colliders) {
      const cx = Math.max(c.x1, Math.min(x, c.x2)), cz = Math.max(c.z1, Math.min(z, c.z2));
      const dx = x - cx, dz = z - cz;
      if (dx * dx + dz * dz < r * r) return true;
    }
    return false;
  }

  // ---------------------------------------------------------------- interaction registration
  interact(def) {
    def.id = def.id || `ix-${this.interactables.length}`;
    def.radius = def.radius ?? 2.2;
    def.kind = def.kind || 'press';
    def.hold = def.hold || 0;
    def.enabled = def.enabled || (() => true);
    def.priority = def.priority || 0;
    def.dot = def.dot ?? 0.3;
    this.interactables.push(def);
    return def;
  }

  // ---------------------------------------------------------------- portal / bulkhead door
  addPortal({ id, x, z, ry = 0, title, sub = '', dest = null, label = null, active = null, lockedMsg = null, onUse = null, w = 2.05, h = 2.85, hw = 0.02 }) {
    const kit = this.kit, g = this.group;
    const grp = new THREE.Group(); grp.position.set(x, 0, z); grp.rotation.y = ry; g.add(grp);

    kit.box(grp, 0.26, h + 0.42, 0.34, 'metalDark', -(w / 2 + 0.12), (h + 0.42) / 2, 0);
    kit.box(grp, 0.26, h + 0.42, 0.34, 'metalDark', (w / 2 + 0.12), (h + 0.42) / 2, 0);
    kit.box(grp, w + 0.62, 0.32, 0.38, 'metalDark', 0, h + 0.24, 0);
    kit.box(grp, w + 0.32, 0.12, 0.3, 'brassDark', 0, 0.06, 0.02);
    // slab
    kit.box(grp, w - 0.24, h, 0.16, 'metalMid', 0, h / 2 + 0.02, 0);
    kit.box(grp, w - 0.28, 0.32, 0.04, 'hazard', 0, 0.55, 0.095);
    kit.box(grp, w - 0.36, 0.12, 0.06, 'metalDark', 0, h - 0.34, 0.09);
    kit.box(grp, w - 0.36, 0.09, 0.06, 'metalDark', 0, 1.12, 0.09);
    kit.box(grp, 0.11, h - 0.45, 0.065, 'brassDark', -w * 0.31, h / 2 + 0.05, 0.09);
    kit.box(grp, 0.11, h - 0.45, 0.065, 'brassDark', w * 0.31, h / 2 + 0.05, 0.09);
    // porthole
    kit.cyl(grp, 0.34, 0.34, 0.075, 'brassDark', 0, 1.98, 0.09, { rx: Math.PI / 2, seg: 20 });
    kit.cyl(grp, 0.255, 0.255, 0.08, 'glass', 0, 1.98, 0.115, { rx: Math.PI / 2, seg: 20 });
    kit.torus(grp, 0.31, 0.045, 'brass', 0, 1.98, 0.13, { seg: 22, tub: 6 });
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; kit.sphere(grp, 0.022, 'metal', Math.cos(a) * 0.335, 1.98 + Math.sin(a) * 0.335, 0.135, { seg: 6 }); }
    // handle bar
    kit.cyl(grp, 0.028, 0.028, 0.42, 'brass', w * 0.36, 1.52, 0.17, { seg: 8 });
    kit.box(grp, 0.07, 0.07, 0.14, 'brassDark', w * 0.36, 1.66, 0.12);
    kit.box(grp, 0.07, 0.07, 0.14, 'brassDark', w * 0.36, 1.38, 0.12);

    // header sign
    const signSpec = { title, sub, w: 512, h: 224, hazard: false, accent: '#f2b24b', bg: '#0a1314', titlePx: 92, subPx: 28 };
    kit.addSign(grp, signSpec, Math.max(1.7, w * 0.98), 0.72, 0, h + 0.72, 0.12);

    // status lamp (own emissive material so each door can change state)
    const lampMat = new THREE.MeshStandardMaterial({ color: 0x2a1407, emissive: 0xff9a2e, emissiveIntensity: 3.2, roughness: 0.35 });
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.06, 12), lampMat);
    lamp.rotation.x = Math.PI / 2; lamp.position.set(w / 2 - 0.02, 2.56, 0.11); lamp.userData.ownMat = true; grp.add(lamp);
    const glowMat = new THREE.SpriteMaterial({ color: 0xff9a2e, map: kit.textures.__dot || null, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    // fall back to shared soft dot texture
    const glow = kit.glowSprite(grp, 0xff9a2e, 0.62, w / 2 - 0.02, 2.56, 0.18, 0.45);

    const local = new THREE.Vector3(0, 1.35, 1.0).applyAxisAngle(new THREE.Vector3(0, 1, 0), ry).add(new THREE.Vector3(x, 0, z));
    const portal = { id, grp, title, dest, x, z, ry, pos: local, lampMat, glow, w, h, _on: null };
    portal.activeFn = active || (() => true);
    portal.labelFn = label || (() => `Enter ${title}`);
    portal.lockedMsg = lockedMsg || (() => `${title} bulkhead is sealed.`);
    this.portals[id] = portal;

    this.interact({
      id: 'portal-' + id, pos: local, radius: Math.max(2.4, w + 0.7), priority: 5, globalPress: true,
      prompt: () => portal.activeFn() ? portal.labelFn() : `${title} — SEALED`,
      onPress: () => {
        if (portal.activeFn()) {
          if (onUse) onUse(); else if (dest) this.game.usePortal(dest, portal);
        } else {
          this.game.lockedDoor(portal.lockedMsg());
        }
      },
    });
    return portal;
  }

  // ---------------------------------------------------------------- lights
  addLight(light, { mode = 'steady', emergency = false, name = '' } = {}) {
    this.group.add(light);
    light.userData.mode = mode;
    this.lights.push({ light, base: light.intensity, mode, emergency, seed: Math.random() * 100, name });
    return light;
  }
  tick(fn) { this.tickers.push(fn); return fn; }
  animate(obj, addToGroup = true) { if (addToGroup) this.group.add(obj.points || obj); this.animated.push(obj); return obj; }

  // ---------------------------------------------------------------- per-frame
  update(dt, t) {
    if (this.blackout > 0) this.blackout = Math.max(0, this.blackout - dt);
    const p = this.power;
    for (const L of this.lights) {
      let f = p;
      switch (L.mode) {
        case 'flicker': {
          const n = Math.sin(t * 17.3 + L.seed) * Math.sin(t * 7.1 + L.seed * 2.3) * Math.sin(t * 3.1 + L.seed * 0.7);
          const drop = Math.sin(t * 1.73 + L.seed * 4.1) > 0.965 ? 0.25 : 1;
          f *= (0.84 + 0.16 * n) * drop;
          break;
        }
        case 'pulse': f *= 0.72 + 0.28 * Math.sin(t * 1.8 + L.seed); break;
        case 'strobe': f *= (Math.sin(t * 11.5 + L.seed) > 0.1 ? 1 : 0.03); break;
        case 'alarm': f *= (Math.sin(t * 5.6 + L.seed) > 0 ? 1 : 0.06); break;
        case 'slow': f *= 0.86 + 0.14 * Math.sin(t * 0.7 + L.seed); break;
        default: break;
      }
      if (this.blackout > 0) f *= L.emergency ? 1 : 0.008;
      L.light.intensity = L.base * f * (this.lightMul ?? 1);
    }
    const ml = this.lightMul ?? 1;
    const black = this.blackout > 0 ? 0.1 : 1;
    if (this.ambient) this.ambient.intensity = this.ambientIntensity * (0.28 + 0.72 * ml * Math.max(0.3, p)) * (this.blackout > 0 ? 0.42 : 1);
    if (this.hemi) this.hemi.intensity = this.hemiIntensity * (0.4 + 0.6 * ml * p) * (this.blackout > 0 ? 0.5 : 1);
    this.lightLevel = this.baseBrightness * p * ml * black;

    for (const key in this.portals) {
      const pt = this.portals[key];
      const on = !!pt.activeFn();
      if (pt._on !== on) {
        pt._on = on;
        pt.lampMat.emissive.setHex(on ? 0x7dffb0 : 0xff3d1f);
        pt.lampMat.color.setHex(on ? 0x103622 : 0x34120a);
        pt.glow.material.color.setHex(on ? 0x7dffb0 : 0xff3d1f);
        pt.glow.material.opacity = on ? 0.6 : 0.38;
      }
    }
    for (const a of this.animated) {
      if (a.update) { if (a.mat && a.mat.uniforms && a.mat.uniforms.uTime) a.mat.uniforms.uTime.value = t; else a.update(dt, t); }
    }
    for (const fn of this.tickers) fn(dt, t, this);
  }

  dispose() {
    this.game.scene.remove(this.group);
    this.group.traverse(o => {
      if (o.geometry) o.geometry.dispose();
      if (o.userData && o.userData.ownMat && o.material) {
        if (o.material.map && o.material.map.isCanvasTexture) { /* sign textures cached by kit, don't touch */ }
        o.material.dispose();
      }
    });
    // portal glow sprite materials are unique
    for (const k in this.portals) { try { this.portals[k].glow.material.dispose(); } catch (_) {} }
  }
}

export { TAU };
