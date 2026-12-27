// DEADWEIGHT — The Bent: no-combat stalker entity.
// States: DORMANT, DISTRACTED, INVESTIGATING, AGGRESSIVE, CALM.
import * as THREE from 'three';
import { createSuit, setSuitPose } from './kit.js';
import { clamp } from './fx.js';

function wrapAngle(a) {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}
function turnToward(from, to, k) {
  return from + wrapAngle(to - from) * clamp(k, 0, 1);
}

export class BentEntity {
  constructor(game, def, room) {
    this.game = game;
    this.room = room;
    this.kit = game.kit;
    this.tag = def.tag || ('bent-' + Math.random().toString(36).slice(2, 7));
    this.home = { x: def.x, z: def.z, yaw: def.yaw ?? 0 };
    this.pos = new THREE.Vector3(def.x, 0, def.z);
    this.yaw = def.yaw ?? 0;
    this.model = createSuit(this.kit, {
      withCore: true,
      pose: def.pose || 'slump',
      suitNumber: def.suitNumber || '04',
    });
    this.model.coreGroup.visible = true;
    this.model.root.position.set(def.x, 0, def.z);
    this.model.root.rotation.y = this.yaw;
    room.group.add(this.model.root);

    this.light = new THREE.PointLight(0x7de6da, 0.5, 4.8, 2);
    this.light.position.set(0, 1.85, 0);
    this.model.root.add(this.light);

    this.state = 'DORMANT';
    this.stepPhase = 0;
    this.stepTimer = 0;
    this.cueTimer = 1.5 + Math.random() * 3;
    this.stunTimer = 0;
    this.ignoreTimer = 0;
    this.idle = 0;
    this.lostTimer = 0;
    this.lastKnown = null;
    this.wander = { x: def.x, z: def.z };
    this.wanderTimer = 0;
    this.gone = false;
    this.isScare = !!def.scare;
    this.active = !!def.active;
    this.wakeAt = def.wakeAt ?? null;
    this.sawPlayer = false;
    this.setState(def.state || 'DORMANT', true);
  }

  get x() { return this.pos.x; }
  get z() { return this.pos.z; }

  pan() {
    const p = this.game.player;
    if (!p) return 0;
    const dx = this.pos.x - p.x, dz = this.pos.z - p.z;
    const d = Math.hypot(dx, dz) || 1;
    const rx = Math.cos(p.yaw), rz = -Math.sin(p.yaw);
    return clamp((dx * rx + dz * rz) / d, -1, 1);
  }

  setState(state, silent = false) {
    if (this.gone) return;
    const prev = this.state;
    this.state = state;
    this.idle = 0;
    this.model.coreGroup.visible = true;
    if (state === 'DORMANT') {
      setSuitPose(this.model, 'slump');
      this.model.setCore(0.2);
      this.light.intensity = 0.45;
      this.model.coreMat.emissiveIntensity = 0.45;
    } else if (state === 'DISTRACTED') {
      setSuitPose(this.model, 'stand');
      this.model.setCore(0.7);
      this.light.intensity = 1.4;
      this.model.coreMat.emissiveIntensity = 0.95;
      this.wanderTimer = 0;
    } else if (state === 'INVESTIGATING') {
      setSuitPose(this.model, 'stand');
      this.model.setCore(0.9);
      this.light.intensity = 1.9;
      this.model.coreMat.emissiveIntensity = 1.15;
    } else if (state === 'AGGRESSIVE') {
      setSuitPose(this.model, 'reach');
      this.model.setCore(1);
      this.light.intensity = 2.7;
      this.model.coreMat.emissiveIntensity = 1.35;
      this.lostTimer = 0;
    } else if (state === 'CALM') {
      setSuitPose(this.model, 'stand');
      this.model.setCore(0.55);
      this.light.intensity = 1.0;
      this.model.coreMat.emissiveIntensity = 0.8;
    }
    if (!silent && prev !== state && state !== 'DORMANT' && this.game.mode === 'playing') {
      if (state === 'INVESTIGATING' || state === 'AGGRESSIVE' || state === 'DISTRACTED') {
        this.game.audio.wetStand(this.pan());
        if (state === 'AGGRESSIVE' && this.game.onBentAggro) this.game.onBentAggro(this);
      }
    }
  }

  wake(target = null, state = 'INVESTIGATING') {
    if (this.gone) return;
    if (target) this.lastKnown = { x: target.x, z: target.z };
    if (this.state === 'DORMANT') this.setState(state);
  }

  forceAggressive(pos = null, ignore = 0) {
    if (this.gone) return;
    this.lastKnown = pos ? { x: pos.x, z: pos.z } : null;
    this.ignoreTimer = Math.max(this.ignoreTimer, ignore);
    this.setState('AGGRESSIVE');
    this.audioCue('hiss');
  }

  alertTo(pos, ignore = 0.6) {
    if (this.gone) return;
    if (pos) this.lastKnown = { x: pos.x, z: pos.z };
    if (this.state === 'DORMANT' || this.state === 'CALM') this.setState('INVESTIGATING');
    this.ignoreTimer = Math.max(this.ignoreTimer, ignore);
  }

