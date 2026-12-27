// DEADWEIGHT — procedural surface textures. Everything is painted into canvases at boot.
import * as THREE from 'three';
import { rng } from './fx.js';

function makeTex(w, h, draw, renderer) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  draw(ctx, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = Math.min(4, renderer?.capabilities?.getMaxAnisotropy?.() || 1);
  return t;
}

function grime(ctx, w, h, seed, count = 260, alpha = 0.06) {
  const r = rng(seed);
  for (let i = 0; i < count; i++) {
    const x = r() * w, y = r() * h, s = 1 + r() * 14;
    ctx.fillStyle = r() > 0.45 ? `rgba(238,230,208,${alpha * r()})` : `rgba(0,0,0,${alpha * 2.4 * r()})`;
    ctx.beginPath(); ctx.ellipse(x, y, s, s * (0.25 + r() * 0.9), r() * 3, 0, Math.PI * 2); ctx.fill();
  }
}

function rustPatches(ctx, w, h, seed, count = 9, strength = 1) {
  const r = rng(seed);
  for (let i = 0; i < count; i++) {
    const x = r() * w, y = r() * h, rad = (20 + r() * 64) * strength;
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, `rgba(${132 + r() * 40},${62 + r() * 28},${24 + r() * 14},${0.32 + r() * 0.38})`);
    g.addColorStop(0.5, `rgba(96,46,22,${0.18 + r() * 0.2})`);
    g.addColorStop(1, 'rgba(60,35,20,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, rad, rad * (0.5 + r() * 0.7), r() * 3, 0, Math.PI * 2); ctx.fill();
    if (r() > 0.3) {
      for (let k = 0; k < 3; k++) {
        const sx = x + (r() - 0.5) * rad * 1.2;
        ctx.strokeStyle = `rgba(82,38,18,${0.2 + r() * 0.25})`; ctx.lineWidth = 1 + r() * 3;
        ctx.beginPath(); ctx.moveTo(sx, y + 2);
        ctx.bezierCurveTo(sx + (r() - 0.5) * 10, y + rad * 0.7, sx + (r() - 0.5) * 16, y + rad, sx + (r() - 0.5) * 12, y + rad * (1.2 + r() * 1.8));
        ctx.stroke();
      }
    }
  }
}

function scratches(ctx, w, h, seed, count = 22) {
  const r = rng(seed);
  for (let i = 0; i < count; i++) {
    const x = r() * w, y = r() * h, len = 12 + r() * 70;
    ctx.strokeStyle = r() > 0.5 ? `rgba(235,228,205,${0.05 + r() * 0.13})` : `rgba(0,0,0,${0.1 + r() * 0.16})`;
    ctx.lineWidth = 0.6 + r() * 1.4;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len * (0.5 + r()), y + (r() - 0.5) * 18); ctx.stroke();
  }
}

function rivets(ctx, w, h, cols, rows, color = 'rgba(230,220,195,.28)') {
  for (let ix = 0; ix <= cols; ix++) for (let iy = 0; iy <= rows; iy++) {
    const x = (ix / cols) * (w - 24) + 12, y = (iy / rows) * (h - 24) + 12;
    ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.beginPath(); ctx.arc(x + 1.5, y + 2, 4.2, 0, 7); ctx.fill();
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, 3.2, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.beginPath(); ctx.arc(x - 1, y - 1, 1.2, 0, 7); ctx.fill();
  }
}

