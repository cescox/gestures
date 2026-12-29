import { smooth } from "../../helpers/progress";
import { centerOf, columnsOf, type Rect } from "../../helpers/rect";
import { drawBox, drawDisc, drawText, fitting, gradient, scaleRound, type Ctx } from "../canvas";
import { drawLineIcon, type LineIcon } from "../line-icons";
import { drawToolbarButtons, drawToolbarTitle, type WindowKind } from "./window";
import { translate, type Phrase } from "../../translations";

/** One of the person's own, as a card with a colour from corner to corner. */
type Shortcut = { name: Phrase; icon: LineIcon; colors: [string, string] };

/** The one that is run. */
export const RUN_SHORTCUT = "Resize images";

const mine: Shortcut[] = [
  { name: "Tidy my desktop", icon: "window", colors: ["#4aa8ff", "#1f6ff0"] },
  { name: "Write my day", icon: "pencil", colors: ["#ffb648", "#f58220"] },
  { name: "Save this song", icon: "note", colors: ["#c77bf2", "#8f4be0"] },
  { name: RUN_SHORTCUT, icon: "photo", colors: ["#46d08a", "#12a567"] },
  { name: "Email my week", icon: "envelope", colors: ["#ff7a88", "#ee3f5c"] },
  { name: "Read it later", icon: "list", colors: ["#54cfdc", "#1a9fb8"] },
];

const COLUMNS = 3;
const MARGIN = 18;
const GAP = 12;
const CARD_HEIGHT = 86;
const TOOLBAR_HEIGHT = 58;

/** Which part of a run is for what, all of it going from 0 to 1. */
const PRESSED_UNTIL = 0.12;
const DONE_AT = 0.45;
const LEAVES_AT = 0.9;

export const shortcuts: WindowKind = {
  appName: "Shortcuts",
  drawContent: (ctx, place, { shortcutRun }) => {
    drawToolbarTitle(ctx, place, "All Shortcuts");
    drawToolbarButtons(ctx, place, ["plus", "search"]);

    const inside = { x: place.x + MARGIN, width: place.width - 2 * MARGIN };
    const columns = columnsOf(inside, COLUMNS, GAP);
    mine.forEach((shortcut, i) => {
      const y = place.y + TOOLBAR_HEIGHT + Math.floor(i / COLUMNS) * (CARD_HEIGHT + GAP);
      const card = { ...columns[i % COLUMNS], y, height: CARD_HEIGHT };
      drawCard(ctx, card, shortcut, shortcut.name === RUN_SHORTCUT ? shortcutRun : undefined);
    });
  },
};

function drawCard(ctx: Ctx, card: Rect, { name, icon, colors }: Shortcut, run?: number) {
  const { x, y, width, height } = card;
  const fill = gradient(ctx, [x, y, x + width, y + height], colors);
  ctx.save();
  if (run !== undefined) {
    const pressed = Math.sin(Math.PI * Math.min(1, run / PRESSED_UNTIL));
    scaleRound(ctx, centerOf(card), 1 - 0.05 * pressed);
  }
  drawBox(ctx, card, { radius: 16, fill });
  drawLineIcon(ctx, icon, x + 25, y + 26, { size: 24, color: "#fff", lineWidth: 2 });
  const written = translate(name);
  const style = fitting(ctx, written, width - 30, { size: 16, color: "#fff", weight: 600 });
  drawText(ctx, written, x + 15, y + height - 20, style);
  if (run !== undefined) drawRun(ctx, x + width - 25, y + 26, run);
  ctx.restore();
}

/** How far a run has got, in the corner of its card: a ring that fills, then a check. */
function drawRun(ctx: Ctx, x: number, y: number, run: number) {
  const radius = 11;
  ctx.globalAlpha *= 1 - smooth((run - LEAVES_AT) / (1 - LEAVES_AT));
  if (run >= DONE_AT) {
    drawDisc(ctx, x, y, radius + 1.5, "#fff");
    drawLineIcon(ctx, "check", x, y, { size: 18, color: "#12a567", lineWidth: 3.4 });
    return;
  }
  const drawArc = (share: number, color: string) => {
    ctx.beginPath();
    ctx.arc(x, y, radius, -Math.PI / 2, -Math.PI / 2 + share * Math.PI * 2);
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.stroke();
  };
  drawArc(1, "rgba(255,255,255,0.35)");
  drawArc(smooth(run / DONE_AT), "#fff");
}
