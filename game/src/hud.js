// Lagoon Terraces — hud.js: the top bar, the right panel (calendar,
// seed and harvest inventories, tool belt), the shop, the day summary
// and the bottom strip. Every number on screen comes from state.
import {
  PANEL, TOOLS, CROPS, cropById, GOAL_COINS, MAX_ENERGY, MAX_WATER,
  DAYS_PER_SEASON, SEASONS,
} from './config.js';
import { dayInSeason, seasonOf, countReady, countWeeds, countSnails } from './state.js';
import { payoutFor, isBonusCrop, stageNameOf } from './crops.js';
import { roundRect } from './render.js';
import { SHOP_RECT, shopRows, shopCloseRect } from './shop.js';

export function drawHud(ctx, state) {
  drawTopBar(ctx, state);
  drawPanel(ctx, state);
  drawBottomStrip(ctx, state);
  if (state.shopOpen) drawShop(ctx, state);
  if (state.daySummary) drawDaySummary(ctx, state);
  if (state.gameOver) drawGameOver(ctx, state);
}

function drawTopBar(ctx, state) {
  ctx.fillStyle = '#0b2e3d';
  ctx.fillRect(0, 0, 1280, 64);
  ctx.fillStyle = '#ffd54f';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('🌴 LAGOON TERRACES', 16, 27);
  ctx.fillStyle = '#b2ebf2';
  ctx.font = '12px sans-serif';
  ctx.fillText('9 crops · 4 growth stages · 3 seasons · 6 tools', 16, 47);
  ctx.fillText(`Goal: earn ${GOAL_COINS}c — ${state.earned}/${GOAL_COINS}`, 16, 60);

  // Season, day, time, weather.
  const season = seasonOf(state);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText(`${season.name} · Day ${dayInSeason(state)}/${DAYS_PER_SEASON} (day ${state.day}/30)`, 330, 27);
  ctx.font = '13px sans-serif';
  ctx.fillStyle = '#ffe082';
  ctx.fillText(`${String(state.hour).padStart(2, '0')}:00 · ${state.weather} · ${countReady(state)} ready`, 330, 47);

  // Coins — clear of the Refill button that starts at x 700.
  ctx.fillStyle = '#ffd54f';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText(`🪙 ${state.coins}c`, 600, 38);

  // Refill + End Day buttons (positions match input.js exactly).
  button(ctx, 700, 14, 150, 40, '#0288d1', '💧 Refill tank (R)');
  button(ctx, 1140, 14, 124, 40, '#ef6c00', '🌙 End Day (N)');

  // Energy and water meters.
  meter(ctx, 870, 16, 120, 12, state.energy / MAX_ENERGY, '#8bc34a', '⚡');
  meter(ctx, 870, 38, 120, 12, state.water / MAX_WATER, '#29b6f6', '💧');
  ctx.fillStyle = '#fff';
  ctx.font = '11px sans-serif';
  ctx.fillText(`${state.energy}`, 996, 27);
  ctx.fillText(`${state.water}`, 996, 49);
}

function button(ctx, x, y, w, h, color, label) {
  ctx.fillStyle = color;
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + h / 2 + 4);
  ctx.textAlign = 'left';
}

function meter(ctx, x, y, w, h, frac, color, icon) {
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  roundRect(ctx, x, y, w, h, 6);
  ctx.fill();
  ctx.fillStyle = color;
  roundRect(ctx, x, y, Math.max(6, w * frac), h, 6);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = '12px sans-serif';
  ctx.fillText(icon, x - 18, y + h - 1);
}

function drawPanel(ctx, state) {
  ctx.fillStyle = '#123f4d';
  roundRect(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 12);
  ctx.fill();
  drawCalendar(ctx, state);
  drawSeeds(ctx, state);
  drawHarvest(ctx, state);
  drawTools(ctx, state);
}