function makeWall({ base, light, dark, seed, rust = 8, rivet = [3, 3], rivetColor, edge = true, streak = true, line = true }) {
  return (ctx, w, h) => {
    ctx.fillStyle = base; ctx.fillRect(0, 0, w, h);
    const r = rng(seed * 77 + 9);
    // broad tonal variation
    const gr = ctx.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, 'rgba(255,245,220,.07)'); gr.addColorStop(0.45, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.25)');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) {
      const x = r() * w, y = r() * h, ww = 20 + r() * 110, hh = 14 + r() * 80;
      ctx.fillStyle = r() > 0.5 ? light : dark; ctx.globalAlpha = 0.05 + r() * 0.09;
      ctx.fillRect(x, y, ww, hh);
    }
    ctx.globalAlpha = 1;
    if (streak) {
      for (let i = 0; i < 12; i++) {
        const x = r() * w, y = r() * h * 0.7, len = 40 + r() * 150;
        const g = ctx.createLinearGradient(0, y, 0, y + len);
        g.addColorStop(0, 'rgba(70,42,22,.26)'); g.addColorStop(1, 'rgba(70,42,22,0)');
        ctx.fillStyle = g; ctx.fillRect(x, y, 2 + r() * 8, len);
      }
    }
    if (line) {
      ctx.strokeStyle = 'rgba(0,0,0,.36)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, h * 0.5); ctx.lineTo(w, h * 0.5); ctx.stroke();
      ctx.strokeStyle = 'rgba(235,225,200,.08)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(0, h * 0.5 + 2); ctx.lineTo(w, h * 0.5 + 2); ctx.stroke();
    }
    rustPatches(ctx, w, h, seed + 3, rust, 0.85);
    scratches(ctx, w, h, seed + 5, 26);
    grime(ctx, w, h, seed + 7, 240, 0.055);
    if (rivet) rivets(ctx, w, h, rivet[0], rivet[1], rivetColor || 'rgba(232,222,198,.3)');
    if (edge) {
      ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.lineWidth = 8; ctx.strokeRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(240,230,205,.09)'; ctx.lineWidth = 2; ctx.strokeRect(6, 6, w - 12, h - 12);
    }
  };
}

