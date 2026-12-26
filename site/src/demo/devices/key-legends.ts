import { isArrow, isCornerSymbol, MODIFIER_SYMBOLS, type PlacedKey } from "./keyboard-layout";

type Ctx = CanvasRenderingContext2D;

const WHITE = "rgba(236,236,240,0.92)";
/** From a key's edge to what is printed in its corner. */
const PADDING = 0.18;

/** Prints a key's legend on it: letters in the middle, two characters one above the other, and
 * words small, in the corner nearest the keyboard's edge. */
export function drawLegend(ctx: Ctx, key: PlacedKey) {
  const { legend, x, z, depth } = key;
  ctx.fillStyle = ctx.strokeStyle = WHITE;
  if (legend === "") return;
  if (legend === "touch-id") drawTouchId(ctx, x, z);
  else if (/^F\d/.test(legend)) {
    write(ctx, legend, x, z + 0.48, 0.27);
    drawFunctionSymbol(ctx, legend, x, z - 0.16);
  } else if (isArrow(legend)) write(ctx, legend, x, z, 0.3);
  else if (isCornerSymbol(legend)) writeInCorner(ctx, key, legend, z + depth / 2 - 0.42, 0.46);
  else if (legend.length === 1) write(ctx, legend, x, z, 0.62);
  else if (legend.length === 2 && legend !== "fn") {
    write(ctx, legend[0], x, z - 0.33, 0.42);
    write(ctx, legend[1], x, z + 0.34, 0.5);
  } else {
    writeInCorner(ctx, key, legend, z + depth / 2 - 0.3, 0.29);
    if (legend === "fn") drawGlobe(ctx, key);
    if (legend in MODIFIER_SYMBOLS) {
      writeInCorner(ctx, key, MODIFIER_SYMBOLS[legend], z - depth / 2 + 0.36, 0.42, "inner");
    }
  }
}

function write(
  ctx: Ctx,
  text: string,
  x: number,
  y: number,
  size: number,
  align: CanvasTextAlign = "center",
) {
  ctx.font = `400 ${size}px -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(text, x, y);
}

/** Writes against the key's side nearest the keyboard's edge, or the one nearest its middle. */
function writeInCorner(
  ctx: Ctx,
  { x, width }: PlacedKey,
  text: string,
  y: number,
  size: number,
  side: "outer" | "inner" = "outer",
) {
  const onTheRight = x > 0 === (side === "outer");
  const edge = width / 2 - PADDING;
  write(ctx, text, onTheRight ? x + edge : x - edge, y, size, onTheRight ? "right" : "left");
}

function drawTouchId(ctx: Ctx, x: number, z: number) {
  ctx.strokeStyle = "rgba(255,255,255,0.13)";
  ctx.lineWidth = 0.05;
  strokeCircle(ctx, x, z, 0.58);
}

function drawGlobe(ctx: Ctx, { x, z, width, depth }: PlacedKey) {
  const radius = 0.2;
  const cx = x + width / 2 - 0.42;
  const cy = z - depth / 2 + 0.4;
  ctx.lineWidth = 0.035;
  strokeCircle(ctx, cx, cy, radius);
  ctx.beginPath();
  ctx.moveTo(cx - radius, cy);
  ctx.lineTo(cx + radius, cy);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(cx, cy, 0.09, radius, 0, 0, Math.PI * 2);
  ctx.stroke();
}

/** The symbol over a function key's number, simplified. */
function drawFunctionSymbol(ctx: Ctx, key: string, x: number, y: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineWidth = 0.05;
  FUNCTION_SYMBOLS[key](ctx);
  ctx.restore();
}

const FUNCTION_SYMBOLS: Record<string, (ctx: Ctx) => void> = {
  F1: (ctx) => drawSun(ctx, 0.08),
  F2: (ctx) => drawSun(ctx, 0.13),
  F3: (ctx) => {
    ctx.strokeRect(-0.26, -0.16, 0.24, 0.32);
    ctx.strokeRect(0.04, -0.16, 0.22, 0.14);
    ctx.strokeRect(0.04, 0.03, 0.22, 0.13);
  },
  F4: (ctx) => {
    strokeCircle(ctx, -0.03, -0.03, 0.14);
    strokeLine(ctx, [0.08, 0.08], [0.2, 0.2]);
  },
  F5: (ctx) => {
    ctx.beginPath();
    ctx.roundRect(-0.07, -0.22, 0.14, 0.26, 0.07);
    ctx.fill();
    strokeCircle(ctx, 0, -0.03, 0.14, 0, Math.PI);
    strokeLine(ctx, [0, 0.11], [0, 0.2]);
  },
  F6: (ctx) => {
    ctx.beginPath();
    ctx.arc(0, 0, 0.18, 0.2, Math.PI * 1.55);
    ctx.arc(0.09, -0.07, 0.15, Math.PI * 1.45, 0.45, true);
    ctx.fill();
  },
  F7: (ctx) => {
    fillTriangle(ctx, -0.1, "left");
    fillTriangle(ctx, 0.14, "left");
  },
  F8: (ctx) => {
    fillTriangle(ctx, -0.12, "right");
    ctx.fillRect(0.08, -0.13, 0.05, 0.26);
    ctx.fillRect(0.18, -0.13, 0.05, 0.26);
  },
  F9: (ctx) => {
    fillTriangle(ctx, -0.12, "right");
    fillTriangle(ctx, 0.12, "right");
  },
  F10: (ctx) => drawSpeaker(ctx, 0),
  F11: (ctx) => drawSpeaker(ctx, 1),
  F12: (ctx) => drawSpeaker(ctx, 2),
};

type Point = [x: number, y: number];

function strokeCircle(ctx: Ctx, x: number, y: number, radius: number, from = 0, to = Math.PI * 2) {
  ctx.beginPath();
  ctx.arc(x, y, radius, from, to);
  ctx.stroke();
}

function strokeLine(ctx: Ctx, from: Point, to: Point) {
  ctx.beginPath();
  ctx.moveTo(...from);
  ctx.lineTo(...to);
  ctx.stroke();
}

function fillPolygon(ctx: Ctx, points: Point[]) {
  ctx.beginPath();
  for (const point of points) ctx.lineTo(...point);
  ctx.fill();
}

function fillTriangle(ctx: Ctx, x: number, pointing: "left" | "right") {
  const way = pointing === "right" ? 1 : -1;
  fillPolygon(ctx, [
    [x - 0.1 * way, -0.14],
    [x + 0.13 * way, 0],
    [x - 0.1 * way, 0.14],
  ]);
}

function drawSun(ctx: Ctx, radius: number) {
  strokeCircle(ctx, 0, 0, radius);
  for (let ray = 0; ray < 8; ray++) {
    const angle = (ray * Math.PI) / 4;
    const at = (distance: number): Point => [
      Math.cos(angle) * distance,
      Math.sin(angle) * distance,
    ];
    strokeLine(ctx, at(radius + 0.07), at(radius + 0.14));
  }
}

function drawSpeaker(ctx: Ctx, waves: number) {
  fillPolygon(ctx, [
    [-0.28, -0.08],
    [-0.17, -0.08],
    [-0.02, -0.2],
    [-0.02, 0.2],
    [-0.17, 0.08],
    [-0.28, 0.08],
  ]);
  for (let wave = 1; wave <= waves; wave++) {
    strokeCircle(ctx, -0.04, 0, 0.09 + wave * 0.09, -0.7, 0.7);
  }
}
