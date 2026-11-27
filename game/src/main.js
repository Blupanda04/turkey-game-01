// Gobble Dash — the game loop, state machine, collisions and scoring.
// States: title → playing ⇄ paused → caught / escaped → (restart) title.
// The turkey runs at a fixed screen x; the world scrolls past it, and the
// score is the distance run plus the corn eaten plus near misses.

import { VIEW, TUNING, stageFor } from './config.js';
import { Course, pxToMetres, metresToPx } from './course.js';
import { Turkey, TURKEY_X } from './turkey.js';
import { Farmer } from './farmer.js';
import { Renderer } from './render.js';
import { Input } from './input.js';
import { SoundFX } from './audio.js';
import { valueNoise1D } from './random.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const renderer = new Renderer(canvas);
const ctx = renderer.ctx;
const sfx = new SoundFX();
const noise = valueNoise1D(20261127);

const game = {
  state: 'title', // title | playing | paused | caught | escaped
  scroll: 0,
  distance: 0,
  score: 0,
  corn: 0,
  nearMiss: 0,
  speed: TUNING.startSpeed,
  best: 0,
  frame: 0,
  frozen: false, // screenshot presets freeze the loop on one frame
  particles: [], // dust puffs from landings and slides
  turkey: new Turkey(),
  farmer: new Farmer(),
  course: new Course(7),
  hovered: null,
};

try {
  game.best = Number(localStorage.getItem('gobble-dash-best') || 0);
} catch (e) {
  game.best = 0;
}

function saveBest() {
  if (game.score > game.best) {
    game.best = game.score;
    try {
      localStorage.setItem('gobble-dash-best', String(game.best));
    } catch (e) {}
  }
}

function startRun(seed) {
  game.turkey.reset();
  game.farmer.reset();
  game.course.reset(seed || Math.floor(Math.random() * 1e9));
  game.scroll = 0;
  game.distance = 0;
  game.score = 0;
  game.corn = 0;
  game.nearMiss = 0;
  game.speed = TUNING.startSpeed;
  game.state = 'playing';
  sfx.ensure();
  sfx.click();
}

function endRun(kind) {
  saveBest();
  game.state = kind;
  if (kind === 'escaped') sfx.escaped();
  else sfx.caught();
}

function speedFor(distance) {
  return Math.min(TUNING.maxSpeed, TUNING.startSpeed + distance * TUNING.speedRamp);
}

// Collision: the turkey's body box against an obstacle's box. The knife is
// special — its blade hangs at head height, so only a standing turkey is
// hit; a sliding turkey passes underneath.
function hitsObstacle(turkey, o) {
  const top = turkey.y - turkey.height;
  const tLeft = TURKEY_X - 26;
  const tRight = TURKEY_X + 30;
  const oLeft = o.x;
  const oRight = o.x + o.w;
  if (tRight < oLeft + 4 || tLeft > oRight - 4) return false;
  if (o.kind === 'knife') {
    const bladeTop = VIEW.GROUND_Y - 130;
    const bladeBottom = VIEW.GROUND_Y - 70;
    return top < bladeBottom && turkey.y > bladeTop;
  }
  const oTop = VIEW.GROUND_Y - o.h;
  return turkey.y > oTop + 6;
}

function spawnDust(n) {
  for (let i = 0; i < n; i++) {
    game.particles.push({
      x: TURKEY_X - 10 + Math.random() * 30,
      y: VIEW.GROUND_Y - 2 + Math.random() * 6,
      vx: -1 - Math.random() * 2,
      vy: -0.4 - Math.random() * 0.8,
      life: 22 + Math.floor(Math.random() * 10),
      size: 4 + Math.random() * 5,
    });
  }
  if (game.particles.length > 60) game.particles.splice(0, game.particles.length - 60);
}

