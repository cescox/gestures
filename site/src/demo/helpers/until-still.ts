/** How long without a scroll means that the reader has stopped, in milliseconds. */
const PAUSE = 200;

/** Waits until the reader is not scrolling. */
export function untilStill(): Promise<void> {
  return new Promise((resolve) => {
    const stop = () => {
      removeEventListener("scroll", waitAgain);
      resolve();
    };
    let timer = setTimeout(stop, PAUSE);
    const waitAgain = () => {
      clearTimeout(timer);
      timer = setTimeout(stop, PAUSE);
    };
    addEventListener("scroll", waitAgain, { passive: true });
  });
}
