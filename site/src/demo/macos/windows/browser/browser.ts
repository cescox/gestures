import { centerOf, type Rect } from "../../../helpers/rect";
import { clipped, drawBox, drawText, HAIRLINE, INK, SECONDARY_INK, type Ctx } from "../../canvas";
import type { Tab } from "../../desktop";
import { drawLineIcon } from "../../line-icons";
import { drawToolbarButtons, drawToolbarCapsule, TOOLBAR_MIDDLE, type WindowKind } from "../window";
import { webPages } from "./web-pages";
import { translate } from "../../../translations";

const TOOLBAR_HEIGHT = 2 * TOOLBAR_MIDDLE;
const TAB_ROW_HEIGHT = 40;
const TAB = { height: 30, radius: 15, margin: 3, minWidth: 12 };

/** The part of a browser's window at `place` that shows the page. */
export function pageArea(place: Rect, hasTabRow: boolean): Rect {
  const chrome = TOOLBAR_HEIGHT + (hasTabRow ? TAB_ROW_HEIGHT : 0);
  return { ...place, y: place.y + chrome, height: place.height - chrome };
}

export const browser: WindowKind = {
  appName: "Safari",
  drawContent: (ctx, place, { tabs = [{ page: "radio" }], pointer }) => {
    const shown = tabs.find(({ opened = 1 }) => opened > 0.5) ?? tabs[0];
    const { address, height, draw } = webPages[shown.page];
    const hasTabRow = tabs.length > 1;
    const area = pageArea(place, hasTabRow);
    draw(ctx, { ...area, y: area.y - (shown.scrolled ?? 0), height }, pointer);
    ctx.fillStyle = "#f4f4f6";
    ctx.fillRect(place.x, place.y, place.width, area.y - place.y);
    ctx.fillStyle = HAIRLINE;
    ctx.fillRect(place.x, area.y - 0.5, place.width, 0.8);
    drawToolbar(ctx, place, address);
    if (hasTabRow) drawTabRow(ctx, place, tabs, shown);
  },
};

function drawToolbar(ctx: Ctx, place: Rect, address: string) {
  drawToolbarButtons(ctx, place, ["sidebar"], { left: 100 });
  drawToolbarButtons(ctx, place, ["back", "forward"], { left: 148, disabled: ["forward"] });
  drawToolbarButtons(ctx, place, ["share", "plus", "tabs"]);

  // Clear of the buttons in a narrow window.
  const width = Math.min(420, place.width * 0.42, place.width - 460);
  const middle = centerOf(place).x;
  const left = middle - width / 2;
  const y = place.y + TOOLBAR_MIDDLE;
  drawToolbarCapsule(ctx, place, left, width);
  drawText(ctx, address, middle, y, { size: 14, align: "center" });
  drawLineIcon(ctx, "reload", left + width - 20, y, { size: 15, color: SECONDARY_INK });
}

function drawTabRow(ctx: Ctx, place: Rect, tabs: Tab[], shown: Tab) {
  const share = (place.width - 24) / tabs.reduce((sum, { opened = 1 }) => sum + opened, 0);
  let x = place.x + 12;
  for (const tab of tabs) {
    const { page, opened = 1 } = tab;
    const box = {
      x: x + TAB.margin,
      y: place.y + TOOLBAR_HEIGHT,
      width: share * opened - 2 * TAB.margin,
      height: TAB.height,
    };
    x += share * opened;
    if (box.width < TAB.minWidth) continue;
    ctx.save();
    ctx.globalAlpha *= opened;
    drawTab(ctx, box, translate(webPages[page].title), tab === shown);
    ctx.restore();
  }
}

function drawTab(ctx: Ctx, tab: Rect, title: string, isShown: boolean) {
  const look = isShown
    ? { fill: "#fff", shadow: { blur: 5, offsetY: 1, opacity: 0.12 } }
    : { fill: "rgba(0,0,0,0.045)" };
  drawBox(ctx, tab, { radius: TAB.radius, ...look });
  clipped(ctx, tab, TAB.radius, () => {
    drawText(ctx, title, centerOf(tab).x, tab.y + 15.5, {
      color: isShown ? INK : SECONDARY_INK,
      weight: isShown ? 500 : 400,
      align: "center",
    });
    if (isShown) {
      const style = { size: 12, color: SECONDARY_INK, lineWidth: 2.4 };
      drawLineIcon(ctx, "close", tab.x + 17, tab.y + 15, style);
    }
  });
}
