// Lagoon Terraces — shots.js: staged demo states for screenshots.
// ?shot=cover|morning|harvest|shop sets the game up through the same
// state the player builds by playing — same plots, same rules, no mock.
// The cover is a mid-season garden: crops at all four stages at once.
import { makeEmptyPlot } from './state.js';

// Plant one plot by index (0..11, row-major) with a crop at a growth.
function plant(state, index, crop, growth, moisture) {
  const plot = state.plots[index];
  plot.crop = crop;
  plot.growth = growth;
  plot.moisture = moisture;
  plot.weed = false;
  plot.snail = false;
  plot.wateredToday = growth < 1;
}

function weed(state, index) {
  state.plots[index].weed = true;
}

function snail(state, index) {
  state.plots[index].snail = true;
}

function baseMidSeason(state) {
  state.day = 12;
  state.seasonIndex = 1; // Monsoon — tomato bonus, rain-fed beds
  state.hour = 10;
  state.weather = 'sunny';
  state.coins = 128;
  state.earned = 96;
  state.energy = 72;
  state.water = 65;
  state.tool = 'can';
  state.selectedSeed = 'tomato';
  state.seeds = { chilli: 2, lettuce: 1, carrot: 3, tomato: 2, okra: 1, eggplant: 1 };
  state.harvest = { chilli: 3, lettuce: 2, carrot: 1 };
  state.harvestedCount = 6;
  state.plantedCount = 9;
  state.player = { row: 1, col: 1, px: 0, py: 0, facing: 1 };
  state.checklist = { plantSix: true, harvestFive: true, earnHundred: false, reachMonsoon: true, bonusHarvest: false };
  state.message = 'Monsoon Day 12 — tomatoes pay double this season!';
  // Crops at all four stages, row by row.
  plant(state, 0, 'chilli', 1, 62);      // ready
  plant(state, 1, 'lettuce', 0.12, 70);  // sprout
  plant(state, 2, 'carrot', 0.45, 55);   // growing
  plant(state, 3, 'tomato', 0.8, 48);    // mature
  plant(state, 4, 'pumpkin', 0.2, 66);   // sprout
  plant(state, 5, 'corn', 0.55, 58);     // growing
  plant(state, 6, 'eggplant', 1, 40);    // ready
  plant(state, 7, 'okra', 0.35, 72);     // growing
  plant(state, 8, 'watermelon', 0.15, 60); // sprout
  plant(state, 9, 'tomato', 0.92, 44);   // mature
  weed(state, 10);
  snail(state, 3);
  // Plot 11 stays empty: an open bed shows the choice to plant.
  Object.assign(state.plots[11], makeEmptyPlot());
}

export function applyShot(state, shot) {
  if (!shot) return;
  if (shot === 'cover') {
    baseMidSeason(state);
  } else if (shot === 'morning') {
    // Day 1, fresh beds, starter pouch — the first morning.
    state.day = 1;
    state.seasonIndex = 0;
    state.hour = 7;
    state.weather = 'sunny';
    state.message = 'Day 1 — plant your first seeds!';
    plant(state, 0, 'chilli', 0.05, 60);
    plant(state, 1, 'lettuce', 0.05, 60);
  } else if (shot === 'harvest') {
    baseMidSeason(state);
    state.day = 9;
    state.hour = 15;
    state.coins = 210;
    state.earned = 178;
    state.message = 'So many ready crops — harvest them all (E)!';
    plant(state, 0, 'chilli', 1, 50);
    plant(state, 1, 'tomato', 1, 46);
    plant(state, 2, 'pumpkin', 1, 38);
    plant(state, 3, 'corn', 1, 52);
    plant(state, 4, 'eggplant', 1, 44);
    plant(state, 5, 'watermelon', 0.9, 58);
    plant(state, 6, 'carrot', 1, 48);
    plant(state, 7, 'okra', 0.75, 60);
    state.harvest = { chilli: 5, lettuce: 4, carrot: 3, tomato: 2 };
    state.harvestedCount = 14;
    state.checklist.earnHundred = true;
  } else if (shot === 'shop') {
    baseMidSeason(state);
    state.shopOpen = true;
    state.coins = 186;
    state.message = 'The seed shop — buy what the season rewards.';
  }
}
