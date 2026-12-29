import type { Point, Rect } from "../../../helpers/rect";
import { drawAppIcon } from "../../app-icons";
import {
  drawBox,
  drawDisc,
  drawText,
  INK,
  measureText,
  SECONDARY_INK,
  takePen,
  type Ctx,
  type Stroke,
} from "../../canvas";
import { drawPlayIcon, drawSkipIcon } from "../player-icons";
import type { OfferedAction } from "./offered-actions";
import { translate } from "../../../translations";

export const ACCENT = "#0070f5";

const GAP = 6;
const KEYCAP = { height: 17, padding: 6 };
const KEYCAP_TEXT = { size: 11, align: "center" } as const;

/** A switch that is on, or off. */
export function drawSwitch(ctx: Ctx, box: Rect, isOn: boolean) {
  const { x, y, width, height } = box;
  drawBox(ctx, box, { radius: height / 2, fill: isOn ? ACCENT : "#e3e3e3" });
  const inset = height * 0.08;
  const knob = { y: y + inset, width: width * 0.58, height: height - 2 * inset };
  const knobX = isOn ? x + width - inset - knob.width : x + inset;
  const shadow = { blur: 3, offsetY: 0.5, opacity: 0.12 };
  drawBox(ctx, { ...knob, x: knobX }, { radius: knob.height / 2, fill: "#fff", shadow });
}

/** An action's name with what is beside it, ending at `right`. */
export function drawAction(ctx: Ctx, action: OfferedAction, right: number, y: number) {
  const nameEnd = hasKeycap(action) ? drawKeycap(ctx, action, right, y) - GAP : right;
  const name = translate(action.name);
  drawText(ctx, name, nameEnd, y, { color: SECONDARY_INK, align: "right" });
  if (!action.app) return;
  const size = 15;
  const iconX = nameEnd - measureText(ctx, name) - GAP - size;
  drawAppIcon(ctx, action.app, iconX, y - size / 2, size);
}

export const hasKeycap = ({ keys, media }: OfferedAction): boolean => Boolean(keys ?? media);

/** The key an action presses, ending at `right`. Gives where it starts. */
export function drawKeycap(
  ctx: Ctx,
  { keys, media }: OfferedAction,
  right: number,
  y: number,
  { color = SECONDARY_INK, fill = "rgba(0,0,0,0.09)" }: { color?: string; fill?: string } = {},
): number {
  const width = (keys ? Math.ceil(measureText(ctx, keys, KEYCAP_TEXT)) : 11) + 2 * KEYCAP.padding;
  const box = { x: right - width, y: y - KEYCAP.height / 2, width, height: KEYCAP.height };
  drawBox(ctx, box, { radius: 4, fill });
  const middle = { x: right - width / 2, y };
  if (keys) drawText(ctx, keys, middle.x, y + 0.5, { ...KEYCAP_TEXT, color });
  if (media === "next" || media === "previous") {
    const side = media === "next" ? 1 : -1;
    drawSkipIcon(ctx, { x: middle.x - side, y }, 6, color, side > 0 ? "forward" : "back");
    const bar = { x: middle.x + side * 4.6 - 0.6, y: y - 3, width: 1.2, height: 6 };
    drawBox(ctx, bar, { fill: color });
  }
  if (media === "play-pause") {
    drawPlayIcon(ctx, { x: middle.x - 3, y }, 6.5, color, false);
    drawPlayIcon(ctx, { x: middle.x + 3.5, y }, 6.5, color, true);
  }
  return box.x;
}

/** The two arrows of something that opens a list, in a disc. */
export function drawPickerArrows(ctx: Ctx, { x, y }: Point) {
  drawDisc(ctx, x, y, 10, "rgba(0,0,0,0.07)");
  for (const side of [-1, 1]) {
    drawStroke(ctx, { color: INK, lineWidth: 1.4 }, [
      { x: x - 3, y: y + side * 1.8 },
      { x, y: y + side * 4.6 },
      { x: x + 3, y: y + side * 1.8 },
    ]);
  }
}

/** The arrow of a row that opens something. */
export function drawChevron(ctx: Ctx, { x, y }: Point) {
  drawStroke(ctx, { color: "#b1b1b1", lineWidth: 1.6 }, [
    { x: x - 2, y: y - 4.2 },
    { x: x + 2, y },
    { x: x - 2, y: y + 4.2 },
  ]);
}

function drawStroke(ctx: Ctx, pen: Stroke, points: Point[]) {
  ctx.beginPath();
  for (const { x, y } of points) ctx.lineTo(x, y);
  takePen(ctx, pen);
  ctx.stroke();
}
