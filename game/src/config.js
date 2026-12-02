// Lagoon Terraces — config.js: every number the game balances on.
// Crops, seasons, tools, beds and the season calendar live here so the
// rest of the game reads them instead of hard-coding them.
export const CANVAS_W = 1280;
export const CANVAS_H = 720;

// Nine crops: fast cash at the top, slow gold at the bottom. growDays is
// the number of watered days from seed to ready. payout is coins per fruit.
export const CROPS = [
  { id: 'chilli',     name: 'Chilli',     color: '#e23b2e', leaf: '#2f7d32', growDays: 2, payout: 6,  seedCost: 2,  emoji: '🌶' },
  { id: 'lettuce',    name: 'Lettuce',    color: '#7ac74f', leaf: '#4c9a2a', growDays: 2, payout: 5,  seedCost: 2,  emoji: '🥬' },
  { id: 'carrot',     name: 'Carrot',     color: '#ed7d2d', leaf: '#3e8e2f', growDays: 3, payout: 8,  seedCost: 3,  emoji: '🥕' },
  { id: 'tomato',     name: 'Tomato',     color: '#d62828', leaf: '#2e7d32', growDays: 4, payout: 12, seedCost: 5,  emoji: '🍅' },
  { id: 'okra',       name: 'Okra',       color: '#5aa469', leaf: '#2f6b2f', growDays: 4, payout: 11, seedCost: 4,  emoji: '🫛' },
  { id: 'eggplant',   name: 'Eggplant',   color: '#6a3fa0', leaf: '#3a7d2c', growDays: 5, payout: 16, seedCost: 6,  emoji: '🍆' },
  { id: 'corn',       name: 'Corn',       color: '#f2c230', leaf: '#4a8c2b', growDays: 6, payout: 18, seedCost: 7,  emoji: '🌽' },
  { id: 'pumpkin',    name: 'Pumpkin',    color: '#e8721c', leaf: '#2f7d32', growDays: 8, payout: 30, seedCost: 12, emoji: '🎃' },
  { id: 'watermelon', name: 'Watermelon', color: '#2e8b57', leaf: '#2f7d32', growDays: 8, payout: 34, seedCost: 13, emoji: '🍉' },
];

export const cropById = (id) => CROPS.find((c) => c.id === id);

// Three seasons of ten days each. Each season crowns one bonus crop that
// pays double — the plant-now vs season-reward choice the game turns on.
export const SEASONS = [
  { id: 'dry',     name: 'Dry Season',     days: 10, bonus: 'watermelon', sky: '#8fd3e8', note: 'Hot sun — soil dries fast, watermelon pays double.' },
  { id: 'monsoon', name: 'Monsoon',        days: 10, bonus: 'tomato',     sky: '#7fb3c8', note: 'Rain waters beds free — tomatoes pay double.' },
  { id: 'harvest', name: 'Harvest Season', days: 10, bonus: 'pumpkin',    sky: '#f2c078', note: 'Golden light — pumpkins pay double.' },
];

export const DAYS_PER_SEASON = 10;
export const TOTAL_DAYS = 30;

// Six tools. The watering can is the hero: it is always in hand in the
// cover shot, and watering is the game's heartbeat.
export const TOOLS = [
  { id: 'can',    name: 'Watering Can', key: '1', use: 'Water a bed (+40 moisture)' },
  { id: 'seeds',  name: 'Seed Pouch',   key: '2', use: 'Plant the chosen seed' },
  { id: 'hoe',    name: 'Hoe',          key: '3', use: 'Clear weeds' },
  { id: 'basket', name: 'Basket',       key: '4', use: 'Harvest ripe crops' },
  { id: 'spray',  name: 'Snail Spray',  key: '5', use: 'Chase snails off' },
  { id: 'trowel', name: 'Trowel',       key: '6', use: 'Dig a bed out (refund seed)' },
];

export const BED_ROWS = 3;
export const BED_COLS = 4;
export const PLOT_COUNT = BED_ROWS * BED_COLS;

// Garden area on the 1280x720 canvas; the right panel holds the calendar,
// inventories, tools and checklist.
export const GARDEN = { x: 16, y: 84, w: 864, h: 556 };
export const PANEL = { x: 896, y: 84, w: 368, h: 556 };
export const PLOT_W = 196;
export const PLOT_H = 158;
export const PLOT_GAP_X = 20;
export const PLOT_GAP_Y = 22;

export const START_COINS = 40;
export const START_SEEDS = { chilli: 3, lettuce: 3, carrot: 2, tomato: 1 };
export const MAX_ENERGY = 100;
export const MAX_WATER = 100;
export const WATER_PER_POUR = 40;
export const WATER_COST_PER_POUR = 10;
export const ENERGY_PER_ACTION = 4;

// Season goal: the number the objective line chases.
export const GOAL_COINS = 300;