  stun(seconds) {
    if (this.gone) return;
    this.stunTimer = Math.max(this.stunTimer, seconds);
    this.ignoreTimer = Math.max(this.ignoreTimer, seconds * 0.8);
    this.lastKnown = null;
    this.setState('CALM', true);
    this.light.intensity = 0.6;
  }

  audioCue(kind) {
    if (!this.game.audio || !this.game.audio.ready) return;
    if (this.game.mode !== 'playing') return;
    if (kind === 'hiss') this.game.audio.bentHiss(this.pan(), 1);
    else if (kind === 'creak') this.game.audio.creak(this.pan());
  }

  hear(pos, radius, strength = 1) {
    if (this.gone || this.stunTimer > 0 || this.isScare) return false;
    const d = Math.hypot(pos.x - this.pos.x, pos.z - this.pos.z);
    if (d > radius) return false;
    if (this.state === 'DORMANT') {
      if (strength >= 1.4 || d < 2.0) {
        this.wake(pos, 'INVESTIGATING');
        return true;
      }
      return false;
    }
    if (this.state === 'AGGRESSIVE') {
      if (pos === this.game.playerPos) this.lastKnown = { x: pos.x, z: pos.z };
      return true;
    }
    if (this.state === 'INVESTIGATING' || this.state === 'DISTRACTED' || this.state === 'CALM') {
      this.lastKnown = { x: pos.x, z: pos.z };
      if (this.state !== 'INVESTIGATING') this.setState('INVESTIGATING');
      else this.idle = 0;
      return true;
    }
    return false;
  }

  _moveToward(tx, tz, speed, dt) {
    const dx = tx - this.pos.x, dz = tz - this.pos.z;
    const d = Math.hypot(dx, dz);
    if (d < 0.02) return true;
    const step = Math.min(d, speed * dt);
    const nx = dx / d, nz = dz / d;
    let moved = false;
    const r = 0.42;
    const free = (x, z) => !this.room.blocked(x, z, r);
    if (free(this.pos.x + nx * step, this.pos.z + nz * step)) {
      this.pos.x += nx * step; this.pos.z += nz * step; moved = true;
    } else if (free(this.pos.x + nx * step, this.pos.z)) {
      this.pos.x += nx * step; moved = true;
    } else if (free(this.pos.x, this.pos.z + nz * step)) {
      this.pos.z += nz * step; moved = true;
    }
    if (moved) {
      const targetYaw = Math.atan2(-dx, -dz);
      this.yaw = turnToward(this.yaw, targetYaw, 1 - Math.exp(-7 * dt));
      this.stepPhase += dt * speed * 3.4;
      this.stepTimer -= dt * (0.55 + speed * 0.55);
      if (this.stepTimer <= 0) {
        this.stepTimer = 0.62;
        const gp = this.game.player;
        const pd = Math.hypot(gp.x - this.pos.x, gp.z - this.pos.z);
        if (pd < 13 && this.game.mode === 'playing') {
          this.game.audio.bentStep(this.pan(), clamp(1 - pd / 13, 0, 1));
        }
      }
    }
    this.model.root.position.set(this.pos.x, Math.abs(Math.sin(this.stepPhase)) * 0.04 * Math.min(1, speed / 1.5), this.pos.z);
    this.model.root.rotation.y = this.yaw;
    return d <= step + 0.06;
  }

