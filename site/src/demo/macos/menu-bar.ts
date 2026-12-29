import { drawBox, drawDisc, drawText, measureText, type Ctx } from "./canvas";
import { SCREEN } from "./size";
import { translate, type Phrase } from "../translations";

export const MENU_BAR_HEIGHT = 34;

const MIDDLE = MENU_BAR_HEIGHT / 2;
const WHITE = "rgba(255,255,255,0.96)";
const MENUS: Phrase[] = ["File", "Edit", "View", "Window", "Help"];
const MENU_GAP = 22;

/** The menu bar, with `appName` as the app in front. */
export function drawMenuBar(ctx: Ctx, appName: Phrase) {
  drawAppleMenu(ctx, 30);
  let x = 54;
  for (const [i, title] of [appName, ...MENUS].map(translate).entries()) {
    const style = { size: 14, color: WHITE, weight: i === 0 ? 700 : 500 };
    drawText(ctx, title, x, MIDDLE, style);
    x += measureText(ctx, title, style) + MENU_GAP;
  }

  // The status items, by how far they are from the right edge.
  const { width } = SCREEN;
  const clock = { size: 14, color: WHITE, weight: 500, align: "right" } as const;
  drawText(ctx, translate("Mon Jun 9  9:41 AM"), width - 22, MIDDLE, clock);
  drawControlCentre(ctx, width - 178);
  drawWifi(ctx, width - 211);
  drawBattery(ctx, width - 260);
  drawGesturesIcon(ctx, width - 292);
}

/** The character Apple's fonts carry for it, or a dot where they are missing. */
function drawAppleMenu(ctx: Ctx, x: number) {
  const hasAppleFonts = /Mac|iPhone|iPad/.test(navigator.userAgent);
  if (hasAppleFonts) {
    drawText(ctx, "\uf8ff", x, MIDDLE - 0.5, { size: 17, color: WHITE, align: "center" });
  } else drawDisc(ctx, x, MIDDLE - 0.5, 6.5, WHITE);
}

function drawControlCentre(ctx: Ctx, x: number) {
  const toggle = { x: x - 8, width: 16, height: 5.5 };
  const upper = { ...toggle, y: MIDDLE - 6.5 };
  const lower = { ...toggle, y: MIDDLE + 1.5 };
  drawBox(ctx, upper, { radius: 2.75, stroke: WHITE, lineWidth: 1.3 });
  drawDisc(ctx, x - 4.5, MIDDLE - 3.75, 1.8, WHITE);
  drawBox(ctx, lower, { radius: 2.75, fill: WHITE });
}

function drawWifi(ctx: Ctx, x: number) {
  const y = MIDDLE + 5.5;
  const [from, to] = [-Math.PI * 0.76, -Math.PI * 0.24];
  ctx.strokeStyle = ctx.fillStyle = WHITE;
  ctx.lineCap = "butt";
  ctx.lineWidth = 2.4;
  for (const radius of [11, 7]) {
    ctx.beginPath();
    ctx.arc(x, y, radius, from, to);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(x, y + 1);
  ctx.arc(x, y + 1, 4.4, from, to);
  ctx.fill();
}

function drawBattery(ctx: Ctx, x: number) {
  const cell = { x, y: MIDDLE - 6, width: 24, height: 12 };
  const terminal = { x: x + 25, y: MIDDLE - 2.2, width: 2, height: 4.4 };
  drawBox(ctx, cell, { radius: 3.8, fill: WHITE });
  drawBox(ctx, terminal, { radius: 1, fill: WHITE });
}

/** Our own app's icon: three fingertips on a trackpad. */
function drawGesturesIcon(ctx: Ctx, x: number) {
  const trackpad = { x: x - 9.5, y: MIDDLE - 7.5, width: 19, height: 15 };
  drawBox(ctx, trackpad, { radius: 3.2, stroke: "rgba(255,255,255,0.55)", lineWidth: 1.2 });
  drawDisc(ctx, x - 4.7, MIDDLE + 0.9, 2.1, WHITE);
  drawDisc(ctx, x, MIDDLE - 1.3, 2.1, WHITE);
  drawDisc(ctx, x + 4.7, MIDDLE + 0.9, 2.1, WHITE);
}
