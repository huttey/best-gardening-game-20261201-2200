// Lagoon Terraces — player.js: the gardener, the watering can in hand,
// and what happens when the player works a bed.
import { BED_ROWS, BED_COLS, GARDEN, PLOT_W, PLOT_H, PLOT_GAP_X, PLOT_GAP_Y } from './config.js';
import { plotAt } from './state.js';
import { waterPlot, plantSeed, harvestPlot, clearWeeds, chaseSnail, digOut } from './world.js';
import { isReady } from './crops.js';

// Pixel rect of one plot, so mouse clicks and the player sprite agree.
export function plotRect(row, col) {
  return {
    x: GARDEN.x + col * (PLOT_W + PLOT_GAP_X),
    y: GARDEN.y + row * (PLOT_H + PLOT_GAP_Y),
    w: PLOT_W,
    h: PLOT_H,
  };
}

export function plotAtPoint(x, y) {
  for (let r = 0; r < BED_ROWS; r++) {
    for (let c = 0; c < BED_COLS; c++) {
      const rect = plotRect(r, c);
      if (x >= rect.x && x < rect.x + rect.w && y >= rect.y && y < rect.y + rect.h) return { row: r, col: c };
    }
  }
  return null;
}

// Walk the gardener to a plot (arrow keys / WASD) and stand beside it.
export function movePlayer(state, dRow, dCol) {
  const p = state.player;
  const row = Math.max(0, Math.min(BED_ROWS - 1, p.row + dRow));
  const col = Math.max(0, Math.min(BED_COLS - 1, p.col + dCol));
  if (col !== p.col) p.facing = col > p.col ? 1 : -1;
  p.row = row;
  p.col = col;
}

// Use the tool in hand on the plot the gardener stands at.
export function useToolOnPlot(state, row, col) {
  const plot = plotAt(state, row, col);
  switch (state.tool) {
    case 'can': return waterPlot(state, row, col);
    case 'seeds': return plantSeed(state, row, col);
    case 'hoe': return clearWeeds(state, row, col);
    case 'basket': return harvestPlot(state, row, col);
    case 'spray': return chaseSnail(state, row, col);
    case 'trowel': return digOut(state, row, col);
    default: return false;
  }
}

// One click does the smart thing: harvest when ready, water when thirsty,
// plant when empty and a seed is chosen, weed or snail when they block.
export function smartWorkPlot(state, row, col) {
  const plot = plotAt(state, row, col);
  if (plot.snail) return chaseSnail(state, row, col);
  if (plot.weed) return clearWeeds(state, row, col);
  if (isReady(plot)) return harvestPlot(state, row, col);
  if (!plot.crop) return plantSeed(state, row, col);
  return waterPlot(state, row, col);
}

// Where the gardener stands on the canvas: at the foot of their plot.
export function playerScreenPos(state) {
  const rect = plotRect(state.player.row, state.player.col);
  return { x: rect.x + rect.w / 2, y: rect.y + rect.h + 14 };
}

// The tool the player is holding — the watering can is the default hand.
export function toolInHand(state) {
  return state.tool;
}
