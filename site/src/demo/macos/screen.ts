import { smooth } from "../helpers/progress";
import { centerOf, type Rect } from "../helpers/rect";
import { drawBanner } from "./banner";
import { changedParts } from "./changed-parts";
import { scaleRound, type Ctx } from "./canvas";
import { frontWindow, placeOf, windowUnderPointer, type AppWindow, type Desktop } from "./desktop";
import { drawDock, placeInDock } from "./dock";
import { drawMenuBar } from "./menu-bar";
import { drawPointer } from "./pointer";
import { PIXELS_PER_POINT, SCREEN } from "./size";
import { drawWallpaper } from "./wallpaper";
import { windowKinds } from "./windows";
import { drawActionList } from "./windows/gestures/action-list";
import { drawWindowFrame } from "./windows/window";

/** A canvas that shows macOS, or only an `area` of it. */
type Screen = {
  ctx: Ctx;
  area: Rect;
  /** Pixels for each of the screen's points. */
  sharpness: number;
  /** What was behind the top window the last time it was drawn. */
  behind?: string;
  /** A picture of what is behind the top window, and what that is. */
  kept?: { behind: string; picture: Screen };
};

const WHOLE: Rect = { x: 0, y: 0, ...SCREEN };

/** Shows desktops on a canvas, which takes the size of what it is to show: the whole screen or an
 * `area` of it. Only what is not there already is drawn: the whole of it costs more than all the
 * 3D, and most of the time only the hand moves. Gives the parts it has drawn, in the canvas's
 * pixels. */
export function showOn(canvas: HTMLCanvasElement, area = WHOLE, sharpness = PIXELS_PER_POINT) {
  const screen = openScreen(canvas, area, sharpness);
  let shown: Desktop | undefined;
  canvas.addEventListener("contextrestored", () => (shown = undefined));
  return (desktop: Desktop): Rect[] => {
    const changed = shown ? changedParts(shown, desktop) : [WHOLE];
    shown = desktop;

    const parts = changed.flatMap((part) => pixelsOf(screen, part));
    if (parts.length) drawOnly(screen.ctx, parts, () => drawDesktop(screen, desktop));
    return parts;
  };
}

/** The whole pixels of a canvas that show a `part` of the screen, if any do. */
function pixelsOf({ ctx, area, sharpness }: Screen, part: Rect): Rect[] {
  const x = Math.max(0, Math.floor((part.x - area.x) * sharpness));
  const y = Math.max(0, Math.floor((part.y - area.y) * sharpness));
  const right = Math.ceil((part.x + part.width - area.x) * sharpness);
  const bottom = Math.ceil((part.y + part.height - area.y) * sharpness);
  const width = Math.min(ctx.canvas.width, right) - x;
  const height = Math.min(ctx.canvas.height, bottom) - y;
  return width > 0 && height > 0 ? [{ x, y, width, height }] : [];
}

/** Keeps what is drawn to some parts of the canvas, in its pixels. */
function drawOnly(ctx: Ctx, parts: Rect[], draw: () => void) {
  ctx.save();
  ctx.resetTransform();
  ctx.beginPath();
  for (const { x, y, width, height } of parts) ctx.rect(x, y, width, height);
  ctx.clip();
  draw();
  ctx.restore();
}

/** Gets a desktop's windows ready, so that the page does not stop when they are first drawn. */
export const prepareWindows = ({ windows }: Desktop): Promise<unknown> =>
  Promise.all(windows.map((each) => windowKinds[each.app].prepare?.(placeOf(each))));

function openScreen(canvas: HTMLCanvasElement, area: Rect, sharpness: number): Screen {
  canvas.width = area.width * sharpness;
  canvas.height = area.height * sharpness;
  return { ctx: canvas.getContext("2d")!, area, sharpness };
}

function drawDesktop(screen: Screen, desktop: Desktop) {
  const { ctx } = screen;
  drawKeptBehind(screen, desktop);
  scaleToPoints(screen);
  const top = desktop.windows.at(-1);
  if (top) drawWindow(ctx, top, desktop);
  drawDock(ctx, ["files", ...desktop.windows.map(({ app }) => app)]);
  drawOpenList(ctx, desktop);
  if (desktop.banner) drawBanner(ctx, desktop.banner);
  if (desktop.pointer) drawPointer(ctx, desktop.pointer);
}

