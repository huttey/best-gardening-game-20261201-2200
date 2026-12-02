// Lagoon Terraces — input.js: keyboard and mouse, wired to the game.
// Clicks work beds and panels; keys move, switch tools, water, harvest,
// open the shop and end the day. No input ever leaves the canvas.
import { TOOLS } from './config.js';
import { movePlayer, plotAtPoint, smartWorkPlot, useToolOnPlot } from './player.js';
import { endDay, refillTank, setMessage } from './world.js';
import { toggleShop, shopClick } from './shop.js';
import { playWater, playHarvest, playPlant, playError } from './audio.js';

const TOOL_KEYS = { 1: 'can', 2: 'seeds', 3: 'hoe', 4: 'basket', 5: 'spray', 6: 'trowel' };

// Canvas pixel of a pointer event (the canvas is 1280x720 inside).
export function eventPos(canvas, ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((ev.clientX - rect.left) / rect.width) * 1280,
    y: ((ev.clientY - rect.top) / rect.height) * 720,
  };
}

function inRect(x, y, r) {
  return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
}

// The End Day button lives in the HUD bar; the refill tap on the lagoon.
export function hudClick(state, x, y) {
  if (inRect(x, y, { x: 1140, y: 14, w: 124, h: 40 })) { endDay(state); return true; }
  if (inRect(x, y, { x: 700, y: 14, w: 150, h: 40 })) { refillTank(state); return true; }
  return false;
}

export function handleClick(state, canvas, ev) {
  const { x, y } = eventPos(canvas, ev);
  if (state.daySummary) { state.daySummary = null; return; }
  if (state.gameOver) return;
  if (state.shopOpen) { shopClick(state, x, y); return; }
  if (hudClick(state, x, y)) return;
  // Right panel: click a seed row to choose it, a tool slot to hold it.
  const seedRow = seedRowAt(x, y, state);
  if (seedRow) { state.selectedSeed = seedRow; state.tool = 'seeds'; return; }
  const tool = toolAt(x, y);
  if (tool) { state.tool = tool; return; }
  const plot = plotAtPoint(x, y);
  if (plot) {
    state.player.row = plot.row;
    state.player.col = plot.col;
    const before = state.message;
    smartWorkPlot(state, plot.row, plot.col);
    if (state.tool === 'can') playWater(state);
    else if (state.message !== before && state.message.includes('Harvested')) playHarvest(state);
    else if (state.message !== before && state.message.includes('Planted')) playPlant(state);
  }
}

// Seed inventory rows in the right panel, for click-to-select.
export function seedRowAt(x, y, state) {
  const ids = Object.keys(state.seeds);
  for (let i = 0; i < ids.length; i++) {
    const r = { x: 908, y: 316 + i * 22, w: 344, h: 20 };
    if (inRect(x, y, r)) return ids[i];
  }
  return null;
}

// Tool belt slots in the right panel, for click-to-hold.
export function toolAt(x, y) {
  for (let i = 0; i < TOOLS.length; i++) {
    const r = { x: 908 + i * 58, y: 564, w: 52, h: 52 };
    if (inRect(x, y, r)) return TOOLS[i].id;
  }
  return null;
}

export function handleKey(state, ev) {
  const k = ev.key.toLowerCase();
  if (state.daySummary) { if (k === 'enter' || k === ' ' || k === 'escape') state.daySummary = null; return; }
  if (state.gameOver) return;
  if (k === 'b') { toggleShop(state); return; }
  if (k === 'escape') { state.shopOpen = false; return; }
  if (state.shopOpen) return;
  if (k === 'n') { endDay(state); return; }
  if (k === 'r') { refillTank(state); return; }
  if (k === 'm') { state.muted = !state.muted; return; }
  if (TOOL_KEYS[k]) { state.tool = TOOL_KEYS[k]; return; }
  if (k === 'arrowup' || k === 'w') { movePlayer(state, -1, 0); return; }
  if (k === 'arrowdown' || k === 's') { movePlayer(state, 1, 0); return; }
  if (k === 'arrowleft' || k === 'a') { movePlayer(state, 0, -1); return; }
  if (k === 'arrowright' || k === 'd') { movePlayer(state, 0, 1); return; }
  if (k === ' ' || k === 'enter') {
    const ok = useToolOnPlot(state, state.player.row, state.player.col);
    if (ok && state.tool === 'can') playWater(state);
    else if (ok && state.tool === 'basket') playHarvest(state);
    else if (ok && state.tool === 'seeds') playPlant(state);
    else if (!ok) playError(state);
  }
  if (k === 'e') {
    const ok = useToolOnPlot(state, state.player.row, state.player.col);
    if (ok) playHarvest(state);
  }
}
