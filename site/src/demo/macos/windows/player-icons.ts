import type { Point } from "../../helpers/rect";
import { drawBox, type Ctx } from "../canvas";

/** Draws what a play button shows, `size` tall round `middle`: pause while something plays, and
 * play while nothing does. */
export function drawPlayIcon(
  ctx: Ctx,
  { x, y }: Point,
  size: number,
  color: string,
  isPlaying: boolean,
) {
  if (!isPlaying) {
    drawTriangle(ctx, { x: x + size * 0.06, y }, size, color);
    return;
  }
  const bar = { y: y - size / 2, width: size * 0.29, height: size };
  for (const left of [-0.39, 0.1]) {
    drawBox(ctx, { ...bar, x: x + size * left }, { radius: size * 0.07, fill: color });
  }
}

/** Draws the two triangles that skip to the next song, or back to the one before. */
export function drawSkipIcon(
  ctx: Ctx,
  { x, y }: Point,
  size: number,
  color: string,
  direction: "back" | "forward",
) {
  ctx.save();
  ctx.translate(x, y);
  if (direction === "back") ctx.scale(-1, 1);
  for (const middle of [-0.4, 0.4]) drawTriangle(ctx, { x: size * middle, y: 0 }, size, color);
  ctx.restore();
}

function drawTriangle(ctx: Ctx, { x, y }: Point, size: number, color: string) {
  ctx.beginPath();
  ctx.moveTo(x - size * 0.36, y - size / 2);
  ctx.lineTo(x + size * 0.44, y);
  ctx.lineTo(x - size * 0.36, y + size / 2);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}
