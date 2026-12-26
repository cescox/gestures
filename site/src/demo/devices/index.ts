import type { Device } from "./device";
import { macBook } from "./macbook";
import { magicTrackpad } from "./magic-trackpad";

/** Everything the hand can be on, by name. One with a display shows what is drawn on `screen`. */
export const devices = {
  macbook: macBook,
  "magic-trackpad": magicTrackpad,
} satisfies Record<string, (screen: HTMLCanvasElement) => Device>;

export type DeviceName = keyof typeof devices;
