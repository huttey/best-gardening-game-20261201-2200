// Lagoon Terraces — audio.js: tiny WebAudio blips, no audio files.
// Every sound is synthesised at play time, so the game loads nothing.
let ctx = null;

function audioCtx() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    ctx = AC ? new AC() : null;
  } catch {
    ctx = null;
  }
  return ctx;
}

function blip(state, freq, dur, type, vol) {
  if (state.muted) return;
  const ac = audioCtx();
  if (!ac) return;
  try {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol || 0.08, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + dur);
  } catch {
    // Sound is garnish; a blocked AudioContext never breaks the game.
  }
}

export function playPlant(state) { blip(state, 320, 0.12, 'triangle', 0.09); blip(state, 480, 0.1, 'sine', 0.06); }
export function playWater(state) { blip(state, 700, 0.18, 'sine', 0.05); blip(state, 520, 0.22, 'sine', 0.05); }
export function playHarvest(state) { blip(state, 660, 0.1, 'triangle', 0.09); blip(state, 880, 0.16, 'triangle', 0.09); }
export function playCoin(state) { blip(state, 990, 0.1, 'square', 0.05); blip(state, 1320, 0.18, 'square', 0.05); }
export function playError(state) { blip(state, 160, 0.18, 'sawtooth', 0.05); }
export function playDay(state) { blip(state, 440, 0.12, 'triangle', 0.07); blip(state, 554, 0.12, 'triangle', 0.07); blip(state, 659, 0.2, 'triangle', 0.07); }
