// world.js — sky, volcanoes, crater lakes, terraced fields, runway and rings.
import { W, H, HORIZON, seeded, clamp } from './config.js';

const rnd = seeded(20261220);
export const CLOUDS = Array.from({ length: 20 }, () => ({ x: rnd(), y: 0.1 + rnd() * 0.34, s: 0.35 + rnd() * 0.65, v: 0.4 + rnd() }));
export const TREES = Array.from({ length: 90 }, () => ({ lane: rnd() * 2 - 1, depth: rnd(), s: 0.7 + rnd() }));

export function drawSky(c, f, t) {
  const dusk = f.mission === 2;
  const g = c.createLinearGradient(0, 0, 0, HORIZON + 60);
  if (dusk) { g.addColorStop(0, '#2c2a55'); g.addColorStop(0.55, '#8a4a6b'); g.addColorStop(1, '#f2a65a'); }
  else { g.addColorStop(0, '#2e6fb7'); g.addColorStop(0.6, '#7db8dd'); g.addColorStop(1, '#cfe8ef'); }
  c.fillStyle = g; c.fillRect(0, 0, W, HORIZON + 60);

  // Sun with a warm halo, low over the western cone at dusk.
  const sx = dusk ? 1020 : 1085, sy = dusk ? 238 : 92;
  const halo = c.createRadialGradient(sx, sy, 8, sx, sy, 150);
  halo.addColorStop(0, 'rgba(255,236,170,.95)'); halo.addColorStop(0.25, 'rgba(255,205,110,.45)'); halo.addColorStop(1, 'rgba(255,205,110,0)');
  c.fillStyle = halo; c.fillRect(sx - 160, sy - 160, 320, 320);
  c.fillStyle = '#fff3c4'; c.beginPath(); c.arc(sx, sy, dusk ? 34 : 27, 0, 7); c.fill();

  for (const cl of CLOUDS) {
    const x = ((cl.x + t * 0.0022 * cl.v + f.heading / 9000) % 1.15) * W - 90;
    const y = cl.y * HORIZON + Math.sin(t * 0.3 + cl.x * 9) * 3;
    cloud(c, x, y, cl.s, dusk ? 'rgba(255,205,190,.82)' : 'rgba(255,255,255,.9)');
  }
}

function cloud(c, x, y, s, fill) {
  c.fillStyle = fill;
  for (const [dx, dy, r] of [[0, 0, 34], [34, 6, 26], [-36, 8, 24], [8, -14, 24]]) {
    c.beginPath(); c.ellipse(x + dx * s, y + dy * s, r * s, r * 0.52 * s, 0, 0, 7); c.fill();
  }
}

function volcano(c, x, base, w, h, body, shade, crater) {
  c.fillStyle = body;
  c.beginPath(); c.moveTo(x - w / 2, base); c.lineTo(x - w * 0.14, base - h); c.lineTo(x + w * 0.14, base - h); c.lineTo(x + w / 2, base); c.closePath(); c.fill();
  c.fillStyle = shade;
  c.beginPath(); c.moveTo(x, base - h); c.lineTo(x + w * 0.14, base - h); c.lineTo(x + w / 2, base); c.lineTo(x + w * 0.1, base); c.closePath(); c.fill();
  c.fillStyle = crater; c.beginPath(); c.ellipse(x, base - h, w * 0.085, h * 0.045, 0, 0, 7); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2;
  for (let i = 1; i <= 3; i++) { c.beginPath(); c.moveTo(x - w * 0.14 - i * w * 0.09, base - h + i * h * 0.22); c.lineTo(x + w * 0.14 + i * w * 0.09, base - h + i * h * 0.22); c.stroke(); }
}

