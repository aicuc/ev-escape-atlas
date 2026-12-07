/**
 * PoMen (破门) — Zero-Dependency Procedural Web Audio Tactile Sound Effects
 * Synthesizes mechanical latch clicks, laminated glass dull thuds,
 * tempered center metallic pings, tempered 4-corner crystalline shatters, and flood pressure knocks.
 */

let audioCtx = null;

function getCtx() {
  if (typeof window === 'undefined') return null;
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) {
    try {
      audioCtx = new Ctor();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playLatchClickSfx() {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  // Stage 1: Mechanical cable clack
  const osc1 = ctx.createOscillator();
  const gain1 = ctx.createGain();
  osc1.type = 'triangle';
  osc1.frequency.setValueAtTime(520, now);
  osc1.frequency.exponentialRampToValueAtTime(140, now + 0.045);
  gain1.gain.setValueAtTime(0.22, now);
  gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
  osc1.connect(gain1).connect(ctx.destination);
  osc1.start(now);
  osc1.stop(now + 0.055);

  // Stage 2: Door striker unlatch thump
  const osc2 = ctx.createOscillator();
  const gain2 = ctx.createGain();
  osc2.type = 'sine';
  osc2.frequency.setValueAtTime(240, now + 0.06);
  osc2.frequency.exponentialRampToValueAtTime(68, now + 0.16);
  gain2.gain.setValueAtTime(0.26, now + 0.06);
  gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
  osc2.connect(gain2).connect(ctx.destination);
  osc2.start(now + 0.06);
  osc2.stop(now + 0.18);
}

export function playWaterBlockedSfx() {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(135, now);
  osc.frequency.exponentialRampToValueAtTime(48, now + 0.22);
  gain.gain.setValueAtTime(0.24, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
  osc.connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.25);
}

export function playLaminatedThudSfx() {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  // Heavy dull PVB interlayer thud
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(155, now);
  osc.frequency.exponentialRampToValueAtTime(42, now + 0.18);
  gain.gain.setValueAtTime(0.38, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
  osc.connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.21);
}

export function playTemperedCenterPingSfx() {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  // High-tension metallic bounce off tempered center compressive zone
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(1480, now);
  osc.frequency.exponentialRampToValueAtTime(980, now + 0.19);
  gain.gain.setValueAtTime(0.22, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.21);
  osc.connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.22);
}

export function playTemperedShatterSfx() {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  // White-noise crystalline shatter burst + high chimes
  const bufferSize = Math.floor(ctx.sampleRate * 0.34);
  const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i += 1) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.09));
  }

  const noise = ctx.createBufferSource();
  noise.buffer = noiseBuffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.setValueAtTime(1900, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.42, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);

  noise.connect(filter).connect(gain).connect(ctx.destination);
  noise.start(now);

  // Sparkling shard frequencies
  [2450, 3320, 4180].forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    const t0 = now + idx * 0.032;
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.11, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.11);
    osc.connect(g).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + 0.12);
  });
}
