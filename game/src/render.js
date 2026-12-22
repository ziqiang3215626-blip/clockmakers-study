// Canvas rendering for The Clockmaker's Study: one bright room in a single
// frame — window, stopped clock, painting, bookshelf, desk, rug, door —
// with inventory, timer and lock progress always visible.

import { FIELD, PALETTE, HOTSPOTS, ITEMS } from './config.js';
import { locksSolved } from './world.js';

const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align = 'center', weight = 'bold') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function drawRoom(ctx, state, now) {
  // Wall and floor.
  const wall = ctx.createLinearGradient(0, 0, 0, 560);
  wall.addColorStop(0, '#f7e3b8');
  wall.addColorStop(1, PALETTE.wallLow);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, FIELD.w, 560);
  ctx.fillStyle = PALETTE.floor;
  ctx.fillRect(0, 560, FIELD.w, 160);
  ctx.strokeStyle = 'rgba(90,55,20,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    ctx.beginPath(); ctx.moveTo(0, 578 + i * 18); ctx.lineTo(FIELD.w, 578 + i * 18); ctx.stroke();
  }
  ctx.fillStyle = '#c98d4b';
  ctx.fillRect(0, 552, FIELD.w, 10);

  // Window with sunset and bars.
  const win = HOTSPOTS.window;
  const sky = ctx.createLinearGradient(0, win.y, 0, win.y + win.h);
  sky.addColorStop(0, '#7ec8e3'); sky.addColorStop(0.6, '#f9c784'); sky.addColorStop(1, '#f4845f');
  ctx.fillStyle = sky;
  rr(ctx, win.x, win.y, win.w, win.h, 8); ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath(); ctx.arc(win.x + 140, win.y + 170, 30, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = PALETTE.wood; ctx.lineWidth = 10;
  rr(ctx, win.x, win.y, win.w, win.h, 8); ctx.stroke();
  ctx.lineWidth = 6;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(win.x + (win.w / 4) * i, win.y); ctx.lineTo(win.x + (win.w / 4) * i, win.y + win.h); ctx.stroke();
  }
  ctx.fillStyle = '#b5522f';
  ctx.fillRect(win.x - 14, win.y - 16, 26, win.h + 30);
  ctx.fillRect(win.x + win.w - 12, win.y - 16, 26, win.h + 30);

  // Wall clock stopped at 7:25.
  const ck = HOTSPOTS.clock;
  const cx = ck.x + ck.w / 2, cy = ck.y + ck.h / 2;
  ctx.fillStyle = PALETTE.wood;
  ctx.beginPath(); ctx.arc(cx, cy, 48, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.paper;
  ctx.beginPath(); ctx.arc(cx, cy, 40, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.fillStyle = PALETTE.ink;
    ctx.beginPath();
    ctx.arc(cx + Math.sin(a) * 33, cy - Math.cos(a) * 33, i % 3 === 0 ? 3.4 : 2, 0, Math.PI * 2);
    ctx.fill();
  }
  const hourA = ((7 + 25 / 60) / 12) * Math.PI * 2;
  const minA = (25 / 60) * Math.PI * 2;
  ctx.strokeStyle = PALETTE.ink; ctx.lineCap = 'round';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.sin(hourA) * 22, cy - Math.cos(hourA) * 22); ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.sin(minA) * 32, cy - Math.cos(minA) * 32); ctx.stroke();
  ctx.fillStyle = PALETTE.red;
  ctx.beginPath(); ctx.arc(cx, cy, 4.5, 0, Math.PI * 2); ctx.fill();
  text(ctx, '7:25', cx, cy + 62, 17, PALETTE.ink);

  // Painting (slides aside to reveal the safe).
  const pt = HOTSPOTS.painting;
  const shift = state.flags.paintingMoved ? -118 : 0;
  if (state.flags.paintingMoved) {
    ctx.fillStyle = '#4a4a52';
    rr(ctx, pt.x + 18, pt.y + 8, 140, 116, 8); ctx.fill();
    ctx.strokeStyle = '#2c2c33'; ctx.lineWidth = 5; ctx.stroke();
    ctx.fillStyle = state.flags.safeOpen ? '#1d1d22' : '#5d5d68';
    rr(ctx, pt.x + 34, pt.y + 24, 108, 84, 6); ctx.fill();
    if (!state.flags.safeOpen) {
      ctx.fillStyle = '#9be15d';
      rr(ctx, pt.x + 58, pt.y + 38, 60, 22, 4); ctx.fill();
      text(ctx, '• • •', pt.x + 88, pt.y + 50, 16, '#17301a');
      ctx.fillStyle = PALETTE.brass;
      ctx.beginPath(); ctx.arc(pt.x + 88, pt.y + 84, 13, 0, Math.PI * 2); ctx.fill();
    } else {
      text(ctx, 'EMPTY', pt.x + 88, pt.y + 66, 16, '#8a8a96');
    }
  }
  ctx.save();
  ctx.translate(shift, 0);
  ctx.fillStyle = PALETTE.brass;
  rr(ctx, pt.x, pt.y, pt.w, pt.h, 6); ctx.fill();
  const art = ctx.createLinearGradient(0, pt.y, 0, pt.y + pt.h);
  art.addColorStop(0, '#a8dadc'); art.addColorStop(1, '#457b9d');
  ctx.fillStyle = art;
  ctx.fillRect(pt.x + 12, pt.y + 12, pt.w - 24, pt.h - 24);
  ctx.fillStyle = '#1d3557';
  ctx.beginPath();
  ctx.moveTo(pt.x + 12, pt.y + pt.h - 12);
  ctx.lineTo(pt.x + 70, pt.y + 52); ctx.lineTo(pt.x + 112, pt.y + 92);
  ctx.lineTo(pt.x + 138, pt.y + 62); ctx.lineTo(pt.x + pt.w - 12, pt.y + pt.h - 12);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f1fa8c';
  ctx.beginPath(); ctx.arc(pt.x + 140, pt.y + 38, 13, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Bookshelf.
  const sh = HOTSPOTS.shelf;
  ctx.fillStyle = PALETTE.wood;
  rr(ctx, sh.x, sh.y, sh.w, sh.h, 6); ctx.fill();
  const bookColors = ['#c0392b', '#2e7d74', '#d9a441', '#457b9d', '#7d4a9e', '#3f9d4e'];
  for (let shelf = 0; shelf < 4; shelf++) {
    const sy = sh.y + 18 + shelf * 80;
    ctx.fillStyle = '#5d3a16';
    ctx.fillRect(sh.x + 8, sy + 56, sh.w - 16, 8);
    for (let b = 0; b < 6; b++) {
      ctx.fillStyle = bookColors[(shelf * 6 + b) % bookColors.length];
      const bh = 40 + ((shelf + b * 3) % 3) * 6;
      ctx.fillRect(sh.x + 14 + b * 20, sy + 56 - bh, 16, bh);
    }
  }

  // Door with electronic lock.
  const dr = HOTSPOTS.door;
  ctx.fillStyle = state.flags.doorOpen ? '#ffe9b0' : PALETTE.wood;
  rr(ctx, dr.x, dr.y, dr.w, dr.h, 8); ctx.fill();
  ctx.strokeStyle = '#5d3a16'; ctx.lineWidth = 6; ctx.stroke();
  if (!state.flags.doorOpen) {
    ctx.strokeStyle = PALETTE.woodLight; ctx.lineWidth = 4;
    rr(ctx, dr.x + 16, dr.y + 22, dr.w - 32, 110, 6); ctx.stroke();
    rr(ctx, dr.x + 16, dr.y + 160, dr.w - 32, 110, 6); ctx.stroke();
  } else {
    text(ctx, 'OPEN!', dr.x + dr.w / 2, dr.y + 130, 30, '#b5720a');
  }
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath(); ctx.arc(dr.x + dr.w - 22, dr.y + 150, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = state.flags.lampOn ? '#9be15d' : '#666';
  rr(ctx, dr.x + dr.w - 44, dr.y + 96, 34, 20, 4); ctx.fill();
  text(ctx, state.flags.lampOn ? 'PWR' : 'OFF', dr.x + dr.w - 27, dr.y + 107, 12, '#17301a');

  // Desk with drawer.
  const dk = HOTSPOTS.desk;
  ctx.fillStyle = PALETTE.woodLight;
  rr(ctx, dk.x, dk.y, dk.w, 26, 6); ctx.fill();
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(dk.x + 14, dk.y + 26, 26, dk.h - 26);
  ctx.fillRect(dk.x + dk.w - 40, dk.y + 26, 26, dk.h - 26);
  const drawerY = dk.y + 34 + (state.flags.drawerOpen ? 16 : 0);
  ctx.fillStyle = state.flags.drawerOpen ? '#6b421c' : '#8a5727';
  rr(ctx, dk.x + 60, drawerY, 210, 62, 6); ctx.fill();
  ctx.strokeStyle = '#5d3a16'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  rr(ctx, dk.x + 140, drawerY + 24, 50, 14, 7); ctx.fill();
  if (!state.flags.drawerOpen) {
    ctx.beginPath(); ctx.arc(dk.x + 165, drawerY + 48, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(dk.x + 162, drawerY + 48, 6, 10);
  }
  // Papers and gears on the desk.
  ctx.fillStyle = PALETTE.paper;
  ctx.save();
  ctx.translate(dk.x + 70, dk.y - 4); ctx.rotate(-0.08);
  ctx.fillRect(-34, -16, 68, 20);
  ctx.restore();
  ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(dk.x + 280, dk.y - 8, 15, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(dk.x + 306, dk.y - 4, 10, 0, Math.PI * 2); ctx.stroke();

  // Desk lamp.
  const lp = HOTSPOTS.lamp;
  if (state.flags.lampOn) {
    const glow = ctx.createRadialGradient(lp.x + 35, lp.y + 26, 8, lp.x + 35, lp.y + 26, 150);
    glow.addColorStop(0, 'rgba(255,214,120,0.55)');
    glow.addColorStop(1, 'rgba(255,214,120,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(lp.x + 35, lp.y + 26, 150, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = '#444'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(lp.x + 35, lp.y + 118); ctx.lineTo(lp.x + 35, lp.y + 44); ctx.stroke();
  ctx.fillStyle = state.flags.lampOn ? '#ffd166' : '#8a8a96';
  ctx.beginPath();
  ctx.moveTo(lp.x + 8, lp.y + 44); ctx.lineTo(lp.x + 62, lp.y + 44);
  ctx.lineTo(lp.x + 48, lp.y + 10); ctx.lineTo(lp.x + 22, lp.y + 10);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#444';
  ctx.fillRect(lp.x + 16, lp.y + 114, 38, 8);

  // Vent.
  const vt = HOTSPOTS.vent;
  ctx.fillStyle = state.flags.ventOpen ? '#2c2c33' : '#b8b8c4';
  rr(ctx, vt.x, vt.y, vt.w, vt.h, 6); ctx.fill();
  ctx.strokeStyle = '#6d6d7a'; ctx.lineWidth = 4; ctx.stroke();
  if (!state.flags.ventOpen) {
    ctx.strokeStyle = '#8a8a96'; ctx.lineWidth = 5;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(vt.x + 14, vt.y + 16 + i * 15); ctx.lineTo(vt.x + vt.w - 14, vt.y + 16 + i * 15); ctx.stroke();
    }
    ctx.fillStyle = '#55555f';
    for (const [sx, sy] of [[12, 12], [vt.w - 12, 12], [12, vt.h - 12], [vt.w - 12, vt.h - 12]]) {
      ctx.beginPath(); ctx.arc(vt.x + sx, vt.y + sy, 5, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Plant.
  const pl = HOTSPOTS.plant;
  ctx.fillStyle = '#b5522f';
  ctx.beginPath();
  ctx.moveTo(pl.x + 18, pl.y + 84); ctx.lineTo(pl.x + 72, pl.y + 84);
  ctx.lineTo(pl.x + 64, pl.y + 138); ctx.lineTo(pl.x + 26, pl.y + 138);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = PALETTE.green; ctx.lineWidth = 7; ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (i - 2.5) * 0.42;
    ctx.beginPath();
    ctx.moveTo(pl.x + 45, pl.y + 86);
    ctx.quadraticCurveTo(pl.x + 45 + Math.cos(a) * 34, pl.y + 86 + Math.sin(a) * 44,
      pl.x + 45 + Math.cos(a) * 52, pl.y + 86 + Math.sin(a) * 78);
    ctx.stroke();
  }

  // Rug (corner lifts once searched).
  const rg = HOTSPOTS.rug;
  ctx.fillStyle = '#9e2b25';
  rr(ctx, rg.x, rg.y, rg.w, rg.h, 10); ctx.fill();
  ctx.strokeStyle = '#d9a441'; ctx.lineWidth = 4;
  rr(ctx, rg.x + 12, rg.y + 10, rg.w - 24, rg.h - 20, 8); ctx.stroke();
  if (state.flags.rugLifted) {
    ctx.fillStyle = '#c0392b';
    ctx.beginPath();
    ctx.moveTo(rg.x + rg.w, rg.y + rg.h);
    ctx.lineTo(rg.x + rg.w - 92, rg.y + rg.h);
    ctx.lineTo(rg.x + rg.w, rg.y + rg.h - 58);
    ctx.closePath(); ctx.fill();
  } else {
    const glint = 0.5 + 0.5 * Math.sin(now / 380);
    ctx.fillStyle = `rgba(255,220,120,${0.35 + glint * 0.5})`;
    ctx.beginPath(); ctx.arc(rg.x + rg.w - 26, rg.y + rg.h - 14, 6 + glint * 3, 0, Math.PI * 2); ctx.fill();
  }
}

function drawItemIcon(ctx, item, x, y, s) {
  const meta = ITEMS[item];
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (meta.icon === 'key') {
    ctx.strokeStyle = meta.color; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(-10, 0, 10, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(26, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(18, 10); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(26, 0); ctx.lineTo(26, 12); ctx.stroke();
  } else if (meta.icon === 'driver') {
    ctx.fillStyle = meta.color;
    rr(ctx, -24, -7, 26, 14, 6); ctx.fill();
    ctx.fillStyle = '#b8b8c4';
    ctx.fillRect(2, -3, 24, 6);
    ctx.beginPath(); ctx.moveTo(26, -5); ctx.lineTo(34, 0); ctx.lineTo(26, 5); ctx.closePath(); ctx.fill();
  } else if (meta.icon === 'note') {
    ctx.fillStyle = meta.color;
    rr(ctx, -16, -20, 32, 40, 3); ctx.fill();
    ctx.strokeStyle = '#c9b48a'; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = '#8a7a5a'; ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(-10, -10 + i * 8); ctx.lineTo(10, -10 + i * 8); ctx.stroke();
    }
  } else if (meta.icon === 'fuse') {
    ctx.fillStyle = 'rgba(127,212,193,0.5)';
    rr(ctx, -22, -9, 44, 18, 9); ctx.fill();
    ctx.strokeStyle = '#2e7d74'; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = '#d9a441'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(-6, 0); ctx.lineTo(0, -6); ctx.lineTo(6, 6); ctx.lineTo(22, 0); ctx.stroke();
  }
  ctx.restore();
}

function drawHud(ctx, state, ui) {
  // Top bar: title, timer, locks.
  ctx.fillStyle = 'rgba(43,32,18,0.92)';
  rr(ctx, 12, 10, FIELD.w - 24, 56, 14); ctx.fill();
  text(ctx, "THE CLOCKMAKER'S STUDY", 26, 39, 22, '#ffd166', 'left');
  const mm = Math.floor(state.timeLeft / 60);
  const ss = Math.floor(state.timeLeft % 60);
  const urgent = state.timeLeft < 60 && state.phase === 'playing';
  text(ctx, `${mm}:${String(ss).padStart(2, '0')}`, 640, 39, 32, urgent ? '#ff5964' : '#fff6e0');
  const solved = locksSolved(state);
  for (let i = 0; i < 3; i++) {
    const lx = 1010 + i * 62;
    ctx.fillStyle = i < solved ? '#3f9d4e' : '#5d5346';
    rr(ctx, lx, 20, 50, 36, 9); ctx.fill();
    text(ctx, i < solved ? 'OPEN' : 'LOCK', lx + 25, 39, 13, '#fff');
  }
  text(ctx, `LOCKS ${solved}/3`, 955, 39, 17, '#f9dc9a', 'right');
  // Hint button.
  ctx.fillStyle = '#2e7d74';
  rr(ctx, 1188, 20, 66, 36, 9); ctx.fill();
  text(ctx, 'HINT', 1221, 39, 16, '#fff');

  // Message bar.
  ctx.fillStyle = 'rgba(255,246,224,0.96)';
  rr(ctx, 240, 76, 800, 40, 12); ctx.fill();
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, state.message, 640, 97, 19, PALETTE.ink);

  // Inventory bar.
  ctx.fillStyle = 'rgba(43,32,18,0.92)';
  rr(ctx, 12, FIELD.h - 86, FIELD.w - 24, 74, 14); ctx.fill();
  text(ctx, 'INVENTORY', 30, FIELD.h - 49, 16, '#f9dc9a', 'left');
  if (state.inventory.length === 0) {
    text(ctx, 'empty — click around the room to search', 640, FIELD.h - 49, 18, '#cbb98f', 'center', 'normal');
  }
  state.inventory.forEach((item, i) => {
    const x = 210 + i * 150;
    const selected = state.selected === item;
    ctx.fillStyle = selected ? '#ffd166' : '#fff6e0';
    rr(ctx, x, FIELD.h - 78, 138, 58, 10); ctx.fill();
    if (selected) { ctx.strokeStyle = '#b5720a'; ctx.lineWidth = 4; ctx.stroke(); }
    drawItemIcon(ctx, item, x + 34, FIELD.h - 49, 0.9);
    text(ctx, ITEMS[item].name, x + 92, FIELD.h - 49, 15, PALETTE.ink);
  });
  text(ctx, ui.hint || '', FIELD.w - 30, FIELD.h - 49, 15, '#cbb98f', 'right', 'normal');
}

function drawKeypad(ctx, state) {
  ctx.fillStyle = 'rgba(30,20,10,0.55)';
  ctx.fillRect(0, 0, FIELD.w, FIELD.h);
  ctx.fillStyle = '#3a3a44';
  rr(ctx, 490, 150, 300, 420, 18); ctx.fill();
  ctx.strokeStyle = '#22222a'; ctx.lineWidth = 5; ctx.stroke();
  text(ctx, 'WALL SAFE', 640, 186, 24, '#ffd166');
  ctx.fillStyle = '#17301a';
  rr(ctx, 540, 212, 200, 56, 8); ctx.fill();
  const entry = state.keypad.entry.padEnd(3, '·');
  text(ctx, entry.split('').join(' '), 640, 241, 36, '#9be15d');
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'OK'];
  keys.forEach((k, i) => {
    const x = 530 + (i % 3) * 76;
    const y = 292 + Math.floor(i / 3) * 66;
    ctx.fillStyle = k === 'OK' ? '#3f9d4e' : k === 'C' ? '#c0392b' : '#5d5d68';
    rr(ctx, x, y, 64, 54, 10); ctx.fill();
    text(ctx, k, x + 32, y + 28, 24, '#fff');
  });
  text(ctx, 'click outside to step back', 640, 592, 15, '#e8dcc0', 'center', 'normal');
}

function drawPanel(ctx, title, lines, button) {
  ctx.fillStyle = 'rgba(30,20,10,0.45)';
  ctx.fillRect(0, 0, FIELD.w, FIELD.h);
  ctx.fillStyle = '#fff6e0';
  rr(ctx, 330, 150, 620, 420, 20); ctx.fill();
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 5; ctx.stroke();
  text(ctx, title, 640, 216, 42, PALETTE.ink);
  lines.forEach((line, i) => text(ctx, line, 640, 282 + i * 40, 21, '#5d4a2a', 'center', 'normal'));
  ctx.fillStyle = '#d9a441';
  rr(ctx, 490, 472, 300, 62, 14); ctx.fill();
  text(ctx, button, 640, 504, 26, '#3a2a18');
}

export function draw(state, ui, now) {
  const ctx = ui.ctx;
  drawRoom(ctx, state, now);
  drawHud(ctx, state, ui);
  if (state.keypad) drawKeypad(ctx, state);
  if (state.phase === 'title') {
    drawPanel(ctx, "THE CLOCKMAKER'S STUDY", [
      'The door clicked shut. Three locks stand between you and the street:',
      'a desk drawer, a wall safe, and the study door itself.',
      'Search the room, chain the clues, escape in 10 minutes.',
    ], 'START SEARCHING');
  } else if (state.phase === 'escaped') {
    const used = Math.floor(state.elapsed);
    drawPanel(ctx, 'YOU ESCAPED!', [
      `Out in ${Math.floor(used / 60)}:${String(used % 60).padStart(2, '0')} with ${state.hintsUsed} hint${state.hintsUsed === 1 ? '' : 's'} used.`,
      'The clockmaker would be proud. The fern saw nothing.',
    ], 'PLAY AGAIN');
  } else if (state.phase === 'locked') {
    drawPanel(ctx, 'TIME IS UP', [
      'The study clock strikes the hour. The locks hold… this time.',
      `You solved ${locksSolved(state)} of 3 locks.`,
    ], 'TRY AGAIN');
  }
}
