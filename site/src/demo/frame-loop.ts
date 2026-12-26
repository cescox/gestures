/** Draws frame after frame while there is something new to see, and somebody can see it. */
export class FrameLoop {
  private isVisible = false;
  private frame = 0;
  private lastFrameAt = 0;

  /** `drawFrame` gets the seconds since the frame before, and says whether another is to follow. */
  constructor(private readonly drawFrame: (elapsed: number) => boolean) {}

  /** Asks for a frame, if none is on its way. */
  wake() {
    if (this.frame || !this.isVisible) return;
    this.frame = requestAnimationFrame(this.tick);
  }

  setVisible(isVisible: boolean) {
    this.isVisible = isVisible;
    if (isVisible) this.wake();
    else this.rest();
  }

  private readonly tick = (now: number) => {
    const elapsed = this.lastFrameAt ? (now - this.lastFrameAt) / 1000 : 0;
    this.lastFrameAt = now;
    this.frame = 0;
    if (this.drawFrame(elapsed)) this.wake();
    else this.rest();
  };

  private rest() {
    cancelAnimationFrame(this.frame);
    this.frame = this.lastFrameAt = 0;
  }
}
