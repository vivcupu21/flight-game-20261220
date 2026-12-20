// flight.js — the aeroplane: state, physics, stall, fuel, damage, scoring.
import { MISSIONS, clamp } from './config.js';

export function newFlight(missionIndex) {
  const m = MISSIONS[missionIndex];
  return {
    mission: missionIndex, mode: 'menu', camera: 'chase',
    alt: 1250, speed: 108, heading: 82, bank: 0, pitch: 0, vspeed: 0,
    throttle: 0.62, fuel: m.fuel, damage: 0, score: 0, time: 0,
    ring: 0, ringDist: 900, ringOffX: 0, ringOffY: 0, gear: false, flaps: false,
    paused: false, message: '', messageT: 0, shake: 0, wind: m.wind, landed: false,
  };
}

export function startSortie(f) {
  const fresh = newFlight(f.mission);
  Object.assign(f, fresh, { mode: 'fly', camera: f.camera });
  say(f, MISSIONS[f.mission].goal);
}

export function say(f, text) { f.message = text; f.messageT = 4.2; }

export function stepFlight(f, input, dt) {
  if (f.mode !== 'fly' || f.paused) return;
  f.time += dt;
  if (f.messageT > 0) f.messageT -= dt;

  // Controls answer at every speed, but a slow kite wallows: authority fades near the stall.
  const authority = clamp((f.speed - 38) / 70, 0.25, 1);
  const bankTarget = input.bank * 52;
  f.bank += (bankTarget - f.bank) * Math.min(1, dt * 3.2 * authority);
  f.pitch += (input.pitch * 16 - f.pitch) * Math.min(1, dt * 2.6 * authority);
  f.throttle = clamp(f.throttle + input.throttle * dt * 0.55, 0, 1);

  // Turn is bought with bank; wind pushes the nose off the ring line.
  f.heading = (f.heading + Math.sin(f.bank * Math.PI / 180) * dt * 26 + f.wind * dt * 0.12 + 360) % 360;

  // Energy: throttle and dive make speed, climb and drag spend it. Flaps help slow, gear drags.
  const drag = (f.flaps ? 7 : 0) + (f.gear ? 5 : 0) + Math.abs(f.bank) * 0.05;
  f.speed = clamp(f.speed + (f.throttle * 34 - 15 - f.pitch * 1.15 - drag) * dt, 0, 190);
  const lift = clamp((f.speed - 52) / 60, 0, 1.25) * (f.flaps ? 1.18 : 1);
  f.vspeed = (f.pitch * 2.1 * lift) - (f.speed < 58 ? (58 - f.speed) * 0.55 : 0);
  f.alt += f.vspeed * dt * 3.2;

  f.fuel = Math.max(0, f.fuel - dt * (0.55 + f.throttle * 1.5));
  if (f.fuel === 0) { f.throttle = 0; if (f.messageT <= 0) say(f, 'Tank dry — glide her home, pilot.'); }

  // The next ring drifts toward us; steering error is bank/pitch against its offset.
  const closing = Math.max(20, f.speed) * dt * 2.4;
  f.ringDist -= closing;
  f.ringOffX += (-f.bank * 0.55 - f.wind * 0.35) * dt;
  f.ringOffY += (f.pitch * 0.8) * dt;
  if (f.ringDist <= 0) judgeRing(f);

  if (f.alt <= 40) touchGround(f);
  if (f.damage >= 100) { f.mode = 'crashed'; }
}

function judgeRing(f) {
  const total = MISSIONS[f.mission].rings;
  if (f.ring >= total) { f.ringDist = 900; return; }
  const err = Math.hypot(f.ringOffX, f.ringOffY);
  if (err < 26) {
    f.ring++; f.score += 600 + Math.round(f.speed);
    say(f, err < 10 ? 'Dead centre! +700' : 'Ring threaded! +600');
    if (f.ring >= total && f.mission !== 2) finishSortie(f);
    else if (f.ring >= total) say(f, 'Rings done — line up runway 09, gear down (G), land soft.');
  } else {
    f.damage = Math.min(100, f.damage + 9); f.shake = 1;
    say(f, 'Clipped the ring frame — hull +9% damage. Next ring coming.');
    f.ring++;
    if (f.ring >= total && f.mission !== 2) finishSortie(f);
  }
  f.ringDist = 950; f.ringOffX = (Math.sin(f.ring * 2.7) * 34); f.ringOffY = (Math.cos(f.ring * 1.9) * 18);
}

function touchGround(f) {
  const gentle = f.vspeed > -9 && f.speed < 92 && Math.abs(f.bank) < 14;
  const aligned = Math.abs(((f.heading - 90 + 540) % 360) - 180) > 158;
  if (f.mission === 2 && f.ring >= MISSIONS[2].rings && gentle && aligned && f.gear) {
    f.score += 1800 + Math.round(f.fuel) * 12; f.landed = true; finishSortie(f);
  } else if (gentle && f.gear) {
    f.alt = 40; f.vspeed = 0; f.speed = Math.max(0, f.speed - 26);
    say(f, f.mission === 2 ? 'Touchdown — but the sortie wants runway 09 heading, rings first.' : 'Bounced on the grass strip. Climb away!');
    f.damage = Math.min(100, f.damage + 6);
  } else {
    f.damage = 100; f.mode = 'crashed';
  }
}

function finishSortie(f) {
  f.score += Math.round(f.fuel) * 10 + Math.max(0, 900 - Math.round(f.time) * 4);
  f.mode = 'done';
}

export const stallWarning = f => f.mode === 'fly' && f.speed < 60;
