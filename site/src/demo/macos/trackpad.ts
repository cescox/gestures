import type { Point } from "../helpers/rect";
import { changeTabs, placeOf, windowUnderPointer, type Desktop } from "./desktop";
import { pageArea } from "./windows/browser/browser";
import { webPages } from "./windows/browser/web-pages";
import { clickGesturesApp } from "./windows/gestures/click";

// What macOS does by itself with fingers on the trackpad: one moves the pointer and
// clicks, two scroll.

/** The points the pointer crosses for each centimetre of glass. */
const POINTER_SPEED = 182;
/** The points a page scrolls for each centimetre of glass. */
const SCROLL_SPEED = 170;

/** Takes the pointer `by` centimetres of glass from where it is. */
export function movePointer(desktop: Desktop, by: Point): Desktop {
  const { pointer } = desktop;
  if (!pointer) return desktop;
  const moved = { x: pointer.x + by.x * POINTER_SPEED, y: pointer.y + by.y * POINTER_SPEED };
  return { ...desktop, pointer: moved };
}

/** Takes the page being read `by` centimetres of glass towards the person, as far as it goes. */
export function scroll(desktop: Desktop, by: number): Desktop {
  if (!by) return desktop;
  return changeTabs(desktop, ([read, ...others], front) => {
    const { height } = pageArea(placeOf(front), others.length > 0);
    const furthest = Math.max(0, webPages[read.page].height - height);
    const scrolled = (read.scrolled ?? 0) - by * SCROLL_SPEED;
    return [{ ...read, scrolled: Math.min(furthest, Math.max(0, scrolled)) }, ...others];
  });
}

/** How long what a click sets off takes, in seconds. */
export const CLICK_DURATION = 0.25;

/** The desktop once `progress`, from 0 to 1, of what a click sets off is done: it brings the window
 * under it to the front. Our own app has more to click. */
export function click(desktop: Desktop, progress: number): Desktop {
  const { windows } = desktop;
  const inOurApp = clickGesturesApp(desktop, progress);
  if (inOurApp) return inOurApp;

  const clicked = windowUnderPointer(desktop);
  if (!clicked) return desktop;
  return { ...desktop, windows: [...windows.filter((each) => each !== clicked), clicked] };
}
