// audio.js — engine hum and soft chimes, synthesised; no files, no network.
let ctx = null, engine = null, gain = null, muted = false;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    engine = ctx.createOscillator(); engine.type = 'sawtooth'; engine.frequency.value = 72;
    const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 420;
    gain = ctx.createGain(); gain.gain.value = 0;
    engine.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
    engine.start();
  } catch { ctx = null; }
}

export function engineSound(f) {
  if (!ctx || !engine) return;
  const on = f.mode === 'fly' && !f.paused && !muted;
  engine.frequency.setTargetAtTime(58 + f.throttle * 74 + f.speed * 0.12, ctx.currentTime, 0.08);
  gain.gain.setTargetAtTime(on ? 0.028 + f.throttle * 0.035 : 0, ctx.currentTime, 0.12);
}

export function chime(ok) {
  if (!ctx || muted) return;
  const notes = ok ? [659, 880] : [220, 165];
  notes.forEach((freq, i) => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(0.09, ctx.currentTime + i * 0.11);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.11 + 0.32);
    o.connect(g); g.connect(ctx.destination);
    o.start(ctx.currentTime + i * 0.11); o.stop(ctx.currentTime + i * 0.11 + 0.36);
  });
}

export function toggleMute() { muted = !muted; return muted; }