/** Draws all that is behind the top window. It is most of the work, and none of it changes while
 * something goes on in front: once it is asked for twice, it is drawn from a picture of it. */
function drawKeptBehind(screen: Screen, desktop: Desktop) {
  const behind = whatIsBehind(desktop);
  const isSteady = behind === screen.behind;
  screen.behind = behind;
  if (!isSteady) return drawBehind(screen, desktop);

  if (screen.kept?.behind !== behind) {
    const picture = screen.kept?.picture ?? openPicture(screen);
    drawBehind(picture, desktop);
    screen.kept = { behind, picture };
  }
  screen.ctx.resetTransform();
  screen.ctx.drawImage(screen.kept.picture.ctx.canvas, 0, 0);
}

/** A screen nobody sees, for what is behind the top window of another. */
function openPicture(screen: Screen): Screen {
  const canvas = document.createElement("canvas");
  canvas.addEventListener("contextlost", () => (screen.kept = undefined));
  return openScreen(canvas, screen.area, screen.sharpness);
}

/** All that `drawBehind` draws from: what is left out stays on the screen as it was. */
export function whatIsBehind(desktop: Desktop): string {
  const windows = desktop.windows.slice(0, -1);
  const lit = windowUnderPointer(desktop);
  return JSON.stringify([
    windows,
    frontWindow(desktop)?.app,
    windows.some(({ app }) => app === "gestures") && desktop.gestures,
    lit && windows.includes(lit) ? desktop.pointer : undefined,
  ]);
}

function drawBehind(screen: Screen, desktop: Desktop) {
  const { ctx } = screen;
  scaleToPoints(screen);
  const front = frontWindow(desktop);
  drawWallpaper(ctx);
  drawMenuBar(ctx, front ? windowKinds[front.app].appName : "Finder");
  for (const each of desktop.windows.slice(0, -1)) drawWindow(ctx, each, desktop);
}

function scaleToPoints({ ctx, area, sharpness }: Screen) {
  ctx.setTransform(sharpness, 0, 0, sharpness, -area.x * sharpness, -area.y * sharpness);
}

/** The list our own app opens over everything else, the Dock too. */
function drawOpenList(ctx: Ctx, { gestures, windows, pointer }: Desktop) {
  const appWindow = windows.find(({ app }) => app === "gestures");
  if (appWindow && gestures?.sheet?.isListOpen) drawActionList(ctx, placeOf(appWindow), pointer);
}

function drawWindow(ctx: Ctx, appWindow: AppWindow, desktop: Desktop) {
  const { app, inDock = 0, opened = 1 } = appWindow;
  if (inDock === 1) return;
  const place = placeOf(appWindow);
  ctx.save();
  if (inDock > 0) moveTowardsDock(ctx, place, placeInDock(app), inDock);
  if (opened < 1) {
    ctx.globalAlpha *= opened;
    scaleRound(ctx, centerOf(place), 0.94 + 0.06 * opened);
  }
  const { drawContent, drawOver } = windowKinds[app];
  const pointer = appWindow === windowUnderPointer(desktop) ? desktop.pointer : undefined;
  const state = { ...appWindow, pointer, gestures: desktop.gestures };
  drawWindowFrame(ctx, place, appWindow === frontWindow(desktop), () =>
    drawContent(ctx, place, state),
  );
  drawOver?.(ctx, place, state);
  ctx.restore();
}

/** Makes what is drawn next shrink from its place into its icon, and fade as it gets there. */
function moveTowardsDock(ctx: Ctx, place: Rect, icon: Rect, inDock: number) {
  const from = centerOf(place);
  const to = centerOf(icon);
  const scale = 1 + (icon.width / place.width - 1) * inDock;
  ctx.globalAlpha = 1 - smooth((inDock - 0.86) / 0.14);
  ctx.translate(from.x + (to.x - from.x) * inDock, from.y + (to.y - from.y) * inDock);
  ctx.scale(scale, scale);
  ctx.translate(-from.x, -from.y);
}
