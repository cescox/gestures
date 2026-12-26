import { hump, reach, switchedAt, type Switch } from "./easing.ts";
import type { Offset, PassEvent, Score, ScoreEvent, TouchEvent } from "./score.ts";
import { GRIPS, type Grip, type Side } from "./skeleton.ts";
import { TypingHand, typeText, type Stroke } from "./typing.ts";

/** The hand going from one place to another over the Mac. */
type Move = {
  at: number;
  takes: number;
  /** How far the fingertips go, and how far the wrist does. */
  fingers: Offset;
  wrist: Offset;
  /** How far it bows off a straight line, as a hand turns about its elbow. */
  bow: number;
};

/** The fingertips on their way to a height. A tap falls faster and faster. */
type Rise = { until: number; takes: number; height: number; falls: boolean };

type Press = { at: number; lasts: number; force: number };

/** Some fingers on the glass, for something that a trackpad answers to. */
export type Contact = {
  do: "tap" | "click" | "swipe" | "scroll" | "drag";
  fingers: number;
  down: number;
  up: number;
};

type Interval = { from: number; to: number };

/** How long the fingers stay when a score doesn't say, and how hard they press. */
const TOUCHES = {
  tap: { lasts: 0.13, force: 1 },
  click: { lasts: 0.17, force: 1.6 },
  swipe: { lasts: 0.5, force: 0.55 },
  scroll: { lasts: 0.42, force: 0.4 },
  drag: { lasts: 0.5, force: 0.55 },
};
/** Which fingers touch in each grip, from the index on. */
const TOUCHING = {
  one: [1, 0, 0, 0],
  three: [1, 1, 1, 0],
  four: [1, 1, 1, 1],
  keys: [1, 1, 1, 1],
};
/** Where a hand is when it is out of the picture, from its place. */
const AWAY = [8, 3.5, 38];

/** What one hand of a score does at any moment: where it goes, how high its fingers are, how hard
 * they press and what grip it is in. */
export class Plan {
  readonly seconds: number;
  readonly contacts: Contact[] = [];
  /** While one finger points. */
  readonly pointing: Interval[] = [];
  /** Every key struck, by either hand. */
  readonly strokes: Stroke[] = [];
  readonly typing?: TypingHand;

  private readonly moves: Move[] = [];
  private readonly rises: Rise[] = [];
  private readonly presses: Press[] = [];
  private readonly firstGrip: Grip;
  private readonly gripChanges: { at: number; takes: number; grip: Grip }[] = [];
  /** The whole hand lifts on its way to the keys, or from them. */
  private readonly lifts: { at: number; takes: number }[] = [];
  private readonly thumbDown: Switch[] = [];
  private readonly secondFingerDown: Switch[] = [];
  private readonly passes: PassEvent[];

  // Where the hand is as the score is read.
  private fingers: Offset = [0, 0];
  private wrist: Offset = [0, 0];
  private grip: Grip;
  private count: TouchEvent["fingers"];
  private isThumbDown = false;
  /** When it can set off. */
  private free = 0;
  /** Since when it is in the air. */
  private inAirSince?: number;

  constructor(score: Score, side: Side) {
    const events = score[side] ?? [];
    this.seconds = score.seconds;
    this.passes = events.filter(isPass);
    const acts = events.filter((event) => !isPass(event));
    const [first] = acts;
    if (first?.do !== "rest") throw new Error("A hand begins at rest.");
    this.count = first.fingers;
    this.grip = this.firstGrip = gripFor(first.fingers);

    for (const event of acts) {
      if (event.do === "type") {
        const strokes = typeText(event.text, event.at);
        this.strokes = strokes;
        this.typing = new TypingHand(strokes.filter(({ hand }) => hand === side));
        this.free = strokes.at(-1)!.at + 0.3;
      } else if (event.do === "lift") {
        this.inAirSince = event.at;
      } else {
        if (event !== first) this.goTo(event);
        this.touch(event);
      }
    }

    this.gripChanges.sort((a, b) => a.at - b.at);
    const leaving = this.passes.find((pass) => pass.do === "leave");
    if (leaving && this.isThumbDown) {
      this.thumbDown.push({ at: leaving.at - 0.15, takes: 0.3, to: 0 });
    }
    if (this.seconds < (this.inAirSince ?? 0)) throw new Error("It ends before its last gesture.");
  }

