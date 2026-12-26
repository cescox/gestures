import { placedKeys, types } from "../../src/demo/devices/keyboard-layout.ts";

/** The MacBook under the hands, as `src/demo/devices/` draws it, in centimetres. */
export { GLASS_HEIGHT, KEY_HEIGHT } from "../../src/demo/devices/device.ts";
export { KEY_IS_UP, keyTravelAt } from "../../src/demo/devices/key-travel.ts";

/** The trackpad seen from above: from its left to its right, and from the keys to the person. */
export const TRACKPAD = { left: -8, right: 8, back: 1.6, front: 11.6 };
/** The middle of the key that types `character`, seen from above. */
export function middleOfKey(character: string): { x: number; z: number } {
  const key = placedKeys.find((key) => types(key, character));
  if (!key) throw new Error(`No key for "${character}"`);
  return key;
}

/** Where the middle of the home row is, towards the person. */
export const HOME_ROW = middleOfKey("f").z;