function update() {
  if (game.frozen) return;
  game.frame += 1;
  const t = game.turkey;
  const f = game.farmer;

  // Dust puffs drift up and fade.
  for (const p of game.particles) {
    p.x += p.vx;
    p.y += p.vy;
    p.life -= 1;
  }
  game.particles = game.particles.filter((p) => p.life > 0);

  if (game.state === 'playing') {
    game.speed = speedFor(game.distance);
    game.scroll += game.speed;
    game.distance = pxToMetres(game.scroll);
    game.score = Math.floor(game.distance) + game.corn * TUNING.cornScore + game.nearMiss * TUNING.nearMissScore;

    const wasAirborne = !t.onGround || t.vy < 0;
    t.update(game.speed);
    if (wasAirborne && t.onGround) spawnDust(6);
    f.update(game.speed);
    game.course.ensureAhead(game.scroll + VIEW.W + 200);
    game.course.prune(game.scroll - 300);

    // Corn pickups.
    for (const c of game.course.corn) {
      if (c.taken) continue;
      const dx = c.x - (TURKEY_X + 4);
      const dy = c.y - (t.y - t.height / 2);
      if (Math.abs(dx) < 42 && Math.abs(dy) < 48) {
        c.taken = true;
        game.corn += 1;
        sfx.corn();
      }
    }

    // Obstacles: hit, pass, or near miss.
    for (const o of game.course.obstacles) {
      const oScreenX = o.x - game.scroll;
      if (o.hit || o.passed) continue;
      if (hitsObstacle(t, { ...o, x: oScreenX })) {
        o.hit = true;
        if (t.stumble()) {
          f.stumbleClosesIn();
          sfx.stumble();
        }
      } else if (oScreenX + o.w < TURKEY_X - 30) {
        o.passed = true;
        // A clean jump over it counts as a near miss when the turkey was low.
        if (t.y > VIEW.GROUND_Y - 130 && t.y < VIEW.GROUND_Y) {
          game.nearMiss += 1;
          sfx.nearMiss();
        }
      }
    }

    if (t.dead) {
      endRun('caught');
      return;
    }
    if (f.caught) {
      endRun('caught');
      return;
    }
    if (game.distance >= TUNING.escapeDistance) {
      endRun('escaped');
      return;
    }
  }
}

function draw() {
  const stage = stageFor(game.distance);
  renderer.drawSky(ctx, stage, game.frame, game.scroll);
  renderer.drawHills(ctx, stage, game.scroll, noise);
  renderer.drawGround(ctx, stage, game.scroll, game.distance);

  // Corn, then obstacles, then the farmer, then the turkey.
  for (const c of game.course.corn) {
    if (!c.taken) renderer.drawCorn(ctx, { ...c, x: c.x - game.scroll }, game.frame);
  }
  for (const o of game.course.obstacles) {
    renderer.drawObstacle(ctx, { ...o, x: o.x - game.scroll }, game.frame);
  }
  if (game.state !== 'title') {
    renderer.drawFarmer(ctx, game.farmer, game.frame);
    renderer.drawTurkey(ctx, game.turkey, game.frame);
  }
  // Dust puffs.
  for (const p of game.particles) {
    ctx.fillStyle = `rgba(220, 190, 140, ${Math.max(0, p.life / 32)})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * (1 + (32 - p.life) / 40), 0, Math.PI * 2);
    ctx.fill();
  }

  if (game.state === 'playing' || game.state === 'paused') {
    renderer.drawHUD(ctx, {
      score: game.score,
      distance: game.distance,
      corn: game.corn,
      lives: game.turkey.lives,
      speed: game.speed,
      stage,
      farmer: game.farmer,
      best: game.best,
    });
  }
  if (game.state === 'title') {
    renderer.drawTitle(ctx, game.best, game.frame);
    // The idle turkey sits on top of the dim, clear of the panels.
    const idle = new Turkey();
    idle.runPhase = game.frame * 0.09;
    renderer.drawTurkey(ctx, idle, game.frame, 1090);
  } else if (game.state === 'caught' || game.state === 'escaped') {
    renderer.drawEnd(ctx, game.state, {
      score: game.score,
      distance: game.distance,
      corn: game.corn,
      nearMiss: game.nearMiss,
      best: game.best,
    }, game.frame);
  } else if (game.state === 'paused') {
    renderer.drawPaused(ctx);
  }
}

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

const input = new Input(canvas, (action) => {
  sfx.ensure();
  if (action === 'jump') {
    if (game.state === 'playing') {
      const first = game.turkey.onGround;
      if (game.turkey.jump()) {
        if (first) sfx.jump();
        else sfx.doubleJump();
      }
    }
  } else if (action === 'slide') {
    if (game.state === 'playing' && game.turkey.slide()) {
      sfx.slide();
      spawnDust(4);
    }
  } else if (action === 'confirm' || action === 'click') {
    if (game.state === 'title' || game.state === 'caught' || game.state === 'escaped') {
      startRun();
    }
  } else if (action === 'pause') {
    if (game.state === 'playing') game.state = 'paused';
    else if (game.state === 'paused') game.state = 'playing';
  } else if (action === 'mute') {
    sfx.toggleMute();
  } else if (action === 'restart') {
    if (game.state !== 'title') startRun();
  }
});

// Screenshot presets: with ?shot= in the URL the game jumps to a fixed
// moment and freezes there, so the screenshots are deterministic renders.
window.__gobbleDash = game;
if (new URLSearchParams(location.search).has('shot')) {
  applyShot(game);
}

loop();
