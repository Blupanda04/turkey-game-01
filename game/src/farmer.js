// The farmer: he never stops walking, and he never forgets a stumble.
// His gap behind the turkey is the real health bar of the run: every hit
// pulls him closer, clean running lets the gap open again, and when the gap
// closes past the catch line the dinner is served. He lunges when he is
// close, and shouts when he spots the turkey after a long clean stretch.

import { TUNING } from './config.js';

export class Farmer {
  constructor() {
    this.reset();
  }

  reset() {
    this.gap = TUNING.farmerStartGap;
    this.lunge = 0;
    this.shout = 0;
    this.walkPhase = 0;
    this.spotted = false;
  }

  get x() {
    // Screen x, behind the turkey. A lunge throws him forward briefly.
    return 300 - this.gap + this.lunge;
  }

  stumbleClosesIn() {
    this.gap = Math.max(0, this.gap - TUNING.stumbleFarmerGain);
    this.lunge = 34;
    this.shout = 40;
    this.spotted = true;
  }

  update(speed) {
    this.walkPhase += speed * 0.075;
    if (this.lunge > 0) this.lunge = Math.max(0, this.lunge - 2.2);
    if (this.shout > 0) this.shout -= 1;
    if (this.gap < TUNING.farmerStartGap) {
      this.gap = Math.min(TUNING.farmerStartGap, this.gap + TUNING.farmerRecover);
    }
    // When he is close he starts lunging on his own.
    if (this.gap < TUNING.farmerWarnGap && this.lunge <= 0) {
      this.lunge = 18;
    }
  }

  get caught() {
    return this.gap <= TUNING.farmerCatchGap;
  }

  get close() {
    return this.gap < TUNING.farmerWarnGap;
  }
}
