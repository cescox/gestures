import { smooth } from "../../helpers/progress";
import { changeFront } from "../desktop";
import type { TimedAction } from "./action";

/** Leaves a window's last tab open, and remembers the one it closes. */
export const closeTab: TimedAction = {
  duration: 0.35,
  change: (desktop, progress) =>
    changeFront(desktop, (front) => {
      const [closing, ...others] = front.tabs ?? [];
      if (!others.length) return front;
      if (progress === 1) return { ...front, tabs: others, closedTab: closing };
      return { ...front, tabs: [{ ...closing, opened: 1 - smooth(progress) }, ...others] };
    }),
};
