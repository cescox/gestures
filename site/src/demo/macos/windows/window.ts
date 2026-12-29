import type { Rect } from "../../helpers/rect";
import { clipped, drawBox, drawDisc, drawText, SOFT_INK, type Ctx } from "../canvas";
import type { AppWindow, Desktop } from "../desktop";
import { drawLineIcon, type LineIcon } from "../line-icons";
import { translate, type Phrase } from "../../translations";

/** What a window needs to know to draw itself. */
type WindowState = AppWindow & Pick<Desktop, "gestures" | "pointer">;

/** One kind of window: its app's name in the menu bar, and how it looks. */
export type WindowKind = {
  appName: Phrase;
  /** Draws what is inside the window's frame. */
  drawContent: (ctx: Ctx, place: Rect, state: WindowState) => void;
  /** Draws what covers the frame too. */
  drawOver?: (ctx: Ctx, place: Rect, state: WindowState) => void;
  /** For a window that takes long to draw the first time: does what it can of that beforehand. */
  prepare?: (place: Rect) => Promise<unknown>;
};

export const WINDOW_RADIUS = 20;
const TRAFFIC_LIGHTS = ["#ff5f57", "#febc2e", "#28c840"];
/** From a window's left edge to the first of them, and from each to the next. */
const TRAFFIC_LIGHTS_X = 26;
const TRAFFIC_LIGHTS_GAP = 23;

/** From a window's top to the middle of its toolbar. */
export const TOOLBAR_MIDDLE = 27;
/** From a window's left edge to its title, past the traffic lights. */
const TITLE_X = 104;
/** From the buttons at the end of a toolbar to the window's right edge. */
const TOOLBAR_MARGIN = 16;
const BUTTON_WIDTH = 32;
const CAPSULE_HEIGHT = 32;

/** Draws a window's frame, its shadow and its traffic lights, and `drawContent` inside it. */
export function drawWindowFrame(ctx: Ctx, place: Rect, isFront: boolean, drawContent: () => void) {
  const shadow = isFront
    ? { blur: 46, offsetY: 20, opacity: 0.34 }
    : { blur: 26, offsetY: 10, opacity: 0.2 };
  drawBox(ctx, place, { radius: WINDOW_RADIUS, fill: "#fff", shadow });
  clipped(ctx, place, WINDOW_RADIUS, drawContent);
  drawBox(ctx, place, { radius: WINDOW_RADIUS, stroke: "rgba(0,0,0,0.16)", lineWidth: 0.8 });
  TRAFFIC_LIGHTS.forEach((color, i) => {
    const x = place.x + TRAFFIC_LIGHTS_X + i * TRAFFIC_LIGHTS_GAP;
    drawDisc(ctx, x, place.y + TOOLBAR_MIDDLE, 7, isFront ? color : "#d3d3d7");
  });
}

export function drawToolbarTitle(ctx: Ctx, { x, y }: Rect, title: Phrase) {
  drawText(ctx, translate(title), x + TITLE_X, y + TOOLBAR_MIDDLE, { size: 17, weight: 700 });
}

/** Draws toolbar buttons that share one capsule: at the toolbar's right end, or `left` from the
 * window's left edge. */
export function drawToolbarButtons(
  ctx: Ctx,
  place: Rect,
  icons: LineIcon[],
  { left, disabled = [] }: { left?: number; disabled?: LineIcon[] } = {},
) {
  const width = icons.length * BUTTON_WIDTH + 4;
  const x = place.x + (left ?? place.width - TOOLBAR_MARGIN - width);
  const y = place.y + TOOLBAR_MIDDLE;
  drawToolbarCapsule(ctx, place, x, width);
  icons.forEach((icon, i) => {
    const color = disabled.includes(icon) ? "#c2c2c7" : SOFT_INK;
    drawLineIcon(ctx, icon, x + 18 + i * BUTTON_WIDTH, y, { size: 17, color });
  });
}

/** Draws the white glass that what is in a toolbar stands on. */
export function drawToolbarCapsule(ctx: Ctx, { y }: Rect, x: number, width: number) {
  const top = y + TOOLBAR_MIDDLE - CAPSULE_HEIGHT / 2;
  const capsule = { x, y: top, width, height: CAPSULE_HEIGHT };
  const shadow = { blur: 7, offsetY: 1, opacity: 0.13 };
  drawBox(ctx, capsule, { radius: CAPSULE_HEIGHT / 2, fill: "#fff", shadow });
}
