import type { Rect } from "../../../helpers/rect";
import { clipped, drawnOnce, type Ctx } from "../../canvas";
import { drawArchingBridge, drawHangingBridge, drawLeaningBridge } from "./bridges";
import { drawHills } from "./hills";
import { drawLoaf } from "./loaf";
import { PHOTOGRAPH } from "./size";

const photograph = (draw: (ctx: Ctx) => void) =>
  drawnOnce(PHOTOGRAPH.width, PHOTOGRAPH.height, draw);

/** The photographs in the windows, all drawn: hills in six lights, a loaf, and three bridges. */
const photographs = {
  ridge: photograph((ctx) => drawHills(ctx, "ridge")),
  valley: photograph((ctx) => drawHills(ctx, "valley")),
  dusk: photograph((ctx) => drawHills(ctx, "dusk")),
  meadow: photograph((ctx) => drawHills(ctx, "meadow")),
  coast: photograph((ctx) => drawHills(ctx, "coast")),
  dawn: photograph((ctx) => drawHills(ctx, "dawn")),
  loaf: photograph(drawLoaf),
  "hanging-bridge": photograph(drawHangingBridge),
  "arching-bridge": photograph(drawArchingBridge),
  "leaning-bridge": photograph(drawLeaningBridge),
};

export type Photograph = keyof typeof photographs;

/** Draws a photograph cropped to fill `place`. */
export function drawPhotograph(
  ctx: Ctx,
  name: Photograph,
  place: Rect,
  radius: number | number[] = 0,
) {
  const picture = photographs[name]();
  const scale = Math.max(place.width / picture.width, place.height / picture.height);
  const width = place.width / scale;
  const height = place.height / scale;
  const left = (picture.width - width) / 2;
  const top = (picture.height - height) / 2;
  clipped(ctx, place, radius, () =>
    ctx.drawImage(picture, left, top, width, height, place.x, place.y, place.width, place.height),
  );
}
