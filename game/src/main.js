// main.js — Kelimutu Kite Courier: wires world, kite, HUD, input and sound.
// ?shot=cover|cockpit|landing|complete renders one frozen, seeded frame for screenshots.
import { W, H, SHOTS, MISSIONS } from './config.js';
import { newFlight, startSortie, stepFlight, say } from './flight.js';
import { drawSky, drawTerrain, drawRunway, drawRing } from './world.js';
import { drawKiteChase, drawCockpit } from './aircraft.js';
import { drawHud, drawMenu, drawEnd, drawPaused } from './hud.js';
import { makeInput } from './input.js';
import { ensureAudio, engineSound, chime, toggleMute } from './audio.js';

const canvas = document.getElementById('sky');
const c = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = SHOTS[params.get('shot')] || null;

const f = newFlight(shot ? shot.mission : 0);
let lastRing = 0, lastMode = f.mode;

function applyShot(s) {
  Object.assign(f, {
    mode: s.mode, camera: s.camera, ring: s.ring, alt: s.alt, speed: s.speed,
    heading: s.heading, bank: s.bank, pitch: s.pitch, fuel: s.fuel, score: s.score,
    time: s.time, throttle: s.landing ? 0.34 : 0.68, vspeed: s.landing ? -4 : 3,
    gear: !!s.landing, flaps: !!s.landing, damage: s.mode === 'done' ? 12 : 6,
    ringDist: s.landing ? 1500 : 420, ringOffX: 4, ringOffY: -2,
    landed: false, message: '', messageT: 0,
  });
  if (s.mode === 'done') f.landed = false;
}
if (shot) applyShot(shot);

const input = makeInput(canvas, {
  key(code) {
    ensureAudio();
    if (code === 'Digit1' || code === 'Digit2' || code === 'Digit3') {
      f.mission = Number(code.slice(-1)) - 1;
      if (f.mode !== 'fly') Object.assign(f, newFlight(f.mission));
    } else if (code === 'Enter' || code === 'Space') {
      if (f.mode !== 'fly') startSortie(f);
    } else if (code === 'KeyR') startSortie(f);
    else if (code === 'KeyP' && f.mode === 'fly') f.paused = !f.paused;
    else if (code === 'KeyC') f.camera = f.camera === 'chase' ? 'cockpit' : 'chase';
    else if (code === 'KeyG' && f.mode === 'fly') { f.gear = !f.gear; say(f, f.gear ? 'Gear down and locked.' : 'Gear up — cleaner, faster.'); }
    else if (code === 'KeyF' && f.mode === 'fly') { f.flaps = !f.flaps; say(f, f.flaps ? 'Flaps out — she can fly slower now.' : 'Flaps up.'); }
    else if (code === 'KeyM') say(f, toggleMute() ? 'Sound off.' : 'Sound on.');
  },
  click() {
    ensureAudio();
    if (f.mode !== 'fly') startSortie(f);
  },
});

function render(t) {
  c.save();
  if (f.shake > 0) { c.translate((Math.random() - 0.5) * 10 * f.shake, (Math.random() - 0.5) * 8 * f.shake); f.shake *= 0.88; }
  // The whole scene rolls a little against the bank, so a turn feels like a turn.
  c.translate(W / 2, 340); c.rotate(-f.bank * Math.PI / 180 * 0.16); c.translate(-W / 2, -340);
  drawSky(c, f, t);
  drawTerrain(c, f, t);
  const ringsDone = f.ring >= MISSIONS[f.mission].rings;
  if (ringsDone || (shot && shot.landing) || f.alt < 520) drawRunway(c, f);
  drawRing(c, f, t);
  c.restore();

  if (f.camera === 'cockpit') drawCockpit(c, f, t);
  else drawKiteChase(c, f, t);
  drawHud(c, f);
  if (f.mode === 'menu') drawMenu(c, f);
  if (f.mode === 'done' || f.mode === 'crashed') drawEnd(c, f);
  if (f.paused) drawPaused(c);
}

if (shot) {
  render(7.25);
  document.title = 'Kelimutu Kite Courier — ' + params.get('shot');
} else {
  let prev = performance.now();
  const frame = now => {
    const dt = Math.min(0.05, (now - prev) / 1000); prev = now;
    stepFlight(f, input.read(), dt);
    if (f.ring !== lastRing) { chime(true); lastRing = f.ring; }
    if (f.mode !== lastMode) { if (f.mode === 'done') chime(true); if (f.mode === 'crashed') chime(false); lastMode = f.mode; }
    engineSound(f);
    render(now / 1000);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
