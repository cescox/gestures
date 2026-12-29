import { drawAppIcon } from "./app-icons";
import { drawBox, drawText, SECONDARY_INK, SOFT_INK, type Ctx } from "./canvas";
import type { Banner } from "./desktop";
import { MENU_BAR_HEIGHT } from "./menu-bar";
import { shownOf } from "./passing";
import { SCREEN } from "./size";
import { translate } from "../translations";

const WIDTH = 344;
const PLACE = { x: SCREEN.width - 16 - WIDTH, y: MENU_BAR_HEIGHT + 12, width: WIDTH, height: 72 };
/** How far to the right it starts from: just out of the screen. */
const TRAVEL = PLACE.width + 20;

/** A notification from Shortcuts. It comes in from the edge of the screen, and goes back. */
export function drawBanner(ctx: Ctx, banner: Banner) {
  const { title, message } = banner;
  const shown = shownOf(banner);
  if (shown <= 0) return;
  const { y, width } = PLACE;
  const x = PLACE.x + TRAVEL * (1 - shown);
  ctx.save();
  ctx.globalAlpha = Math.min(1, shown * 1.4);
  const shadow = { blur: 26, offsetY: 8, opacity: 0.24 };
  drawBox(ctx, { ...PLACE, x }, { radius: 22, fill: "rgba(250,250,252,0.94)", shadow });
  drawAppIcon(ctx, "shortcuts", x + 14, y + 15, 42);
  drawText(ctx, translate(title), x + 70, y + 26, { size: 14, weight: 600 });
  drawText(ctx, translate(message), x + 70, y + 46, { size: 14, color: SOFT_INK });
  drawText(ctx, translate("now"), x + width - 16, y + 26, {
    size: 12,
    color: SECONDARY_INK,
    align: "right",
  });
  ctx.restore();
}
