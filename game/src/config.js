// Every tuning number, colour and hotspot in one place. The scene is a fixed
// 1280x720 logical area; the renderer scales it to the window, so no rule below
// depends on the screen size. "The Last Light": Mara, the lighthouse keeper,
// spends her last night before the light is automated. A storm is coming, a ship
// is due, and the lamp-room door is locked.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second. */
export const STEP = 1 / 60;

/** Where the best result is kept between visits (this browser only). */
export const BEST_KEY = 'the-last-light.best';

/** The five clickable things in the room, in logical coordinates. */
export const HOTSPOTS = {
  lamp: { x: 185, y: 330, w: 120, h: 120, label: 'Oil lamp' },
  key: { x: 940, y: 195, w: 75, h: 85, label: 'Brass key' },
  door: { x: 1000, y: 135, w: 185, h: 430, label: 'Lamp-room door' },
  cat: { x: 530, y: 375, w: 150, h: 80, label: 'Barnaby the cat' },
  window: { x: 480, y: 55, w: 345, h: 365, label: 'Storm window' },
};

/** The dialogue bar and the inventory strip, in logical coordinates. */
export const DIALOGUE = { x: 60, y: 580, w: 1160, h: 80 };
export const INVENTORY = { x: 60, y: 664, w: 1160, h: 48 };

export const PALETTE = {
  wall: '#3a2f28',
  wallDark: '#2c231d',
  floor: '#4a3626',
  floorLine: '#33241a',
  wood: '#6b4a2f',
  woodDark: '#54371f',
  brass: '#c9a227',
  brassDark: '#8f7414',
  glass: '#1d2b3a',
  sea: '#16222e',
  storm: '#0f1820',
  rain: '#9db8cc',
  lampGlow: '#ffb84d',
  flame: '#ffcf6e',
  lensGlow: '#ffe9a8',
  beam: 'rgba(255, 233, 168, 0.20)',
  text: '#f2e9d8',
  muted: '#b8a88f',
  speaker: '#e8c15a',
  panel: 'rgba(20, 14, 10, 0.82)',
  panelEdge: '#6b4a2f',
  coat: '#2e3a4a',
  scarf: '#b33a2e',
  skin: '#e8c39a',
  hair: '#4a3220',
  cat: '#8a7a68',
  catDark: '#6b5d4e',
  white: '#ffffff',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const UI_FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
