// aircraft.js — the kite herself: chase view, cockpit view, lit instruments.
import { W, H, clamp } from './config.js';

export function drawKiteChase(c, f, t) {
  const x = W / 2, y = 468 - f.pitch * 4 + Math.sin(t * 2.1) * 4;
  c.save(); c.translate(x, y); c.rotate(f.bank * Math.PI / 180 * 0.82);
  // Soft shadow of the wing on the fields far below.
  c.fillStyle = 'rgba(20,40,20,.16)'; c.beginPath(); c.ellipse(20, 188, 130, 15, 0, 0, 7); c.fill();

  // Main wing: swept, teal top, orange tips, courier stripes and roundels.
  wing(c, -1); wing(c, 1);
  // Tailplane and fin.
  c.fillStyle = '#1d7a78';
  c.beginPath(); c.moveTo(-86, 58); c.lineTo(86, 58); c.lineTo(58, 84); c.lineTo(-58, 84); c.closePath(); c.fill();
  c.fillStyle = '#ff8c28';
  c.beginPath(); c.moveTo(-7, 62); c.lineTo(0, -6); c.lineTo(9, 62); c.closePath(); c.fill();
  c.fillStyle = '#fff3d6'; c.font = 'bold 13px Verdana'; c.textAlign = 'center'; c.fillText('K', 1, 44);

  // Fuselage, seen from behind-above: spine, canopy, parcel pod, exhausts.
  const body = c.createLinearGradient(0, -120, 0, 96);
  body.addColorStop(0, '#f7f3e6'); body.addColorStop(0.55, '#e8e0c8'); body.addColorStop(1, '#c9bb96');
  c.fillStyle = body;
  c.beginPath();
  c.moveTo(0, -128); c.quadraticCurveTo(34, -70, 30, 6); c.quadraticCurveTo(27, 66, 13, 92);
  c.lineTo(-13, 92); c.quadraticCurveTo(-27, 66, -30, 6); c.quadraticCurveTo(-34, -70, 0, -128);
  c.closePath(); c.fill();
  c.strokeStyle = 'rgba(90,70,40,.35)'; c.lineWidth = 2; c.stroke();
  c.fillStyle = '#ff8c28'; c.fillRect(-29, 18, 58, 13);
  // Canopy glass with a sky reflection and the pilot's helmet inside.
  const glass = c.createLinearGradient(0, -104, 0, -18);
  glass.addColorStop(0, '#bfe9f5'); glass.addColorStop(0.5, '#3d7ea6'); glass.addColorStop(1, '#1d4258');
  c.fillStyle = glass;
  c.beginPath(); c.ellipse(0, -58, 21, 46, 0, 0, 7); c.fill();
  c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(-8, -82, 6, 20, 0.35, 0, 7); c.fill();
  c.fillStyle = '#f2c14e'; c.beginPath(); c.arc(0, -44, 11, 0, 7); c.fill();
  c.fillStyle = '#24303c'; c.beginPath(); c.arc(0, -46, 8, Math.PI, 0); c.fill();
  // Parcel pod under the belly and twin exhaust glow scaled by throttle.
  c.fillStyle = '#8a5a34'; roundRect(c, -19, 34, 38, 30, 7); c.fill();
  c.strokeStyle = '#5f3d20'; c.lineWidth = 3; c.beginPath(); c.moveTo(-19, 49); c.lineTo(19, 49); c.moveTo(0, 34); c.lineTo(0, 64); c.stroke();
  for (const side of [-1, 1]) {
    const glow = 4 + f.throttle * 15 + Math.sin(t * 31 + side) * 2;
    c.fillStyle = 'rgba(255,160,60,.85)'; c.beginPath(); c.ellipse(side * 15, 96 + glow * 0.4, 6, glow, 0, 0, 7); c.fill();
    c.fillStyle = '#3c4148'; c.beginPath(); c.ellipse(side * 15, 92, 7, 5, 0, 0, 7); c.fill();
  }
  // Navigation lights: red left, green right, white strobe.
  light(c, -252, 26, '#ff4444'); light(c, 252, 26, '#37e08a');
  if (Math.sin(t * 5) > 0.86) light(c, 0, 92, '#ffffff');
  if (f.gear) gear(c);
  c.restore();
}

