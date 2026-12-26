import type { Point, Rect } from "../../../helpers/rect";
import { drawBox, SOFT_INK, type Ctx } from "../../canvas";
import { drawLineIcon, type LineIcon } from "../../line-icons";
import { drawToolbarButtons, drawToolbarTitle, type WindowKind } from "../window";
import { FIRST_ORBIT } from "./orbit";
import { ModelView } from "./view";
import { drawViewCube } from "./view-cube";

const TOOLS: LineIcon[] = ["move", "cube", "ruler", "pencil"];
const TOOL_SPACING = 44;
/** The picture's pixels for each of the window's points. */
const SHARPNESS = 1.5;

/** One for every demo. */
let view: ModelView | undefined;

/** The model, in a picture as large as the window. */
function openView({ width, height }: Rect): ModelView {
  view ??= new ModelView();
  view.setSize(Math.round(width * SHARPNESS), Math.round(height * SHARPNESS));
  return view;
}

/** A 3D app, with an apartment someone is working on. */
export const modeller: WindowKind = {
  appName: "Modeller",
  prepare: (place) => openView(place).prepare(),
  drawContent: (ctx, place, { orbit = FIRST_ORBIT }) => {
    ctx.drawImage(openView(place).draw(orbit), place.x, place.y, place.width, place.height);
    drawToolbarTitle(ctx, place, "Apartment");
    drawToolbarButtons(ctx, place, ["plus", "share"]);
    drawViewCube(ctx, { x: place.x + place.width - 66, y: place.y + 112 }, orbit);
    drawTools(ctx, { x: place.x + 18, y: place.y + 74 });
  },
};

/** The tools in a column, the first one in use. */
function drawTools(ctx: Ctx, { x, y }: Point) {
  const palette = { x, y, width: 46, height: TOOLS.length * TOOL_SPACING + 6 };
  const shadow = { blur: 12, offsetY: 2, opacity: 0.13 };
  drawBox(ctx, palette, { radius: 16, fill: "rgba(255,255,255,0.94)", shadow });
  TOOLS.forEach((tool, i) => {
    const middle = y + 3 + TOOL_SPACING * (i + 0.5);
    const color = i === 0 ? "#0a6cff" : SOFT_INK;
    drawLineIcon(ctx, tool, x + 23, middle, { size: 21, color });
  });
}
