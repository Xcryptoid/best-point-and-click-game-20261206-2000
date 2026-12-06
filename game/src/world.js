// The Last Light: state, rules and dialogue. One room, one night, one chain of
// story-driven steps: take the oil, take the key, unlock the lamp-room door,
// light the lens. Barnaby the cat remembers what you have done and answers
// differently at each stage. Nothing here combines everything with everything:
// each hotspot says what it needs, and a wrong use gets a story answer, not a
// silent shrug.

import { HOTSPOTS, STEP } from './config.js';

export const EVENT_WIN = 1;

const CAT_LINES = [
  'Barnaby yawns. He has seen a hundred storms, and none of them impressed him.',
  'Barnaby watches you take the oil. His tail ticks once: you are doing it right.',
  'Barnaby follows the key with his eyes. He knows where it lives. So do you, now.',
  'Barnaby pads to the open door and sniffs the brass. Somewhere, a ship is waiting.',
];

const WINDOW_LINES = [
  'Rain hammers the glass. Out past the breakwater, the sea is the colour of slate.',
  'The storm is coming in fast. The light has to burn tonight — there is a ship due.',
  'The beam cuts the rain in half. Somewhere out there, a ship turns toward it.',
];

/** A fresh night: nothing taken, door locked, lens cold, Mara waiting. */
export function createWorld(random) {
  const state = {
    hasOil: false,
    hasKey: false,
    doorOpen: false,
    lensLit: false,
    won: false,
    clicks: 0,
    elapsed: 0,
    selected: null,
    speaker: 'Mara',
    dialogue: 'One last night, then they automate the light. The storm will not wait for a ceremony.',
    hover: null,
    focus: null,
    rain: [],
    flicker: 0,
    beamAngle: 0,
  };
  for (let i = 0; i < 90; i += 1) {
    state.rain.push({
      x: random.range(0, 1280),
      y: random.range(0, 720),
      len: random.range(12, 30),
      speed: random.range(420, 700),
    });
  }

  function say(speaker, line) {
    state.speaker = speaker;
    state.dialogue = line;
  }

  function useLamp() {
    if (state.hasOil) {
      say('Mara', 'Already got the oil. It sloshes, half full. Enough for one long night.');
      return;
    }
    state.hasOil = true;
    say('Mara', "The lamp's dry. Storm's coming — the light has to burn tonight, and this is the only oil left.");
  }

  function useKey() {
    if (state.hasKey) {
      say('Mara', 'The hook is empty now. The key is in my pocket, warm as a coin.');
      return;
    }
    state.hasKey = true;
    say('Mara', 'The key to the lamp room. Dad kept it here since I was small — "the light answers to one key".');
  }

  function useDoor() {
    if (state.doorOpen) {
      if (state.lensLit) {
        say('Mara', 'The lens turns on its own now. All I have to do is watch it work.');
        return;
      }
      if (state.selected === 'oil' || state.hasOil) {
        lightLens();
        return;
      }
      say('Mara', 'The lens is cold and dry. It needs oil — the can on the desk, if I still have it.');
      return;
    }
    if (state.selected === 'key' || state.hasKey) {
      state.doorOpen = true;
      say('Mara', 'The key turns like it remembers the lock. Behind the door, the great lens waits in the dark.');
      return;
    }
    say('Mara', "Locked. The key hangs by the door — Dad always kept it there, never in a drawer.");
  }

  function useCat() {
    const stage = state.lensLit ? 3 : state.doorOpen ? 3 : state.hasKey ? 2 : state.hasOil ? 1 : 0;
    say('Barnaby', CAT_LINES[stage]);
  }

  function useWindow() {
    say('Mara', state.lensLit ? WINDOW_LINES[2] : WINDOW_LINES[state.doorOpen ? 1 : 0]);
  }

  function wrongUse(item, target) {
    if (item === 'key') say('Mara', `The key does not fit ${target}. Brass is patient; the wrong lock is not.`);
    else say('Mara', `Oil on ${target}? No. The oil belongs in the lens, nowhere else.`);
  }

  function lightLens() {
    state.lensLit = true;
    state.won = true;
    say('Mara', 'The lens catches. Light pours out over the water — my last night ends the way it should.');
  }

  /** Click a hotspot by name. Returns EVENT_WIN on the click that lights the lens. */
  function click(name) {
    if (state.won) return 0;
    state.clicks += 1;
    const selected = state.selected;
    if (selected && name !== 'lamp' && name !== 'key' && name !== 'door') {
      wrongUse(selected, name === 'cat' ? 'Barnaby' : 'the window');
      state.selected = null;
      return 0;
    }
    if (selected === 'key' && name === 'lamp') {
      wrongUse('key', 'the lamp');
      state.selected = null;
      return 0;
    }
    if (selected === 'oil' && name === 'key') {
      wrongUse('oil', 'the key');
      state.selected = null;
      return 0;
    }
    if (name === 'lamp') useLamp();
    else if (name === 'key') useKey();
    else if (name === 'door') useDoor();
    else if (name === 'cat') useCat();
    else if (name === 'window') useWindow();
    if (selected && (name === 'lamp' || name === 'key' || name === 'door')) state.selected = null;
    return state.won ? EVENT_WIN : 0;
  }

  /** Click an inventory slot: select the item, or put it back with a second click. */
  function clickInventory(item) {
    if (state.won) return;
    state.clicks += 1;
    state.selected = state.selected === item ? null : item;
    if (state.selected === 'oil') say('Mara', 'The oil can. Heavy, honest, half full.');
    else if (state.selected === 'key') say('Mara', 'The brass key. One lock in this room answers to it.');
    else say('Mara', 'Hands empty. The room waits.');
  }

  /** Advance the rain, the lamp flicker and the beam. Pure ambience: no rules. */
  function step(dt) {
    state.elapsed += dt;
    state.flicker += dt;
    if (state.lensLit) state.beamAngle += dt * 0.55;
    for (const drop of state.rain) {
      drop.y += drop.speed * dt;
      drop.x += drop.speed * dt * 0.18;
      if (drop.y > 720) {
        drop.y = -drop.len;
        drop.x = (drop.x + 97) % 1280;
      }
    }
  }

  function reset() {
    state.hasOil = false;
    state.hasKey = false;
    state.doorOpen = false;
    state.lensLit = false;
    state.won = false;
    state.clicks = 0;
    state.elapsed = 0;
    state.selected = null;
    state.speaker = 'Mara';
    state.dialogue = 'One last night, then they automate the light. The storm will not wait for a ceremony.';
    state.hover = null;
    state.focus = null;
    state.beamAngle = 0;
  }

  return { state, click, clickInventory, step, reset, say };
}

/** Which hotspot, if any, holds the point (logical coordinates). */
export function hotspotAt(x, y) {
  for (const name of ['lamp', 'key', 'door', 'cat', 'window']) {
    const r = HOTSPOTS[name];
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return name;
  }
  return null;
}

/** Which inventory slot, if any, holds the point (logical coordinates). */
export function inventoryAt(x, y, state) {
  const items = [];
  if (state.hasOil) items.push('oil');
  if (state.hasKey) items.push('key');
  for (let i = 0; i < items.length; i += 1) {
    const sx = 180 + i * 120;
    if (x >= sx && x <= sx + 104 && y >= 668 && y <= 708) return items[i];
  }
  return null;
}

/** Stars for the finished night: fewer clicks and less time earn more. */
export function starsFor(state) {
  const score = state.clicks * 2 + Math.floor(state.elapsed / 10);
  if (score <= 16) return 3;
  if (score <= 24) return 2;
  return 1;
}

export { STEP };
