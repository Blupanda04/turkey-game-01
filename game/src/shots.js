// Deterministic screenshot presets for Gobble Dash. Each preset drives the
// game to a chosen moment with a fixed seed, using the game's own code —
// the screenshots are real renders, never edited or composited.
//   ?shot=title   — the title screen
//   ?shot=run     — mid-run in the farmyard, jumping a fence, corn ahead
//   ?shot=chase   — the farmer close behind, knife ahead, SPOTTED warning
//   ?shot=escaped — the escaped end screen
//   ?shot=caught  — the caught end screen

import { VIEW, TUNING } from './config.js';
import { TURKEY_X } from './turkey.js';

function frameObstacleAhead(game, kind) {
  // Put the turkey just before the first matching obstacle ahead of it,
  // extending the course until one appears.
  for (let attempt = 0; attempt < 4; attempt++) {
    const ahead = game.course.obstacles.find(
      (o) => (!kind || o.kind === kind) && o.x > game.scroll + TURKEY_X,
    );
    if (ahead) {
      game.scroll = ahead.x - TURKEY_X - 140;
      return;
    }
    game.course.ensureAhead(game.scroll + 6000);
  }
}

function scoreOf(game) {
  return Math.floor(game.distance) + game.corn * TUNING.cornScore + game.nearMiss * TUNING.nearMissScore;
}

function applyShot(game) {
  const params = new URLSearchParams(location.search);
  const want = params.get('shot') || 'title';
  const seedValue = Number(params.get('seed') || 7);

  game.frozen = true;
  game.frame = 120;

  if (want === 'title') {
    game.state = 'title';
    return;
  }

  if (want === 'run') {
    game.course.reset(seedValue);
    game.scroll = 1500;
    game.course.ensureAhead(game.scroll + VIEW.W + 400);
    frameObstacleAhead(game, 'fence');
    game.course.ensureAhead(game.scroll + VIEW.W + 400);
    game.distance = 150;
    game.speed = 8;
    game.corn = 6;
    game.nearMiss = 2;
    game.score = scoreOf(game);
    game.turkey.y = VIEW.GROUND_Y - 130;
    game.turkey.vy = -6;
    game.turkey.jumps = 1;
    game.farmer.gap = 220;
    game.state = 'playing';
    return;
  }

  if (want === 'chase') {
    game.course.reset(seedValue + 3);
    game.scroll = 4200;
    game.course.ensureAhead(game.scroll + VIEW.W + 400);
    frameObstacleAhead(game, 'knife');
    game.course.ensureAhead(game.scroll + VIEW.W + 400);
    game.distance = 371;
    game.speed = 9.4;
    game.corn = 11;
    game.nearMiss = 4;
    game.score = scoreOf(game);
    game.turkey.lives = 1;
    game.farmer.gap = 96;
    game.farmer.shout = 999;
    game.state = 'playing';
    return;
  }

  if (want === 'escaped') {
    // Scroll places the forest gate just ahead of the turkey.
    game.scroll = 14000 - 220;
    game.distance = 1000;
    game.score = 1000 + 14 * TUNING.cornScore + 5 * TUNING.nearMissScore;
    game.corn = 14;
    game.nearMiss = 5;
    game.farmer.gap = 200;
    game.state = 'escaped';
    game.best = game.score;
    return;
  }

  if (want === 'caught') {
    game.distance = 486;
    game.score = 486 + 9 * TUNING.cornScore + 3 * TUNING.nearMissScore;
    game.corn = 9;
    game.nearMiss = 3;
    game.turkey.lives = 0;
    game.state = 'caught';
    game.best = 812;
    return;
  }
}

export { applyShot };
