// The Clockmaker's Study — one bright room, three locks, ten minutes.

export const FIELD = { w: 1280, h: 720 };
export const TIME_LIMIT = 600; // seconds on the study clock
export const SAFE_CODE = '725'; // the wall clock stopped at 7:25

export const PALETTE = {
  wall: '#f2d8a7',
  wallLow: '#e3b978',
  floor: '#a9713f',
  floorDark: '#8a5727',
  wood: '#7c4a21',
  woodLight: '#9c652f',
  brass: '#d9a441',
  ink: '#3a2a18',
  paper: '#fff6e0',
  teal: '#2e7d74',
  red: '#c0392b',
  green: '#3f9d4e',
};

// Clickable hotspots in room coordinates.
export const HOTSPOTS = {
  clock:    { x: 596, y: 92,  w: 92,  h: 92,  label: 'Wall clock' },
  painting: { x: 872, y: 108, w: 176, h: 132, label: 'Painting' },
  window:   { x: 96,  y: 96,  w: 196, h: 252, label: 'Window' },
  shelf:    { x: 1086, y: 150, w: 140, h: 330, label: 'Bookshelf' },
  desk:     { x: 420, y: 430, w: 330, h: 150, label: 'Desk drawer' },
  rug:      { x: 330, y: 596, w: 430, h: 74,  label: 'Rug' },
  door:     { x: 790, y: 300, w: 128, h: 300, label: 'Study door' },
  vent:     { x: 150, y: 500, w: 104, h: 76,  label: 'Vent' },
  plant:    { x: 70,  y: 470, w: 90,  h: 140, label: 'Plant' },
  lamp:     { x: 700, y: 360, w: 70,  h: 120, label: 'Desk lamp' },
};

export const ITEMS = {
  brassKey:   { name: 'Brass key',   icon: 'key',    color: '#d9a441' },
  screwdriver:{ name: 'Screwdriver', icon: 'driver', color: '#c0392b' },
  note:       { name: 'Torn note',   icon: 'note',   color: '#fff6e0' },
  ironKey:    { name: 'Iron key',    icon: 'key',    color: '#5d6d7e' },
  fuse:       { name: 'Glass fuse',  icon: 'fuse',   color: '#7fd4c1' },
};
