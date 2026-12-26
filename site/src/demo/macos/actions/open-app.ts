import { glide } from "../../helpers/progress";
import type { App } from "../desktop";
import type { TimedAction } from "./action";

/** Brings an app to the front: at once if its window is open, or else out of the Dock. */
export const openApp = (app: App): TimedAction => ({
  duration: 0.6,
  change: (desktop, progress) => {
    const opened = desktop.windows.find((each) => each.app === app) ?? { app };
    const others = desktop.windows.filter((each) => each !== opened);
    const isOpen = desktop.windows.includes(opened) && !opened.inDock;
    const front = isOpen ? opened : { ...opened, inDock: 1 - glide(progress) };
    return { ...desktop, windows: [...others, front] };
  },
});
