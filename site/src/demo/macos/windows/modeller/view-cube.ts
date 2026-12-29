import type { Point } from "../../../helpers/rect";
import { drawText, fitting, INK, type Ctx } from "../../canvas";
import type { Orbit } from "./orbit";
import { translate, type Phrase } from "../../../translations";

type Vector = [x: number, y: number, z: number];
type Face = { name: Phrase; across: Vector; up: Vector };

const HALF_SIDE = 25;

const FACES: Face[] = [
  { name: "FRONT", across: [1, 0, 0], up: [0, 1, 0] },
  { name: "RIGHT", across: [0, 0, -1], up: [0, 1, 0] },
  { name: "BACK", across: [-1, 0, 0], up: [0, 1, 0] },
  { name: "LEFT", across: [0, 0, 1], up: [0, 1, 0] },
  { name: "TOP", across: [1, 0, 0], up: [0, 0, -1] },
];

/** A cube that turns with the model and says which side is which, with its middle at `middle`. */
export function drawViewCube(ctx: Ctx, middle: Point, orbit: Orbit) {
  for (const { name, across, up } of FACES) {
    const right = seen(across, orbit);
    const top = seen(up, orbit);
    const facing = right[0] * top[1] - right[1] * top[0];
    if (facing <= 0) continue;
    ctx.save();
    const outwards = seen(cross(across, up), orbit);
    ctx.translate(middle.x + outwards[0] * HALF_SIDE, middle.y - outwards[1] * HALF_SIDE);
    // Each face is drawn flat, and the canvas leans it. Up is negative on a canvas.
    ctx.transform(right[0], -right[1], -top[0], top[1], 0, 0);
    ctx.fillStyle = `rgb(255 255 255 / ${0.55 + 0.4 * facing})`;
    ctx.strokeStyle = "rgba(60,72,90,0.45)";
    ctx.lineWidth = 1.2;
    ctx.fillRect(-HALF_SIDE, -HALF_SIDE, 2 * HALF_SIDE, 2 * HALF_SIDE);
    ctx.strokeRect(-HALF_SIDE, -HALF_SIDE, 2 * HALF_SIDE, 2 * HALF_SIDE);
    const written = translate(name);
    const style = { size: 13, weight: 600, align: "center", color: INK } as const;
    drawText(ctx, written, 0, 0, fitting(ctx, written, 2 * HALF_SIDE - 4, style));
    ctx.restore();
  }
}

const cross = (a: Vector, b: Vector): Vector => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

/** A direction as it shows on the screen: how far right, and how far up. */
function seen([x, y, z]: Vector, { around, above }: Orbit): [right: number, up: number] {
  const right = x * Math.cos(around) - z * Math.sin(around);
  const nearer = x * Math.sin(around) + z * Math.cos(around);
  return [right, y * Math.cos(above) - nearer * Math.sin(above)];
}