function wing(c, side) {
  const g = c.createLinearGradient(0, -30, 0, 60);
  g.addColorStop(0, '#27a39c'); g.addColorStop(1, '#16635f');
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(side * 18, -34); c.lineTo(side * 258, 12); c.lineTo(side * 262, 34); c.lineTo(side * 26, 52);
  c.closePath(); c.fill();
  c.fillStyle = '#ff8c28';
  c.beginPath(); c.moveTo(side * 216, 2); c.lineTo(side * 258, 12); c.lineTo(side * 262, 34); c.lineTo(side * 222, 30); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(side * 40, -22); c.lineTo(side * 240, 16); c.stroke();
  // Roundel: turquoise lake disc in a cream ring.
  c.fillStyle = '#f7f3e6'; c.beginPath(); c.arc(side * 150, 12, 21, 0, 7); c.fill();
  c.fillStyle = '#35b8bd'; c.beginPath(); c.arc(side * 150, 12, 14, 0, 7); c.fill();
  c.fillStyle = '#ff8c28'; c.beginPath(); c.arc(side * 150, 12, 6, 0, 7); c.fill();
  // Aileron hinge line that moves with bank input.
  c.strokeStyle = 'rgba(10,50,48,.55)'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(side * 120, 34); c.lineTo(side * 248, 30); c.stroke();
}

function gear(c) {
  c.strokeStyle = '#2c3138'; c.lineWidth = 6;
  for (const side of [-1, 1]) {
    c.beginPath(); c.moveTo(side * 34, 52); c.lineTo(side * 52, 104); c.stroke();
    c.fillStyle = '#1c1f24'; c.beginPath(); c.arc(side * 54, 112, 15, 0, 7); c.fill();
    c.fillStyle = '#c9ced6'; c.beginPath(); c.arc(side * 54, 112, 6, 0, 7); c.fill();
  }
}

function light(c, x, y, colour) {
  const g = c.createRadialGradient(x, y, 1, x, y, 20);
  g.addColorStop(0, colour); g.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = g; c.beginPath(); c.arc(x, y, 20, 0, 7); c.fill();
  c.fillStyle = colour; c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill();
}

export function drawCockpit(c, f, t) {
  // Canopy frame and nose, so the pilot sits inside the kite.
  c.fillStyle = '#22262e';
  c.beginPath(); c.moveTo(0, H); c.lineTo(0, 470); c.quadraticCurveTo(300, 560, 470, 586); c.lineTo(810, 586);
  c.quadraticCurveTo(980, 560, W, 470); c.lineTo(W, H); c.closePath(); c.fill();
  c.fillStyle = '#2e333d';
  c.beginPath(); c.moveTo(470, 586); c.quadraticCurveTo(640, 520, 810, 586); c.lineTo(780, 640); c.lineTo(500, 640); c.closePath(); c.fill();
  c.fillStyle = '#ff8c28'; c.fillRect(628, 540, 24, 52);
  // Frame pillars.
  c.strokeStyle = '#191d24'; c.lineWidth = 26;
  c.beginPath(); c.moveTo(120, H); c.lineTo(330, 300); c.stroke();
  c.beginPath(); c.moveTo(1160, H); c.lineTo(950, 300); c.stroke();
  c.lineWidth = 18; c.beginPath(); c.moveTo(330, 300); c.quadraticCurveTo(640, 210, 950, 300); c.stroke();

  drawPanel(c, f, t);
  // Stick that leans with bank, throttle quadrant at the left hand.
  c.save(); c.translate(640, 706); c.rotate(f.bank * Math.PI / 180 * 0.5);
  c.strokeStyle = '#11141a'; c.lineWidth = 13; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -66); c.stroke();
  c.fillStyle = '#3c4148'; roundRect(c, -17, -92, 34, 34, 9); c.fill();
  c.fillStyle = '#ff4444'; c.beginPath(); c.arc(0, -80, 6, 0, 7); c.fill();
  c.restore();
  c.fillStyle = '#191d24'; roundRect(c, 150, 596, 120, 96, 12); c.fill();
  c.strokeStyle = '#c9ced6'; c.lineWidth = 5;
  const leverY = 676 - f.throttle * 62;
  c.beginPath(); c.moveTo(210, 682); c.lineTo(210, leverY); c.stroke();
  c.fillStyle = '#ff8c28'; c.beginPath(); c.arc(210, leverY, 13, 0, 7); c.fill();
  c.fillStyle = '#f5f2e4'; c.font = 'bold 14px Verdana'; c.textAlign = 'center'; c.fillText('THR', 210, 596 - 8);
}

