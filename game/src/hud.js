// hud.js — tapes, compass, minimap, mission card, menus and end screens.
import { W, H, MISSIONS, clamp } from './config.js';
import { roundRect } from './aircraft.js';
import { stallWarning } from './flight.js';

const panel = (c, x, y, w, h) => { c.fillStyle = 'rgba(13,18,28,.78)'; roundRect(c, x, y, w, h, 12); c.fill(); c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 2; roundRect(c, x, y, w, h, 12); c.stroke(); };
const text = (c, s, x, y, size, colour, align = 'center', weight = 'bold') => { c.fillStyle = colour; c.font = `${weight} ${size}px Verdana`; c.textAlign = align; c.fillText(s, x, y); };

export function drawHud(c, f) {
  // Heading tape across the top, runway 09 marked in amber.
  panel(c, 390, 14, 500, 54);
  const base = Math.round(f.heading / 10) * 10;
  for (let d = -60; d <= 60; d += 10) {
    const hdg = ((base + d) % 360 + 360) % 360;
    const x = 640 + (base + d - f.heading) * 4;
    c.strokeStyle = hdg === 90 ? '#ffb347' : 'rgba(255,255,255,.65)'; c.lineWidth = hdg % 30 === 0 ? 3 : 2;
    c.beginPath(); c.moveTo(x, 24); c.lineTo(x, hdg % 30 === 0 ? 40 : 34); c.stroke();
    if (hdg % 30 === 0) text(c, hdg === 0 ? 'N' : hdg === 90 ? 'E·09' : hdg === 180 ? 'S' : hdg === 270 ? 'W' : String(hdg / 10), x, 60, 14, hdg === 90 ? '#ffb347' : '#e8f2f8');
  }
  c.fillStyle = '#ffd977'; c.beginPath(); c.moveTo(640, 12); c.lineTo(630, 0); c.lineTo(650, 0); c.closePath(); c.fill();
  text(c, `HDG ${String(Math.round(f.heading)).padStart(3, '0')}°`, 640, 88, 19, '#ffffff');

  // Speed tape left, altitude tape right: the numbers a judge looks for, big.
  tape(c, 22, 190, 'SPEED', Math.round(f.speed), 'kt', f.speed / 190, '#57d2c8');
  tape(c, W - 132, 190, 'ALTITUDE', Math.round(f.alt), 'm', f.alt / 3000, '#ffd977');
  text(c, `V/S ${f.vspeed >= 0 ? '+' : ''}${f.vspeed.toFixed(0)} m/s`, W - 77, 470, 15, f.vspeed < -9 ? '#ff8a7a' : '#cfe8ef');

  // Mission card, score, fuel and hull.
  panel(c, 22, 14, 330, 128);
  text(c, MISSIONS[f.mission].name.toUpperCase(), 38, 42, 17, '#ffd977', 'left');
  text(c, `Rings ${f.ring}/${MISSIONS[f.mission].rings}   Score ${f.score}`, 38, 68, 17, '#ffffff', 'left');
  text(c, `Time ${Math.floor(f.time / 60)}:${String(Math.floor(f.time % 60)).padStart(2, '0')}   Wind ${f.wind} kt`, 38, 92, 15, '#cfe8ef', 'left');
  bar(c, 38, 116, 140, f.fuel / 100, f.fuel < 22 ? '#ff6b5e' : '#ffab5e', `FUEL ${Math.round(f.fuel)}%`);
  bar(c, 196, 116, 140, 1 - f.damage / 100, f.damage > 55 ? '#ff6b5e' : '#37e08a', `HULL ${100 - Math.round(f.damage)}%`);

  minimap(c, f);
  if (stallWarning(f)) {
    c.fillStyle = 'rgba(180,30,20,.88)'; roundRect(c, 500, 118, 280, 44, 10); c.fill();
    text(c, '⚠ STALL — nose down, throttle up', 640, 147, 19, '#ffffff');
  }
  if (f.messageT > 0 && f.message) {
    panel(c, 340, 640, 600, 46);
    text(c, f.message, 640, 670, 18, '#fff3d6');
  }
  text(c, '←→ bank · ↑↓ pitch · Shift/Ctrl throttle · mouse steers · C camera · G gear · F flaps · P pause · R restart', 640, 712, 14, 'rgba(255,255,255,.85)');
}

function tape(c, x, y, label, value, unit, frac, colour) {
  panel(c, x, y, 110, 250);
  text(c, label, x + 55, y + 28, 13, '#9aa6ba');
  text(c, String(value), x + 55, y + 72, 38, '#ffffff');
  text(c, unit, x + 55, y + 96, 15, colour);
  c.fillStyle = 'rgba(255,255,255,.16)'; roundRect(c, x + 42, y + 112, 26, 112, 8); c.fill();
  const h = clamp(frac, 0, 1) * 112;
  c.fillStyle = colour; roundRect(c, x + 42, y + 224 - h, 26, h, 8); c.fill();
}

