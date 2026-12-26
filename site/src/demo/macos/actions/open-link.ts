import { smooth } from "../../helpers/progress";
import { changeTabs } from "../desktop";
import { webPages } from "../windows/browser/web-pages";
import type { TimedAction } from "./action";

/** What a middle click does to a link: it opens in a tab beside the one being read. */
export const openLink: TimedAction = {
  duration: 0.35,
  change: (desktop, progress) =>
    changeTabs(desktop, ([read, ...others]) => {
      const page = webPages[read.page].next;
      return page ? [read, { page, opened: smooth(progress) }, ...others] : [read, ...others];
    }),
};
