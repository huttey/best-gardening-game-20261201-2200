// Lagoon Terraces — world.js: the day loop, soil, weather, weeds and snails.
// Water and soil moisture carry between days: a bed watered yesterday is
// still damp today, and a dry bed stalls growth. That carry-over is the
// game's memory, and the choice it makes the player feel.
import {
  BED_ROWS, BED_COLS, DAYS_PER_SEASON, SEASONS, MAX_ENERGY, MAX_WATER,
  WATER_PER_POUR, WATER_COST_PER_POUR, ENERGY_PER_ACTION,
} from './config.js';
import { cropById } from './config.js';
import { dailyGrowth, isReady, payoutFor } from './crops.js';
import { dayInSeason, seasonOf, plotAt, makeEmptyPlot } from './state.js';

// One in-game hour passes. Moisture dries a little; rain refills it.
export function tickHour(state) {
  state.hour += 1;
  for (const plot of state.plots) {
    if (state.weather === 'rain') plot.moisture = Math.min(100, plot.moisture + 6);
    else plot.moisture = Math.max(0, plot.moisture - 2);
  }
  if (state.hour >= 18) endDay(state);
}

// Water one plot with the can in hand. Costs tank water and a little energy.
export function waterPlot(state, row, col) {
  const plot = plotAt(state, row, col);
  if (state.water < WATER_COST_PER_POUR) {
    setMessage(state, 'Tank is empty! Press R at the lagoon tap to refill.');
    return false;
  }
  if (state.energy < ENERGY_PER_ACTION) {
    setMessage(state, 'Too tired — end the day to rest and restore energy.');
    return false;
  }
  state.water -= WATER_COST_PER_POUR;
  state.energy -= ENERGY_PER_ACTION;
  plot.moisture = Math.min(100, plot.moisture + WATER_PER_POUR);
  plot.wateredToday = true;
  state.stats.watered += 1;
  setMessage(state, `Watered the ${plot.crop ? cropById(plot.crop).name : 'bed'} — soil is damp.`);
  return true;
}

// Plant the selected seed in an empty, weed-free plot.
export function plantSeed(state, row, col) {
  const plot = plotAt(state, row, col);
  const seed = state.selectedSeed;
  if (plot.crop) { setMessage(state, 'Something already grows here.'); return false; }
  if (plot.weed) { setMessage(state, 'Weeds first — clear them with the hoe.'); return false; }
  if ((state.seeds[seed] || 0) <= 0) {
    setMessage(state, `No ${cropById(seed).name} seeds left — buy more in the shop (B).`);
    return false;
  }
  if (state.energy < ENERGY_PER_ACTION) {
    setMessage(state, 'Too tired — end the day to rest.');
    return false;
  }
  state.seeds[seed] -= 1;
  plot.crop = seed;
  plot.growth = 0;
  plot.moisture = Math.max(plot.moisture, 45);
  state.energy -= ENERGY_PER_ACTION;
  state.plantedCount += 1;
  if (state.plantedCount >= 6) state.checklist.plantSix = true;
  setMessage(state, `Planted ${cropById(seed).name} — water it so it grows.`);
  return true;
}

// Harvest a ready crop into the basket and bank its coins at once.
export function harvestPlot(state, row, col) {
  const plot = plotAt(state, row, col);
  if (!isReady(plot)) { setMessage(state, 'Not ready yet — wait for the Ready stage.'); return false; }
  if (state.energy < ENERGY_PER_ACTION) {
    setMessage(state, 'Too tired — end the day to rest.');
    return false;
  }
  const coins = payoutFor(state, plot.crop);
  const name = cropById(plot.crop).name;
  const wasBonus = seasonOf(state).bonus === plot.crop;
  state.harvest[plot.crop] = (state.harvest[plot.crop] || 0) + 1;
  state.harvestedCount += 1;
  state.coins += coins;
  state.earned += coins;
  state.energy -= ENERGY_PER_ACTION;
  if (state.harvestedCount >= 5) state.checklist.harvestFive = true;
  if (state.earned >= 100) state.checklist.earnHundred = true;
  if (wasBonus) state.checklist.bonusHarvest = true;
  Object.assign(plot, makeEmptyPlot());
  setMessage(state, `Harvested ${name} for ${coins} coins${wasBonus ? ' — season bonus ×2!' : ''}.`);
  return true;
}

// Hoe the weeds out of a plot.
export function clearWeeds(state, row, col) {
  const plot = plotAt(state, row, col);
  if (!plot.weed) { setMessage(state, 'No weeds here.'); return false; }
  plot.weed = false;
  state.energy = Math.max(0, state.energy - ENERGY_PER_ACTION);
  state.stats.weeded += 1;
  setMessage(state, 'Weeds cleared — the bed breathes again.');
  return true;
}