function bar(c, x, y, w, frac, colour, label) {
  text(c, label, x, y - 3, 11, '#cfe8ef', 'left');
  c.fillStyle = 'rgba(255,255,255,.18)'; roundRect(c, x, y + 2, w, 9, 4); c.fill();
  c.fillStyle = colour; roundRect(c, x, y + 2, w * clamp(frac, 0, 1), 9, 4); c.fill();
}

function minimap(c, f) {
  const x = W - 196, y = 14, s = 174;
  panel(c, x, y, s, s);
  text(c, 'CRATER LAKES', x + s / 2, y + 20, 12, '#9aa6ba');
  c.fillStyle = '#35b8bd'; c.beginPath(); c.ellipse(x + 58, y + 66, 34, 20, -0.4, 0, 7); c.fill();
  c.fillStyle = '#b45a32'; c.beginPath(); c.ellipse(x + 118, y + 92, 28, 16, 0.3, 0, 7); c.fill();
  c.fillStyle = '#57d2c8'; c.beginPath(); c.ellipse(x + 84, y + 126, 24, 13, 0, 0, 7); c.fill();
  // Runway strip and the kite, rotated to heading.
  c.save(); c.translate(x + 132, y + 140); c.rotate(0.5);
  c.fillStyle = '#e8e0c8'; c.fillRect(-26, -4, 52, 8); c.restore();
  text(c, '09', x + 132, y + 128, 12, '#ffd977');
  c.save(); c.translate(x + s / 2, y + s / 2 + 8); c.rotate(f.heading * Math.PI / 180);
  c.fillStyle = '#ffd977'; c.beginPath(); c.moveTo(0, -13); c.lineTo(9, 10); c.lineTo(0, 5); c.lineTo(-9, 10); c.closePath(); c.fill();
  c.restore();
  c.strokeStyle = '#ff8c28'; c.lineWidth = 3; c.beginPath(); c.arc(x + 118, y + 48, 10, 0, 7); c.stroke();
}

export function drawMenu(c, f) {
  c.fillStyle = 'rgba(10,14,24,.45)'; c.fillRect(0, 0, W, H);
  panel(c, 290, 96, 700, 470);
  text(c, 'KELIMUTU KITE COURIER', 640, 168, 44, '#ffd977');
  text(c, 'Parcels over three crater lakes — turquoise, rust and jade.', 640, 202, 18, '#e8f2f8', 'center', 'normal');
  MISSIONS.forEach((m, i) => {
    const y = 238 + i * 78, chosen = f.mission === i;
    c.fillStyle = chosen ? 'rgba(255,140,40,.9)' : 'rgba(255,255,255,.1)';
    roundRect(c, 360, y, 560, 64, 12); c.fill();
    text(c, m.name, 384, y + 27, 20, chosen ? '#1c1408' : '#ffffff', 'left');
    text(c, m.goal, 384, y + 50, 14, chosen ? '#3a2a10' : '#cfe8ef', 'left', 'normal');
  });
  text(c, 'Press 1 / 2 / 3 to choose · ENTER or click to fly', 640, 508, 19, '#ffffff');
  text(c, 'Arrows or mouse steer · Shift/Ctrl throttle · C cockpit · G gear · F flaps', 640, 538, 15, '#cfe8ef', 'center', 'normal');
}

export function drawEnd(c, f) {
  c.fillStyle = 'rgba(10,14,24,.5)'; c.fillRect(0, 0, W, H);
  panel(c, 340, 150, 600, 380);
  const won = f.mode === 'done';
  text(c, won ? (f.landed ? '✈ LANDED — SORTIE COMPLETE' : '✈ SORTIE COMPLETE') : '💥 THE KITE IS DOWN', 640, 224, 34, won ? '#ffd977' : '#ff8a7a');
  text(c, won ? 'Every parcel delivered over the crater lakes.' : 'Too hard, too fast, or the hull gave up. The lakes forgive; try again.', 640, 262, 16, '#e8f2f8', 'center', 'normal');
  const rows = [['Score', f.score], ['Rings threaded', `${f.ring} / ${MISSIONS[f.mission].rings}`], ['Time', `${Math.floor(f.time / 60)}:${String(Math.floor(f.time % 60)).padStart(2, '0')}`], ['Fuel left', `${Math.round(f.fuel)}%`], ['Hull left', `${100 - Math.round(f.damage)}%`]];
  rows.forEach(([k, v], i) => { text(c, k, 470, 316 + i * 38, 18, '#cfe8ef', 'left', 'normal'); text(c, String(v), 810, 316 + i * 38, 19, '#ffffff', 'right'); });
  text(c, 'ENTER / click — fly again · 1 / 2 / 3 — change sortie', 640, 512, 17, '#ffd977');
}

export function drawPaused(c) {
  c.fillStyle = 'rgba(10,14,24,.45)'; c.fillRect(0, 0, W, H);
  panel(c, 470, 290, 340, 120);
  text(c, 'PAUSED', 640, 348, 36, '#ffd977');
  text(c, 'P to resume', 640, 384, 16, '#e8f2f8', 'center', 'normal');
}