export function drawTerrain(c, f, t) {
  const dusk = f.mission === 2;
  // Distant cones: three crater lakes live on the middle one.
  volcano(c, 205, HORIZON + 26, 560, 196, dusk ? '#4b4468' : '#5d7d68', dusk ? '#3a3554' : '#47634f', '#39b8b2');
  volcano(c, 640, HORIZON + 30, 760, 248, dusk ? '#5a4a6e' : '#67855f', dusk ? '#463a58' : '#52704c', '#2ea8a4');
  volcano(c, 1085, HORIZON + 24, 520, 172, dusk ? '#443e60' : '#5d7d68', dusk ? '#352f4c' : '#47634f', '#7a4a3a');
  // The famous pair of lakes, turquoise and rust, on the middle cone's shoulder.
  lake(c, 545, HORIZON - 118, 86, 17, '#35c4bd'); lake(c, 712, HORIZON - 96, 70, 14, '#b45a32'); lake(c, 628, HORIZON - 158, 58, 11, '#57d2c8');

  // Ground: perspective bands of terraced fields sweeping under the kite.
  const scroll = (t * (0.25 + f.speed / 220)) % 1;
  for (let i = 14; i >= 0; i--) {
    const p = (i + scroll) / 15, y = HORIZON + Math.pow(p, 1.9) * (H - HORIZON);
    const y2 = HORIZON + Math.pow((i + 1 + scroll) / 15, 1.9) * (H - HORIZON);
    c.fillStyle = dusk ? (i % 2 ? '#4a5a3d' : '#55663f') : (i % 2 ? '#6fae4e' : '#86bd57');
    c.fillRect(0, y, W, Math.max(2, y2 - y + 2));
  }
  // Field lanes converging to the vanishing point, offset by bank so turns read.
  const vx = W / 2 - f.bank * 3.2;
  c.strokeStyle = dusk ? 'rgba(30,42,26,.5)' : 'rgba(46,94,40,.45)'; c.lineWidth = 2;
  for (let i = -8; i <= 8; i++) {
    c.beginPath(); c.moveTo(vx + i * 34, HORIZON + 8); c.lineTo(vx + i * 210, H); c.stroke();
  }
  // A river and the big lake sliding past on the left.
  c.fillStyle = dusk ? '#3d6f8e' : '#3fa7c4';
  c.beginPath(); c.moveTo(vx - 330, H); c.quadraticCurveTo(vx - 210, 470, vx - 120, HORIZON + 16);
  c.lineTo(vx - 62, HORIZON + 16); c.quadraticCurveTo(vx - 130, 480, vx - 150, H); c.closePath(); c.fill();
  lake(c, vx - 430, 560, 300, 62, dusk ? '#2f7d8c' : '#35b8bd');
  lake(c, vx + 470, 610, 250, 48, dusk ? '#8a5638' : '#c07a3e');

  // Village rooftops and trees for scale.
  for (const tr of TREES) {
    const p = (tr.depth + t * (0.12 + f.speed / 500)) % 1;
    const y = HORIZON + 26 + Math.pow(p, 1.8) * (H - HORIZON - 40);
    const x = vx + tr.lane * (90 + p * 760);
    const s = (3 + p * 26) * tr.s;
    c.fillStyle = '#5a4632'; c.fillRect(x - s * 0.08, y - s * 0.5, s * 0.16, s * 0.5);
    c.fillStyle = dusk ? '#2f4a30' : '#2e6b34';
    c.beginPath(); c.moveTo(x, y - s * 1.5); c.lineTo(x - s * 0.55, y - s * 0.4); c.lineTo(x + s * 0.55, y - s * 0.4); c.closePath(); c.fill();
  }
  rooftops(c, vx + 330, 512, dusk); rooftops(c, vx - 250, 640, dusk);
}

function lake(c, x, y, w, h, fill) {
  c.fillStyle = fill; c.beginPath(); c.ellipse(x, y, w / 2, h / 2, 0, 0, 7); c.fill();
  c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(x - w * 0.14, y - h * 0.16, w * 0.22, h * 0.16, -0.2, 0, 7); c.fill();
}