  update(dt, t) {
    if (this.gone) return;
    const g = this.game, p = g.player;
    if (this.wakeAt != null && g.shiftTime >= this.wakeAt) {
      this.wakeAt = null;
      this.wake(p, 'INVESTIGATING');
    }
    if (this.stunTimer > 0) {
      this.stunTimer -= dt;
      this.light.intensity = 0.35 + 0.3 * Math.abs(Math.sin(t * 7));
      this.model.coreMat.emissiveIntensity = 0.3 + 0.25 * Math.abs(Math.sin(t * 9));
      return;
    }
    if (this.ignoreTimer > 0) this.ignoreTimer -= dt;

    if (this.state === 'DORMANT') {
      this.light.intensity = 0.4 + 0.15 * Math.sin(t * 2.1 + this.home.x);
      this.model.coreMat.emissiveIntensity = 0.4 + 0.12 * Math.sin(t * 2.1 + this.home.x);
      return;
    }

    const dx = p.x - this.pos.x, dz = p.z - this.pos.z;
    const dist = Math.hypot(dx, dz);
    const playing = g.mode === 'playing';

    // proximity heartbeat cue for the player
    if (playing && dist < 9) {
      g.bentProximity = Math.max(g.bentProximity, this.state === 'AGGRESSIVE' ? 1 - dist / 9 : (1 - dist / 9) * 0.45);
    }

    // sensing
    if (playing && !g.grabbing && this.ignoreTimer <= 0 && !this.isScare) {
      let senseR = 0;
      const silent = g.holdBreath;
      if (this.state === 'AGGRESSIVE') senseR = 20;
      else if (this.state === 'INVESTIGATING' || this.state === 'DISTRACTED') senseR = silent ? 2.2 : (g.tools.lampOn ? 8.5 : 5.2);
      else if (this.state === 'CALM') senseR = silent ? 1.8 : (g.tools.lampOn ? 6.0 : 3.8);
      if (dist < senseR && this.state !== 'AGGRESSIVE') {
        const fx = -Math.sin(this.yaw), fz = -Math.cos(this.yaw);
        const dot = dist > 0.001 ? (dx * fx + dz * fz) / dist : 1;
        if (dist < 2.7 || dot > -0.25 || this.state === 'INVESTIGATING') {
          this.setState('AGGRESSIVE');
        }
      }
    }

    // pose follow
    let wantedPose = 'stand';
    if (this.state === 'AGGRESSIVE' && dist < 3.0) wantedPose = 'reach';
    if (this.state === 'INVESTIGATING' && dist < 2.2) wantedPose = 'reach';
    setSuitPose(this.model, wantedPose);

    // movement per state
    if (this.state === 'AGGRESSIVE') {
      if (playing) this.lastKnown = { x: p.x, z: p.z };
      const tgt = this.lastKnown || this.home;
      if (this.ignoreTimer <= 0) this._moveToward(tgt.x, tgt.z, 1.72, dt);
      else this.deepBreathe(dt, t);
      if (playing && !g.grabbing && dist < 1.18 && this.ignoreTimer <= 0 && (g.invuln ?? 0) <= 0) {
        g.startGrab(this);
      }
      if (dist > 17 && playing) {
        this.lostTimer += dt;
        if (this.lostTimer > 4.5) { this.lostTimer = 0; this.setState('CALM'); }
      } else this.lostTimer = 0;
    } else if (this.state === 'INVESTIGATING') {
      const tgt = this.lastKnown || this.home;
      const arrived = this._moveToward(tgt.x, tgt.z, 1.08, dt);
      if (arrived) {
        this.idle += dt;
        this.yaw += Math.sin(t * 1.7 + this.home.x) * dt * 0.55;
        this.model.root.rotation.y = this.yaw;
        if (this.idle > 4.2) {
          this.idle = 0;
          this.setState(this.lastKnown && Math.hypot(this.pos.x - this.home.x, this.pos.z - this.home.z) < 4 ? 'CALM' : 'CALM');
        }
      }
    } else if (this.state === 'DISTRACTED') {
      this.wanderTimer -= dt;
      if (this.wanderTimer <= 0) {
        this.wanderTimer = 2.4 + Math.random() * 2.8;
        const a = Math.random() * Math.PI * 2, r = 1 + Math.random() * 2.4;
        this.wander.x = clamp(this.home.x + Math.cos(a) * r, this.room.bounds.x1 + 1, this.room.bounds.x2 - 1);
        this.wander.z = clamp(this.home.z + Math.sin(a) * r, this.room.bounds.z1 + 1, this.room.bounds.z2 - 1);
      }
      this._moveToward(this.wander.x, this.wander.z, 0.52, dt);
    } else if (this.state === 'CALM') {
      const arrived = this._moveToward(this.home.x, this.home.z, 0.82, dt);
      if (arrived) {
        this.idle += dt;
        this.yaw = turnToward(this.yaw, this.home.yaw ?? 0, 1 - Math.exp(-2 * dt));
        this.model.root.rotation.y = this.yaw;
        if (this.idle > 3.2) {
          this.idle = 0;
          this.pos.set(this.home.x, 0, this.home.z);
          this.model.root.position.set(this.home.x, 0, this.home.z);
          this.setState(this.active ? 'DISTRACTED' : 'DORMANT');
        }
      }
    }

    // idle light shimmer + occasional wet cues
    if (this.state !== 'DORMANT') {
      this.light.intensity = (this.state === 'AGGRESSIVE' ? 2.7 : 1.7) + 0.5 * Math.sin(t * 6.3 + this.home.z);
      this.model.coreMat.emissiveIntensity = 1.1 + 0.3 * Math.sin(t * 8.1 + this.home.x);
      this.cueTimer -= dt;
      if (this.cueTimer <= 0 && playing && dist < 14) {
        this.cueTimer = (this.state === 'AGGRESSIVE' ? 2.2 : 4.5) + Math.random() * 3.5;
        this.audioCue(Math.random() > 0.5 ? 'hiss' : 'creak');
      }
    }
  }

  deepBreathe(dt, t) {
    // Paused in place during post-grab grace period.
    this.model.root.position.set(this.pos.x, Math.sin(t * 2) * 0.015, this.pos.z);
    this.model.root.rotation.y = this.yaw;
    this.yaw = turnToward(this.yaw, Math.atan2(-(this.game.player.x - this.pos.x), -(this.game.player.z - this.pos.z)), 1 - Math.exp(-2.5 * dt));
  }

  vanish() {
    if (this.gone) return;
    this.gone = true;
    this.room.group.remove(this.model.root);
  }
}
