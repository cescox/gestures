import { glide } from "../../helpers/progress";
import { mixRects, type Rect } from "../../helpers/rect";
import { changeFront, placeOf } from "../desktop";
import { DOCK_TOP } from "../dock";
import { MENU_BAR_HEIGHT } from "../menu-bar";
import { SCREEN } from "../size";
import type { TimedAction } from "./action";

/** What macOS leaves round a window that fills the screen. */
const MARGIN = 8;

const filled: Rect = {
  x: MARGIN,
  y: MENU_BAR_HEIGHT + MARGIN,
  width: SCREEN.width - 2 * MARGIN,
  height: DOCK_TOP - MENU_BAR_HEIGHT - 2 * MARGIN,
};

/** The front window grows to fill the screen, between the menu bar and the Dock. */
export const fill: TimedAction = {
  duration: 0.45,
  change: (desktop, progress) =>
    changeFront(desktop, (front) => ({
      ...front,
      place: mixRects(placeOf(front), filled, glide(progress)),
    })),
};
