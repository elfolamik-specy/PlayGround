// DEADWEIGHT — particles, plumes, water and shared math helpers.
import * as THREE from 'three';

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const damp = (a, b, lambda, dt) => lerp(a, b, 1 - Math.exp(-lambda * dt));
export const easeInOut = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
export const TAU = Math.PI * 2;

export function rng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
}

let _dotTex = null;
export function softDotTexture() {
  if (_dotTex) return _dotTex;
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.3, 'rgba(255,255,255,.86)');
  g.addColorStop(0.65, 'rgba(255,255,255,.28)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  _dotTex = new THREE.CanvasTexture(c);
  return _dotTex;
}

// World-space transient particles (sparks, acid, bubbles, dust bursts).
export class FX {
  constructor(scene) {
    this.scene = scene;
    this.max = 720;
    this.parts = [];
    this.cursor = 0;
    this.pos = new Float32Array(this.max * 3);
    this.col = new Float32Array(this.max * 3);
    for (let i = 0; i < this.max; i++) {
      this.pos[i * 3 + 1] = -999;
      this.parts.push({ alive: false, x: 0, y: -999, z: 0, vx: 0, vy: 0, vz: 0, life: 0, max: 1, r: 1, g: 1, b: 1, gravity: 4, drag: 0.6 });
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(this.col, 3));
    this.mat = new THREE.PointsMaterial({
      size: 0.085, map: softDotTexture(), vertexColors: true, transparent: true, opacity: 0.95,
      blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true, toneMapped: false,
    });
    this.points = new THREE.Points(geo, this.mat);
    this.points.frustumCulled = false;
    this.points.renderOrder = 8;
    scene.add(this.points);
  }

  spawn(pos, { count = 12, color = 0xffffff, colors = null, speed = 1.2, spread = 0.6, up = 0.8, life = 0.8, gravity = 5, drag = 0.8, radius = 0.04 } = {}) {
    for (let n = 0; n < count; n++) {
      const p = this.parts[this.cursor];
      this.cursor = (this.cursor + 1) % this.max;
      const a = Math.random() * Math.PI * 2;
      const upb = 0.25 + Math.random() * 0.75;
      const dirx = Math.cos(a), dirz = Math.sin(a);
      const c = new THREE.Color(colors ? colors[(Math.random() * colors.length) | 0] : color);
      const l = life * (0.45 + Math.random() * 0.75);
      p.alive = true;
      p.x = pos.x + (Math.random() - 0.5) * radius * 2;
      p.y = pos.y + (Math.random() - 0.5) * radius * 2;
      p.z = pos.z + (Math.random() - 0.5) * radius * 2;
      p.vx = dirx * spread * (0.25 + Math.random()) * speed;
      p.vy = upb * up * speed + (Math.random() - 0.3) * spread * speed;
      p.vz = dirz * spread * (0.25 + Math.random()) * speed;
      p.life = p.max = l;
      p.r = c.r; p.g = c.g; p.b = c.b;
      p.gravity = gravity; p.drag = drag;
    }
  }

  sparks(pos, dir = null, count = 10) {
    this.spawn(pos, { count, colors: [0xfff1c2, 0xffc35a, 0xff8a2a, 0xffffff], speed: 2.9, spread: 0.85, up: dir ? 0.55 : 0.2, life: 0.62, gravity: 6.5, radius: 0.05, drag: 0.5 });
  }
  burst(pos, color = 0xcff7ef, count = 85) {
    this.spawn(pos, { count, colors: [color, 0x9fe8dc, 0xf4fff9, 0xd8b3a0], speed: 3.8, spread: 1.3, up: 1.3, life: 1.1, gravity: 4.5, radius: 0.16, drag: 1.3 });
  }
  bubbles(pos, count = 10) {
    this.spawn(pos, { count, colors: [0xbdefff, 0x7fd8ee, 0xffffff], speed: 0.55, spread: 0.5, up: 1.4, life: 1.5, gravity: -1.8, radius: 0.12, drag: 0.4 });
  }
  spray(pos, dir, count = 40) {
    for (let i = 0; i < count; i++) {
      this.spawn(pos, { count: 1, colors: [0xc7fff3, 0xf4ffe9, 0x8fe2cf], speed: 3.2 + Math.random() * 2, spread: 0.8, up: 0.25, life: 0.8, gravity: 5, radius: 0.08, drag: 0.9 });
    }
  }
  dust(pos, count = 10) {
    this.spawn(pos, { count, colors: [0xb9b09a, 0x857b66, 0xe2d8c0], speed: 0.35, spread: 0.8, up: 1.1, life: 1.5, gravity: 2.6, radius: 0.2, drag: 1.8 });
  }

