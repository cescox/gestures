import { centerOf, type Point, type Rect } from "../../../helpers/rect";
import { drawBox, drawDisc, drawRing, drawText, INK, SECONDARY_INK, type Ctx } from "../../canvas";
import { drawLineIcon, type LineIcon } from "../../line-icons";
import { TOOLBAR_MIDDLE, type WindowKind } from "../window";
import { ACCENT, drawAction, drawChevron, drawSwitch } from "./controls";
import { drawDemoPad } from "./demo-pad";
import { CONTENT, groupBoxes, hoveredRow, padInWindow, rowBoxes, SIDEBAR_WIDTH } from "./layout";
import { drawSheet } from "./sheet";
import { SHOWN_PAGE, type GesturesApp } from "./state";
import { translate, type Phrase } from "../../../translations";

type Page = { name: Phrase; y: number; fingers?: number; icon?: LineIcon };

/** The sidebar, with this far from the window's top to the middle of each line. */
const PAGES: Page[] = [
  { name: "Three Fingers", fingers: 3, y: 68 },
  { name: SHOWN_PAGE, fingers: 4, y: 100 },
  { name: "Five Fingers", fingers: 5, y: 132 },
  { name: "Tuning", icon: "hand", y: 177 },
  { name: "General", icon: "gear", y: 209 },
];
/** The pages with a gesture that does something. */
const IN_USE: Phrase[] = ["Three Fingers", SHOWN_PAGE];

/** The app before anyone has given it anything to do. */
const EMPTY: GesturesApp = { actions: {} };

/** Our own app's window, on the page of the gestures made with four fingers. */
export const gestures: WindowKind = {
  appName: "Gestures",
  drawContent: (ctx, place, { pointer, gestures: app = EMPTY }) => {
    const { actions, idle = 0 } = app;
    const rows = rowBoxes(place);
    const hovered = hoveredRow(place, app, pointer);

    drawSidebar(ctx, place);
    const y = place.y + TOOLBAR_MIDDLE;
    drawText(ctx, translate(SHOWN_PAGE), place.x + CONTENT.x, y, {
      size: 15,
      color: "#262626",
      weight: 600,
    });
    drawText(ctx, translate("Gestures"), place.x + 637, y, {
      color: SECONDARY_INK,
      align: "right",
    });
    drawSwitch(ctx, { x: place.x + 646.5, y: y - 13.5, width: 63, height: 27 }, true);
    drawDemoPad(ctx, padInWindow(place), idle, hovered);

    for (const box of groupBoxes(place)) drawBox(ctx, box, { radius: 10, fill: "#f7f7f7" });
    for (const { row, box } of rows) {
      if (row === hovered) drawBox(ctx, box, { radius: 10, fill: "#ebebeb" });
      const middle = centerOf(box).y;
      const right = box.x + box.width;
      drawText(ctx, translate(row), box.x + 10, middle);
      if (row === "Middle Drag") {
        drawSwitch(ctx, { x: right - 47, y: middle - 7, width: 37, height: 14 }, false);
        continue;
      }
      drawChevron(ctx, { x: right - 13, y: middle });
      drawAction(ctx, actions[row] ?? { name: "Add Action" }, right - 25, middle);
    }
    drawSeparators(ctx, rows);
  },
  drawOver: (ctx, place, { gestures: { sheet, idle = 0 } = EMPTY }) => {
    if (sheet) drawSheet(ctx, place, sheet, idle);
  },
};

function drawSidebar(ctx: Ctx, { x, y, height }: Rect) {
  drawBox(ctx, { x, y, width: SIDEBAR_WIDTH, height }, { fill: "#ececec" });
  drawBox(ctx, { x: x + SIDEBAR_WIDTH - 0.5, y, width: 1, height }, { fill: "#e2e2e2" });
  for (const page of PAGES) {
    const isShown = page.name === SHOWN_PAGE;
    const middle = { x: x + 26, y: y + page.y };
    const line = { x: x + 10, y: middle.y - 16, width: 195, height: 32 };
    if (isShown) drawBox(ctx, line, { radius: 9, fill: ACCENT });
    if (page.icon) drawLineIcon(ctx, page.icon, middle.x, middle.y, { color: "#787878" });
    if (page.fingers) drawFingertips(ctx, middle, page.fingers, isShown ? "#fff" : ACCENT);
    drawText(ctx, translate(page.name), x + 45, middle.y, { color: isShown ? "#fff" : INK });
    if (IN_USE.includes(page.name)) {
      drawDisc(ctx, x + 194.5, middle.y, 3.8, isShown ? "#fff" : INK);
    }
  }
}

/** A page's icon: as many fingertips, side by side, with the thumb under the others. */
function drawFingertips(ctx: Ctx, { x, y }: Point, fingers: number, color: string) {
  const acrossCount = Math.min(fingers, 4);
  const middle = (acrossCount - 1) / 2;
  const tips = Array.from({ length: acrossCount }, (_, i) => ({
    x: (i - middle) * 4.8,
    y: Math.floor(Math.abs(i - middle)) * 2 - (fingers > 4 ? 6 : 1),
  }));
  if (fingers > 4) tips.push({ x: 0, y: 6 });
  for (const tip of tips) drawRing(ctx, x + tip.x, y + tip.y, 1.9, { color, lineWidth: 1.5 });
}

/** The lines between the rows of a group. */
function drawSeparators(ctx: Ctx, rows: { box: Rect }[]) {
  rows.forEach(({ box }, i) => {
    const above = rows[i - 1]?.box;
    if (!above || box.y - above.y - above.height > 1) return;
    const line = { x: box.x + 10, y: box.y - 0.5, width: box.width - 20, height: 1 };
    drawBox(ctx, line, { fill: "#e4e4e4" });
  });
}
