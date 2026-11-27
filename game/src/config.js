// Gobble Dash — tuning, stages and palettes.
// One place for every number the game balances on: speed, jump, lives,
// farmer pressure and what each stretch of the escape looks like.

export const VIEW = { W: 1280, H: 800, GROUND_Y: 660 };

export const TUNING = {
  startSpeed: 6.2, // px per frame at the farm gate
  maxSpeed: 11.5, // px per frame deep in the kitchen
  speedRamp: 0.0042, // extra speed per metre run
  gravity: 0.62,
  jumpVelocity: -15.5,
  doubleJumpVelocity: -13.0,
  slideTime: 34, // frames of slide
  slideCooldown: 20,
  lives: 3,
  invulnerableFrames: 90,
  cornScore: 25,
  nearMissScore: 15,
  escapeDistance: 1000, // metres to the forest gate
  stumbleFarmerGain: 78, // px the farmer closes in on a stumble
  farmerRecover: 0.55, // px per frame the gap re-opens while running clean
  farmerStartGap: 300,
  farmerCatchGap: 52,
  farmerWarnGap: 130,
};

export const STAGES = [
  {
    id: 'farmyard',
    name: 'THE FARMYARD',
    from: 0,
    to: 250,
    sky: ['#ffd9a0', '#ff9e5e'],
    ground: '#c98a3d',
    grass: '#7fae4c',
    hill: '#8a6b2f',
    obstacleKinds: ['fence', 'hay', 'pumpkin'],
    gap: [430, 720],
  },
  {
    id: 'barn',
    name: 'THE BARN',
    from: 250,
    to: 550,
    sky: ['#f7b267', '#d96f32'],
    ground: '#a06a35',
    grass: '#6d8f3e',
    hill: '#6e4a26',
    obstacleKinds: ['fence', 'hay', 'crate', 'pitchfork'],
    gap: [400, 640],
  },
  {
    id: 'kitchen',
    name: 'THE KITCHEN',
    from: 550,
    to: 1000,
    sky: ['#e88a4f', '#8f3b2f'],
    ground: '#7d4a2d',
    grass: '#5d7a36',
    hill: '#54341f',
    obstacleKinds: ['oven', 'knife', 'pot', 'crate'],
    gap: [370, 590],
  },
];

export function stageFor(distance) {
  for (const stage of STAGES) if (distance < stage.to) return stage;
  return STAGES[STAGES.length - 1];
}

export const PALETTE = {
  turkeyBody: '#8a5a2b',
  turkeyWing: '#6e4520',
  turkeyHead: '#f5e6c8',
  turkeyBeak: '#e8912d',
  turkeyWattle: '#d93a2b',
  turkeyTail: ['#b56a1f', '#d98a2b', '#8a4a12'],
  farmerShirt: '#3f6db3',
  farmerOveralls: '#2e4a7a',
  farmerHat: '#e8c85a',
  farmerSkin: '#f0c297',
  corn: '#ffd23f',
  knifeBlade: '#dfe6ee',
  ovenBody: '#3a3a3a',
  fenceWood: '#9c6b3f',
  hay: '#e0b64f',
  pumpkin: '#e8722a',
  hudBg: 'rgba(40, 20, 8, 0.72)',
  hudText: '#fff3d6',
  warn: '#ff5340',
};
