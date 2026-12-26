/** The longest step between two frames, in seconds: after a hidden tab or a late frame, the film
 * goes on from where it was instead of skipping. */
const LONGEST_STEP = 0.1;

/** The clock of a demo. */
export class Player {
  private now = 0;
  private isOn = false;

  /** `onChange` is told each time it starts or stops, and each time `seek` moves the film. */
  constructor(private readonly onChange: (isPlaying: boolean) => void) {
    onChange(false);
  }

  /** In seconds. */
  get time(): number {
    return this.now;
  }

  get isPlaying(): boolean {
    return this.isOn;
  }

  play() {
    this.turn(true);
  }

  pause() {
    this.turn(false);
  }

  /** Goes on from `time`, for another film. */
  goOnFrom(time: number) {
    this.now = time;
  }

  /** Stops at `time`. The page never does; it is for looking at one moment. */
  seek(time: number) {
    this.now = time;
    this.turn(false);
  }

  /** Goes on by the seconds that have passed. */
  advance(elapsed: number) {
    if (this.isOn) this.now += Math.min(LONGEST_STEP, elapsed);
  }

  private turn(isOn: boolean) {
    this.isOn = isOn;
    this.onChange(isOn);
  }
}
