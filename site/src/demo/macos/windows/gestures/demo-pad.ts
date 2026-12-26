import { smooth } from "../../../helpers/progress";
import { centerOf, type Point, type Rect } from "../../../helpers/rect";
import { clipped, drawBox, drawDisc, drawRing, gradient, type Ctx } from "../../canvas";
import { ACCENT } from "./controls";
import type { Row } from "./layout";

/** How long the app takes to perform a gesture once, in seconds, and when the fingers land. */
const ROUND = 2.6;
const LANDING = 0.55;
const BETWEEN_TAPS = 0.32;
const TAP_LENGTH = 0.11;
const CLICK_LENGTH = 0.25;
const RIPPLE_LENGTH = 0.6;

/** Where a gesture that moves takes the fingers, as a share of the pad's width. */
const TRAVEL = 0.2;
const DIRECTIONS: Partial<Record<Row, Point>> = {
  "Middle Drag": { x: 0.7, y: 0.5 },
  "Swipe Left": { x: -1, y: 0 },
  "Swipe Right": { x: 1, y: 0 },
  "Swipe Up": { x: 0, y: -1 },
  "Swipe Down": { x: 0, y: 1 },
};
const PRESSES: Partial<Record<Row, number>> = { Click: 1, "1 Tap": 1, "2 Taps": 2, "3 Taps": 3 };

/** How the fingers are at one moment of a gesture. */
type Fingers = {
  /** From 0 to 1, as they come and go. */
  shown: number;
  isPressing: boolean;
  /** From 0 to 1, how far the ring of the last press has spread. */
  ripple: number;
  /** As a share of the pad's width. */
  moved: Point;
};

const RESTING: Fingers = { shown: 1, isPressing: false, ripple: 1, moved: { x: 0, y: 0 } };

function performing(row: Row, seconds: number): Fingers {
  const time = seconds % ROUND;
  const shown = Math.min(1, time / 0.35, Math.max(0, (ROUND - 0.2 - time) / 0.4));
  const direction = DIRECTIONS[row];
  if (direction) {
    const travel = smooth((time - LANDING) / 0.5) * TRAVEL;
    const isPressing = time > LANDING && time < 1.2;
    return {
      ...RESTING,
      shown,
      isPressing,
      moved: { x: direction.x * travel, y: direction.y * travel },
    };
  }
  const length = row === "Click" ? CLICK_LENGTH : TAP_LENGTH;
  const presses = Array.from({ length: PRESSES[row]! }, (_, i) => LANDING + i * BETWEEN_TAPS);
  const last = presses.findLast((at) => at <= time) ?? -Infinity;
  const isPressing = time < last + length;
  return { ...RESTING, shown, isPressing, ripple: (time - last) / RIPPLE_LENGTH };
}

/** The app's picture of a trackpad with four fingers on it: resting, or making a row's gesture,
 * `seconds` in. */
export function drawDemoPad(ctx: Ctx, pad: Rect, seconds: number, row?: Row) {
  const radius = pad.width * 0.032;
  const glass = gradient(ctx, [0, pad.y, 0, pad.y + pad.height], ["#e3e3e3", "#f6f6f6"]);
  drawBox(ctx, pad, { radius, fill: glass, stroke: "#d1d1d1" });

  const fingers = row ? performing(row, seconds) : RESTING;
  clipped(ctx, pad, radius, () => drawFingers(ctx, pad, fingers));
}

/** Four fingertips round the middle of the pad: the two in the middle a little farther up. */
const FINGERTIPS = [
  { x: -0.253, y: 0.036 },
  { x: -0.089, y: -0.036 },
  { x: 0.089, y: -0.036 },
  { x: 0.253, y: 0.036 },
];

function drawFingers(ctx: Ctx, pad: Rect, { shown, isPressing, ripple, moved }: Fingers) {
  const middle = centerOf(pad);
  const size = pad.width * 0.068;
  ctx.save();
  // What it is drawn on may be fading too.
  const strength = ctx.globalAlpha * shown;
  for (const tip of FINGERTIPS) {
    const x = middle.x + (tip.x + moved.x) * pad.width;
    const y = middle.y + (tip.y + moved.y) * pad.width;
    if (ripple < 1) {
      ctx.globalAlpha = strength * 0.45 * (1 - ripple);
      const lineWidth = size * 0.5 * (1 - ripple);
      drawRing(ctx, x, y, size * (1 + 0.7 * ripple), { color: ACCENT, lineWidth });
    }
    ctx.globalAlpha = strength * (isPressing ? 0.84 : 0.3);
    drawDisc(ctx, x, y, size * (isPressing ? 0.93 : 0.88), ACCENT);
    if (isPressing) continue;
    ctx.globalAlpha = strength * 0.68;
    drawRing(ctx, x, y, size * 0.87, { color: ACCENT, lineWidth: size * 0.26 });
  }
  ctx.restore();
}
