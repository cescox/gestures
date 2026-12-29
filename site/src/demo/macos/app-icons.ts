import { clipped, drawBox, drawDisc, drawText, gradient, type Ctx } from "./canvas";
import { drawLineIcon, type LineIcon } from "./line-icons";
import { translate } from "../translations";

/** Our own icons, each saying what kind of app it is: a tile with a colour from top to bottom, and
 * a drawing round its middle. */
type AppIcon = { top: string; bottom: string; draw: (ctx: Ctx, size: number) => void };

const lineDrawing =
  (name: LineIcon, scale: number, color = "#fff"): AppIcon["draw"] =>
  (ctx, size) =>
    drawLineIcon(ctx, name, 0, 0, { size: size * scale, color, lineWidth: 1.8 });

const icons = {
  files: { top: "#5fb4fb", bottom: "#1f7cf0", draw: drawFolder },
  browser: { top: "#fdfdfe", bottom: "#e6e9ee", draw: drawCompass },
  mail: { top: "#53b2fb", bottom: "#1a72ee", draw: lineDrawing("envelope", 0.66) },
  chat: { top: "#6fe07b", bottom: "#25b83c", draw: drawBubble },
  calendar: { top: "#ffffff", bottom: "#f1f1f3", draw: drawDate },
  photos: { top: "#ffffff", bottom: "#f1f1f3", draw: drawPetals },
  notes: { top: "#ffffff", bottom: "#f4f3ef", draw: drawNotepad },
  music: { top: "#fb5b74", bottom: "#f2203f", draw: lineDrawing("note", 0.72) },
  numbers: { top: "#5fd070", bottom: "#1fa53a", draw: drawBars },
  gestures: { top: "#ffffff", bottom: "#eeeef1", draw: drawFingertips },
  modeller: { top: "#4c5160", bottom: "#23262f", draw: lineDrawing("cube", 0.72, "#ffb066") },
  terminal: { top: "#3a3a3e", bottom: "#161618", draw: lineDrawing("prompt", 0.72) },
  shortcuts: { top: "#f5649c", bottom: "#4b57e6", draw: drawLayers },
} satisfies Record<string, AppIcon>;

export type AppIconName = keyof typeof icons;

/** Draws an app's icon with its top left at `x`, `y`. */
export function drawAppIcon(ctx: Ctx, name: AppIconName, x: number, y: number, size: number) {
  const { top, bottom, draw } = icons[name];
  const fill = gradient(ctx, [0, y, 0, y + size], [top, bottom]);
  const shadow = { blur: size * 0.12, offsetY: size * 0.04, opacity: 0.22 };
  drawBox(ctx, { x, y, width: size, height: size }, { radius: size * 0.24, fill, shadow });
  ctx.save();
  ctx.translate(x + size / 2, y + size / 2);
  draw(ctx, size);
  ctx.restore();
}

function drawFolder(ctx: Ctx, size: number) {
  const left = -size * 0.3;
  const tab = { x: left, y: -size * 0.24, width: size * 0.26, height: size * 0.2 };
  const front = { x: left, y: -size * 0.17, width: size * 0.6, height: size * 0.4 };
  drawBox(ctx, tab, { radius: size * 0.05, fill: "#fff" });
  drawBox(ctx, front, { radius: size * 0.06, fill: "#fff" });
}

function drawCompass(ctx: Ctx, size: number) {
  drawDisc(ctx, 0, 0, size * 0.36, "#2b8df6");
  const drawNeedle = (color: string, tip: number) => {
    ctx.beginPath();
    ctx.moveTo(-size * 0.075, 0);
    ctx.lineTo(0, tip);
    ctx.lineTo(size * 0.075, 0);
    ctx.fillStyle = color;
    ctx.fill();
  };
  ctx.rotate(Math.PI / 4);
  drawNeedle("#ff4b3e", -size * 0.28);
  drawNeedle("#fff", size * 0.28);
}

function drawBubble(ctx: Ctx, size: number) {
  const bubble =
    "M12 5c4.7 0 8 2.7 8 6.2s-3.3 6.2-8 6.2c-.8 0-1.6-.1-2.3-.2L5.5 19l1-3C5 14.9 4 13.2 4 11.2 4 7.7 7.3 5 12 5z";
  ctx.scale(size / 34, size / 34);
  ctx.translate(-12, -12);
  ctx.fillStyle = "#fff";
  ctx.fill(new Path2D(bubble));
}

function drawDate(ctx: Ctx, size: number) {
  const day = { size: size * 0.17, color: "#f0443a", weight: 700, align: "center" } as const;
  const date = { size: size * 0.56, weight: 300, align: "center" } as const;
  drawText(ctx, translate("MON"), 0, -size * 0.27, day);
  drawText(ctx, "9", 0, size * 0.1, date);
}

function drawPetals(ctx: Ctx, size: number) {
  const colors = [
    "#f7b500",
    "#f2703f",
    "#e64c86",
    "#9a5ad6",
    "#3f86f0",
    "#35b2c4",
    "#4cbf6b",
    "#a5cf3e",
  ];
  const petal = { x: -size * 0.075, y: -size * 0.36, width: size * 0.15, height: size * 0.27 };
  ctx.globalAlpha *= 0.85;
  for (const fill of colors) {
    drawBox(ctx, petal, { radius: size * 0.075, fill });
    ctx.rotate((Math.PI * 2) / colors.length);
  }
}

function drawNotepad(ctx: Ctx, size: number) {
  const tile = { x: -size / 2, y: -size / 2, width: size, height: size };
  clipped(ctx, tile, size * 0.24, () => {
    ctx.fillStyle = "#fbcf3a";
    ctx.fillRect(tile.x, tile.y, size, size * 0.27);
    ctx.fillStyle = "#c9c9ce";
    for (const y of [-0.06, 0.1, 0.26]) {
      ctx.fillRect(-size * 0.32, size * y, size * 0.64, size * 0.035);
    }
  });
}

function drawBars(ctx: Ctx, size: number) {
  [0.22, 0.4, 0.3, 0.54].forEach((height, i) => {
    const bar = {
      x: size * (-0.29 + i * 0.155),
      y: size * (0.28 - height),
      width: size * 0.11,
      height: size * height,
    };
    drawBox(ctx, bar, { radius: size * 0.025, fill: "#fff" });
  });
}

/** As our own app's real icon has them. */
function drawFingertips(ctx: Ctx, size: number) {
  for (const [x, y] of [
    [-0.25, 0.06],
    [0, -0.08],
    [0.25, 0.06],
  ]) {
    drawDisc(ctx, x * size, y * size, size * 0.135, "#3478f6");
    drawDisc(ctx, x * size, y * size, size * 0.092, "#aecbfb");
  }
}

function drawLayers(ctx: Ctx, size: number) {
  const layer = { x: -size * 0.17, y: -size * 0.17, width: size * 0.34, height: size * 0.34 };
  const drawLayer = (offset: number, opacity: number) => {
    ctx.save();
    ctx.translate(size * offset * 0.8, size * offset);
    ctx.rotate(Math.PI / 4);
    ctx.globalAlpha *= opacity;
    drawBox(ctx, layer, { radius: size * 0.09, fill: "#fff" });
    ctx.restore();
  };
  drawLayer(0.09, 0.65);
  drawLayer(-0.09, 1);
}
