// Mouse and keyboard, translated into game actions. The canvas is scaled to the
// window, so every pointer position is mapped back into the 1280x720 logical
// field before a hotspot is tested. Hovering a hotspot turns the cursor into a
// pointer and shows its name; Tab walks the room, Enter uses what is focused.

import { FIELD } from './config.js';
import { hotspotAt, inventoryAt } from './world.js';

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_CYCLE = 4;

const HOTSPOT_ORDER = ['lamp', 'key', 'door', 'cat', 'window'];

export function createInput(canvas, world) {
  let actions = 0;
  let mouse = { x: 0, y: 0, inside: false };
  let cycleIndex = -1;

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / FIELD.width, rect.height / FIELD.height);
    const ox = (rect.width - FIELD.width * scale) / 2;
    const oy = (rect.height - FIELD.height * scale) / 2;
    return {
      x: (event.clientX - rect.left - ox) / scale,
      y: (event.clientY - rect.top - oy) / scale,
    };
  }

  function updateHover(point) {
    mouse = { ...point, inside: true };
    world.state.mouse = point;
    const name = hotspotAt(point.x, point.y);
    world.state.hover = name;
    canvas.style.cursor = name || inventoryAt(point.x, point.y, world.state) ? 'pointer' : 'default';
  }

  canvas.addEventListener('pointermove', (event) => updateHover(toLogical(event)));
  canvas.addEventListener('pointerleave', () => {
    mouse.inside = false;
    world.state.mouse = null;
    world.state.hover = null;
    canvas.style.cursor = 'default';
  });

  canvas.addEventListener('pointerdown', (event) => {
    const point = toLogical(event);
    updateHover(point);
    const item = inventoryAt(point.x, point.y, world.state);
    if (item) {
      world.clickInventory(item);
      return;
    }
    const name = hotspotAt(point.x, point.y);
    if (name) {
      world.click(name);
      return;
    }
    actions |= ACTION_CONFIRM;
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') actions |= ACTION_PAUSE;
    else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      actions |= ACTION_CONFIRM;
    } else if (event.key === 'Tab') {
      event.preventDefault();
      actions |= ACTION_CYCLE;
    }
  });

  /** The actions since the last call, then cleared. Tab cycles the focus. */
  function takeActions() {
    const taken = actions;
    actions = 0;
    if (taken & ACTION_CYCLE) {
      cycleIndex = (cycleIndex + 1) % HOTSPOT_ORDER.length;
      world.state.focus = HOTSPOT_ORDER[cycleIndex];
    }
    return taken;
  }

  function focusedHotspot() {
    return world.state.focus;
  }

  return { takeActions, focusedHotspot };
}
