// Lagoon Terraces — render.js: everything the eye sees in the garden.
// Canvas 2D, flat colours, one clear job: draw the hillside, the beds,
// the crops at their four stages, and the gardener with the can in hand.
import { GARDEN, PANEL, cropById } from './config.js';
import { stageOf, stageNameOf } from './crops.js';
import { plotRect, playerScreenPos } from './player.js';
import { seasonOf } from './state.js';

const SKY = ['#8fd3e8', '#7fb3c8', '#f2c078'];

export function drawGarden(ctx, state) {
  const season = seasonOf(state);
  // Sky and lagoon: the terraces sit above a turquoise lagoon.
  const sky = ctx.createLinearGradient(0, GARDEN.y, 0, GARDEN.y + GARDEN.h);
  sky.addColorStop(0, SKY[state.seasonIndex]);
  sky.addColorStop(0.75, '#cfeeda');
  sky.addColorStop(1, '#2ec4b6');
  ctx.fillStyle = sky;
  ctx.fillRect(GARDEN.x, GARDEN.y, GARDEN.w, GARDEN.h);

  // Lagoon band along the foot of the terraces, with a sand edge.
  ctx.fillStyle = '#2ec4b6';
  ctx.fillRect(GARDEN.x, GARDEN.y + GARDEN.h - 42, GARDEN.w, 42);
  ctx.fillStyle = '#f7e8b0';
  ctx.fillRect(GARDEN.x, GARDEN.y + GARDEN.h - 46, GARDEN.w, 5);
  ctx.fillStyle = '#ffffff';
  ctx.font = '12px sans-serif';
  ctx.fillText('🌊 lagoon — press R at the tap to refill the tank', GARDEN.x + 10, GARDEN.y + GARDEN.h - 14);

  // Three terraces, one row of beds each, with a retaining wall.
  for (let r = 0; r < 3; r++) {
    const y = GARDEN.y + r * 180;
    ctx.fillStyle = 'rgba(46, 125, 50, 0.25)';
    ctx.fillRect(GARDEN.x, y, GARDEN.w, 168);
    ctx.fillStyle = '#b08954';
    ctx.fillRect(GARDEN.x, y + 168, GARDEN.w, 8);
    ctx.fillStyle = '#7a5a34';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText(`TERRACE ${r + 1}`, GARDEN.x + 6, y + 16);
  }

  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 4; c++) drawPlot(ctx, state, r, c);
  }
  drawPlayer(ctx, state);
  // No clock pill over the garden: the top bar already shows the hour and
  // the ready count, and the pill covered the fourth bed's crop name.
}

