// All drawing for Gobble Dash: the autumn sky, the farm and the kitchen,
// the turkey, the farmer, the obstacles, the corn, the HUD and every menu
// screen. Everything is drawn from the game's own state — no images, no
// assets, just canvas paths in a coherent Thanksgiving palette.

import { VIEW, PALETTE, stageFor } from './config.js';
import { TURKEY_X } from './turkey.js';

function pill(ctx, x, y, w, h, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

function text(ctx, s, x, y, size, color, align, weight, font) {
  ctx.fillStyle = color;
  ctx.font = `${weight || 700} ${size}px ${font || 'Trebuchet MS, sans-serif'}`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.clouds = [];
    for (let i = 0; i < 7; i++) {
      this.clouds.push({ x: (i * 211 + 60) % 1500, y: 60 + (i * 47) % 180, s: 0.7 + ((i * 37) % 50) / 60 });
    }
  }

  // ---- scenery ----

  drawSky(ctx, stage, t, scroll) {
    const g = ctx.createLinearGradient(0, 0, 0, VIEW.H);
    g.addColorStop(0, stage.sky[0]);
    g.addColorStop(0.72, stage.sky[1]);
    g.addColorStop(1, '#7a4a2a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, VIEW.W, VIEW.H);
    // Low autumn sun.
    ctx.fillStyle = 'rgba(255, 236, 180, 0.9)';
    ctx.beginPath();
    ctx.arc(1060, 130, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 220, 140, 0.25)';
    ctx.beginPath();
    ctx.arc(1060, 130, 78, 0, Math.PI * 2);
    ctx.fill();
    // Drifting clouds.
    ctx.fillStyle = 'rgba(255, 248, 235, 0.85)';
    for (const c of this.clouds) {
      const x = ((c.x - t * 0.25) % 1500 + 1500) % 1500 - 110;
      ctx.beginPath();
      ctx.ellipse(x, c.y, 62 * c.s, 20 * c.s, 0, 0, Math.PI * 2);
      ctx.ellipse(x + 42 * c.s, c.y + 8, 44 * c.s, 16 * c.s, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Stage backdrops: the barn has a wooden plank wall, the kitchen a brick
    // wall, so each stretch of the escape looks like where it is.
    if (stage.id === 'barn') {
      for (let x = -((scroll * 0.5) % 96); x < VIEW.W + 96; x += 96) {
        ctx.fillStyle = (Math.floor((x + scroll * 0.5) / 96) % 2 === 0) ? '#8a5a2e' : '#7a4e26';
        ctx.fillRect(x, 330, 92, VIEW.GROUND_Y - 420);
        ctx.fillStyle = 'rgba(0,0,0,0.25)';
        ctx.fillRect(x + 92, 330, 4, VIEW.GROUND_Y - 420);
      }
      ctx.fillStyle = 'rgba(0,0,0,0.2)';
      ctx.fillRect(0, 330, VIEW.W, 6);
    } else if (stage.id === 'kitchen') {
      ctx.fillStyle = '#a85f43';
      ctx.fillRect(0, 330, VIEW.W, VIEW.GROUND_Y - 420);
      ctx.fillStyle = '#96543c';
      for (let row = 0; row < 8; row++) {
        const y = 330 + row * 30;
        const off = row % 2 === 0 ? 0 : 32;
        for (let x = -64 + off - ((scroll * 0.5) % 64); x < VIEW.W + 64; x += 64) {
          ctx.fillRect(x + 2, y + 2, 60, 26);
        }
      }
      ctx.fillStyle = 'rgba(0,0,0,0.2)';
      ctx.fillRect(0, 330, VIEW.W, 6);
    }
  }

  drawHills(ctx, stage, scroll, noise) {
    ctx.fillStyle = stage.hill;
    ctx.beginPath();
    ctx.moveTo(0, VIEW.GROUND_Y);
    for (let x = 0; x <= VIEW.W; x += 32) {
      const n = noise((x + scroll * 0.35) / 260);
      ctx.lineTo(x, VIEW.GROUND_Y - 34 - n * 64);
    }
    ctx.lineTo(VIEW.W, VIEW.GROUND_Y);
    ctx.closePath();
    ctx.fill();
    // Fence posts along the back ridge, farmyard and barn only.
    if (stage.id !== 'kitchen') {
      ctx.fillStyle = PALETTE.fenceWood;
      for (let x = -((scroll * 0.6) % 120); x < VIEW.W + 120; x += 120) {
        ctx.fillRect(x, VIEW.GROUND_Y - 118, 8, 34);
        ctx.fillRect(x + 60, VIEW.GROUND_Y - 118, 8, 34);
        ctx.fillRect(x - 8, VIEW.GROUND_Y - 112, 150, 6);
      }
    }
  }

  drawGround(ctx, stage, scroll, distance) {
    // Dirt strip.
    ctx.fillStyle = stage.ground;
    ctx.fillRect(0, VIEW.GROUND_Y, VIEW.W, VIEW.H - VIEW.GROUND_Y);
    // Grass verge.
    ctx.fillStyle = stage.grass;
    ctx.fillRect(0, VIEW.GROUND_Y, VIEW.W, 14);
    // Scrolling ground marks.
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    for (let x = -((scroll) % 90); x < VIEW.W + 90; x += 90) {
      ctx.fillRect(x, VIEW.GROUND_Y + 46, 44, 8);
    }
    // Stage markers: a signpost at each 250 m mark.
    const signWorldX = Math.floor(distance / 250) * 250 * 14;
    const sx = signWorldX - scroll;
    if (signWorldX > 0 && signWorldX < 14000 && sx > -80 && sx < VIEW.W + 80) {
      ctx.fillStyle = '#5d3a1a';
      ctx.fillRect(sx, VIEW.GROUND_Y - 96, 10, 96);
      pill(ctx, sx - 70, VIEW.GROUND_Y - 128, 150, 36, 6, '#f3e2b8');
      ctx.strokeStyle = '#5d3a1a';
      ctx.lineWidth = 2;
      ctx.strokeRect(sx - 70, VIEW.GROUND_Y - 128, 150, 36);
      text(ctx, `${Math.floor(distance / 250) * 250} m`, sx + 5, VIEW.GROUND_Y - 103, 20, '#5d3a1a', 'center');
    }
    // The forest gate at the end of the escape (world x 1000 m): a stand
    // of pine trees the turkey runs into, no sign, no label.
    const gx = 1000 * 14 - scroll;
    if (distance >= 940 && gx > -220 && gx < VIEW.W + 40) {
      const pines = [
        { x: gx + 120, s: 0.8 },
        { x: gx + 190, s: 1.15 },
        { x: gx + 260, s: 0.9 },
      ];
      for (const p of pines) {
        const base = VIEW.GROUND_Y;
        ctx.fillStyle = '#5d3a1a';
        ctx.fillRect(p.x - 7, base - 46 * p.s, 14, 46 * p.s);
        ctx.fillStyle = '#2f5d2a';
        for (let tier = 0; tier < 3; tier++) {
          const w = (78 - tier * 18) * p.s;
          const yTop = base - (46 + tier * 52) * p.s;
          const yBot = base - (46 + tier * 52 - 58) * p.s;
          ctx.beginPath();
          ctx.moveTo(p.x, yTop);
          ctx.lineTo(p.x - w / 2, yBot);
          ctx.lineTo(p.x + w / 2, yBot);
          ctx.closePath();
          ctx.fill();
        }
      }
    }
  }

  // ---- characters ----

  drawTurkey(ctx, turkey, t, xOverride) {
    const x = xOverride ?? TURKEY_X;
    // Soft shadow on the ground, shrinking as the turkey climbs.
    const airH = VIEW.GROUND_Y - turkey.y;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.beginPath();
    ctx.ellipse(x, VIEW.GROUND_Y + 10, Math.max(14, 36 - airH * 0.07), 7, 0, 0, Math.PI * 2);
    ctx.fill();
    const feetY = turkey.y;
    const h = turkey.height;
    const bodyY = feetY - h;
    const blink = turkey.invulnerable > 0 && Math.floor(t / 4) % 2 === 0;
    if (blink) ctx.globalAlpha = 0.45;
    const bob = turkey.onGround ? Math.sin(turkey.runPhase) * 3 : 0;
    const tilt = turkey.onGround ? 0 : turkey.vy < 0 ? -0.18 : 0.22;
    ctx.save();
    ctx.translate(x, bodyY + bob);
    ctx.rotate(tilt);
    // Tail fan.
    ctx.fillStyle = PALETTE.turkeyTail[0];
    for (let i = -2; i <= 2; i++) {
      ctx.save();
      ctx.rotate(i * 0.32);
      ctx.beginPath();
      ctx.ellipse(-26, -26, 9, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Body, with a dark outline so the turkey pops off the autumn sky.
    ctx.fillStyle = PALETTE.turkeyBody;
    ctx.beginPath();
    ctx.ellipse(0, -18, 30, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#4a2c10';
    ctx.lineWidth = 3;
    ctx.stroke();
    // Wing, flapping while running.
    ctx.fillStyle = PALETTE.turkeyWing;
    const flap = turkey.onGround ? Math.sin(turkey.runPhase * 2) * 6 : -10;
    ctx.beginPath();
    ctx.ellipse(-6, -16 + flap * 0.4, 20, 12, -0.4 + flap * 0.02, 0, Math.PI * 2);
    ctx.fill();
    // Head and neck, outlined too.
    ctx.fillStyle = PALETTE.turkeyHead;
    ctx.beginPath();
    ctx.arc(24, -48, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#4a2c10';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = PALETTE.turkeyBody;
    ctx.fillRect(18, -40, 12, 22);
    // Beak and wattle.
    ctx.fillStyle = PALETTE.turkeyBeak;
    ctx.beginPath();
    ctx.moveTo(34, -50);
    ctx.lineTo(48, -46);
    ctx.lineTo(34, -42);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.turkeyWattle;
    ctx.beginPath();
    ctx.ellipse(30, -36, 5, 8, 0.3, 0, Math.PI * 2);
    ctx.fill();
    // Eye.
    ctx.fillStyle = '#222';
    ctx.beginPath();
    ctx.arc(27, -51, 2.6, 0, Math.PI * 2);
    ctx.fill();
    // Legs, running.
    ctx.strokeStyle = '#e8912d';
    ctx.lineWidth = 4;
    const legSwing = turkey.onGround ? Math.sin(turkey.runPhase) * 10 : 6;
    ctx.beginPath();
    ctx.moveTo(-6, 6);
    ctx.lineTo(-6 + legSwing, 26 - Math.max(0, legSwing) * 0.4);
    ctx.moveTo(8, 6);
    ctx.lineTo(8 - legSwing, 26 - Math.max(0, -legSwing) * 0.4);
    ctx.stroke();
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  drawFarmer(ctx, farmer, t) {
    const x = farmer.x;
    const y = VIEW.GROUND_Y;
    // A frantic sprint: leaning forward, big stride, arms pumping.
    const step = Math.sin(farmer.walkPhase) * 12;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(0.13);
    // Legs.
    ctx.strokeStyle = PALETTE.farmerOveralls;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(-6, -58);
    ctx.lineTo(-6 + step, 0);
    ctx.moveTo(6, -58);
    ctx.lineTo(6 - step, 0);
    ctx.stroke();
    // Body: overalls and shirt.
    ctx.fillStyle = PALETTE.farmerShirt;
    ctx.fillRect(-22, -112, 44, 56);
    ctx.fillStyle = PALETTE.farmerOveralls;
    ctx.fillRect(-20, -84, 40, 30);
    // Arms, pumping.
    ctx.strokeStyle = PALETTE.farmerShirt;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-20, -104);
    ctx.lineTo(-34, -78 + step * 0.5);
    ctx.moveTo(20, -104);
    ctx.lineTo(34, -78 - step * 0.5);
    ctx.stroke();
    // Head, hat and moustache.
    ctx.fillStyle = PALETTE.farmerSkin;
    ctx.beginPath();
    ctx.arc(0, -128, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.farmerHat;
    ctx.fillRect(-20, -142, 40, 8);
    ctx.fillRect(-12, -160, 24, 20);
    ctx.fillStyle = '#5a3a1a';
    ctx.fillRect(-10, -120, 20, 5);
    // Angry eyes.
    ctx.fillStyle = '#222';
    ctx.fillRect(2, -134, 4, 3);
    ctx.fillRect(10, -134, 4, 3);
    ctx.restore();
    // Shout bubble when he closes in.
    if (farmer.shout > 0) {
      pill(ctx, x - 55, y - 220, 170, 34, 10, 'rgba(255,255,255,0.95)');
      text(ctx, 'GET BACK HERE!', x + 30, y - 196, 17, '#a32212', 'center', 800);
    }
  }

  // ---- obstacles and corn ----

  drawObstacle(ctx, o, t) {
    const gy = VIEW.GROUND_Y;
    const x = o.x;
    if (o.kind === 'fence') {
      ctx.fillStyle = '#c08a4e';
      ctx.fillRect(x, gy - 96, 9, 96);
      ctx.fillRect(x + 21, gy - 96, 9, 96);
      ctx.fillRect(x - 6, gy - 88, 42, 9);
      ctx.fillRect(x - 6, gy - 52, 42, 9);
      ctx.fillStyle = PALETTE.fenceWood;
      ctx.fillRect(x, gy - 96, 9, 6);
      ctx.fillRect(x + 21, gy - 96, 9, 6);
    } else if (o.kind === 'hay') {
      ctx.fillStyle = PALETTE.hay;
      ctx.beginPath();
      ctx.ellipse(x + 37, gy - 29, 38, 29, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b98f2e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(x + 37, gy - 29, 26, 19, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (o.kind === 'pumpkin') {
      ctx.fillStyle = PALETTE.pumpkin;
      ctx.beginPath();
      ctx.ellipse(x + 26, gy - 22, 27, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b94e12';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + 26, gy - 44);
      ctx.lineTo(x + 26, gy - 22);
      ctx.stroke();
      ctx.fillStyle = '#4a7a2a';
      ctx.fillRect(x + 22, gy - 52, 8, 10);
    } else if (o.kind === 'crate') {
      ctx.fillStyle = '#a87c4a';
      ctx.fillRect(x, gy - 62, 62, 62);
      ctx.strokeStyle = '#7a5730';
      ctx.lineWidth = 3;
      ctx.strokeRect(x, gy - 62, 62, 62);
      ctx.beginPath();
      ctx.moveTo(x, gy - 62);
      ctx.lineTo(x + 62, gy);
      ctx.moveTo(x + 62, gy - 62);
      ctx.lineTo(x, gy);
      ctx.stroke();
    } else if (o.kind === 'pot') {
      // A stock pot on a burner: straight sides, side handles, lid and steam.
      ctx.fillStyle = '#4a4a55';
      ctx.beginPath();
      ctx.roundRect(x, gy - 52, 56, 52, 6);
      ctx.fill();
      ctx.fillStyle = '#6a6a78';
      ctx.fillRect(x - 8, gy - 40, 10, 8);
      ctx.fillRect(x + 54, gy - 40, 10, 8);
      ctx.fillStyle = '#7a7a88';
      ctx.beginPath();
      ctx.roundRect(x - 2, gy - 58, 60, 8, 4);
      ctx.fill();
      ctx.fillStyle = '#3a3a44';
      ctx.beginPath();
      ctx.arc(x + 28, gy - 62, 5, 0, Math.PI * 2);
      ctx.fill();
      // Steam.
      ctx.strokeStyle = 'rgba(255,255,255,0.55)';
      ctx.lineWidth = 3;
      for (const sx of [x + 16, x + 38]) {
        ctx.beginPath();
        ctx.moveTo(sx, gy - 70);
        ctx.quadraticCurveTo(sx + 6, gy - 84, sx - 2, gy - 96);
        ctx.stroke();
      }
      // Red-hot burner ring under the pot.
      ctx.fillStyle = 'rgba(255, 90, 30, 0.8)';
      ctx.beginPath();
      ctx.ellipse(x + 28, gy - 2, 34, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (o.kind === 'oven') {
      // A boxy stove: burners glowing red on top, fire in the door window.
      ctx.fillStyle = PALETTE.ovenBody;
      ctx.fillRect(x, gy - 96, 110, 96);
      ctx.fillStyle = '#c8c8d0';
      ctx.fillRect(x + 14, gy - 94, 82, 8);
      text(ctx, 'HOT', x + 55, gy - 84, 12, '#333', 'center', 800);
      // Four red-hot burners on the stovetop.
      for (const bx of [x + 26, x + 55, x + 84]) {
        ctx.fillStyle = '#ff5a1e';
        ctx.beginPath();
        ctx.arc(bx, gy - 96, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffb03d';
        ctx.beginPath();
        ctx.arc(bx, gy - 96, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#222';
      ctx.fillRect(x + 14, gy - 78, 82, 52);
      ctx.fillStyle = '#ff9a3d';
      const flick = 0.6 + Math.sin(t * 0.3) * 0.25;
      ctx.globalAlpha = flick;
      ctx.beginPath();
      ctx.moveTo(x + 24, gy - 30);
      ctx.lineTo(x + 40, gy - 66);
      ctx.lineTo(x + 56, gy - 30);
      ctx.lineTo(x + 72, gy - 66);
      ctx.lineTo(x + 86, gy - 30);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#ffd23f';
      ctx.beginPath();
      ctx.moveTo(x + 34, gy - 30);
      ctx.lineTo(x + 48, gy - 56);
      ctx.lineTo(x + 62, gy - 30);
      ctx.closePath();
      ctx.fill();
    } else if (o.kind === 'knife') {
      // A butcher's cleaver on a rope, hanging at head height: a standing
      // turkey is hit, a sliding turkey passes underneath.
      const swing = Math.sin(t * 0.09 + o.x * 0.01) * 14;
      ctx.strokeStyle = '#8a6b3f';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(x + 15, 0);
      ctx.lineTo(x + 15, gy - 154 + swing);
      ctx.stroke();
      // Handle.
      ctx.fillStyle = '#1c1c1c';
      ctx.beginPath();
      ctx.roundRect(x + 4, gy - 156 + swing, 22, 26, 4);
      ctx.fill();
      ctx.fillStyle = '#c8ccd4';
      ctx.fillRect(x + 8, gy - 152 + swing, 3, 18);
      ctx.fillRect(x + 18, gy - 152 + swing, 3, 18);
      // Wide blade with a curved cutting edge dipping to head height.
      ctx.fillStyle = PALETTE.knifeBlade;
      ctx.beginPath();
      ctx.moveTo(x - 12, gy - 130 + swing);
      ctx.lineTo(x + 42, gy - 130 + swing);
      ctx.lineTo(x + 42, gy - 96 + swing);
      ctx.quadraticCurveTo(x + 15, gy - 64 + swing, x - 12, gy - 100 + swing);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#9aa4b2';
      ctx.lineWidth = 2;
      ctx.stroke();
      // Cutting edge highlight.
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 42, gy - 98 + swing);
      ctx.quadraticCurveTo(x + 15, gy - 68 + swing, x - 10, gy - 102 + swing);
      ctx.stroke();
    } else if (o.kind === 'pitchfork') {
      ctx.strokeStyle = '#7a5a34';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(x + 12, gy);
      ctx.lineTo(x + 12, gy - 66);
      ctx.stroke();
      ctx.strokeStyle = '#c8ccd4';
      ctx.lineWidth = 4;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(x + 12 + i * 9, gy - 66);
        ctx.lineTo(x + 12 + i * 9, gy - 88);
        ctx.stroke();
      }
    }
  }

  drawCorn(ctx, c, t) {
    const y = c.y + Math.sin(t * 0.08 + c.bob) * 4;
    ctx.save();
    ctx.translate(c.x, y);
    ctx.rotate(Math.sin(t * 0.05 + c.bob) * 0.2);
    ctx.fillStyle = PALETTE.corn;
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8a91c';
    for (let i = -1; i <= 1; i++) {
      ctx.fillRect(i * 5 - 1, -11, 2, 22);
    }
    ctx.fillStyle = '#4a7a2a';
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.lineTo(-7, -26);
    ctx.lineTo(2, -20);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // ---- HUD ----

  drawHUD(ctx, state) {
    const { score, distance, corn, lives, speed, stage, farmer, best } = state;
    pill(ctx, 24, 20, 560, 86, 14, PALETTE.hudBg);
    text(ctx, 'SCORE', 44, 48, 15, '#ffcf7a', 'left', 800);
    text(ctx, String(score), 44, 82, 32, PALETTE.hudText, 'left', 800);
    text(ctx, 'DISTANCE', 210, 48, 15, '#ffcf7a', 'left', 800);
    text(ctx, `${Math.floor(distance)} m`, 210, 82, 32, PALETTE.hudText, 'left', 800);
    text(ctx, 'CORN', 400, 48, 15, '#ffcf7a', 'left', 800);
    text(ctx, `🌽 ${corn}`, 400, 82, 32, PALETTE.hudText, 'left', 800);
    // Lives as hearts.
    for (let i = 0; i < 3; i++) {
      const hx = 520 + i * 34;
      ctx.fillStyle = i < lives ? '#ff5340' : 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.arc(hx - 6, 62, 9, 0, Math.PI * 2);
      ctx.arc(hx + 6, 62, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(hx - 14, 64);
      ctx.lineTo(hx, 80);
      ctx.lineTo(hx + 14, 64);
      ctx.closePath();
      ctx.fill();
    }
    // Stage + farmer meter, top right.
    pill(ctx, VIEW.W - 330, 20, 306, 86, 14, PALETTE.hudBg);
    text(ctx, stage.name, VIEW.W - 310, 48, 15, '#ffcf7a', 'left', 800);
    text(ctx, `${Math.floor(speed * 3.6 * 10) / 10} km/h`, VIEW.W - 310, 82, 24, PALETTE.hudText, 'left', 800);
    // Farmer proximity bar.
    const frac = 1 - farmer.gap / 300;
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(VIEW.W - 176, 62, 130, 12);
    ctx.fillStyle = farmer.close ? PALETTE.warn : '#ffcf7a';
    ctx.fillRect(VIEW.W - 176, 62, 130 * frac, 12);
    text(ctx, 'FARMER', VIEW.W - 176, 52, 12, '#fff3d6', 'left', 800);
    if (farmer.close) {
      pill(ctx, VIEW.W / 2 - 150, 130, 300, 44, 10, 'rgba(163, 34, 18, 0.9)');
      text(ctx, "HE'S CLOSE — RUN!", VIEW.W / 2, 160, 24, '#fff', 'center', 800);
    }
    if (best > 0) {
      text(ctx, `BEST ${best}`, VIEW.W - 24, 132, 16, '#fff3d6', 'right', 700);
    }
  }

  // ---- screens ----

  drawTitle(ctx, best, t) {
    ctx.fillStyle = 'rgba(30, 14, 4, 0.45)';
    ctx.fillRect(0, 0, VIEW.W, VIEW.H);
    pill(ctx, VIEW.W / 2 - 420, 110, 840, 280, 22, 'rgba(40, 20, 8, 0.78)');
    text(ctx, 'GOBBLE DASH', VIEW.W / 2, 210, 84, '#ffd23f', 'center', 900);
    text(ctx, 'A turkey escape game', VIEW.W / 2, 258, 30, '#fff3d6', 'center', 600);
    text(ctx, 'Thanksgiving is coming. The farmer is coming faster.', VIEW.W / 2, 306, 22, '#ffcf7a', 'center', 600);
    text(ctx, 'Jump the fences, slide under the carving knife,', VIEW.W / 2, 336, 22, '#ffcf7a', 'center', 600);
    text(ctx, 'dodge the oven — and reach the forest, 1000 m away.', VIEW.W / 2, 366, 22, '#ffcf7a', 'center', 600);
    const pulse = 0.75 + Math.sin(t * 0.08) * 0.25;
    ctx.globalAlpha = pulse;
    pill(ctx, VIEW.W / 2 - 210, 420, 420, 64, 14, '#d93a2b');
    text(ctx, 'PRESS ENTER TO RUN', VIEW.W / 2, 462, 28, '#fff', 'center', 800);
    ctx.globalAlpha = 1;
    pill(ctx, VIEW.W / 2 - 330, 520, 660, 110, 14, 'rgba(40, 20, 8, 0.72)');
    text(ctx, 'SPACE / ↑  jump (twice for a double jump)      ↓ / S  slide', VIEW.W / 2, 556, 20, '#fff3d6', 'center', 700);
    text(ctx, 'Grab corn for points. A stumble brings the farmer closer.', VIEW.W / 2, 590, 20, '#fff3d6', 'center', 700);
    text(ctx, 'P pause    M mute    R restart', VIEW.W / 2, 618, 20, '#fff3d6', 'center', 700);
    if (best > 0) text(ctx, `Best escape so far: ${best} points`, VIEW.W / 2, 680, 22, '#ffd23f', 'center', 700);
  }

  drawEnd(ctx, kind, stats, t) {
    const escaped = kind === 'escaped';
    // Golden-hour light for the escape, a dim room for the catch.
    ctx.fillStyle = escaped ? 'rgba(150, 90, 20, 0.32)' : 'rgba(30, 14, 4, 0.5)';
    ctx.fillRect(0, 0, VIEW.W, VIEW.H);
    pill(ctx, VIEW.W / 2 - 380, 150, 760, 330, 22, 'rgba(40, 20, 8, 0.85)');
    text(ctx, escaped ? 'ESCAPED!' : 'CAUGHT!', VIEW.W / 2, 240, 76, escaped ? '#8fd14f' : '#ff5340', 'center', 900);
    text(
      ctx,
      escaped
        ? 'The turkey lives to gobble another day.'
        : 'Thanksgiving dinner is served. The farmer wins this one.',
      VIEW.W / 2,
      292,
      24,
      '#fff3d6',
      'center',
      600,
    );
    text(ctx, `SCORE  ${stats.score}`, VIEW.W / 2, 356, 30, '#ffd23f', 'center', 800);
    text(
      ctx,
      `Distance ${Math.floor(stats.distance)} m   •   Corn ${stats.corn}   •   Near misses ${stats.nearMiss}`,
      VIEW.W / 2,
      400,
      22,
      '#fff3d6',
      'center',
      700,
    );
    if (stats.best > 0) text(ctx, `Best score: ${stats.best}`, VIEW.W / 2, 436, 22, '#ffd23f', 'center', 700);
    const pulse = 0.75 + Math.sin(t * 0.08) * 0.25;
    ctx.globalAlpha = pulse;
    pill(ctx, VIEW.W / 2 - 210, 520, 420, 64, 14, '#d93a2b');
    text(ctx, 'PRESS ENTER TO RUN AGAIN', VIEW.W / 2, 562, 26, '#fff', 'center', 800);
    ctx.globalAlpha = 1;
  }

  drawPaused(ctx) {
    ctx.fillStyle = 'rgba(30, 14, 4, 0.55)';
    ctx.fillRect(0, 0, VIEW.W, VIEW.H);
    text(ctx, 'PAUSED', VIEW.W / 2, 380, 64, '#fff3d6', 'center', 900);
    text(ctx, 'Press P to keep running', VIEW.W / 2, 430, 24, '#ffcf7a', 'center', 600);
  }
}
