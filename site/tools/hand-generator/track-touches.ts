import type { Vector3 } from "three";
import { GLASS_HEIGHT, TRACKPAD } from "./macbook.ts";
import type { Contact } from "./plan.ts";

/** One time some of the fingers touch the glass, in seconds: what the site draws a mark for. */
export type Touch = {
  /** From the index on, the thumb last. */
  fingers: number[];
  from: number;
  /** Missing when they are still down at the end. */
  up?: number;
  isGesture?: true;
};

/** Three fingers or more, once the app knows what they do. */
type Gesture = Contact & { recognised: number };

/** How high the middle of each fingertip is over the glass when it touches, as the site sees it, in
 * centimetres. */
const TOUCHING_HEIGHTS = [0.52, 0.71, 0.89, 0.71, 1.24];
/** A finger this little over the glass touches it. */
const NEAR = 0.12;
/** Taps this near each other are one gesture, and the last waits as long to know that it is. */
const BETWEEN_TAPS = 0.35;

/** A tap is known when it lifts, and what lasts longer while it goes on. */
export function recognisedAt({ down, up }: Contact): number {
  return up - down > 0.3 ? round(down + 0.16, 3) : up;
}

export function gesturesOf(contacts: Contact[]): Gesture[] {
  return contacts
    .filter(({ fingers }) => fingers >= 3)
    .map((contact) => ({ ...contact, recognised: recognisedAt(contact) }));
}

/** When each gesture is complete. Taps in a row are one, and wait for another where the same fingers
 * make a longer row somewhere. */
export function completionsOf(gestures: Gesture[]): number[] {
  const rows: Gesture[][] = [];
  for (const gesture of gestures) {
    const row = rows.at(-1);
    if (row && isNextTap(row.at(-1)!, gesture)) row.push(gesture);
    else rows.push([gesture]);
  }
  return rows.map((row) => {
    const { do: what, fingers, recognised } = row.at(-1)!;
    const isLonger = (other: Gesture[]) =>
      other[0].do === "tap" && other[0].fingers === fingers && other.length > row.length;
    const waits = what === "tap" && rows.some(isLonger);
    return waits ? round(recognised + BETWEEN_TAPS, 3) : recognised;
  });
}

function isNextTap(before: Gesture, { do: what, fingers, down }: Gesture): boolean {
  const isAlike = what === "tap" && before.do === "tap" && before.fingers === fingers;
  return isAlike && down - before.up < BETWEEN_TAPS;
}

/** Every touch of the glass, in the order they begin. The fingers of a gesture touch it from when it
 * is recognised, and any other from when its tip is low enough. `fingertips` is where each is in
 * every frame. */
export function trackTouches(gestures: Gesture[], fingertips: Vector3[][], fps: number): Touch[] {
  const touches: Touch[] = gestures.map(({ fingers, recognised, up }) => ({
    fingers: Array.from({ length: fingers }, (_, finger) => finger),
    from: recognised,
    up,
    isGesture: true,
  }));
  TOUCHING_HEIGHTS.forEach((height, finger) => {
    const path = fingertips.map((tips) => tips[finger]);
    for (const { from, up } of timesOnGlass(path, height, fps)) {
      const end = up ?? Infinity;
      const isInGesture = touches.some(
        (touch) =>
          touch.isGesture &&
          touch.fingers.includes(finger) &&
          from <= touch.up! &&
          touch.from <= end,
      );
      if (isInGesture) continue;
      const together = touches.find(
        (touch) =>
          !touch.isGesture &&
          Math.abs(touch.from - from) < 0.12 &&
          (touch.up === up || Math.abs((touch.up ?? Infinity) - end) < 0.12),
      );
      if (together) together.fingers.push(finger);
      else touches.push({ fingers: [finger], from, up });
    }
  });
  return touches.sort((a, b) => a.from - b.from);
}

function timesOnGlass(path: Vector3[], height: number, fps: number): Omit<Touch, "fingers">[] {
  const over = path.map(({ y }) => y - GLASS_HEIGHT - height - NEAR);
  const isOn = path.map(
    ({ x, z }, i) =>
      over[i] < 0 &&
      x > TRACKPAD.left &&
      x < TRACKPAD.right &&
      z > TRACKPAD.back &&
      z < TRACKPAD.front,
  );
  /** Between a frame and the one before it. */
  const crossing = (i: number) => round((i - 1 + over[i - 1] / (over[i - 1] - over[i])) / fps, 2);
  const times: Omit<Touch, "fingers">[] = [];
  isOn.forEach((on, i) => {
    if (on && !isOn[i - 1]) times.push({ from: i ? crossing(i) : 0 });
    if (!on && isOn[i - 1]) times.at(-1)!.up = crossing(i);
  });
  return times;
}

function round(value: number, digits: number): number {
  return Number(value.toFixed(digits));
}