function drawPanel(c, f, t) {
  c.fillStyle = '#151922'; roundRect(c, 330, 584, 620, 122, 16); c.fill();
  c.strokeStyle = '#3d4656'; c.lineWidth = 3; roundRect(c, 330, 584, 620, 122, 16); c.stroke();
  gauge(c, 410, 645, 44, f.speed / 190, 'KT', Math.round(f.speed), '#57d2c8');
  gauge(c, 520, 645, 44, clamp(f.alt / 3000, 0, 1), 'ALT m', Math.round(f.alt), '#ffd977');
  attitude(c, 640, 645, 46, f);
  gauge(c, 760, 645, 44, f.heading / 360, 'HDG°', String(Math.round(f.heading)).padStart(3, '0'), '#9be15d');
  gauge(c, 870, 645, 44, f.fuel / 100, 'FUEL', Math.round(f.fuel) + '%', f.fuel < 22 ? '#ff6b5e' : '#ffab5e');
  // Annunciator lamps, lit like a flown panel.
  const lamps = [['GEAR', f.gear, '#37e08a'], ['FLAP', f.flaps, '#ffd977'], ['STALL', f.speed < 60, '#ff4444'], ['DMG', f.damage > 35, '#ff8c28']];
  lamps.forEach(([label, on, colour], i) => {
    const x = 368 + i * 62;
    c.fillStyle = on ? colour : '#2a2f3a'; roundRect(c, x, 592, 54, 20, 5); c.fill();
    c.fillStyle = on ? '#14181f' : '#6b7484'; c.font = 'bold 11px Verdana'; c.textAlign = 'center'; c.fillText(label, x + 27, 606);
  });
  if (Math.sin(t * 2) > 0) { c.fillStyle = '#57d2c8'; c.beginPath(); c.arc(922, 602, 5, 0, 7); c.fill(); }
}

function gauge(c, x, y, r, frac, label, value, colour) {
  c.fillStyle = '#0c0f16'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  c.strokeStyle = '#4a5468'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke();
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * 0.75 + i / 10 * Math.PI * 1.5;
    c.strokeStyle = i % 5 === 0 ? '#f5f2e4' : '#7c8698'; c.lineWidth = i % 5 === 0 ? 3 : 2;
    c.beginPath(); c.moveTo(x + Math.cos(a) * (r - 9), y + Math.sin(a) * (r - 9)); c.lineTo(x + Math.cos(a) * (r - 3), y + Math.sin(a) * (r - 3)); c.stroke();
  }
  const a = Math.PI * 0.75 + clamp(frac, 0, 1) * Math.PI * 1.5;
  c.strokeStyle = colour; c.lineWidth = 4; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * (r - 12), y + Math.sin(a) * (r - 12)); c.stroke();
  c.fillStyle = '#f5f2e4'; c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill();
  c.font = 'bold 15px Verdana'; c.textAlign = 'center'; c.fillText(String(value), x, y + 26);
  c.fillStyle = '#9aa6ba'; c.font = 'bold 10px Verdana'; c.fillText(label, x, y + 39);
}

function attitude(c, x, y, r, f) {
  c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.clip();
  c.translate(x, y); c.rotate(-f.bank * Math.PI / 180);
  c.fillStyle = '#3d7ea6'; c.fillRect(-r, -r + f.pitch * 2, r * 2, r);
  c.fillStyle = '#7a5a34'; c.fillRect(-r, f.pitch * 2, r * 2, r);
  c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.beginPath(); c.moveTo(-r, f.pitch * 2); c.lineTo(r, f.pitch * 2); c.stroke();
  c.restore();
  c.strokeStyle = '#4a5468'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke();
  c.strokeStyle = '#ffd977'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(x - 30, y); c.lineTo(x - 10, y); c.lineTo(x, y + 8); c.lineTo(x + 10, y); c.lineTo(x + 30, y); c.stroke();
  c.fillStyle = '#9aa6ba'; c.font = 'bold 10px Verdana'; c.textAlign = 'center'; c.fillText('ATTITUDE', x, y + r + 2);
}

export function roundRect(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
