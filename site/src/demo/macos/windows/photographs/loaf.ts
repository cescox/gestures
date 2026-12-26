import type { Point } from "../../../helpers/rect";
import { clipped, drawDisc, gradient, withShadow, type Ctx } from "../../canvas";
import { PHOTOGRAPH } from "./size";

const { width, height } = PHOTOGRAPH;
const middle: Point = { x: width / 2, y: height / 2 };

/** From its middle to its ends, and to its sides. */
const LOAF = { length: 292, width: 152 };

/** A long loaf on a board, seen from above, floured and cut across. */
export function drawLoaf(ctx: Ctx) {
  ctx.fillStyle = gradient(ctx, [0, 0, width, height], ["#dfe3e0", "#b9c1bd"]);
  ctx.fillRect(0, 0, width, height);
  drawBoard(ctx);
  ctx.save();
  ctx.translate(middle.x, middle.y);
  ctx.rotate(-0.42);
  drawCrust(ctx);
  drawFlour(ctx);
  drawCuts(ctx);
  ctx.restore();
}

function drawBoard(ctx: Ctx) {
  const radius = 338;
  const y = middle.y + 10;
  const [left, top] = [middle.x - radius, y - radius];
  const size = 2 * radius;
  withShadow(ctx, { blur: 50, offsetY: 22, opacity: 0.35 }, () =>
    drawDisc(ctx, middle.x, y, radius, "#a87646"),
  );
  clipped(ctx, { x: left, y: top, width: size, height: size }, radius, () => {
    const wood = ["#c08c58", "#b07e4c", "#c39160"];
    ctx.fillStyle = gradient(ctx, [left, 0, left + size, 0], wood);
    ctx.fillRect(left, top, size, size);
    ctx.fillStyle = "rgba(90,52,22,0.16)";
    for (let i = -8; i <= 8; i++) {
      ctx.fillRect(middle.x + i * 41 + 9 * Math.sin(i * 5), top, 3, size);
    }
  });
}

/** The outline of the loaf round its own middle, `inset` in from the edge of the crust. */
function traceLoaf(ctx: Ctx, inset = 0) {
  const steps = 90;
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const angle = (i / steps) * Math.PI * 2;
    // Fuller than an ellipse, and not quite even.
    const uneven = 4 * Math.sin(angle * 2 + 1) + 2 * Math.sin(angle * 5);
    const x = Math.sign(Math.cos(angle)) * Math.abs(Math.cos(angle)) ** 0.86;
    ctx.lineTo((LOAF.length + uneven - inset) * x, (LOAF.width + uneven - inset) * Math.sin(angle));
  }
}

function drawCrust(ctx: Ctx) {
  const crust = ctx.createLinearGradient(0, -LOAF.width, 0, LOAF.width);
  crust.addColorStop(0, "#c67a3a");
  crust.addColorStop(0.35, "#e0a05a");
  crust.addColorStop(0.7, "#b8692f");
  crust.addColorStop(1, "#77401f");
  withShadow(ctx, { blur: 46, offsetY: 24, opacity: 0.5 }, () => {
    traceLoaf(ctx);
    ctx.fillStyle = crust;
    ctx.fill();
  });
}

/** Flour keeps the ridges of the basket the dough rose in. */
function drawFlour(ctx: Ctx) {
  ctx.save();
  traceLoaf(ctx, 26);
  ctx.clip();
  ctx.lineWidth = 8;
  for (let ridge = -3; ridge <= 3; ridge++) {
    const y = ridge * 40;
    ctx.beginPath();
    ctx.moveTo(-LOAF.length, y);
    ctx.quadraticCurveTo(0, y * 1.35, LOAF.length, y);
    ctx.strokeStyle = `rgba(255,246,229,${0.34 - Math.abs(ridge) * 0.05})`;
    ctx.stroke();
  }
  ctx.restore();
}

type Cut = { from: Point; bend: Point; to: Point; width: number };

/** Slanting cuts across its back, opened by the heat. */
function drawCuts(ctx: Ctx) {
  for (const x of [-168, -56, 56, 168]) {
    const reach = LOAF.width * (Math.abs(x) > 100 ? 0.62 : 0.74);
    drawCut(ctx, {
      from: { x: x - 46, y: reach },
      bend: { x: x - 8, y: 0 },
      to: { x: x + 46, y: -reach },
      width: 34,
    });
  }
}

function drawCut(ctx: Ctx, { from, bend, to, width }: Cut) {
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  const across = { x: (to.y - from.y) / length, y: (from.x - to.x) / length };
  const drawLeaf = (share: number, color: string) => {
    const dx = across.x * width * share;
    const dy = across.y * width * share;
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.quadraticCurveTo(bend.x + dx, bend.y + dy, to.x, to.y);
    ctx.quadraticCurveTo(bend.x - dx, bend.y - dy, from.x, from.y);
    ctx.fillStyle = color;
    ctx.fill();
  };
  drawLeaf(1.25, "#8a4a22");
  drawLeaf(1, "#f3d6a4");
  drawLeaf(0.45, "#e6b777");
}
