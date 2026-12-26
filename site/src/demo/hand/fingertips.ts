import type { Vector3Tuple } from "three";

/** The end of each finger as the cameras see it, from the index on and the thumb last: the bone that
 * moves it, and its middle on the hand at rest, in the hand's own units. They go with `hand.packed`:
 * another hand has others. */
export const FINGERTIPS: { bone: number; middle: Vector3Tuple }[] = [
  { bone: 3, middle: [0.0102, -0.0131, 0.0154] },
  { bone: 7, middle: [0.0423, -0.0043, 0.0091] },
  { bone: 11, middle: [0.0755, -0.0049, 0.0271] },
  { bone: 15, middle: [0.1039, -0.0065, 0.0578] },
  { bone: 18, middle: [-0.0596, -0.0274, 0.1106] },
];
