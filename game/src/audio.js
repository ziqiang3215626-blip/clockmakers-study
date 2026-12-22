// Tiny WebAudio synth: clicks, keypad beeps, lock clunks, win/lose stings.

let ctx = null;
let muted = false;

function ensure() {
  if (ctx || muted) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  } catch { ctx = null; }
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.1, when = 0, slideTo = null) {
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export const sfx = {
  click() { tone(660, 0.05, 'triangle', 0.05); },
  select() { tone(880, 0.07, 'triangle', 0.06); },
  beep() { tone(1175, 0.09, 'square', 0.045); },
  buzz() { tone(160, 0.28, 'square', 0.09, 0, 120); },
  pickup() { [784, 1047].forEach((f, i) => tone(f, 0.13, 'triangle', 0.09, i * 0.07)); },
  unlock() { tone(392, 0.12, 'square', 0.07); tone(784, 0.2, 'triangle', 0.1, 0.1); },
  power() { tone(523, 0.3, 'sine', 0.09, 0, 1047); },
  hint() { tone(1047, 0.16, 'sine', 0.07); },
  win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.28, 'triangle', 0.11, i * 0.14)); },
  lose() { [392, 330, 262].forEach((f, i) => tone(f, 0.32, 'triangle', 0.1, i * 0.18)); },
  toggleMute() { muted = !muted; return muted; },
  get muted() { return muted; },
};