function rooftops(c, x, y, dusk) {
  for (let i = 0; i < 7; i++) {
    const hx = x + (i % 4) * 44 - 60, hy = y + Math.floor(i / 4) * 30;
    c.fillStyle = dusk ? '#e8d9b8' : '#f4ead2'; c.fillRect(hx, hy, 34, 20);
    c.fillStyle = i % 2 ? '#a84a32' : '#7a4a6b';
    c.beginPath(); c.moveTo(hx - 4, hy); c.lineTo(hx + 17, hy - 15); c.lineTo(hx + 38, hy); c.closePath(); c.fill();
    c.fillStyle = '#ffd977'; c.fillRect(hx + 7, hy + 7, 6, 6); c.fillRect(hx + 21, hy + 7, 6, 6);
  }
}

export function drawRunway(c, f) {
  // Runway 09 ahead: threshold, centreline dashes, edge lights, number.
  const cx = W / 2 - f.bank * 2.4, topY = HORIZON + 66, botY = H - 26;
  const topW = 54, botW = 330;
  c.fillStyle = '#3c4148';
  c.beginPath(); c.moveTo(cx - topW, topY); c.lineTo(cx + topW, topY); c.lineTo(cx + botW, botY); c.lineTo(cx - botW, botY); c.closePath(); c.fill();
  c.strokeStyle = '#f5f2e4'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(cx - topW, topY); c.lineTo(cx - botW, botY); c.moveTo(cx + topW, topY); c.lineTo(cx + botW, botY); c.stroke();
  c.fillStyle = '#ffffff';
  for (let i = 0; i < 6; i++) {
    const p = i / 6, y = topY + Math.pow(p, 1.6) * (botY - topY), wdt = 3 + p * 13, len = 8 + p * 44;
    c.fillRect(cx - wdt / 2, y, wdt, len);
  }
  for (let i = 0; i < 8; i++) {
    const p = i / 7, y = topY + Math.pow(p, 1.6) * (botY - topY), wdt = topW + p * (botW - topW);
    for (const side of [-1, 1]) {
      c.fillStyle = '#ffe27a'; c.beginPath(); c.arc(cx + side * (wdt + 10), y, 3 + p * 5, 0, 7); c.fill();
    }
  }
  c.fillStyle = 'rgba(255,255,255,.92)'; c.font = 'bold 44px Verdana'; c.textAlign = 'center';
  c.fillText('09', cx, botY - 96);
  c.font = 'bold 17px Verdana'; c.fillStyle = '#ffe27a';
  c.fillText('▲ RUNWAY 09 · LANDING STRIP', cx, topY - 16);
}

export function drawRing(c, f, t) {
  const total = [8, 5, 4][f.mission];
  if (f.ring >= total) return;
  const near = clamp(1 - f.ringDist / 1000, 0.06, 1);
  const x = W / 2 + f.ringOffX * (2 + near * 5), y = 318 + f.ringOffY * (2 + near * 4);
  const r = 26 + near * 150;
  const pulse = 1 + Math.sin(t * 4) * 0.03;
  c.save(); c.translate(x, y); c.scale(pulse, pulse);
  c.strokeStyle = 'rgba(255,140,40,.35)'; c.lineWidth = 26; c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke();
  c.strokeStyle = '#ff8c28'; c.lineWidth = 13; c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke();
  c.strokeStyle = '#fff3d6'; c.lineWidth = 4; c.setLineDash([16, 14]); c.beginPath(); c.arc(0, 0, r, t, t + 7); c.stroke(); c.setLineDash([]);
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2 + t * 0.7;
    c.fillStyle = '#ffe27a'; c.beginPath(); c.arc(Math.cos(a) * r, Math.sin(a) * r, 7, 0, 7); c.fill();
  }
  c.restore();
  c.fillStyle = '#ffffff'; c.font = 'bold 19px Verdana'; c.textAlign = 'center';
  c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 5;
  c.fillText(`RING ${f.ring + 1} / ${total}`, x, y - r - 18);
  c.shadowBlur = 0;
}