// Chase a snail off a plot before it eats the crop's growth.
export function chaseSnail(state, row, col) {
  const plot = plotAt(state, row, col);
  if (!plot.snail) { setMessage(state, 'No snails here.'); return false; }
  plot.snail = false;
  state.energy = Math.max(0, state.energy - ENERGY_PER_ACTION);
  state.stats.snailsChased += 1;
  setMessage(state, 'Snail chased back to the lagoon!');
  return true;
}

// Dig a planted crop out and get its seed back.
export function digOut(state, row, col) {
  const plot = plotAt(state, row, col);
  if (!plot.crop) { setMessage(state, 'Nothing planted here to dig out.'); return false; }
  state.seeds[plot.crop] = (state.seeds[plot.crop] || 0) + 1;
  Object.assign(plot, makeEmptyPlot());
  setMessage(state, 'Dug out — seed refunded to your pouch.');
  return true;
}

// Refill the tank at the lagoon tap. Free, but the walk costs an hour.
export function refillTank(state) {
  if (state.water >= MAX_WATER) { setMessage(state, 'Tank is already full.'); return false; }
  state.water = MAX_WATER;
  state.hour = Math.min(17, state.hour + 1);
  setMessage(state, 'Tank refilled at the lagoon tap.');
  return true;
}

// Buy one seed packet in the shop.
export function buySeed(state, cropId) {
  const crop = cropById(cropId);
  if (state.coins < crop.seedCost) {
    setMessage(state, `Not enough coins for ${crop.name} seeds (${crop.seedCost}c).`);
    return false;
  }
  state.coins -= crop.seedCost;
  state.seeds[cropId] = (state.seeds[cropId] || 0) + 1;
  setMessage(state, `Bought 1 ${crop.name} seed for ${crop.seedCost} coins.`);
  return true;
}

export function setMessage(state, text) {
  state.message = text;
  state.messageUntil = state.hour + 3;
}

// Pick today's weather from the season: monsoon rains often, dry season
// almost never, harvest season gets a sea breeze.
export function rollWeather(state) {
  const roll = Math.random();
  if (state.seasonIndex === 1) state.weather = roll < 0.55 ? 'rain' : roll < 0.8 ? 'breeze' : 'sunny';
  else if (state.seasonIndex === 0) state.weather = roll < 0.12 ? 'rain' : roll < 0.5 ? 'sunny' : 'breeze';
  else state.weather = roll < 0.2 ? 'rain' : roll < 0.55 ? 'breeze' : 'sunny';
}

// Weeds and snails arrive overnight, worse on dry neglected beds.
function overnightPests(state) {
  for (const plot of state.plots) {
    if (!plot.crop && Math.random() < 0.12) plot.weed = true;
    if (plot.crop && Math.random() < 0.10) plot.weed = true;
    if (plot.crop && plot.growth < 1 && Math.random() < 0.08) plot.snail = true;
  }
}

// End the day: grow what was watered, dry the soil a little, roll the
// weather, advance the calendar, and hand back a summary to show.
export function endDay(state) {
  let grew = 0;
  let ready = 0;
  let wilted = 0;
  for (const plot of state.plots) {
    if (!plot.crop) continue;
    if (plot.snail) { plot.growth = Math.max(0, plot.growth - 0.15); wilted += 1; }
    if (plot.moisture >= 30) {
      plot.growth = Math.min(1, plot.growth + dailyGrowth(plot.crop));
      grew += 1;
    }
    if (isReady(plot)) ready += 1;
    plot.moisture = Math.max(0, plot.moisture - 25);
    plot.wateredToday = false;
  }
  const earnedToday = state.earned - (state._earnedAtDayStart || 0);
  state.day += 1;
  state.stats.daysPlayed += 1;
  if (state.day > SEASONS.length * DAYS_PER_SEASON) {
    state.gameOver = true;
    state.daySummary = { grew, ready, wilted, earnedToday, final: true };
    return;
  }
  state.seasonIndex = Math.floor((state.day - 1) / DAYS_PER_SEASON);
  state.hour = 7;
  state.energy = MAX_ENERGY;
  if (state.seasonIndex === 1 && dayInSeason(state) === 1) state.checklist.reachMonsoon = true;
  rollWeather(state);
  overnightPests(state);
  state._earnedAtDayStart = state.earned;
  state.daySummary = { grew, ready, wilted, earnedToday, final: false };
  setMessage(state, `Day ${state.day} — ${seasonOf(state).name}, ${state.weather}.`);
}
