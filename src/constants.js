export const GAME_PHASES = {
  INTRO: 'intro',
  CREATE: 'create',
  HUNT: 'hunt',
  BOSS: 'boss',
  SHIP_TRANSITION: 'ship_transition',
  VICTORY: 'victory'
};

export const MICE_GOAL = [15, 20, 25, 30, 35];

export const BOSS_HP_PER_CAT = [40, 60, 200, 120, 180];

export const BOSS_DEFS = [
  { name: 'The Rat King', icon: '\u{1F400}', loot: { name: "Rat King's Crown", icon: '\u{1F451}', stats: { hunting: 3, agility: 1 } }, color: '#4a3a3a' },
  { name: 'Skeleton Warrior', icon: '\u{1F480}', loot: { name: "Fire Axe", icon: '\u{1FA93}', stats: { stealth: -1, hunting: 5, speed: 2 } }, color: '#ddd' },
  { name: 'Upside-Down Wizard', icon: '\u{1F9D9}\u200D\u2642\uFE0F', loot: { name: "Magic Hat", icon: '\u{1F3A9}', stats: { agility: 4, speed: 4, stealth: 2 } }, color: '#6b2fa0' },
  { name: 'Burning Zombie', icon: '\u{1F9DF}\u200D\u2642\uFE0F', loot: { name: "Burning Cape", icon: '\u{1F9B8}', stats: { speed: 5, hunting: 4 } }, color: '#3a7a40' },
  { name: 'The Blood Wolf', icon: '\u{1F43A}', loot: { name: "Blood Fang", icon: '\u{1F9B7}', stats: { hunting: 10, speed: 5, agility: 5, stealth: 5 } }, color: '#1a0505' }
];

export const SKELETON_RAT_GOAL = 25;

export const LEVEL_2_BOSS_DEF = {
  name: 'Lord of the Rat Dead',
  icon: '💀🐀',
  color: '#2a1a2a',
  loot: { name: "Necro Crown", icon: '💀👑', stats: { hunting: 12, speed: 8, agility: 8, stealth: 8 } },
  summonInterval: 300,
  hpPerAlly: 250
};

export const FIXED_TIMESTEP = 1000 / 60;
