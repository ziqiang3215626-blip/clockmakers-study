// Screenshot staging: play the real clue chain to each state.

import { startGame, clickSpot, clickItem, keypadPress, tick } from './world.js';

function solveDrawer(state) {
  clickSpot(state, 'rug');
  clickItem(state, 'brassKey');
  clickSpot(state, 'desk');
}

function solveSafe(state) {
  clickSpot(state, 'clock');
  clickSpot(state, 'painting');
  for (const k of ['7', '2', '5', 'OK']) keypadPress(state, k);
}

export function stageShot(state, ui, shot) {
  if (shot === 'start') {
    startGame(state);
    state.phase = 'title';
    ui.hint = 'Click START SEARCHING';
    return;
  }
  if (shot === 'play') {
    startGame(state);
    solveDrawer(state);
    clickSpot(state, 'painting'); // keypad up, safe behind painting
    state.timeLeft = 512;
    state.elapsed = 88;
    ui.hint = 'The clock stopped at 7:25…';
    return;
  }
  if (shot === 'room') {
    startGame(state);
    solveDrawer(state);
    solveSafe(state);
    clickItem(state, 'screwdriver');
    clickSpot(state, 'vent');
    clickItem(state, 'fuse');
    clickSpot(state, 'lamp');
    clickItem(state, 'ironKey');
    state.timeLeft = 431;
    state.elapsed = 169;
    ui.hint = 'Iron key selected — click the door!';
    return;
  }
  if (shot === 'end') {
    startGame(state);
    solveDrawer(state);
    solveSafe(state);
    clickItem(state, 'screwdriver');
    clickSpot(state, 'vent');
    clickItem(state, 'fuse');
    clickSpot(state, 'lamp');
    clickItem(state, 'ironKey');
    clickSpot(state, 'door');
    state.elapsed = 214;
    state.timeLeft = 386;
    ui.hint = 'Escaped with time to spare';
    return;
  }
  state.events = [];
}
