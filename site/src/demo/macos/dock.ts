import type { Rect } from "../helpers/rect";
import { drawAppIcon, type AppIconName } from "./app-icons";
import { drawBox, drawDisc, type Ctx } from "./canvas";
import { SCREEN } from "./size";

/** The apps that are always in it. */
const KEPT: AppIconName[] = [
  "files",
  "browser",
  "mail",
  "chat",
  "calendar",
  "photos",
  "notes",
  "music",
  "numbers",
  "modeller",
  "terminal",
  "shortcuts",
];
const ICON_SIZE = 50;
const GAP = 10;
const PADDING = 9;
const HEIGHT = ICON_SIZE + 2 * PADDING;
/** From the Dock to the foot of the screen. */
const MARGIN = 8;

export const DOCK_TOP = SCREEN.height - HEIGHT - MARGIN;

/** The Dock with `count` icons in it. */
function frameFor(count: number): Rect {
  const width = count * (ICON_SIZE + GAP) - GAP + 2 * PADDING;
  return { x: (SCREEN.width - width) / 2, y: DOCK_TOP, width, height: HEIGHT };
}

const iconPlace = (dock: Rect, position: number): Rect => ({
  x: dock.x + PADDING + position * (ICON_SIZE + GAP),
  y: dock.y + PADDING,
  width: ICON_SIZE,
  height: ICON_SIZE,
});

/** Where the icon of an app that is always in the Dock is. */
export const placeInDock = (app: AppIconName): Rect =>
  iconPlace(frameFor(KEPT.length), KEPT.indexOf(app));

/** The Dock, with a dot under each app that is `running`. One that is not kept in it is at its end
 * while it runs. */
export function drawDock(ctx: Ctx, running: AppIconName[]) {
  const apps = [...KEPT, ...running.filter((app) => !KEPT.includes(app))];
  const dock = frameFor(apps.length);
  drawBox(ctx, dock, {
    radius: 22,
    fill: "rgba(255,255,255,0.34)",
    stroke: "rgba(255,255,255,0.5)",
  });
  apps.forEach((app, i) => {
    const { x, y } = iconPlace(dock, i);
    drawAppIcon(ctx, app, x, y, ICON_SIZE);
    if (running.includes(app)) {
      drawDisc(ctx, x + ICON_SIZE / 2, dock.y + HEIGHT - 4.5, 2, "rgba(20,20,24,0.75)");
    }
  });
}
