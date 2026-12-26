import { changeFront } from "../desktop";
import { movePointer } from "../trackpad";
import { FIRST_ORBIT, turnModel } from "../windows/modeller/orbit";
import type { HeldAction } from "./action";

/** How far a model turns for each centimetre of glass, in radians. */
const TURN = 0.57;
const TILT = 0.3;

/** A mouse's middle button, held down while the pointer moves: 3D apps turn the model with it. */
export const middleDrag: HeldAction = {
  follow: (desktop, by) =>
    changeFront(movePointer(desktop, by), (front) => {
      if (front.app !== "modeller") return front;
      return { ...front, orbit: turnModel(front.orbit ?? FIRST_ORBIT, by.x * TURN, by.y * TILT) };
    }),
};
