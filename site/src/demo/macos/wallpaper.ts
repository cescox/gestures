import type { Rect } from "../helpers/rect";
import { drawnOnce, gradient, type Ctx } from "./canvas";
import { PIXELS_PER_POINT, SCREEN } from "./size";

/** A fold of the dunes: a curve from the left edge to the right one, as shares of the picture. */
type Fold = {
  from: [number, number];
  control: [number, number, number, number];
  to: [number, number];
  top: string;
  bottom: string;
};

const folds: Fold[] = [
  {
    from: [0, 0.42],
    control: [0.3, 0.16, 0.52, 0.74],
    to: [1, 0.2],
    top: "#5b80b8",
    bottom: "#b9c9e2",
  },
  {
    from: [0, 0.7],
    control: [0.34, 0.4, 0.5, 0.98],
    to: [1, 0.42],
    top: "#7d9ccb",
    bottom: "#dcdfe9",
  },
  {
    from: [0, 0.98],
    control: [0.4, 0.55, 0.62, 1.12],
    to: [1, 0.66],
    top: "#8f9fc6",
    bottom: "#efd9cf",
  },
];

/** Dunes at dusk, darker at the top so the menu bar reads. */
const dunes = drawnOnce(
  SCREEN.width * PIXELS_PER_POINT,
  SCREEN.height * PIXELS_PER_POINT,
  (ctx, { width, height }) => {
    const sky = ctx.createLinearGradient(0, 0, width * 0.3, height);
    sky.addColorStop(0, "#2f4f86");
    sky.addColorStop(0.45, "#6f93c6");
    sky.addColorStop(1, "#c9d3e4");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);
    for (const fold of folds) drawFold(ctx, fold, { x: 0, y: 0, width, height });
  },
);

export function drawWallpaper(ctx: Ctx) {
  ctx.drawImage(dunes(), 0, 0, SCREEN.width, SCREEN.height);
}

function drawFold(ctx: Ctx, { from, control, to, top, bottom }: Fold, { width, height }: Rect) {
  const crest = new Path2D();
  crest.moveTo(from[0] * width, from[1] * height);
  crest.bezierCurveTo(
    control[0] * width,
    control[1] * height,
    control[2] * width,
    control[3] * height,
    to[0] * width,
    to[1] * height,
  );
  const slope = new Path2D(crest);
  slope.lineTo(width, height);
  slope.lineTo(0, height);

  const highest = Math.min(from[1], to[1]);
  const lowest = Math.max(from[1], to[1]);
  ctx.fillStyle = gradient(
    ctx,
    [width * 0.2, height * highest, width * 0.45, height * (lowest + 0.25)],
    [top, bottom],
  );
  ctx.fill(slope);

  const light = ctx.createLinearGradient(0, 0, width, 0);
  light.addColorStop(0, "rgba(255,255,255,0.05)");
  light.addColorStop(0.45, "rgba(255,255,255,0.55)");
  light.addColorStop(1, "rgba(255,255,255,0.1)");
  ctx.strokeStyle = light;
  ctx.lineWidth = height * 0.0035;
  ctx.stroke(crest);
}