// The season's calendar: 3 rows of 10 days, today marked, past days dimmed.
function drawCalendar(ctx, state) {
  const x0 = PANEL.x + 12;
  ctx.fillStyle = '#ffd54f';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText("📅 SEASON'S CALENDAR", x0, PANEL.y + 20);
  SEASONS.forEach((season, si) => {
    const y = PANEL.y + 34 + si * 26;
    ctx.fillStyle = si === state.seasonIndex ? '#fff' : '#90a4ae';
    ctx.font = 'bold 10px sans-serif';
    ctx.fillText(season.name, x0, y + 14);
    for (let d = 1; d <= DAYS_PER_SEASON; d++) {
      const cx = x0 + 78 + (d - 1) * 26;
      const dayNo = si * DAYS_PER_SEASON + d;
      const isToday = dayNo === state.day;
      const isPast = dayNo < state.day;
      ctx.fillStyle = isToday ? '#ffd54f' : isPast ? '#37474f' : '#eceff1';
      roundRect(ctx, cx, y, 22, 20, 4);
      ctx.fill();
      ctx.fillStyle = isToday ? '#000' : isPast ? '#90a4ae' : '#263238';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(String(d), cx + 11, y + 14);
      ctx.textAlign = 'left';
    }
  });
  const season = seasonOf(state);
  ctx.fillStyle = '#ffe082';
  ctx.font = 'bold 12px sans-serif';
  const bonus = cropById(season.bonus);
  ctx.fillText(`★ Bonus crop: ${bonus.emoji} ${bonus.name} pays ×2 (${bonus.payout * 2}c)`, x0, PANEL.y + 122);
  ctx.fillStyle = '#b2ebf2';
  ctx.font = '12px sans-serif';
  ctx.fillText(`☁️ ${state.weather} — ${season.note}`, x0, PANEL.y + 140);
  const weeds = countWeeds(state);
  const snails = countSnails(state);
  ctx.fillStyle = weeds || snails ? '#ffab91' : '#a5d6a7';
  ctx.fillText(weeds || snails ? `⚠️ ${weeds} weedy beds · ${snails} snails` : '✓ Beds are clear of weeds and snails', x0, PANEL.y + 158);
}

function drawSeeds(ctx, state) {
  const x0 = PANEL.x + 12;
  ctx.fillStyle = '#ffd54f';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('🌱 SEED POUCH — click to plant it', x0, PANEL.y + 208);
  const ids = Object.keys(state.seeds);
  ids.forEach((id, i) => {
    const y = PANEL.y + 232 + i * 22;
    const crop = cropById(id);
    const selected = state.selectedSeed === id;
    if (selected) {
      ctx.fillStyle = 'rgba(255,213,79,0.25)';
      roundRect(ctx, x0 - 4, y - 14, 344, 20, 5);
      ctx.fill();
    }
    ctx.fillStyle = selected ? '#ffd54f' : '#eceff1';
    ctx.font = '12px sans-serif';
    const bonus = isBonusCrop(state, id) ? ' ★×2' : '';
    ctx.fillText(`${crop.emoji} ${crop.name} ×${state.seeds[id]} — ${crop.growDays}d — pays ${payoutFor(state, id)}c${bonus}`, x0, y);
  });
  // Seeds not yet owned: greyed, to show the full 9-crop roster.
  const owned = new Set(ids);
  let extra = ids.length;
  for (const crop of CROPS) {
    if (owned.has(crop.id)) continue;
    const y = PANEL.y + 232 + extra * 22;
    ctx.fillStyle = '#78909c';
    ctx.font = '12px sans-serif';
    ctx.fillText(`${crop.emoji} ${crop.name} ×0 — ${crop.growDays}d — pays ${payoutFor(state, crop.id)}c — buy in shop (B)`, x0, y);
    extra += 1;
  }
}

