import { Quaternion, Vector3 } from "three";
import { smooth } from "./easing.ts";
import { packFile, type Column } from "./pack-file.ts";
import { Performer, type Frame } from "./perform.ts";
import { Plan } from "./plan.ts";
import type { Offset, Score } from "./score.ts";
import { bonesAt, fingertipMiddles, HIERARCHY, SCALE, type Side } from "./skeleton.ts";
import { completionsOf, gesturesOf, recognisedAt, trackTouches } from "./track-touches.ts";

/** The hand is worked out at 60 frames a second, and every other one is kept. */
const FPS = 60;
const KEPT_FPS = 30;
/** How long the hand takes to settle back into how it started, in seconds. */
const SETTLING = 0.5;

/** All of one hand's movement, and the file that the site plays. */
export type GeneratedMovement = { plan: Plan; frames: Frame[]; bytes: Buffer };

type Bones = { turns: Quaternion[]; wrist: Vector3 };

export function generateMovement(score: Score, side: Side): GeneratedMovement {
  const plan = new Plan(score, side);
  const performer = new Performer(plan, side);
  const frames = Array.from({ length: Math.round(plan.seconds * FPS) }, (_, i) =>
    performer.frameAt(i / FPS),
  );
  const kept = keep(frames);
  const bones = settle(kept.map(bonesAt));
  const gestures = gesturesOf(plan.contacts);
  const { before, hinge } = HIERARCHY;

  const header = {
    frames: kept.length,
    fps: KEPT_FPS,
    length: (frames.length - 1) / FPS,
    scale: SCALE,
    before,
    hinge: hinge.map((joint) => joint.toArray().map((value) => Number(value.toFixed(6)))),
    contacts: trackTouches(gestures, bones.map(fingertipMiddles), KEPT_FPS),
    recognised: completionsOf(gestures),
    clicks: plan.contacts
      .filter((contact) => contact.do === "click" && contact.fingers === 1)
      .map(({ down }) => Number((down + 0.05).toFixed(3))),
    ...(plan.strokes.length > 0 && {
      typed: plan.strokes.map(({ at, character }) => ({ at: Number(at.toFixed(3)), character })),
    }),
  };
  const columns: Record<string, Column> = {
    turn: { rows: bones.map(({ turns }) => turnsFromParents(turns)), unit: 1 / 4000 },
    place: { rows: bones.map(({ wrist }) => wrist.toArray()), unit: 0.004 },
    mix: { rows: settleRows(kept.map(({ grips }) => fleshOf(grips))), unit: 0.01 },
    ...travels(plan, frames.length),
  };
  return { plan, frames, bytes: packFile(header, columns) };
}

function keep<T>(frames: T[]): T[] {
  return frames.filter((_, i) => i % (FPS / KEPT_FPS) === 0);
}

/** A movement ends exactly as it starts, so it can start again: its last moment, when the hand is
 * already still, goes the rest of the way. */
function settle(frames: Bones[]): Bones[] {
  const [first] = frames;
  return frames.map(({ turns, wrist }, i) => {
    const progress = settledAt(i, frames.length);
    return {
      turns: turns.map((turn, bone) => blendTurns(turn, first.turns[bone], progress)),
      wrist: wrist.clone().lerp(first.wrist, progress),
    };
  });
}

function settleRows(rows: number[][]): number[][] {
  const [first] = rows;
  return rows.map((row, i) => {
    const progress = settledAt(i, rows.length);
    return row.map((value, k) => value + (first[k] - value) * progress);
  });
}

function settledAt(frame: number, count: number): number {
  const takes = Math.floor(SETTLING * KEPT_FPS);
  return smooth((frame - (count - 1 - takes)) / takes);
}

