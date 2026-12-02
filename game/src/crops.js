// Lagoon Terraces — crops.js: growth stages, payouts and the season bonus.
// A crop has four visible stages: sprout, growing, mature, ready. The
// stage is what the renderer draws and what the player reads at a glance.
import { bonusCropOf } from './state.js';
import { CROPS, cropById } from './config.js';

// Stage thresholds on growth 0..1. Stage 3 means ready to harvest.
export function stageOf(growth) {
  if (growth >= 1) return 3;
  if (growth >= 0.66) return 2;
  if (growth >= 0.33) return 1;
  return 0;
}

export const STAGE_NAMES = ['Sprout', 'Growing', 'Mature', 'Ready'];

export function stageNameOf(growth) {
  return STAGE_NAMES[stageOf(growth)];
}

export function isReady(plot) {
  return !!plot.crop && plot.growth >= 1;
}

// Coins for one fruit of this crop right now: double on the season bonus.
export function payoutFor(state, cropId) {
  const crop = cropById(cropId);
  if (!crop) return 0;
  return bonusCropOf(state) === cropId ? crop.payout * 2 : crop.payout;
}

export function isBonusCrop(state, cropId) {
  return bonusCropOf(state) === cropId;
}

// How much one watered day grows this crop. Slow crops pay more per day
// of patience; quick crops pay less but free the bed sooner.
export function dailyGrowth(cropId) {
  const crop = cropById(cropId);
  return 1 / crop.growDays;
}

// The shop's seed list, in the order the shop panel shows it.
export function shopList() {
  return CROPS;
}

// Total coins sitting in the harvest basket right now (banked on harvest,
// so this is a record of the run, not spendable cash).
export function harvestValue(state) {
  let total = 0;
  for (const [id, n] of Object.entries(state.harvest)) total += payoutFor(state, id) * n;
  return total;
}