  /** Lifts the fingers, takes them where `event` begins and brings them down in its grip. Nothing,
   * if they are already there. */
  private goTo(event: TouchEvent) {
    const { at, arm } = event;
    const from = event.from ?? this.fingers;
    const far = Math.hypot(from[0] - this.fingers[0], from[1] - this.fingers[1]);
    const moves = far > 0.02;
    const grip = gripFor(event.fingers);
    const changesGrip = grip !== this.grip;
    const isSame = event.fingers === this.count;
    this.moveThumb(event);
    this.moveSecondFinger(event);
    this.count = event.fingers;

    const onGlass = this.inAirSince === undefined;
    const stays = onGlass && !moves && !changesGrip;
    if (stays && (event.do === "click" || (event.do === "trace" && isSame))) {
      if (at < this.free) throw new Error(`Still on its way at ${at} s.`);
      return;
    }

    const usesKeys = changesGrip && (grip === "keys" || this.grip === "keys");
    const headStart = usesKeys ? 1.15 : moves || changesGrip ? 0.9 : 0.36;
    const lift = this.inAirSince ?? Math.max(this.free, at - headStart);
    const gap = at - lift;
    if (gap <= 0.12) throw new Error(`No time to get there by ${at} s.`);
    this.rise(event, lift, changesGrip);
    this.inAirSince = lift;

    if (moves) {
      const start = lift + (onGlass ? 0 : Math.min(0.28, 0.2 * gap));
      const move = {
        at: start,
        takes: Math.min(0.62 + 0.045 * far, at - 0.1 - start),
        bow: far > 1.5 ? 0.3 : 0.15,
      };
      // A hand on its way to the keys or from them takes all the time there is.
      if (usesKeys) Object.assign(move, { at: lift + 0.05, takes: gap - 0.13 });
      this.move(move, from, arm === undefined ? wristFor(from) : [from[0] * arm, from[1] * arm]);
    }
    if (usesKeys) {
      this.gripChanges.push({ at: lift + 0.05, takes: gap - 0.13, grip });
      this.lifts.push({ at: lift, takes: gap - 0.02 });
    } else if (changesGrip) {
      const takes = Math.min(0.55, 0.6 * gap);
      const latest = Math.min(lift + 0.44, at - 0.35 - takes);
      this.gripChanges.push({ at: Math.max(lift + 0.08, latest), takes, grip });
    }
    this.grip = grip;
  }

  /** The fingers go up at `lift` and land for `event`. */
  private rise(event: TouchEvent, lift: number, changesGrip: boolean) {
    const gap = event.at - lift;
    const isShort = event.do === "tap" || event.do === "click";
    const rests = event.do === "rest";
    const usual = rests && gap < 0.7 ? 0.55 : changesGrip ? 1.45 : 1.25;
    const height = event.high ?? Math.min(usual * Math.min(1, gap / 0.3), 3.5 * gap);
    let fall = Math.min(0.2, 0.4 * gap);
    if (rests) fall = Math.min(gap > 1 ? 0.3 : 0.25, 0.5 * gap);
    if (isShort) {
      fall = Math.min(0.14, (gap < 0.3 ? 0.42 : 0.31) * gap) * Math.max(1, height / 1.6);
    }
    const takes = Math.min(changesGrip ? 0.33 : 0.3, 0.95 * (gap - fall));
    this.rises.push({ until: lift + takes, takes, height, falls: false });
    this.rises.push({ until: event.at, takes: fall, height: 0, falls: !rests });
  }

  /** What the fingers do once they are down. */
  private touch(event: TouchEvent) {
    const { at, by = [0, 0] } = event;
    const start = this.fingers;
    if (event.do === "rest") {
      this.free = at + 0.05;
      this.inAirSince = undefined;
    } else if (event.do === "trace") {
      // It goes a little past, and puts it right.
      const far = Math.hypot(...by);
      const takes = event.for ?? 0.55 + 0.075 * far;
      const past = add(start, by, 1.05);
      this.move({ at, takes, bow: 0.35 * Math.min(1, far / 3.4) }, past, wristFor(past));
      const end = add(past, by, -0.05);
      this.move({ at: at + 0.76 * takes, takes: 0.5 * takes, bow: 0 }, end, wristFor(end));
      this.pointing.push({ from: at, to: at + 1.26 * takes });
      this.free = at + 1.05 * takes;
      this.inAirSince = undefined;
    } else {
      const { force, lasts: usual } = TOUCHES[event.do];
      const lasts = event.for ?? usual;
      if (event.do === "swipe" || event.do === "scroll") {
        const wrist: Offset = [this.wrist[0] + 0.356 * by[0], this.wrist[1] + 0.243 * by[1]];
        const bow = 0.04 * Math.abs(by[1]) - 0.035 * Math.abs(by[0]);
        this.move({ at: at + 0.02, takes: lasts + 0.14, bow }, add(start, by), wrist);
      }
      if (event.do === "drag") this.drag(at, lasts, event.path ?? [by]);
      this.presses.push({ at, lasts, force });
      const up = round(at + lasts);
      this.contacts.push({ do: event.do, fingers: Number(event.fingers), down: at, up });
      // A click of a finger that was already down only presses.
      if (this.inAirSince === undefined) this.free = at + lasts;
      else this.inAirSince = at + lasts;
    }
  }

  private drag(at: number, lasts: number, path: Offset[]) {
    const takes = (lasts - 0.24) / path.length;
    path.forEach((by, i) => {
      const end = add(this.fingers, by);
      const isLast = i === path.length - 1;
      const move = { at: at + 0.12 + takes * i, takes: isLast ? takes : 1.25 * takes };
      this.move({ ...move, bow: 0.05 * Math.hypot(...by) }, end, wristFor(end));
    });
  }

