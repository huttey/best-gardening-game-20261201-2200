// Lagoon Terraces — state.js: one object holds the whole game.
// A plot is one bed square: empty, or a crop growing in it with moisture,
// weeds and snails of its own. Nothing here touches the canvas.
import {
  BED_ROWS, BED_COLS, START_COINS, START_SEEDS, MAX_ENERGY, MAX_WATER,
  SEASONS, DAYS_PER_SEASON,
} from './config.js';

export function makeEmptyPlot() {
  return { crop: null, growth: 0, moisture: 55, weed: false, snail: false, wateredToday: false };
}

export function createState() {
  const plots = [];
  for (let r = 0; r < BED_ROWS; r++) {
    for (let c = 0; c < BED_COLS; c++) plots.push(makeEmptyPlot());
  }
  return {
    day: 1,                 // 1..30 across the whole run
    seasonIndex: 0,         // 0 Dry, 1 Monsoon, 2 Harvest
    hour: 7,                // 07:00 start; the day runs 07:00–18:00
    coins: START_COINS,
    earned: 0,              // coins earned all run (the goal counts this)
    energy: MAX_ENERGY,
    water: MAX_WATER,
    seeds: { ...START_SEEDS },
    harvest: {},            // crop id -> count picked and banked
    harvestedCount: 0,
    plantedCount: 0,
    plots,
    tool: 'can',            // the watering can is in hand from the start
    selectedSeed: 'chilli',
    player: { row: 1, col: 1, px: 0, py: 0, facing: 1 },
    weather: 'sunny',       // sunny | rain | breeze
    message: 'Welcome to Lagoon Terraces! Plant a seed, water it, watch it grow.',
    messageUntil: 0,
    shopOpen: false,
    daySummary: null,       // filled when a day ends, shown until dismissed
    gameOver: false,
    checklist: {
      plantSix: false,
      harvestFive: false,
      earnHundred: false,
      reachMonsoon: false,
      bonusHarvest: false,
    },
    stats: { watered: 0, weeded: 0, snailsChased: 0, daysPlayed: 0 },
    muted: false,
  };
}

export function dayInSeason(state) {
  return ((state.day - 1) % DAYS_PER_SEASON) + 1;
}

export function seasonOf(state) {
  return SEASONS[state.seasonIndex];
}

export function bonusCropOf(state) {
  return seasonOf(state).bonus;
}

export function seasonDayCount(state) {
  return DAYS_PER_SEASON;
}

export function plotAt(state, row, col) {
  return state.plots[row * BED_COLS + col];
}

export function countPlanted(state) {
  return state.plots.filter((p) => p.crop).length;
}

export function countReady(state) {
  return state.plots.filter((p) => p.crop && p.growth >= 1).length;
}

export function countWeeds(state) {
  return state.plots.filter((p) => p.weed).length;
}

export function countSnails(state) {
  return state.plots.filter((p) => p.snail).length;
}

// Coins for a crop are priced in crops.js (payoutFor), which knows the
// season bonus; state.js stays free of pricing so the two never drift.
