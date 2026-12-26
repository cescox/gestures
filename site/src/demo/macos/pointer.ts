import type { Point, Rect } from "../helpers/rect";
import { withShadow, type Ctx } from "./canvas";

/** The arrow's corners from its tip, clockwise. */
const ARROW = [
  [0, 0],
  [16.5, 16.5],
  [9.3, 16.5],
  [13.2, 25.2],
  [9.5, 26.8],
  [5.5, 17.8],
  [0, 23],
];
/** Larger than macOS draws it at first, so it can be followed on a small picture of a Mac. */
const SIZE = 1.4;

/** All that is drawn of the pointer, its shadow too. */
export const pointerBox = ({ x, y }: Point): Rect => ({
  x: x - 12,
  y: y - 12,
  width: 48,
  height: 64,
});

export function drawPointer(ctx: Ctx, tip: Point) {
  ctx.beginPath();
  for (const [x, y] of ARROW) ctx.lineTo(tip.x + x * SIZE, tip.y + y * SIZE);
  ctx.closePath();
  ctx.lineJoin = "round";
  ctx.lineWidth = 4;
  ctx.strokeStyle = "#fff";
  withShadow(ctx, { blur: 4, offsetY: 1.5, opacity: 0.35 }, () => ctx.stroke());
  ctx.fillStyle = "#0b0b0c";
  ctx.fill();
}
