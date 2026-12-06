// The screenshot scenes behind ?shot=cover|title|finale. Each one plays the real
// rules forward from a fresh world, driven by a fixed script of clicks, so the
// frame is what a short game really looks like and the same seed always gives
// the same frame. Cover: both objects in the inventory, the door open, the lens
// waiting. Title: the room at rest. Finale: the lens lit, the light turning.

import { STEP } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { starsFor } from './world.js';

const AMBIENT_SECONDS = 4;
const SAMPLE = 1 / 30;

/** Run the world forward `seconds` of ambience (rain, flicker, no clicks). */
function ambient(world, seconds) {
  for (let t = 0; t < seconds; t += SAMPLE) world.step(SAMPLE);
}

/** Play a script of hotspot clicks, a fixed pause of ambience between each. */
function playScript(world, clicks) {
  for (const name of clicks) {
    world.click(name);
    ambient(world, 0.8);
  }
}

/**
 * Set `world` to the named scene (cover, title or finale; any other name is
 * title) and return the screen to draw over it, the best score to show, and
 * the stars for the finale.
 */
export function stageShot(name, world) {
  world.reset();
  if (name === 'cover') {
    playScript(world, ['lamp', 'key', 'door']);
    ambient(world, AMBIENT_SECONDS);
    return { screen: SCREEN_PLAY, best: 0, stars: 3 };
  }
  if (name === 'finale') {
    playScript(world, ['lamp', 'key', 'door', 'door']);
    ambient(world, AMBIENT_SECONDS);
    return { screen: SCREEN_OVER, best: world.state.clicks, stars: starsFor(world.state) };
  }
  ambient(world, AMBIENT_SECONDS);
  return { screen: SCREEN_TITLE, best: 0, stars: 3 };
}

export { STEP };
