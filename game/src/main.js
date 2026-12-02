// Lagoon Terraces — main.js: boot, game loop, and the clock.
// One animation frame draws the garden and the HUD; the in-game clock
// advances one hour every 15 real seconds, and 18:00 ends the day.
import { createState } from './state.js';
import { drawGarden } from './render.js';
import { drawHud } from './hud.js';
import { handleClick, handleKey } from './input.js';
import { tickHour } from './world.js';
import { applyShot } from './shots.js';
import { playDay } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const state = createState();
const params = new URLSearchParams(window.location.search);
applyShot(state, params.get('shot'));

let lastHourTick = performance.now();
const HOUR_MS = 15000;

function frame(now) {
  // Advance the clock: 15 real seconds is one garden hour.
  if (!state.daySummary && !state.gameOver && now - lastHourTick >= HOUR_MS) {
    lastHourTick = now;
    const beforeDay = state.day;
    tickHour(state);
    if (state.day !== beforeDay) playDay(state);
  }
  if (state.daySummary || state.gameOver) lastHourTick = now;

  ctx.clearRect(0, 0, 1280, 720);
  drawGarden(ctx, state);
  drawHud(ctx, state);

  // Screen-reader status line, updated only when the message changes.
  const line = `${state.message} Day ${state.day} of 30, ${state.coins} coins, ${state.energy} energy.`;
  if (statusEl.textContent !== line) statusEl.textContent = line;

  requestAnimationFrame(frame);
}

canvas.addEventListener('click', (ev) => handleClick(state, canvas, ev));
window.addEventListener('keydown', (ev) => {
  if ([' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(ev.key)) ev.preventDefault();
  handleKey(state, ev);
});

requestAnimationFrame(frame);
