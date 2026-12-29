import { centerOf, type Rect } from "../../../helpers/rect";
import { drawBox, drawText, INK, scaleRound, SECONDARY_INK, type Ctx } from "../../canvas";
import { WINDOW_RADIUS } from "../window";
import { ACCENT, drawKeycap, drawPickerArrows, hasKeycap } from "./controls";
import { drawDemoPad } from "./demo-pad";
import { padOnSheet, sheetParts } from "./layout";
import { SHOWN_PAGE, type Sheet } from "./state";
import { translate, type Phrase } from "../../../translations";

/** The sheet a row opens over the window at `place`: the gesture, performed for this many
 * `seconds`, and what it does. */
export function drawSheet(ctx: Ctx, place: Rect, { row, opened, action }: Sheet, seconds: number) {
  const { frame, form, picker, cancel, done } = sheetParts(place);
  const middle = centerOf(frame);
  ctx.save();
  ctx.globalAlpha *= opened;
  drawBox(ctx, place, { radius: WINDOW_RADIUS, fill: "rgba(0,0,0,0.1)" });
  scaleRound(ctx, middle, 0.95 + 0.05 * opened);

  drawBox(ctx, frame, {
    radius: 22,
    fill: "#fff",
    shadow: { blur: 36, offsetY: 12, opacity: 0.25 },
    stroke: "rgba(0,0,0,0.12)",
    lineWidth: 0.5,
  });

  const pad = padOnSheet(place);
  const title = { x: pad.x + pad.width + 16, y: centerOf(pad).y };
  drawDemoPad(ctx, pad, seconds, row);
  drawText(ctx, translate(row), title.x, title.y - 10, { size: 15, weight: 600 });
  drawText(ctx, translate(SHOWN_PAGE), title.x, title.y + 10, { color: SECONDARY_INK });

  drawBox(ctx, form, { radius: 10, fill: "#f7f7f7" });
  const formMiddle = centerOf(form).y;
  drawText(ctx, translate("Action"), form.x + 12, formMiddle);
  const right = picker.x + picker.width;
  drawPickerArrows(ctx, { x: right - 14, y: formMiddle });
  let nameEnd = right - 32;
  if (action && hasKeycap(action)) nameEnd = drawKeycap(ctx, action, nameEnd, formMiddle) - 7;
  drawText(ctx, translate(action?.name ?? "Choose…"), nameEnd, formMiddle, { align: "right" });
  const caption = action?.keys
    ? translate("Presses %@.").replace("%@", action.keys)
    : translate("Choose what happens when you make this gesture.");
  const captionStyle = { size: 12, color: SECONDARY_INK };
  drawText(ctx, caption, form.x + 12, form.y + form.height + 18, captionStyle);

  drawBox(ctx, { ...frame, y: cancel.y - 16, height: 1 }, { fill: "#e5e5e5" });
  drawButton(ctx, "Cancel", cancel, "rgba(0,0,0,0.06)", INK);
  // Greyed until something is chosen.
  drawButton(ctx, "Done", done, action ? ACCENT : "#e9e9ec", action ? "#fff" : "#b4b4b9");
  ctx.restore();
}

function drawButton(ctx: Ctx, title: Phrase, box: Rect, fill: string, color: string) {
  const { x, y } = centerOf(box);
  drawBox(ctx, box, { radius: box.height / 2, fill });
  drawText(ctx, translate(title), x, y, { color, weight: 500, align: "center" });
}