  private move(move: Pick<Move, "at" | "takes" | "bow">, fingers: Offset, wrist: Offset) {
    const by = add(fingers, this.fingers, -1);
    if (Math.hypot(...by) <= 0.02) return;
    this.moves.push({ ...move, fingers: by, wrist: add(wrist, this.wrist, -1) });
    this.fingers = fingers;
    this.wrist = wrist;
  }

  private moveThumb({ at, thumb = false }: TouchEvent) {
    if (thumb === this.isThumbDown) return;
    this.isThumbDown = thumb;
    this.thumbDown.push(
      thumb ? { at: at - 0.2, takes: 0.2, to: 1 } : { at: at - 0.6, takes: 0.3, to: 0 },
    );
  }

  /** Two fingers are the grip of one, with the middle finger brought down beside the index while the
   * hand is in the air. */
  private moveSecondFinger({ at, fingers }: TouchEvent) {
    if ((fingers === 2) === (this.count === 2)) return;
    this.secondFingerDown.push(
      fingers === 2
        ? { at: at - 0.3, takes: 0.22, to: 1 }
        : { at: (this.inAirSince ?? this.free) + 0.03, takes: 0.24, to: 0 },
    );
  }

  /** How far the fingertips have gone over the glass. */
  fingersAt(time: number): Offset {
    return this.moves.reduce<Offset>(
      ([x, z], { at, takes, fingers: [dx, dz], bow }) => {
        const progress = reach((time - at) / takes);
        const aside = (bow * 4 * progress * (1 - progress)) / Math.hypot(dx, dz);
        return [x + dx * progress + dz * aside, z + dz * progress - dx * aside];
      },
      [0, 0],
    );
  }

  /** How far the wrist has gone. It answers a moment after the fingers. */
  wristAt(time: number): Offset {
    const late = 0.05;
    return this.moves.reduce<Offset>(
      (sum, { at, takes, wrist }) => add(sum, wrist, reach((time - at - late) / (takes * 1.12))),
      [0, 0],
    );
  }

  /** How high the fingertips are over the glass. */
  heightAt(time: number): number {
    let height = 0;
    for (const { until, takes, height: to, falls } of this.rises) {
      const progress = (time - until + takes) / takes;
      if (progress <= 0) break;
      if (progress >= 1) height = to;
      else height += (to - height) * (falls ? progress ** 2 : reach(progress));
    }
    return height;
  }

  pressAt(time: number): number {
    return this.presses
      .filter(({ at }) => time > at)
      .reduce((sum, { at, lasts, force }) => {
        const sinks = 1 - Math.exp(-(time - at) / 0.012);
        return sum + force * sinks * (1 - reach((time - at - lasts + 0.045) / 0.06));
      }, 0);
  }

  /** How much of each grip the hand is in, in the order of `GRIPS`, adding up to 1. */
  gripsAt(time: number): number[] {
    return this.gripChanges.reduce<number[]>(
      (shares, { at, takes, grip }) => {
        const progress = reach((time - at) / takes);
        return GRIPS.map((name, i) => shares[i] * (1 - progress) + (name === grip ? progress : 0));
      },
      GRIPS.map((name) => (name === this.firstGrip ? 1 : 0)),
    );
  }

  /** How much each finger touches the glass, or is about to when the hand comes down. */
  touchingAt(time: number): number[] {
    const grips = this.gripsAt(time);
    const second = grips[0] * this.secondFingerDownAt(time);
    return [0, 1, 2, 3].map((finger) => {
      const share = GRIPS.reduce((sum, grip, i) => sum + grips[i] * TOUCHING[grip][finger], 0);
      return finger === 1 ? share + second * (1 - share) : share;
    });
  }

  thumbDownAt(time: number): number {
    return switchedAt(this.thumbDown, time);
  }

  secondFingerDownAt(time: number): number {
    return switchedAt(this.secondFingerDown, time);
  }

  /** How high the whole hand is lifted, on its way to the keys or from them. */
  liftedAt(time: number): number {
    return this.lifts.reduce((sum, { at, takes }) => sum + 1.5 * hump((time - at) / takes), 0);
  }

  /** How far the hand is out of the picture: to the right, up and towards the person. */
  awayAt(time: number): number[] {
    const away = this.passes.reduce((sum, { at, do: way, for: takes }) => {
      const progress = reach((time - at) / takes);
      return sum + (way === "arrive" ? 1 - progress : progress);
    }, 0);
    return AWAY.map((value) => value * away);
  }
}

function isPass(event: ScoreEvent): event is PassEvent {
  return event.do === "arrive" || event.do === "leave";
}

function gripFor(fingers: TouchEvent["fingers"]): Grip {
  if (fingers === "keys") return "keys";
  return fingers <= 2 ? "one" : fingers === 3 ? "three" : "four";
}

/** Where the wrist goes for the fingertips to be at `fingers`: some of the way, as the hand turns and
 * reaches for the rest. */
function wristFor([x, z]: Offset): Offset {
  return [0.345 * x, 0.5 * z];
}

function add([x, z]: Offset, by: Offset, times = 1): Offset {
  return [x + by[0] * times, z + by[1] * times];
}

function round(seconds: number): number {
  return Math.round(seconds * 1000) / 1000;
}