function drawHarvest(ctx, state) {
  const x0 = PANEL.x + 12;
  const y = PANEL.y + 440;
  ctx.fillStyle = '#ffd54f';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('🧺 HARVEST BASKET', x0, y);
  const parts = Object.entries(state.harvest).map(([id, n]) => `${cropById(id).emoji}×${n}`);
  ctx.fillStyle = '#eceff1';
  ctx.font = '12px sans-serif';
  ctx.fillText(parts.length ? parts.join('  ') : 'nothing picked yet — harvest ready crops (E)', x0, y + 18);
}

function drawTools(ctx, state) {
  const x0 = PANEL.x + 12;
  ctx.fillStyle = '#ffd54f';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('🧰 TOOLS — click or press 1–6', x0, PANEL.y + 476);
  TOOLS.forEach((tool, i) => {
    const x = x0 + i * 58;
    const y = PANEL.y + 480;
    const selected = state.tool === tool.id;
    ctx.fillStyle = selected ? '#ffd54f' : '#37474f';
    roundRect(ctx, x, y, 52, 52, 8);
    ctx.fill();
    ctx.fillStyle = selected ? '#000' : '#fff';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(tool.key, x + 26, y + 14);
    ctx.font = '10px sans-serif';
    const label = tool.id === 'can' ? '💧 Can' : tool.id === 'seeds' ? '🌱 Seed' : tool.id === 'hoe' ? '⛏ Hoe' : tool.id === 'basket' ? '🧺 Pick' : tool.id === 'spray' ? '🧴 Spray' : '🥄 Dig';
    ctx.fillText(label, x + 26, y + 32);
    ctx.fillText(tool.name.split(' ')[0], x + 26, y + 45);
    ctx.textAlign = 'left';
  });
}

function drawBottomStrip(ctx, state) {
  ctx.fillStyle = '#0b2e3d';
  ctx.fillRect(0, 648, 1280, 72);
  ctx.fillStyle = '#ffe082';
  ctx.font = '13px sans-serif';
  ctx.fillText(state.message, 16, 672);
  ctx.fillStyle = '#b2ebf2';
  ctx.font = '12px sans-serif';
  ctx.fillText('WASD / arrows move · click a bed · Space use tool · E harvest · 1–6 tools · B shop · N end day · R refill', 16, 696);
  // Checklist strip, right side of the same line.
  const c = state.checklist;
  const items = [
    [c.plantSix, 'Plant 6'],
    [c.harvestFive, 'Harvest 5'],
    [c.earnHundred, 'Earn 100c'],
    [c.reachMonsoon, 'Monsoon'],
    [c.bonusHarvest, 'Bonus'],
  ];
  let x = 700;
  ctx.font = 'bold 12px sans-serif';
  ctx.fillStyle = '#ffd54f';
  ctx.fillText('✓ CHECKLIST', x, 696);
  x += 92;
  for (const [done, label] of items) {
    ctx.fillStyle = done ? '#a5d6a7' : '#90a4ae';
    ctx.fillText(`${done ? '✓' : '○'} ${label}`, x, 696);
    x += 86;
  }
}

function drawShop(ctx, state) {
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#123f4d';
  roundRect(ctx, SHOP_RECT.x, SHOP_RECT.y, SHOP_RECT.w, SHOP_RECT.h, 14);
  ctx.fill();
  ctx.strokeStyle = '#ffd54f';
  ctx.lineWidth = 2;
  roundRect(ctx, SHOP_RECT.x, SHOP_RECT.y, SHOP_RECT.w, SHOP_RECT.h, 14);
  ctx.stroke();
  ctx.fillStyle = '#ffd54f';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('🛒 SEED SHOP', SHOP_RECT.x + 24, SHOP_RECT.y + 34);
  ctx.fillStyle = '#fff';
  ctx.font = '14px sans-serif';
  ctx.fillText(`Your coins: 🪙 ${state.coins}c — click a row to buy one seed`, SHOP_RECT.x + 24, SHOP_RECT.y + 58);
  const close = shopCloseRect();
  ctx.fillStyle = '#ef5350';
  roundRect(ctx, close.x, close.y, close.w, close.h, 6);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('✕', close.x + close.w / 2, close.y + 20);
  ctx.textAlign = 'left';
  for (const row of shopRows()) {
    const r = row.rect;
    const crop = row.crop;
    const bonus = isBonusCrop(state, crop.id);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    roundRect(ctx, r.x, r.y, r.w, r.h, 6);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = '13px sans-serif';
    ctx.fillText(`${crop.emoji} ${crop.name} — ${crop.growDays} days — pays ${crop.payout}c${bonus ? ' ★ ×2 BONUS' : ''} — seed ${crop.seedCost}c — own ${state.seeds[crop.id] || 0}`, r.x + 10, r.y + 21);
  }
  ctx.fillStyle = '#b2ebf2';
  ctx.font = '12px sans-serif';
  ctx.fillText('Tip: slow crops pay more, but the season bonus doubles one crop — plant what the season rewards.', SHOP_RECT.x + 24, SHOP_RECT.y + SHOP_RECT.h - 16);
}

