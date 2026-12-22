// The Clockmaker's Study — boot, loop and click routing.

import { FIELD } from './config.js';
import { newGame, startGame, tick, clickSpot, clickItem, keypadPress, useHint, spotAt } from './world.js';
import { draw } from './render.js';
import { attachInput } from './input.js';
import { sfx } from './audio.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const canvas = document.querySelector('#game');
canvas.width = FIELD.w;
canvas.height = FIELD.h;
const ctx = canvas.getContext('2d');

const state = newGame();
const ui = { ctx, hint: 'Click objects to search · select an item, then click where to use it' };

function drainEvents() {
  for (const e of state.events) {
    if (sfx[e.type]) sfx[e.type]();
  }
  state.events = [];
}

function onDown(p) {
  if (state.phase !== 'playing') {
    if (p.x >= 490 && p.x <= 790 && p.y >= 472 && p.y <= 534) {
      startGame(state);
      drainEvents();
    }
    return;
  }
  if (state.keypad) {
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'OK'];
    let hit = false;
    keys.forEach((k, i) => {
      const x = 530 + (i % 3) * 76;
      const y = 292 + Math.floor(i / 3) * 66;
      if (p.x >= x && p.x <= x + 64 && p.y >= y && p.y <= y + 54) {
        keypadPress(state, k);
        hit = true;
      }
    });
    if (!hit && (p.x < 490 || p.x > 790 || p.y < 150 || p.y > 570)) state.keypad = null;
    drainEvents();
    return;
  }
  if (p.x >= 1188 && p.x <= 1254 && p.y >= 20 && p.y <= 56) {
    useHint(state);
    drainEvents();
    return;
  }
  if (p.y >= FIELD.h - 86) {
    state.inventory.forEach((item, i) => {
      const x = 210 + i * 150;
      if (p.x >= x && p.x <= x + 138) clickItem(state, item);
    });
    drainEvents();
    return;
  }
  const spot = spotAt(p.x, p.y);
  if (spot) clickSpot(state, spot);
  drainEvents();
}

attachInput(canvas, FIELD, {
  onDown,
  onKey(key) {
    if (key === 'm' || key === 'M') ui.hint = sfx.toggleMute() ? 'Sound off' : 'Sound on';
    else if (key === 'r' || key === 'R') startGame(state);
    else if (state.keypad && /^[0-9]$/.test(key)) keypadPress(state, key);
    else if (state.keypad && key === 'Enter') keypadPress(state, 'OK');
    else if (state.keypad && key === 'Escape') state.keypad = null;
    drainEvents();
  },
});

if (shot) {
  stageShot(state, ui, shot);
  state.events = [];
  draw(state, ui, 1400);
  draw(state, ui, 1400);
  window.__shotReady = true;
} else {
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    tick(state, dt);
    drainEvents();
    draw(state, ui, now);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