export function buildTextures(renderer) {
  const T = {};

  T.wallBell = makeTex(512, 512, makeWall({ base: '#b4862d', light: '#e3b759', dark: '#6b4a18', seed: 11, rust: 8, rivet: [3, 3] }), renderer);
  T.wallTeal = makeTex(512, 512, makeWall({ base: '#294444', light: '#446767', dark: '#132525', seed: 22, rust: 10, rivet: [3, 3] }), renderer);
  T.wallGreen = makeTex(512, 512, makeWall({ base: '#34483c', light: '#57705d', dark: '#17241d', seed: 33, rust: 10, rivet: [3, 3] }), renderer);
  T.wallCream = makeTex(512, 512, makeWall({ base: '#7c745e', light: '#a59c82', dark: '#413d31', seed: 44, rust: 7, rivet: [2, 3], rivetColor: 'rgba(215,205,180,.32)' }), renderer);
  T.wallDark = makeTex(512, 512, makeWall({ base: '#1d2829', light: '#304042', dark: '#0b1213', seed: 55, rust: 7, rivet: [3, 3] }), renderer);
  T.wallRust = makeTex(512, 512, makeWall({ base: '#4e3c2c', light: '#775d40', dark: '#251a12', seed: 66, rust: 16, rivet: [3, 2] }), renderer);

  T.ceiling = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#1a2425'; ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 64) {
      ctx.fillStyle = 'rgba(0,0,0,.34)'; ctx.fillRect(0, y, w, 8);
      ctx.fillStyle = 'rgba(200,215,205,.07)'; ctx.fillRect(0, y + 8, w, 3);
    }
    for (let x = 0; x < w; x += 128) { ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(x, 0, 3, h); }
    rustPatches(ctx, w, h, 91, 10, 0.9); grime(ctx, w, h, 92, 180, 0.05);
    rivets(ctx, w, h, 4, 7, 'rgba(210,220,205,.2)');
  }, renderer);

  T.floorSteel = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#313b39'; ctx.fillRect(0, 0, w, h);
    const r = rng(123);
    // diamond tread pattern
    for (let gy = 0; gy < 16; gy++) for (let gx = 0; gx < 16; gx++) {
      const x = gx * 32 + 16 + (gy % 2 ? 16 : 0), y = gy * 32 + 16;
      const a = (gx + gy) % 2 ? 0.42 : -0.42;
      ctx.save(); ctx.translate(x, y); ctx.rotate(a);
      ctx.fillStyle = 'rgba(0,0,0,.34)'; ctx.fillRect(-7, -2.2, 16, 4.6);
      ctx.fillStyle = 'rgba(176,196,186,.2)'; ctx.fillRect(-8, -3, 14, 2.2);
      ctx.restore();
    }
    // large plating seams
    ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.lineWidth = 4;
    ctx.strokeRect(0, 0, w, h); ctx.beginPath(); ctx.moveTo(w / 2, 0); ctx.lineTo(w / 2, h); ctx.moveTo(0, h / 2); ctx.lineTo(w, h / 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(220,230,210,.08)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(w / 2 + 3, 0); ctx.lineTo(w / 2 + 3, h); ctx.moveTo(0, h / 2 + 3); ctx.lineTo(w, h / 2 + 3); ctx.stroke();
    ctx.fillStyle = 'rgba(0,0,0,.25)';
    for (let i = 0; i < 14; i++) { ctx.beginPath(); ctx.ellipse(r() * w, r() * h, 20 + r() * 70, 10 + r() * 35, r() * 3, 0, 7); ctx.fill(); }
    rustPatches(ctx, w, h, 124, 12, 0.8); scratches(ctx, w, h, 125, 30); grime(ctx, w, h, 126, 220, 0.05);
    for (const [x, y] of [[10, 10], [w - 10, 10], [10, h - 10], [w - 10, h - 10], [w / 2, 10], [w / 2, h - 10], [w / 2, h / 2]]) {
      ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.beginPath(); ctx.arc(x + 1, y + 1, 6, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(170,185,175,.35)'; ctx.beginPath(); ctx.arc(x, y, 4.4, 0, 7); ctx.fill();
    }
  }, renderer);

  T.floorGrate = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#070d0e'; ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 32) for (let x = 0; x < w; x += 32) {
      ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(x + 10, y + 10, 22, 22);
      ctx.fillStyle = '#283534'; ctx.fillRect(x, y, 32, 7);
      ctx.fillStyle = '#1c2727'; ctx.fillRect(x, y, 7, 32);
      ctx.fillStyle = 'rgba(170,195,185,.13)'; ctx.fillRect(x, y, 32, 2);
      ctx.fillStyle = 'rgba(170,195,185,.08)'; ctx.fillRect(x, y, 2, 32);
    }
    rustPatches(ctx, w, h, 140, 16, 0.8); grime(ctx, w, h, 141, 260, 0.05);
  }, renderer);

  T.floorTiles = makeTex(512, 512, (ctx, w, h) => {
    const pal = ['#71623f', '#394539', '#827452', '#3f4a3c', '#6b5c3f', '#7a6d50'];
    const r = rng(151);
    for (let ty = 0; ty < 8; ty++) for (let tx = 0; tx < 8; tx++) {
      const c = pal[(tx + ty * 3 + (r() > 0.82 ? 2 : 0)) % pal.length];
      ctx.fillStyle = c; ctx.fillRect(tx * 64, ty * 64, 64, 64);
      ctx.fillStyle = `rgba(${r() > 0.5 ? '255,240,210' : '0,0,0'},${0.03 + r() * 0.08})`; ctx.fillRect(tx * 64, ty * 64, 64, 64);
      ctx.strokeStyle = 'rgba(8,12,10,.82)'; ctx.lineWidth = 4; ctx.strokeRect(tx * 64 + 2, ty * 64 + 2, 60, 60);
      ctx.strokeStyle = 'rgba(235,220,180,.07)'; ctx.lineWidth = 1; ctx.strokeRect(tx * 64 + 6, ty * 64 + 6, 52, 52);
      // chipped corners
      if (r() > 0.8) { ctx.fillStyle = 'rgba(18,20,16,.6)'; ctx.beginPath(); ctx.arc(tx * 64 + (r() > .5 ? 58 : 6), ty * 64 + (r() > .5 ? 58 : 6), 5 + r() * 5, 0, 7); ctx.fill(); }
    }
    const g = ctx.createRadialGradient(w * 0.55, h * 0.42, 20, w * 0.55, h * 0.42, w * 0.6);
    g.addColorStop(0, 'rgba(10,8,5,.18)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    rustPatches(ctx, w, h, 152, 7, 0.7); scratches(ctx, w, h, 153, 34); grime(ctx, w, h, 154, 260, 0.06);
  }, renderer);

  T.hazard = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#d0942d'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#151a19';
    const step = 96;
    for (let i = -h; i < w + h; i += step * 2) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + step, 0); ctx.lineTo(i + step - h, h); ctx.lineTo(i - h, h); ctx.closePath(); ctx.fill();
    }
    rustPatches(ctx, w, h, 161, 10, 0.9); scratches(ctx, w, h, 162, 40); grime(ctx, w, h, 163, 200, 0.07);
    ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.lineWidth = 6; ctx.strokeRect(0, 0, w, h);
  }, renderer);

  T.rust = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#5c402a'; ctx.fillRect(0, 0, w, h);
    rustPatches(ctx, w, h, 171, 26, 1.25); rustPatches(ctx, w, h, 172, 14, 0.7); grime(ctx, w, h, 173, 260, 0.08);
    scratches(ctx, w, h, 174, 30);
    for (let i = 0; i < 8; i++) { ctx.fillStyle = 'rgba(15,12,9,.55)'; ctx.fillRect(0, i * 64, w, 3); }
  }, renderer);

  T.trenchFloor = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#1b3032'; ctx.fillRect(0, 0, w, h);
    const r = rng(181);
    for (let i = 0; i < 70; i++) {
      ctx.fillStyle = r() > 0.5 ? 'rgba(74,106,102,.18)' : 'rgba(5,14,15,.28)';
      ctx.beginPath(); ctx.ellipse(r() * w, r() * h, 16 + r() * 70, 8 + r() * 30, r() * 3, 0, 7); ctx.fill();
    }
    for (let i = 0; i < 34; i++) {
      const x = r() * w, y = r() * h;
      ctx.fillStyle = `rgba(${55 + r() * 40},${75 + r() * 45},${74 + r() * 40},${0.3 + r() * 0.3})`;
      ctx.beginPath(); ctx.ellipse(x, y, 3 + r() * 11, 2 + r() * 6, r() * 3, 0, 7); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(4,10,11,.6)'; ctx.lineWidth = 2;
    for (let i = 0; i < 14; i++) {
      let x = r() * w, y = r() * h; ctx.beginPath(); ctx.moveTo(x, y);
      for (let k = 0; k < 5; k++) { x += (r() - 0.5) * 60; y += (r() - 0.3) * 34; ctx.lineTo(x, y); }
      ctx.stroke();
    }
    for (let i = 0; i < 20; i++) {
      const x = r() * w, y = r() * h, len = 20 + r() * 90;
      ctx.strokeStyle = 'rgba(60,110,104,.18)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + len * 0.5, y - 8, x + len, y + 3); ctx.stroke();
    }
    grime(ctx, w, h, 182, 220, 0.05);
  }, renderer);

  T.suitCanvas = makeTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#b5a37d'; ctx.fillRect(0, 0, w, h);
    const r = rng(191);
    for (let i = 0; i < 240; i++) {
      ctx.fillStyle = r() > 0.5 ? 'rgba(255,246,220,.09)' : 'rgba(52,40,24,.11)';
      ctx.fillRect(0, r() * h, w, 1 + r() * 2); ctx.fillRect(r() * w, 0, 1 + r() * 2, h);
    }
    for (let i = 0; i < 14; i++) {
      ctx.fillStyle = `rgba(${70 + r() * 30},${58 + r() * 24},${34 + r() * 16},${0.12 + r() * 0.2})`;
      ctx.beginPath(); ctx.ellipse(r() * w, r() * h, 10 + r() * 40, 8 + r() * 24, r() * 3, 0, 7); ctx.fill();
    }
    for (let i = 0; i < 4; i++) {
      const x = 20 + r() * 160, y = 20 + r() * 160, s = 26 + r() * 26;
      ctx.fillStyle = 'rgba(92,76,48,.42)'; ctx.fillRect(x, y, s, s * 0.8);
      ctx.strokeStyle = 'rgba(230,215,175,.4)'; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.5; ctx.strokeRect(x + 3, y + 3, s - 6, s * 0.8 - 6); ctx.setLineDash([]);
    }
    rustPatches(ctx, w, h, 192, 5, 0.55); grime(ctx, w, h, 193, 120, 0.06);
  }, renderer);

  T.suitCanvas.colorSpace = THREE.SRGBColorSpace;
  return T;
}