  update(dt) {
    const pos = this.pos, col = this.col;
    let dirty = false;
    for (let i = 0; i < this.max; i++) {
      const p = this.parts[i];
      if (!p.alive) continue;
      dirty = true;
      p.life -= dt;
      if (p.life <= 0) {
        p.alive = false; pos[i * 3 + 1] = -999; col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = 0;
        continue;
      }
      const dr = Math.exp(-p.drag * dt);
      p.vx *= dr; p.vz *= dr; p.vy = p.vy * dr - p.gravity * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      const k = p.life / p.max;
      const a = k * k * (3 - 2 * k) * 1.9;
      pos[i * 3] = p.x; pos[i * 3 + 1] = p.y; pos[i * 3 + 2] = p.z;
      col[i * 3] = p.r * a; col[i * 3 + 1] = p.g * a; col[i * 3 + 2] = p.b * a;
    }
    if (dirty) {
      this.points.geometry.attributes.position.needsUpdate = true;
      this.points.geometry.attributes.color.needsUpdate = true;
    }
  }

  clear() {
    for (let i = 0; i < this.max; i++) {
      const p = this.parts[i]; p.alive = false; this.pos[i * 3 + 1] = -999; this.col[i * 3] = this.col[i * 3 + 1] = this.col[i * 3 + 2] = 0;
    }
    this.points.geometry.attributes.position.needsUpdate = true;
    this.points.geometry.attributes.color.needsUpdate = true;
  }
}

// Continuously rising / drifting plume (steam, frost, smoke, bubbles).
export class Plume {
  constructor({
    count = 28, radius = 0.25, spread = 0.5, height = 2.2, color = 0xd8f2ff, color2 = null,
    size = 0.18, opacity = 0.5, speed = 0.55, drift = [0, 0, 0], additive = false, swirl = 0.24, wind = 0,
  } = {}) {
    this.opts = { radius, spread, height, speed, drift, swirl, wind };
    this.count = count;
    this.seeds = [];
    const r = rng(1337 + count * 17 + Math.round(height * 100));
    this.base = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      this.seeds.push({ t: r(), a: r() * TAU, rad: Math.sqrt(r()), sp: 0.6 + r() * 0.8, w: r() * 6 });
      this.base[i * 3] = this.base[i * 3 + 1] = this.base[i * 3 + 2] = 0;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.base, 3));
    const col = new THREE.Color(color);
    this.mat = new THREE.PointsMaterial({
      color: col, size, map: softDotTexture(), transparent: true, opacity, depthWrite: false,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, sizeAttenuation: true, toneMapped: false,
    });
    this.points = new THREE.Points(geo, this.mat);
    this.points.frustumCulled = false;
    this.points.renderOrder = 5;
    this.time = 0;
    this._write(0);
  }

  _write(dt) {
    this.time += dt;
    const { radius, spread, height } = this.opts;
    const pos = this.base;
    for (let i = 0; i < this.count; i++) {
      const s = this.seeds[i];
      s.t += dt * this.opts.speed * s.sp;
      if (s.t > 1) s.t -= 1;
      const t = s.t;
      const wob = Math.sin(this.time * 1.3 + s.w + t * 5) * this.opts.swirl * t;
      const rad = radius + s.rad * spread * t;
      pos[i * 3] = Math.cos(s.a + t * 2.2 + s.w) * rad + wob + this.opts.drift[0] * t + this.opts.wind * t * t;
      pos[i * 3 + 1] = t * height + this.opts.drift[1] * t;
      pos[i * 3 + 2] = Math.sin(s.a + t * 2.2 + s.w) * rad + wob * 0.6 + this.opts.drift[2] * t;
    }
    this.points.geometry.attributes.position.needsUpdate = true;
  }

  update(dt) { if (this.points.visible) this._write(dt); }
}

