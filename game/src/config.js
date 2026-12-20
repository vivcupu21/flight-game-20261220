// config.js — world constants, missions and the deterministic shot setups.
export const W = 1280, H = 720;
export const HORIZON = 300;
export const WORLD = { ringCount: 8, lakeX: 0.32, runwayHeading: 90 };

export const MISSIONS = [
  { id: 'rings', name: '1 · Ring Run', goal: 'Thread all 8 courier rings over the crater lakes', rings: 8, fuel: 100, wind: 4 },
  { id: 'parcel', name: '2 · Lake Parcel', goal: 'Thread 5 rings, then skim low over the turquoise lake marker', rings: 5, fuel: 82, wind: 9 },
  { id: 'dusk', name: '3 · Dusk Landing', goal: 'Thread 4 rings and land gently on runway 09', rings: 4, fuel: 70, wind: 13 },
];

export const SHOTS = {
  cover:   { mission: 0, mode: 'fly', camera: 'chase',   ring: 2, alt: 1480, speed: 118, heading: 84,  bank: -14, pitch: 3,  fuel: 76, score: 2400, time: 41 },
  cockpit: { mission: 1, mode: 'fly', camera: 'cockpit', ring: 3, alt: 1120, speed: 96,  heading: 121, bank: 9,   pitch: -2, fuel: 58, score: 3900, time: 73 },
  landing: { mission: 2, mode: 'fly', camera: 'chase',   ring: 4, alt: 260,  speed: 74,  heading: 90,  bank: 2,   pitch: -4, fuel: 34, score: 5200, time: 118, landing: true },
  complete:{ mission: 0, mode: 'done', camera: 'chase',  ring: 8, alt: 980,  speed: 104, heading: 96,  bank: -6,  pitch: 2,  fuel: 41, score: 8650, time: 132 },
};

export function seeded(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const lerp = (a, b, t) => a + (b - a) * t;
