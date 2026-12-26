/** How far a key goes down, in centimetres. */
const KEY_TRAVEL = 0.1;

/** When a key is down and when it is up again, in seconds after a finger lands on it. */
const DOWN = 0.025;
const LET_GO = 0.04;
export const KEY_IS_UP = 0.085;

/** How far down a key is, `since` seconds after a finger lands on it. The finger is on it all the
 * while, so the hands move by this too. */
export function keyTravelAt(since: number): number {
  if (since <= 0 || since >= KEY_IS_UP) return 0;
  const down = Math.min(1, since / DOWN);
  const up = Math.max(0, (since - LET_GO) / (KEY_IS_UP - LET_GO));
  return KEY_TRAVEL * (1 - (1 - down) ** 2) * (1 - up * up * (3 - 2 * up));
}
