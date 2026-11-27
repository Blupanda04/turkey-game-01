// The course: what the turkey meets on its way from the farmyard to the
// forest gate. Obstacles and corn are laid out ahead of the camera in
// world coordinates (px), with gaps that tighten as the stages get harder.
// Kinds and what they demand of the player:
//   fence / hay / pumpkin / crate / pot  — jump over
//   oven                                  — jump over, wide and tall
//   knife                                 — a blade sweeping at head height, slide under
//   pitchfork                             — jump over, spikes up
// Corn is always placed on a safe arc over or between obstacles.

import { TUNING, stageFor, VIEW } from './config.js';

const PX_PER_METRE = 14;

export function pxToMetres(px) {
  return px / PX_PER_METRE;
}

export function metresToPx(m) {
  return m * PX_PER_METRE;
}

const OBSTACLE_SIZES = {
  fence: { w: 30, h: 96 },
  hay: { w: 74, h: 58 },
  pumpkin: { w: 52, h: 44 },
  crate: { w: 62, h: 62 },
  pot: { w: 56, h: 52 },
  oven: { w: 110, h: 96 },
  knife: { w: 30, h: 150 }, // blade hangs down; the gap is underneath
  pitchfork: { w: 24, h: 66 },
};

export class Course {
  constructor(seed) {
    this.seed = seed;
    this.rand = null;
    this.obstacles = [];
    this.corn = [];
    this.nextSpawnX = 1400; // first obstacle arrives after the player settles in
    this.spawnedTo = 0;
    this._reseed(seed);
  }

  _reseed(seed) {
    // A tiny mulberry32 here so the course never depends on load order.
    let a = seed >>> 0;
    this.rand = function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  reset(seed) {
    this.obstacles = [];
    this.corn = [];
    this.nextSpawnX = 1400; // first obstacle arrives after the player settles in
    this.spawnedTo = 0;
    this._reseed(seed);
  }

  // Lay out everything up to worldX (camera right edge + margin).
  ensureAhead(worldX) {
    while (this.nextSpawnX < worldX) {
      const dist = pxToMetres(this.nextSpawnX);
      if (dist >= TUNING.escapeDistance) break;
      const stage = stageFor(dist);
      const kinds = stage.obstacleKinds;
      const kind = kinds[Math.floor(this.rand() * kinds.length)];
      const size = OBSTACLE_SIZES[kind];
      const x = this.nextSpawnX;
      this.obstacles.push({ kind, x, w: size.w, h: size.h, passed: false, hit: false });
      // Corn: an arc just over the obstacle, or a low line between obstacles.
      if (this.rand() < 0.75) {
        const arc = this.rand() < 0.6;
        for (let i = 0; i < 3; i++) {
          const cx = x + size.w / 2 - 46 + i * 46;
          const cy = arc
            ? VIEW.GROUND_Y - size.h - 34 - Math.abs(i - 1) * 26
            : 560;
          this.corn.push({ x: cx, y: cy, taken: false, bob: this.rand() * 6.28 });
        }
      } else if (this.rand() < 0.5) {
        this.corn.push({ x: x + 190, y: 580, taken: false, bob: 0 });
      }
      const [lo, hi] = stage.gap;
      this.nextSpawnX += lo + this.rand() * (hi - lo);
    }
  }

  prune(behindX) {
    this.obstacles = this.obstacles.filter((o) => o.x + o.w > behindX);
    this.corn = this.corn.filter((c) => c.x > behindX - 40);
  }
}
