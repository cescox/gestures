import type { Point, Rect } from "../helpers/rect";
import { wordsOf } from "./words";

// Drawing on a canvas, in the screen's points.

export type Ctx = CanvasRenderingContext2D;
type Paint = string | CanvasGradient;

export const INK = "#1d1d1f";
/** For icons, and for texts longer than a line. */
export const SOFT_INK = "#3a3a3d";
export const SECONDARY_INK = "#6e6e73";
export const HAIRLINE = "rgba(0,0,0,0.1)";

const SANS = '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", sans-serif';
const SERIF = 'ui-serif, "New York", Georgia, serif';

type Shadow = { blur: number; offsetY: number; opacity: number };

type BoxStyle = {
  /** One for all corners, or one each from the top left, clockwise. */
  radius?: number | number[];
  fill?: Paint;
  stroke?: Paint;
  lineWidth?: number;
  /** A soft one, under what it is filled with. */
  shadow?: Shadow;
};

export function drawBox(
  ctx: Ctx,
  rect: Rect,
  { radius = 0, fill, stroke, lineWidth = 1, shadow }: BoxStyle,
) {
  ctx.beginPath();
  ctx.roundRect(rect.x, rect.y, rect.width, rect.height, radius);
  if (fill) {
    ctx.fillStyle = fill;
    if (shadow) withShadow(ctx, shadow, () => ctx.fill());
    else ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

export function drawDisc(ctx: Ctx, x: number, y: number, radius: number, fill: Paint) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

export type Stroke = { color: string; lineWidth: number };

/** Takes a round pen, for what is stroked next. */
export function takePen(ctx: Ctx, { color, lineWidth }: Stroke) {
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = ctx.lineJoin = "round";
}

export function drawRing(
  ctx: Ctx,
  x: number,
  y: number,
  radius: number,
  { color, lineWidth }: Stroke,
) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.stroke();
}

export type TextStyle = {
  size?: number;
  color?: string;
  weight?: number;
  align?: CanvasTextAlign;
  serif?: boolean;
};

function setFont(ctx: Ctx, { size = 13, weight = 400, serif = false }: TextStyle) {
  ctx.font = `${weight} ${size}px ${serif ? SERIF : SANS}`;
}

/** Writes one line, with the middle of its height at `y`. */
export function drawText(ctx: Ctx, text: string, x: number, y: number, style: TextStyle = {}) {
  setFont(ctx, style);
  ctx.fillStyle = style.color ?? INK;
  ctx.textAlign = style.align ?? "left";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x, y);
}

export function measureText(ctx: Ctx, text: string, style: TextStyle = {}): number {
  setFont(ctx, style);
  return ctx.measureText(text).width;
}

/** The same style, smaller where the text would run past `width`. */
export function fitting<Style extends TextStyle & { size: number }>(
  ctx: Ctx,
  text: string,
  width: number,
  style: Style,
): Style {
  return { ...style, size: style.size * Math.min(1, width / measureText(ctx, text, style)) };
}

/** Cuts a text short with an ellipsis where it would run past `width`. */
export function truncate(ctx: Ctx, text: string, width: number, style: TextStyle = {}): string {
  if (measureText(ctx, text, style) <= width) return text;
  let kept = text;
  while (kept && measureText(ctx, `${kept}…`, style) > width) kept = kept.slice(0, -1).trimEnd();
  return `${kept}…`;
}

/** Writes in lines no wider than `width`, the middle of the first one at `y`. Gives where the last
 * one ends. */
export function drawParagraph(
  ctx: Ctx,
  text: string,
  { x, y, width, lineHeight, ...style }: TextStyle & Point & { width: number; lineHeight: number },
): Point {
  let line = "";
  let lineY = y;
  for (const word of wordsOf(text)) {
    if (line && measureText(ctx, (line + word).trimEnd(), style) > width) {
      drawText(ctx, line, x, lineY, style);
      line = "";
      lineY += lineHeight;
    }
    line += word;
  }
  drawText(ctx, line, x, lineY, style);
  return { x: x + measureText(ctx, line, style), y: lineY };
}

/** Draws with a soft shadow underneath. */
export function withShadow(ctx: Ctx, { blur, offsetY, opacity }: Shadow, draw: () => void) {
  ctx.save();
  // A canvas's shadows ignore its scale. This is it, as long as the canvas is not turned.
  const scale = ctx.getTransform().a;
  ctx.shadowColor = `rgba(0,0,0,${opacity})`;
  ctx.shadowBlur = blur * scale;
  ctx.shadowOffsetY = offsetY * scale;
  draw();
  ctx.restore();
}

export type Line = [x0: number, y0: number, x1: number, y1: number];

/** Colours spread evenly along a line. */
export function gradient(ctx: Ctx, line: Line, colors: string[]): CanvasGradient {
  const fill = ctx.createLinearGradient(...line);
  colors.forEach((color, i) => fill.addColorStop(i / (colors.length - 1), color));
  return fill;
}

/** Makes what is drawn next larger or smaller, round a point. */
export function scaleRound(ctx: Ctx, { x, y }: Point, scale: number) {
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.translate(-x, -y);
}

/** Draws only what falls inside a rounded rectangle. */
export function clipped(ctx: Ctx, rect: Rect, radius: number | number[], draw: () => void) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(rect.x, rect.y, rect.width, rect.height, radius);
  ctx.clip();
  draw();
  ctx.restore();
}

/** A picture that is drawn the first time it is asked for, then kept for as long as the browser
 * does. */
export function drawnOnce(width: number, height: number, draw: (ctx: Ctx, size: Rect) => void) {
  let picture: HTMLCanvasElement | undefined;
  return () => {
    if (!picture) {
      picture = document.createElement("canvas");
      Object.assign(picture, { width, height });
      picture.addEventListener("contextlost", () => (picture = undefined));
      draw(picture.getContext("2d")!, { x: 0, y: 0, width, height });
    }
    return picture;
  };
}