function drawDaySummary(ctx, state) {
  const s = state.daySummary;
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#123f4d';
  roundRect(ctx, 440, 170, 400, 320, 14);
  ctx.fill();
  ctx.strokeStyle = '#ffd54f';
  ctx.lineWidth = 2;
  roundRect(ctx, 440, 170, 400, 320, 14);
  ctx.stroke();
  ctx.fillStyle = '#ffd54f';
  ctx.font = 'bold 18px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(s.final ? '🌅 SEASON COMPLETE' : `🌙 DAY ${state.day - 1} DONE`, 640, 210);
  ctx.fillStyle = '#fff';
  ctx.font = '14px sans-serif';
  ctx.fillText(`🌱 ${s.grew} crops grew`, 640, 250);
  ctx.fillText(`✅ ${s.ready} crops ready to harvest`, 640, 278);
  if (s.wilted) ctx.fillText(`🐌 ${s.wilted} crops nibbled by snails`, 640, 306);
  ctx.fillText(`🪙 ${s.earnedToday} coins earned yesterday`, 640, 334);
  ctx.fillText(`Total earned: ${state.earned}c / ${GOAL_COINS}c`, 640, 362);
  ctx.fillStyle = '#b2ebf2';
  ctx.font = '12px sans-serif';
  ctx.fillText('Press Enter to start the next day', 640, 420);
  ctx.textAlign = 'left';
}

function drawGameOver(ctx, state) {
  ctx.fillStyle = 'rgba(0,0,0,0.65)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#123f4d';
  roundRect(ctx, 390, 150, 500, 380, 14);
  ctx.fill();
  ctx.strokeStyle = '#ffd54f';
  ctx.lineWidth = 2;
  roundRect(ctx, 390, 150, 500, 380, 14);
  ctx.stroke();
  ctx.fillStyle = '#ffd54f';
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🌴 LAGOON TERRACES — 30 DAYS DONE', 640, 200);
  ctx.fillStyle = '#fff';
  ctx.font = '15px sans-serif';
  ctx.fillText(`Coins earned: ${state.earned}c (goal ${GOAL_COINS}c)`, 640, 250);
  ctx.fillText(`Crops planted: ${state.plantedCount} · harvested: ${state.harvestedCount}`, 640, 280);
  ctx.fillText(`Beds watered: ${state.stats.watered} · weeds cleared: ${state.stats.weeded}`, 640, 310);
  ctx.fillText(`Snails chased: ${state.stats.snailsChased}`, 640, 340);
  ctx.fillStyle = state.earned >= GOAL_COINS ? '#a5d6a7' : '#ffe082';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText(state.earned >= GOAL_COINS ? '🏆 Master Gardener — goal beaten!' : '🌱 Good harvest — try again and beat the goal!', 640, 390);
  ctx.fillStyle = '#b2ebf2';
  ctx.font = '13px sans-serif';
  ctx.fillText('Refresh the page to play a new season.', 640, 440);
  ctx.textAlign = 'left';
}
