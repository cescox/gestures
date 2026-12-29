import { contains, type Point, type Rect } from "../helpers/rect";
import type { Passing } from "./passing";
import type { WebPageName } from "./windows/browser/web-pages";
import type { GesturesApp } from "./windows/gestures/state";
import type { Orbit } from "./windows/modeller/orbit";
import type { Song } from "./windows/music/song";
import type { Phrase } from "../translations";

export type App = "browser" | "gestures" | "modeller" | "music" | "notes" | "shortcuts";

/** A window as it is at one moment. */
export type AppWindow = {
  app: App;
  /** Where it is on the screen, unless it is in its app's usual place. */
  place?: Rect;
  /** From 0 to 1, less than 1 while it opens or closes. */
  opened?: number;
  /** From 0, in its place, to 1, in the Dock. */
  inDock?: number;
  /** A browser's tabs, the one being read first. */
  tabs?: Tab[];
  /** The tab a browser closed last. */
  closedTab?: Tab;
  /** What a player has in it. */
  song?: Song;
  /** Where a 3D model is seen from, once it has been turned. */
  orbit?: Orbit;
  /** What someone is writing in a new note, and how much of it is there. */
  writing?: Writing;
  /** From 0 to 1, how far the Shortcut being run has got. */
  shortcutRun?: number;
};

export type Writing = {
  text: string;
  /** How many of its characters are there. */
  written: number;
  /** How many a key writes, where that is not one: Chinese takes several keys for each. */
  perKey?: number;
  /** From 0 to 1, how much of Dictation's microphone shows. */
  microphone?: number;
};

export type Tab = {
  page: WebPageName;
  /** How far down the page is, in points. */
  scrolled?: number;
  /** From 0 to 1, less than 1 while it opens or closes. */
  opened?: number;
};

/** What macOS shows at one moment. */
export type Desktop = {
  /** From the back to the front. */
  windows: AppWindow[];
  banner?: Banner;
  /** Our own app, for a desktop where someone opens it. */
  gestures?: GesturesApp;
  /** Where the tip of the pointer is, if there is one to see. */
  pointer?: Point;
};

/** A notification at the top right of the screen. */
export type Banner = Passing & { title: Phrase; message: Phrase };

/** Where each app's window opens. */
const USUAL_PLACES: Record<App, Rect> = {
  browser: { x: 90, y: 48, width: 1116, height: 700 },
  gestures: { x: 286, y: 60, width: 723, height: 667 },
  modeller: { x: 40, y: 72, width: 868, height: 660 },
  music: { x: 926, y: 62, width: 342, height: 544 },
  notes: { x: 72, y: 66, width: 768, height: 564 },
  shortcuts: { x: 240, y: 90, width: 816, height: 600 },
};

export const placeOf = ({ app, place }: AppWindow): Rect => place ?? USUAL_PLACES[app];

/** The window in front, if any is open. One on its way to the Dock no longer counts once it is
 * halfway there. */
export const frontWindow = ({ windows }: Desktop): AppWindow | undefined =>
  windows.findLast(({ inDock = 0 }) => inDock < 0.5);

/** The window the pointer is on, if it is on one: the only one it lights up anything in. */
export const windowUnderPointer = ({ windows, pointer }: Desktop): AppWindow | undefined =>
  pointer && windows.findLast((each) => !each.inDock && contains(placeOf(each), pointer));

/** The same desktop with its front window changed. */
export function changeFront(desktop: Desktop, change: (front: AppWindow) => AppWindow): Desktop {
  const front = frontWindow(desktop);
  return {
    ...desktop,
    windows: desktop.windows.map((each) => (each === front ? change(each) : each)),
  };
}

/** The same desktop with its front window's tabs changed, if it has any. The one being read is the
 * first. */
export const changeTabs = (
  desktop: Desktop,
  change: (tabs: [read: Tab, ...others: Tab[]], front: AppWindow) => Tab[],
): Desktop =>
  changeFront(desktop, (front) => {
    const [read, ...others] = front.tabs ?? [];
    return read ? { ...front, tabs: change([read, ...others], front) } : front;
  });

/** The same desktop with the player's song changed, wherever its window is. */
export const changeSong = (desktop: Desktop, change: (song: Song) => Song): Desktop => ({
  ...desktop,
  windows: desktop.windows.map((each) => (each.song ? { ...each, song: change(each.song) } : each)),
});
