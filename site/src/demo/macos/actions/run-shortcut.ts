import { glide } from "../../helpers/progress";
import { changeFront } from "../desktop";
import { RUN_SHORTCUT } from "../windows/shortcuts";
import type { TimedAction } from "./action";

const DURATION = 2;
/** When it says it has finished, in seconds. */
const BANNER = { start: 0.9, duration: 0.35 };

/** One of the person's own Shortcuts, run where they can see it work. */
export const runShortcut: TimedAction = {
  duration: DURATION,
  change: (desktop, progress) => ({
    ...changeFront(desktop, (front) => ({
      ...front,
      shortcutRun: progress < 1 ? progress : undefined,
    })),
    banner: {
      title: RUN_SHORTCUT,
      message: "24 photos, ready to send",
      shown: glide((progress * DURATION - BANNER.start) / BANNER.duration),
    },
  }),
};
