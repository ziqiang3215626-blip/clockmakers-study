// Pure escape-room logic: three locks chained by clues hidden in plain sight.
// 1) rug -> brass key -> desk drawer (screwdriver + note)
// 2) wall clock stopped at 7:25 -> painting safe keypad 725 -> iron key
// 3) vent (screwdriver) -> fuse -> lamp circuit -> door keypad powered,
//    iron key turns. Ten minutes on the clock.

import { TIME_LIMIT, SAFE_CODE, HOTSPOTS } from './config.js';

export function newGame() {
  return {
    phase: 'title', // title | playing | escaped | locked
    timeLeft: TIME_LIMIT,
    elapsed: 0,
    inventory: [],
    selected: null,
    flags: {
      rugLifted: false, drawerOpen: false, paintingMoved: false,
      safeOpen: false, ventOpen: false, lampOn: false, doorOpen: false,
      clockSeen: false, noteRead: false,
    },
    keypad: null, // { entry: '' } while the safe keypad is up
    message: 'The study door clicked shut behind you. Find a way out!',
    messageAge: 0,
    hintsUsed: 0,
    events: [],
  };
}

export function locksSolved(state) {
  const f = state.flags;
  return (f.drawerOpen ? 1 : 0) + (f.safeOpen ? 1 : 0) + (f.doorOpen ? 1 : 0);
}

function say(state, text) {
  state.message = text;
  state.messageAge = 0;
}

function give(state, item, text) {
  if (!state.inventory.includes(item)) state.inventory.push(item);
  say(state, text);
  state.events.push({ type: 'pickup', item });
}

export function startGame(state) {
  const fresh = newGame();
  Object.assign(state, fresh, { phase: 'playing' });
  state.events.push({ type: 'start' });
}

export function tick(state, dt) {
  if (state.phase !== 'playing') return;
  state.elapsed += dt;
  state.timeLeft -= dt;
  state.messageAge += dt;
  if (state.timeLeft <= 0) {
    state.timeLeft = 0;
    state.phase = 'locked';
    state.events.push({ type: 'lose' });
  }
}

export function useHint(state) {
  if (state.phase !== 'playing') return;
  const f = state.flags;
  state.hintsUsed++;
  state.timeLeft = Math.max(0, state.timeLeft - 30);
  if (!f.rugLifted) say(state, 'Hint: something glints under the edge of the rug… (−30s)');
  else if (!f.drawerOpen) say(state, 'Hint: select the brass key, then click the desk drawer. (−30s)');
  else if (!f.safeOpen) say(state, 'Hint: the clock stopped at 7:25. Try those digits behind the painting. (−30s)');
  else if (!f.ventOpen) say(state, 'Hint: the screwdriver fits the vent screws. (−30s)');
  else if (!f.lampOn) say(state, 'Hint: the fuse belongs in the desk lamp circuit. (−30s)');
  else say(state, 'Hint: select the iron key and turn it in the study door. (−30s)');
  state.events.push({ type: 'hint' });
}

export function clickItem(state, item) {
  if (state.phase !== 'playing') return;
  state.selected = state.selected === item ? null : item;
  if (item === 'note') {
    state.flags.noteRead = true;
    say(state, 'The note reads: “The clock never lies. Power before keys.”');
  }
  state.events.push({ type: 'select' });
}

export function keypadPress(state, key) {
  if (!state.keypad || state.phase !== 'playing') return;
  if (key === 'C') state.keypad.entry = '';
  else if (key === 'OK') {
    if (state.keypad.entry === SAFE_CODE) {
      state.flags.safeOpen = true;
      state.keypad = null;
      give(state, 'ironKey', 'Click! The safe swings open — an iron key inside. Lock 2 of 3!');
      state.events.push({ type: 'unlock' });
    } else {
      state.keypad.entry = '';
      say(state, 'Buzz. Wrong code. The clock on the wall might know…');
      state.events.push({ type: 'buzz' });
    }
  } else if (state.keypad.entry.length < 3) {
    state.keypad.entry += key;
    state.events.push({ type: 'beep' });
  }
}

export function clickSpot(state, spot) {
  if (state.phase !== 'playing' || state.keypad) return;
  const f = state.flags;
  const sel = state.selected;
  state.events.push({ type: 'click' });

  if (spot === 'rug') {
    if (!f.rugLifted) {
      f.rugLifted = true;
      give(state, 'brassKey', 'Under the rug: a brass key! Someone hid it in a hurry.');
    } else say(state, 'Just dust and floorboards under the rug now.');
  } else if (spot === 'desk') {
    if (f.drawerOpen) say(state, 'The drawer is empty now, except for pencil shavings.');
    else if (sel === 'brassKey') {
      f.drawerOpen = true;
      state.selected = null;
      give(state, 'screwdriver', 'The brass key turns! Inside: a screwdriver and a torn note. Lock 1 of 3!');
      give(state, 'note', 'The brass key turns! Inside: a screwdriver and a torn note. Lock 1 of 3!');
      state.events.push({ type: 'unlock' });
    } else say(state, 'The desk drawer is locked. It wants a small brass key.');
  } else if (spot === 'clock') {
    f.clockSeen = true;
    say(state, 'The wall clock stopped at 7:25. Its hands have not moved in years…');
  } else if (spot === 'painting') {
    if (f.safeOpen) say(state, 'The open safe is empty. The painting hangs crooked now.');
    else {
      f.paintingMoved = true;
      state.keypad = { entry: '' };
      say(state, 'Behind the painting: a wall safe with a 3-digit keypad!');
    }
  } else if (spot === 'vent') {
    if (f.ventOpen) say(state, 'The vent is open and empty.');
    else if (sel === 'screwdriver') {
      f.ventOpen = true;
      state.selected = null;
      give(state, 'fuse', 'Four screws out. Taped inside the vent: a glass fuse!');
    } else say(state, 'A screwed-shut vent. A screwdriver would open it.');
  } else if (spot === 'lamp') {
    if (f.lampOn) say(state, 'The lamp glows warmly. Somewhere, a lock hums with power.');
    else if (sel === 'fuse') {
      f.lampOn = true;
      state.selected = null;
      say(state, 'The fuse clicks in and the lamp lights — the door lock hums to life!');
      state.events.push({ type: 'power' });
    } else say(state, 'The desk lamp is dead. Its fuse socket is empty.');
  } else if (spot === 'door') {
    if (f.doorOpen) say(state, 'The door stands open. Freedom!');
    else if (sel === 'ironKey' && f.lampOn) {
      f.doorOpen = true;
      state.selected = null;
      state.phase = 'escaped';
      say(state, 'The iron key turns, the powered lock releases — you are out!');
      state.events.push({ type: 'win' });
    } else if (sel === 'ironKey') {
      say(state, 'The iron key fits, but the electronic lock has no power. “Power before keys.”');
      state.events.push({ type: 'buzz' });
    } else say(state, 'A heavy study door with an iron keyhole and a dark electronic lock.');
  } else if (spot === 'window') {
    say(state, 'Barred, and three floors up. Not that way.');
  } else if (spot === 'shelf') {
    say(state, 'Clockmaking manuals, all alphabetical. Nothing hidden here.');
  } else if (spot === 'plant') {
    say(state, 'A very patient fern. It has seen nothing.');
  }
}

export function spotAt(x, y) {
  for (const [name, s] of Object.entries(HOTSPOTS)) {
    if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) return name;
  }
  return null;
}
