import { smooth } from "../../helpers/progress";
import type { AppWindow } from "../desktop";
import type { WebPageName } from "../windows/browser/web-pages";
import type { TimedAction } from "./action";
import { openApp } from "./open-app";

const openBrowser = openApp("browser");

/** Opens a page in a tab of its own, in front, and brings the browser with it. */
export const openWebsite = (page: WebPageName): TimedAction => ({
  duration: openBrowser.duration,
  change: (desktop, progress) => {
    const { windows, ...rest } = openBrowser.change(desktop, progress);
    const browser: AppWindow = windows.at(-1)!;
    const tabs = [{ page, opened: smooth(progress) }, ...(browser.tabs ?? [])];
    return { ...rest, windows: [...windows.slice(0, -1), { ...browser, tabs }] };
  },
});
