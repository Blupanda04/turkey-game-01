// The turkey: a runner with a jump, a double jump, and a slide. It runs at a
// fixed screen x while the world scrolls past; its y is the only thing the
// player really steers. A stumble costs a life, a burst of invulnerability,
// and the farmer closes in.

import { TUNING, VIEW } from './config.js';

export const TURKEY_X = 300;

export class Turkey {
  constructor() {
    this.reset();
  }

  reset() {
    this.y = VIEW.GROUND_Y; // feet on the ground
    this.vy = 0;
    this.jumps = 0;
    this.sliding = 0;
    this.slideCooldown = 0;
    this.lives = TUNING.lives;
    this.invulnerable = 0;
    this.stumbleFlash = 0;
    this.runPhase = 0;
    this.dead = false;
  }

  get height() {
    return this.sliding > 0 ? 42 : 74;
  }

  get onGround() {
    return this.y >= VIEW.GROUND_Y;
  }

  jump() {
    if (this.dead) return false;
    if (this.onGround) {
      this.vy = TUNING.jumpVelocity;
      this.jumps = 1;
      this.sliding = 0;
      return true;
    }
    if (this.jumps === 1) {
      this.vy = TUNING.doubleJumpVelocity;
      this.jumps = 2;
      return true;
    }
    return false;
  }

  slide() {
    if (this.dead || this.slideCooldown > 0) return false;
    if (!this.onGround) return false;
    this.sliding = TUNING.slideTime;
    this.slideCooldown = TUNING.slideTime + TUNING.slideCooldown;
    return true;
  }

  stumble() {
    if (this.invulnerable > 0 || this.dead) return false;
    this.lives -= 1;
    this.invulnerable = TUNING.invulnerableFrames;
    this.stumbleFlash = 26;
    if (this.lives <= 0) this.dead = true;
    return true;
  }

  update(speed) {
    this.runPhase += speed * 0.09;
    if (this.sliding > 0) this.sliding -= 1;
    if (this.slideCooldown > 0) this.slideCooldown -= 1;
    if (this.invulnerable > 0) this.invulnerable -= 1;
    if (this.stumbleFlash > 0) this.stumbleFlash -= 1;
    if (!this.onGround || this.vy < 0) {
      this.vy += TUNING.gravity;
      this.y += this.vy;
      if (this.y >= VIEW.GROUND_Y) {
        this.y = VIEW.GROUND_Y;
        this.vy = 0;
        this.jumps = 0;
      }
    }
  }
}