/** Straight from one to the other: they are too near for the way round to matter. */
function blendTurns(from: Quaternion, to: Quaternion, progress: number): Quaternion {
  const sign = from.dot(to) < 0 ? -1 : 1;
  const [a, b] = [from.toArray(), to.toArray()];
  const mixed = a.map((value, i) => sign * value * (1 - progress) + b[i] * progress);
  return new Quaternion().fromArray(mixed).normalize();
}

/** Each bone turns about a point that it shares with the one it hangs from, so how it is turned
 * against that one is all there is to keep: three numbers, as the site works out the fourth. */
function turnsFromParents(turns: Quaternion[]): number[] {
  return turns.flatMap((turn, bone) => {
    const parent = HIERARCHY.before[bone];
    const own = parent < 0 ? turn.clone() : turns[parent].clone().conjugate().multiply(turn);
    const sign = own.w < 0 ? -1 : 1;
    return [own.x * sign, own.y * sign, own.z * sign];
  });
}

/** The flesh was worked out for the three grips on the glass. On the keys it is that of four
 * fingers. */
function fleshOf([one, three, four, keys]: number[]): number[] {
  return [one, three, four + keys];
}

/** How far the fingers have taken what is under them, in centimetres of glass: the pointer with one,
 * a page with two, and what a gesture drags with more. */
function travels(plan: Plan, frameCount: number): Record<string, Column> {
  const unit = 0.004;
  const columns: Record<string, Column> = {};
  const times = Array.from({ length: frameCount }, (_, i) => i / FPS);
  const steps = times.map((time, i): Offset => {
    const [x, z] = plan.fingersAt(time);
    const [beforeX, beforeZ] = plan.fingersAt(times[Math.max(0, i - 1)]);
    return [x - beforeX, z - beforeZ];
  });
  const during = (intervals: { from: number; to: number }[]) =>
    times.map((time) => intervals.some(({ from, to }) => time > from && time <= to));

  const drags = plan.contacts
    .filter((contact) => contact.do === "drag")
    .map((contact) => ({ from: recognisedAt(contact), to: contact.up }));
  const isDragging = during(drags);
  const dragged = runningSum(steps.map(([x, z], i) => (isDragging[i] ? [x, z] : [0, 0])));

  if (plan.pointing.length > 0) {
    const isPointing = during(plan.pointing);
    const pointed = runningSum(steps.map(([x, z], i) => (isPointing[i] ? [x, z] : [0, 0])));
    // The pointer ends exactly where it started, if it was meant to.
    const off = pointed.at(-1)!.map((value, k) => value + dragged.at(-1)![k]);
    const isMeantTo = Math.hypot(...off) < 0.35;
    const { from, to } = plan.pointing.at(-1)!;
    const rows = pointed.map((row, i) => {
      const progress = isMeantTo ? smooth((times[i] - from) / (to - from)) : 0;
      return row.map((value, k) => value - off[k] * progress);
    });
    columns.point = { rows: keep(rows), unit };
  }
  if (drags.length > 0) columns.drag = { rows: keep(dragged), unit };

  const intervalsOf = (contacts: Plan["contacts"]) =>
    during(contacts.map(({ down, up }) => ({ from: down, to: up })));
  const scrolls = plan.contacts.filter((contact) => contact.do === "scroll");
  if (scrolls.length > 0) {
    // A page goes on by itself when it is let go, slower and slower, until something touches the
    // glass again.
    const isScrolling = intervalsOf(scrolls);
    const isTouched = intervalsOf(plan.contacts);
    let speed = 0;
    const rolled = steps.map(([, z], i) => {
      if (isScrolling[i]) speed = z;
      else speed = isTouched[i] ? 0 : speed * Math.exp(-1 / FPS / 0.33);
      return [speed];
    });
    columns.roll = { rows: keep(runningSum(rolled)), unit };
  }
  return columns;
}

function runningSum(rows: number[][]): number[][] {
  let sum = rows[0].map(() => 0);
  return rows.map((row) => (sum = sum.map((value, k) => value + row[k])));
}
