import type { Movement } from "./hand/movement";
import { smooth } from "./helpers/progress";
import type { Point } from "./helpers/rect";
import type { Action, HeldAction } from "./macos/actions/action";
import type { Desktop } from "./macos/desktop";
import { typeCharacter } from "./macos/keyboard";
import { passTime } from "./macos/time";
import { click, CLICK_DURATION, movePointer, scroll } from "./macos/trackpad";

/** What a story needs to know of a movement: what the hand does, but not how it looks. */
export type HandWork = Pick<
  Movement,
  | "duration"
  | "recognisedAt"
  | "gestureAgeAt"
  | "clickedAt"
  | "typed"
  | "pointedAt"
  | "scrolledAt"
  | "draggedAt"
>;

/** Something that happens at one time of a round, in seconds. */
type Event = { at: number; action: Action };

/** A gesture is over this long after the fingers lift, or this long before the next one is
 * recognised, in seconds: before the first tap of a row lands, or the last gesture would come
 * back. */
const AFTER_LIFTING = 2;
const BEFORE_NEXT = 0.8;
/** The hand is still busy with a gesture for this long after the fingers lift, in seconds. */
const LIFTING = 0.3;
/** What a key does is done at once. */
const KEY_DURATION = 0.01;
/** How long the end of a round takes to give way to the start of the next, in seconds. */
const STARTING_OVER = 0.5;

/** A desktop that gives way to another, and how much of it still shows, from 1 to 0. */
export type Leaving = { desktop: Desktop; shown: number };

type StoryOptions = {
  opening: Desktop;
  hand: HandWork;
  /** One for each gesture of the hand, in order. */
  actions: Action[];
  /** How long each round stays at its end, in seconds. */
  pause?: number;
};

/** What a hand does, and how macOS answers, round after round. What it shows depends on nothing but
 * the time, so any moment can be drawn on its own. */
export class Story {
  /** How long a round is, in seconds. */
  readonly duration: number;
  private readonly hand: HandWork;
  /** What the gestures, the clicks and the keys set off, in order. */
  private readonly events: Event[];
  private readonly opening: Desktop;
  /** What every round leaves, once it has been asked for. */
  private end?: Desktop;

  constructor({ opening, hand, actions, pause = 0 }: StoryOptions) {
    if (actions.length !== hand.recognisedAt.length) {
      throw new Error(`${hand.recognisedAt.length} gestures, but ${actions.length} actions`);
    }
    this.duration = hand.duration + pause;
    this.hand = hand;
    this.events = [
      ...hand.recognisedAt.map((at, i) => ({ at, action: actions[i] })),
      ...hand.clickedAt.map((at) => ({ at, action: { duration: CLICK_DURATION, change: click } })),
      ...hand.typed.map(({ at }) => ({
        at,
        action: { duration: KEY_DURATION, change: typeCharacter },
      })),
    ].sort((a, b) => a.at - b.at);
    this.opening = opening;
  }

  /** How far into its movement the hand is at `time`, or past its end while it pauses. */
  handTimeAt(time: number): number {
    return time % this.duration;
  }

  /** Which gesture is the last the hand has made at `time`, from the first, or -1 before any. */
  lastGestureAt(time: number): number {
    const handTime = this.handTimeAt(time);
    return this.hand.recognisedAt.findLastIndex((at) => at <= handTime);
  }

  /** The same, but -1 again once it is over, and what it set off too. */
  gestureAt(time: number): number {
    const { hand, duration } = this;
    const handTime = this.handTimeAt(time);
    const gesture = this.lastGestureAt(time);
    if (gesture < 0) return -1;
    const next = hand.recognisedAt[gesture + 1] ?? duration;
    const isLongAgo = hand.gestureAgeAt(handTime) > AFTER_LIFTING && !this.isActingAt(handTime);
    return handTime >= next - BEFORE_NEXT || isLongAgo ? -1 : gesture;
  }

  /** Whether the hand is making a gesture at `time`, or something it has set off is on its way. */
  isBusyAt(time: number): boolean {
    const handTime = this.handTimeAt(time);
    return this.hand.gestureAgeAt(handTime) < LIFTING || this.isActingAt(handTime);
  }

  /** Whether something the hand has set off is on its way. */
  private isActingAt(handTime: number): boolean {
    return this.events.some(({ at, action }) => {
      const since = handTime - at;
      return "change" in action && since > 0 && since < action.duration;
    });
  }

  desktopAt(time: number): Desktop {
    return this.play(this.handTimeAt(time));
  }

  /** What the round before has left, while a new one starts over. */
  leavingAt(time: number): Leaving | undefined {
    const started = this.handTimeAt(time) / STARTING_OVER;
    if (!this.roundAt(time) || started >= 1) return undefined;
    this.end ??= this.play(this.duration);
    return { desktop: this.end, shown: 1 - smooth(started) };
  }

  private roundAt(time: number): number {
    // Not `floor(time / duration)`, which can disagree with the hand's time where two rounds meet.
    return Math.round((time - this.handTimeAt(time)) / this.duration);
  }

  /** The desktop `time` into a round: every event before then, in order, and between one and the
   * next what the fingers do, and what goes on by itself. */
  private play(time: number): Desktop {
    const { hand } = this;
    let desktop = this.opening;
    let reached = 0;
    let held: HeldAction | undefined;
    const goOnUntil = (moment: number) => {
      const pointed = between(hand.pointedAt(reached), hand.pointedAt(moment));
      const dragged = between(hand.draggedAt(reached), hand.draggedAt(moment));
      desktop = passTime(desktop, reached, moment);
      desktop = scroll(desktop, hand.scrolledAt(moment) - hand.scrolledAt(reached));
      desktop = movePointer(desktop, pointed);
      if (held) desktop = held.follow(desktop, dragged);
      reached = moment;
    };
    for (const { at, action } of this.events) {
      if (time <= at) break;
      goOnUntil(at);
      if ("follow" in action) held = action;
      else desktop = action.change(desktop, Math.min(1, (time - at) / action.duration));
    }
    goOnUntil(time);
    return desktop;
  }
}

const between = (from: Point, to: Point): Point => ({ x: to.x - from.x, y: to.y - from.y });
