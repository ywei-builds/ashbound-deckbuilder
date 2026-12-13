// audio.js — tiny WebAudio synth: card whooshes, hits, coins and a low
// ember-drone ambience. No audio files, everything is oscillators and noise.

let ctx = null, muted = false, droneOn = false;

function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  const c = ac(); if (!c) return;
  const t = c.currentTime + delay;
  const osc = c.createOscillator(), g = c.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(c.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}
function noise(dur, gain = 0.1, freq = 1200, delay = 0) {
  if (muted) return;
  const c = ac(); if (!c) return;
  const t = c.currentTime + delay;
  const len = Math.max(1, Math.floor(c.sampleRate * dur));
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource(); src.buffer = buf;
  const filter = c.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = freq; filter.Q.value = 0.8;
  const g = c.createGain(); g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter).connect(g).connect(c.destination);
  src.start(t);
}

export const sfx = {
  card() { noise(0.14, 0.07, 2400); },
  draw() { noise(0.1, 0.045, 3200); },
  hit(big = false) { noise(big ? 0.3 : 0.18, big ? 0.22 : 0.14, 700); tone(big ? 90 : 130, 0.22, 'triangle', 0.16, 45); },
  hurt() { tone(220, 0.25, 'sawtooth', 0.07, 90); noise(0.2, 0.1, 500); },
  block() { tone(420, 0.12, 'triangle', 0.1, 300); noise(0.08, 0.05, 1800); },
  poison() { tone(600, 0.3, 'sine', 0.06, 240); },
  coin() { tone(1320, 0.09, 'square', 0.045); tone(1760, 0.14, 'square', 0.045, null, 0.07); },
  heal() { tone(523, 0.25, 'sine', 0.07); tone(784, 0.35, 'sine', 0.07, null, 0.12); },
  power() { tone(330, 0.4, 'triangle', 0.1, 660); tone(495, 0.4, 'sine', 0.06, 990, 0.08); },
  death() { tone(300, 0.6, 'sawtooth', 0.08, 40); noise(0.5, 0.12, 400); },
  victory() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.4, 'triangle', 0.1, null, i * 0.13)); },
  defeat() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.5, 'triangle', 0.1, null, i * 0.18)); },
  click() { tone(880, 0.05, 'sine', 0.04); },
  turn() { tone(392, 0.16, 'triangle', 0.07); tone(587, 0.2, 'triangle', 0.07, null, 0.09); },
};

// Slow two-oscillator drone + occasional ember crackle, started on first input.
export function startAmbience() {
  if (droneOn || muted) return;
  const c = ac(); if (!c) return;
  droneOn = true;
  const g = c.createGain(); g.gain.value = 0.016; g.connect(c.destination);
  for (const f of [55, 82.4, 110.3]) {
    const osc = c.createOscillator(); osc.type = 'sine'; osc.frequency.value = f;
    osc.connect(g); osc.start();
  }
  const lfo = c.createOscillator(), lg = c.createGain();
  lfo.frequency.value = 0.07; lg.gain.value = 0.008;
  lfo.connect(lg).connect(g.gain); lfo.start();
}
