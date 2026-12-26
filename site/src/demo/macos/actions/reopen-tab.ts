import { smooth } from "../../helpers/progress";
import { changeFront } from "../desktop";
import type { TimedAction } from "./action";

/** Brings back the tab a window closed last, as it was. Nothing, if it has closed none. */
export const reopenTab: TimedAction = {
  duration: 0.35,
  change: (desktop, progress) =>
    changeFront(desktop, ({ closedTab, ...front }) =>
      closedTab
        ? { ...front, tabs: [{ ...closedTab, opened: smooth(progress) }, ...(front.tabs ?? [])] }
        : front,
    ),
};
