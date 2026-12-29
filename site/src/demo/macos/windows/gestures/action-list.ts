import { centerOf, contains, type Point, type Rect } from "../../../helpers/rect";
import { drawBox, drawText, INK, SECONDARY_INK, type Ctx } from "../../canvas";
import { ACCENT, drawKeycap, hasKeycap } from "./controls";
import { listParts, sheetParts } from "./layout";
import { translate } from "../../../translations";

/** Every action there is to choose, opened from the sheet of the window at `place`. */
export function drawActionList(ctx: Ctx, place: Rect, pointer?: Point) {
  const { frame, headings, lines } = listParts(sheetParts(place).picker);
  drawBox(ctx, frame, {
    radius: 13,
    fill: "rgba(247,247,248,0.98)",
    shadow: { blur: 26, offsetY: 9, opacity: 0.24 },
    stroke: "rgba(0,0,0,0.14)",
    lineWidth: 0.5,
  });
  for (const { title, y } of headings) {
    drawText(ctx, translate(title), frame.x + 16, y, {
      size: 11,
      color: SECONDARY_INK,
      weight: 600,
    });
  }
  for (const { action, box } of lines) {
    const isHovered = Boolean(pointer && contains(box, pointer));
    const color = isHovered ? "#fff" : INK;
    const { y } = centerOf(box);
    if (isHovered) drawBox(ctx, box, { radius: 6, fill: ACCENT });
    drawText(ctx, translate(action.name), box.x + 11, y, { color });
    if (!hasKeycap(action)) continue;
    const fill = isHovered ? "rgba(0,0,0,0.15)" : undefined;
    drawKeycap(ctx, action, box.x + box.width - 9, y, { color, fill });
  }
}