// Static motes suspended in a room.
export function makeDust({ bounds, count = 120, color = 0xaad4d0, size = 0.04, opacity = 0.35, additive = false }) {
  const r = rng(count * 31 + 7);
  const arr = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    arr[i * 3] = bounds.x1 + r() * (bounds.x2 - bounds.x1);
    arr[i * 3 + 1] = bounds.y1 + r() * (bounds.y2 - bounds.y1);
    arr[i * 3 + 2] = bounds.z1 + r() * (bounds.z2 - bounds.z1);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
  const mat = new THREE.PointsMaterial({
    color, size, map: softDotTexture(), transparent: true, opacity, depthWrite: false,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, sizeAttenuation: true, toneMapped: false,
  });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  pts.userData.update = (dt, t) => {
    pts.rotation.y += dt * 0.007;
    pts.position.y = Math.sin(t * 0.17) * 0.08;
  };
  return pts;
}

// Animated water surface.
export function makeWaterMaterial({ deep = 0x03171c, shallow = 0x2e8d92, opacity = 0.86, wave = 1, foam = 1 } = {}) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 }, uDeep: { value: new THREE.Color(deep) }, uShallow: { value: new THREE.Color(shallow) },
      uOpacity: { value: opacity }, uWave: { value: wave }, uFoam: { value: foam },
    },
    vertexShader: `
      uniform float uTime; uniform float uWave; varying vec2 vUv; varying float vWave;
      void main() {
        vUv = uv; vec3 p = position;
        float w = sin(p.x * 1.35 + uTime * 1.15) * 0.038 + sin(p.y * 1.9 - uTime * 0.92) * 0.026 + sin((p.x + p.y) * 0.8 + uTime * 0.6) * 0.018;
        p.z += w * uWave; vWave = w * uWave;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: `
      uniform float uTime; uniform vec3 uDeep; uniform vec3 uShallow; uniform float uOpacity; uniform float uFoam;
      varying vec2 vUv; varying float vWave;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
      }
      void main() {
        vec2 uv = vUv;
        float n = noise(uv * vec2(10.0, 14.0) + vec2(uTime * 0.18, -uTime * 0.13));
        float n2 = noise(uv * vec2(26.0, 34.0) - vec2(uTime * 0.27, uTime * 0.08));
        float caust = smoothstep(0.55, 0.96, noise(uv * vec2(15.0, 21.0) + uTime * 0.11));
        float foam = smoothstep(0.79, 1.05, n + n2 * 0.4 + vWave * 5.0) * uFoam;
        vec3 col = mix(uDeep, uShallow, clamp(n * 0.62 + n2 * 0.2 + caust * 0.32, 0.0, 1.0));
        col += vec3(0.62, 0.88, 0.86) * foam * 0.32;
        float edge = smoothstep(0.0, 0.08, uv.x) * smoothstep(0.0, 0.08, 1.0 - uv.x) * smoothstep(0.0, 0.06, uv.y) * smoothstep(0.0, 0.06, 1.0 - uv.y);
        gl_FragColor = vec4(col, uOpacity * (0.82 + 0.18 * edge) + foam * 0.06);
      }`,
  });
}
