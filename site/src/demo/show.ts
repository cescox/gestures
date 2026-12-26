import type { Act } from "./act";
import { approachAt, type Approach } from "./follow-up";
import { clamp } from "./helpers/progress";
import { stepAt, type CurrentStep } from "./page/steps";
import { Player } from "./player";
import type { Scene } from "./scene";

/** How long the device takes to get most of the way to where the scroll wants it, in seconds: a
 * wheel scrolls in jumps. */
const LAG = 0.11;
const CLOSE_ENOUGH = 0.0005;

/** Our app opens once the device has grown this much, and closes again when it is this small. Two
 * different sizes, so it does not flicker between them. */
const OPENS_AT = 0.45;
const CLOSES_AT = 0.35;
/** Past this, the follow-up plays. */
const PLAYS_AT = 0.82;
/** How long the app takes to open, in seconds. */
const OPENING_TIME = 0.4;

/** What a demo shows as time goes by and the reader scrolls: its opening, then its follow-up.
 *
 * Where the device is and which words show depend on the scroll alone, so a reader who turns back
 * sees them go back the way they came. Time only moves the hands and what is on the screen. */
export class Show {
  readonly player: Player;

  private act: Act;
  /** Where the opening was left when the follow-up took over. */
  private openingTime = 0;
  /** How much of our app has opened, from 0 to 1. */
  private opened = 0;
  /** How far the device has followed the scroll. It sets off from where the still has it, for a
   * reader who has scrolled on meanwhile. */
  private followed = 0;

  constructor(
    private readonly scene: Scene,
    onPlayerChange: (isPlaying: boolean) => void,
  ) {
    this.act = scene.opening;
    this.player = new Player(onPlayerChange);
  }

  /** Where the device is on its way to the follow-up. */
  get approach(): Approach {
    return approachAt(this.followed);
  }

  /** Which gesture of the opening is being made, or -1 while there is none. */
  get gesture(): number {
    return this.isOnOpening ? this.act.story.gestureAt(this.player.time) : -1;
  }

  /** The last gesture made, even if it is over. */
  get lastGesture(): number {
    return this.act.story.lastGestureAt(this.player.time);
  }

  get step(): CurrentStep {
    const { steps, story } = this.act;
    return stepAt(steps, story.duration, story.handTimeAt(this.player.time));
  }

  /** Draws the next frame, `elapsed` seconds after the last, for a reader who has scrolled this
   * far, from 0 to 1. Says whether another is to follow. */
  goOn(elapsed: number, scrolled: number): boolean {
    this.followed = follow(this.followed, scrolled, elapsed);
    const { player } = this;
    const { grown } = this.approach;
    const isOpening = this.openApp(elapsed, grown);
    const canPlay = this.isOnOpening || grown > PLAYS_AT;
    if (canPlay) player.advance(elapsed);
    this.act.draw(player.time, grown, this.opened);
    return this.followed !== scrolled || isOpening || (canPlay && player.isPlaying);
  }

  private get isOnOpening(): boolean {
    return this.act === this.scene.opening;
  }

  /** Opens or closes our app a little more, and changes act while it is closed. Says whether there
   * is more of it to do. */
  private openApp(elapsed: number, grown: number): boolean {
    const { scene, player } = this;
    if (!scene.openFollowUp) return false;
    const isWanted = this.isOnOpening ? grown > OPENS_AT && this.canOpen() : grown > CLOSES_AT;
    if (isWanted && this.isOnOpening) {
      this.openingTime = player.time;
      this.act = scene.openFollowUp(player.time);
      player.goOnFrom(0);
    }
    const step = (isWanted ? elapsed : -elapsed) / OPENING_TIME;
    this.opened = clamp(this.opened + step);
    if (!isWanted && !this.isOnOpening && !this.opened) {
      this.act = scene.opening;
      player.goOnFrom(this.openingTime);
    }
    return this.opened !== (isWanted ? 1 : 0);
  }

  /** Not in the middle of a gesture, unless nothing is moving that could finish it. */
  private canOpen(): boolean {
    const { time, isPlaying } = this.player;
    return !isPlaying || !this.scene.opening.story.isBusyAt(time);
  }
}

/** Where something going `from` one place `to` another is after `elapsed` seconds, slower the
 * nearer it gets. */
function follow(from: number, to: number, elapsed: number): number {
  const left = (to - from) * Math.exp(-elapsed / LAG);
  return Math.abs(left) < CLOSE_ENOUGH ? to : to - left;
}
