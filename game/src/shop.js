// Lagoon Terraces — shop.js: the seed shop overlay.
// Coins buy seeds; seeds become crops; crops become coins. The shop is a
// panel drawn over the garden, closed with B, Esc or the close button.
import { CROPS, cropById } from './config.js';
import { buySeed } from './world.js';
import { isBonusCrop } from './crops.js';

export const SHOP_RECT = { x: 340, y: 130, w: 600, h: 440 };

// One row per crop in the shop list, for clicks and drawing.
export function shopRows() {
  return CROPS.map((crop, i) => ({
    crop,
    rect: { x: SHOP_RECT.x + 24, y: SHOP_RECT.y + 84 + i * 38, w: SHOP_RECT.w - 48, h: 32 },
  }));
}

// The close button, top-right of the shop panel.
export function shopCloseRect() {
  return { x: SHOP_RECT.x + SHOP_RECT.w - 52, y: SHOP_RECT.y + 12, w: 36, h: 30 };
}

// A click inside the shop: close button, or a row buys that seed.
export function shopClick(state, x, y) {
  const close = shopCloseRect();
  if (x >= close.x && x < close.x + close.w && y >= close.y && y < close.y + close.h) {
    state.shopOpen = false;
    return true;
  }
  for (const row of shopRows()) {
    const r = row.rect;
    if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) {
      buySeed(state, row.crop.id);
      return true;
    }
  }
  return false;
}

// Seed price line for one crop, with the season bonus flagged.
export function shopLine(state, crop) {
  const bonus = isBonusCrop(state, crop.id);
  const seeds = state.seeds[crop.id] || 0;
  return `${crop.emoji} ${crop.name} — ${crop.growDays}d — pays ${crop.payout}c${bonus ? ' ×2 BONUS' : ''} — seed ${crop.seedCost}c — you own ${seeds}`;
}

export function toggleShop(state) {
  state.shopOpen = !state.shopOpen;
}