function drawPlot(ctx, state, row, col) {
  const rect = plotRect(row, col);
  const plot = state.plots[row * 4 + col];
  const selected = state.player.row === row && state.player.col === col;

  // Soil: darker and damper-looking the wetter it is.
  const damp = plot.moisture / 100;
  const soil = `rgb(${Math.round(122 - damp * 40)}, ${Math.round(82 - damp * 20)}, ${Math.round(52 - damp * 10)})`;
  ctx.fillStyle = soil;
  roundRect(ctx, rect.x, rect.y + 18, rect.w, rect.h - 18, 10);
  ctx.fill();

  // Soil moisture bar along the bed's foot.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(rect.x + 8, rect.y + rect.h - 16, rect.w - 16, 7);
  ctx.fillStyle = plot.moisture >= 30 ? '#29b6f6' : '#ff7043';
  ctx.fillRect(rect.x + 8, rect.y + rect.h - 16, (rect.w - 16) * (plot.moisture / 100), 7);

  // Selected plot gets a bright ring.
  if (selected) {
    ctx.strokeStyle = '#ffd54f';
    ctx.lineWidth = 3;
    roundRect(ctx, rect.x - 2, rect.y + 16, rect.w + 4, rect.h - 14, 12);
    ctx.stroke();
  }

  if (plot.crop) {
    const crop = cropById(plot.crop);
    drawCrop(ctx, crop, stageOf(plot.growth), rect.x + rect.w / 2, rect.y + 108);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${crop.emoji} ${crop.name}`, rect.x + rect.w / 2, rect.y + 36);
    ctx.font = '11px sans-serif';
    ctx.fillStyle = stageOf(plot.growth) === 3 ? '#ffd54f' : '#e8f5e9';
    ctx.fillText(stageNameOf(plot.growth) + (stageOf(plot.growth) === 3 ? ' — press E!' : ''), rect.x + rect.w / 2, rect.y + 52);
    ctx.textAlign = 'left';
    // Growth progress ticks under the name.
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillRect(rect.x + 8, rect.y + 58, rect.w - 16, 5);
    ctx.fillStyle = '#aed581';
    ctx.fillRect(rect.x + 8, rect.y + 58, (rect.w - 16) * plot.growth, 5);
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('empty bed — click to plant', rect.x + rect.w / 2, rect.y + 120);
    ctx.textAlign = 'left';
  }

  if (plot.weed) drawWeeds(ctx, rect);
  if (plot.snail) drawSnail(ctx, rect);
  if (plot.wateredToday) {
    ctx.fillStyle = '#4fc3f7';
    ctx.font = '11px sans-serif';
    ctx.fillText('💧 watered', rect.x + 10, rect.y + rect.h - 24);
  }
}

// One plant, drawn by stage: sprout, growing, mature, ready with fruit.
function drawCrop(ctx, crop, stage, cx, baseY) {
  ctx.save();
  ctx.translate(cx, baseY);
  const leaf = crop.leaf;
  if (stage === 0) {
    ctx.strokeStyle = leaf;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-14, -16, -22, -26); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(14, -16, 22, -26); ctx.stroke();
    ctx.fillStyle = '#8bc34a';
    ctx.beginPath(); ctx.ellipse(-20, -26, 8, 4, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(20, -26, 8, 4, 0.6, 0, Math.PI * 2); ctx.fill();
  } else if (stage === 1) {
    ctx.strokeStyle = leaf;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -34); ctx.stroke();
    ctx.fillStyle = leaf;
    for (const [dx, dy, rot] of [[-16, -18, -0.7], [16, -22, 0.7], [0, -32, 0]]) {
      ctx.beginPath(); ctx.ellipse(dx, dy, 13, 6, rot, 0, Math.PI * 2); ctx.fill();
    }
  } else if (stage === 2) {
    ctx.strokeStyle = leaf;
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -52); ctx.stroke();
    ctx.fillStyle = leaf;
    for (const [dx, dy, rot] of [[-22, -26, -0.7], [22, -30, 0.7], [-12, -46, -0.4], [12, -48, 0.4]]) {
      ctx.beginPath(); ctx.ellipse(dx, dy, 16, 7, rot, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#fff59d';
    ctx.beginPath(); ctx.arc(-8, -56, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(10, -58, 4, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.strokeStyle = leaf;
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -52); ctx.stroke();
    ctx.fillStyle = leaf;
    for (const [dx, dy, rot] of [[-22, -26, -0.7], [22, -30, 0.7], [-12, -46, -0.4], [12, -48, 0.4]]) {
      ctx.beginPath(); ctx.ellipse(dx, dy, 16, 7, rot, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = crop.color;
    for (const [dx, dy, r] of [[-16, -40, 9], [14, -34, 10], [2, -56, 9], [24, -52, 7]]) {
      ctx.beginPath(); ctx.arc(dx, dy, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath(); ctx.arc(dx - 3, dy - 3, 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = crop.color;
    }
  }
  ctx.restore();
}

function drawWeeds(ctx, rect) {
  ctx.strokeStyle = '#33691e';
  ctx.lineWidth = 2;
  for (const [x, y] of [[rect.x + 20, rect.y + 132], [rect.x + 170, rect.y + 132]]) {
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + i * 6, y - 14); ctx.stroke();
    }
  }
  // Banner at the top-right, clear of the crop name and the moisture bar.
  ctx.fillStyle = '#ffeb3b';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('🌿 WEEDS — hoe (3)', rect.x + rect.w - 8, rect.y + 36);
  ctx.textAlign = 'left';
}

function drawSnail(ctx, rect) {
  ctx.fillStyle = '#8d6e63';
  ctx.beginPath(); ctx.arc(rect.x + rect.w - 26, rect.y + 122, 11, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#5d4037';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(rect.x + rect.w - 26, rect.y + 122, 6, 0, Math.PI * 1.5); ctx.stroke();
  ctx.fillStyle = '#ffeb3b';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('🐌 snail!', rect.x + rect.w - 8, rect.y + 74);
  ctx.textAlign = 'left';
}

// The gardener stands at the foot of the selected bed, can in hand.
function drawPlayer(ctx, state) {
  const pos = playerScreenPos(state);
  const f = state.player.facing;
  ctx.save();
  ctx.translate(pos.x, pos.y);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(0, 2, 26, 7, 0, 0, Math.PI * 2); ctx.fill();
  // Legs, shirt, head, straw hat.
  ctx.fillStyle = '#5d4037';
  ctx.fillRect(-9, -22, 7, 22);
  ctx.fillRect(2, -22, 7, 22);
  ctx.fillStyle = '#ef6c00';
  roundRect(ctx, -14, -46, 28, 26, 6);
  ctx.fill();
  ctx.fillStyle = '#ffcc9e';
  ctx.beginPath(); ctx.arc(0, -54, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd54f';
  ctx.beginPath(); ctx.ellipse(0, -60, 17, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(-8, -70, 16, 11);
  // Arm + watering can, always in hand when the can is the tool.
  ctx.strokeStyle = '#ffcc9e';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(f * 10, -38); ctx.lineTo(f * 24, -30); ctx.stroke();
  if (state.tool === 'can') drawWateringCan(ctx, f * 24, -30, f);
  else {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 10px sans-serif';
    ctx.fillText(state.tool, f * 14, -24);
  }
  ctx.restore();
  // Name tag above the gardener's hat, so it never covers the next terrace.
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  roundRect(ctx, pos.x - 52, pos.y - 96, 104, 18, 8);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.tool === 'can' ? '🧑‍🌾 you · 💧 can in hand' : '🧑‍🌾 you', pos.x, pos.y - 83);
  ctx.textAlign = 'left';
}

function drawWateringCan(ctx, x, y, facing) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  ctx.fillStyle = '#78909c';
  roundRect(ctx, 0, -8, 26, 18, 4);
  ctx.fill();
  ctx.fillStyle = '#546e7a';
  ctx.fillRect(22, -2, 14, 4);
  ctx.beginPath(); ctx.moveTo(36, -2); ctx.lineTo(44, 6); ctx.lineTo(36, 6); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#29b6f6';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.arc(40 + i * 4, 12 + i * 3, 2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
