import { readdirSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { basename } from "node:path";
import { gunzipSync } from "node:zlib";
import { MathUtils, type Vector3 } from "three";
import { describe, expect, test } from "vitest";
import { generateMovement } from "./generate-movement";
import { GLASS_HEIGHT, KEY_HEIGHT, middleOfKey } from "./macbook";
import type { Frame } from "./perform";
import { FINGER_POINTS, gapBetween, HAND_POINTS, loadSkin, THUMB_END } from "./posed-skin";
import { fileName, readScore, SIDES } from "./score";
import { gripPose, GRIPS, jointsAt, THUMB, wristOf } from "./skeleton";

// Whether the hands move as real ones do. The limits come from films and photographs of hands, and
// from what looked wrong on ours. Lengths are in millimetres and angles in degrees.

const FPS = 60;
/** How many moments of a second the skin is looked at: it has ten thousand points. */
const SKIN_FPS = 5;
/** For the tests of the skin, in milliseconds: they are slow where a computer has few cores. */
const SKIN_TIMEOUT = 30_000;

const scores = readdirSync(new URL("scores/", import.meta.url));
const hands = await Promise.all(
  scores.flatMap((scoreFile) =>
    SIDES.map(async (side) => {
      const name = basename(scoreFile, ".json");
      const score = await readScore(name);
      const file = fileName(name, side);
      return score[side] ? [{ name, file, side, ...generateMovement(score, side) }] : [];
    }),
  ),
);

describe.for(hands.flat())("$file", (hand) => {
  const { file, side, plan, frames, bytes } = hand;
  const moments = frames.map((frame, i) => momentOf(hand, frame, i / FPS));
  type Moment = (typeof moments)[number];
  /** The least and the most of what is measured, at the moments that count. */
  const range = (when: (moment: Moment) => boolean, measure: (moment: Moment) => number[]) => {
    // None for a hand that is never there. Its limits then hold by themselves.
    const values = moments.filter(when).flatMap(measure);
    return { least: Math.min(...values), most: Math.max(...values) };
  };

  test("is what its score makes: if not, run `pnpm build:movement`", async () => {
    const url = new URL(`../../src/demo/hand/movements/${file}`, import.meta.url);
    expect(gunzipSync(await readFile(url)).equals(gunzipSync(bytes))).toBe(true);
  });

  test("the back of the hand climbs to the knuckles, and the fingers fall from there", () => {
    const climb = ({ frame }: Moment) => [slope(wristIn(frame), jointsAt(1, frame)[0])];
    const onGlass = range((m) => m.isDown, climb);
    expect(onGlass.least).toBeGreaterThan(16);
    expect(onGlass.most).toBeLessThan(38);
    const onKeys = range((m) => m.isOnKeys, climb);
    expect(onKeys.least).toBeGreaterThan(14);
    expect(onKeys.most).toBeLessThan(38);

    const fall = ({ frame, touching }: Moment) =>
      [0, 1, 2].filter((i) => touching[i] === 1).map((i) => slope(...firstBone(i, frame)));
    expect(range((m) => m.isDown, fall).most).toBeLessThan(-3);
    const knuckles = ({ frame }: Moment) => [0, 1].map((i) => overGlass(jointsAt(i, frame)[0]));
    expect(range((m) => m.isDown, knuckles).least).toBeGreaterThan(33);
  });

  test("no finger is folded into a ball, or straight as a stick", () => {
    const bent = ({ frame }: Moment) => [0, 1, 2, 3].map((i) => middleBend(i, frame));
    expect(range(() => true, bent).least).toBeGreaterThan(8);
    expect(range((m) => !m.isOnKeys, bent).most).toBeLessThan(48);
    // For the moment of a stroke, as fingers strike with their tips.
    expect(range((m) => m.isOnKeys, bent).most).toBeLessThan(60);
  });

  test("the thumb stays as it is held", () => {
    const { bends } = gripPose("one", side);
    const away = ({ frame }: Moment) => {
      const [now, held] = [frame.bends[THUMB], bends[THUMB]];
      return [now.base - held.base, now.middle - held.middle, now.last - held.last].map((angle) =>
        Math.abs(MathUtils.radToDeg(angle)),
      );
    };
    expect(range((m) => !m.isOnKeys, away).most).toBeLessThan(9);
    // It has to go down to the space bar.
    expect(range((m) => m.isOnKeys, away).most).toBeLessThan(12);
  });

  test("the fingers that touch are on the glass, and the others are clear of it", () => {
    // From two frames after they land: no fingers land together.
    const landed = moments.filter((_, i) => [i, i - 1, i - 2].every((k) => moments[k]?.isDown));
    const heights = ({ frame, touching }: Moment, share: number) =>
      [0, 1, 2, 3].filter((i) => touching[i] === share).map((i) => overGlass(frame.fingertips[i]));
    expect(Math.max(...landed.flatMap((m) => heights(m, 1)))).toBeLessThan(0.6);
    expect(
      range(
        (m) => m.isOnTrackpad,
        (m) => heights(m, 0),
      ).least,
    ).toBeGreaterThan(4);

    const thumb = ({ frame }: Moment) => [overGlass(frame.fingertips[THUMB])];
    const free = range((m) => m.isOnTrackpad && !m.isThumbDown, thumb);
    expect(free.least).toBeGreaterThan(4);
    expect(free.most).toBeLessThan(32);
  });

  test("a thumb that is left down stays where it is", () => {
    const down = moments.filter(({ time }) => plan.thumbDownAt(time) > 0.999);
    for (const { frame } of down) {
      const [now, first] = [frame, down[0].frame].map(({ fingertips }) => fingertips[THUMB]);
      expect(Math.abs(overGlass(now))).toBeLessThan(0.6);
      expect(10 * Math.hypot(now.x - first.x, now.z - first.z)).toBeLessThan(1.2);
    }
  });

  test("the wrist follows the fingers only a little", () => {
    const swipes = plan.contacts.filter((contact) => contact.do === "swipe");
    for (const { down, up } of swipes) {
      const [start, end] = [down + 0.06, up].map((time) => frames[Math.round(time * FPS)]);
      const fingers = start.fingertips[0].clone().sub(end.fingertips[0]).setY(0).length();
      const wrist = wristIn(start).sub(wristIn(end)).setY(0).length();
      expect(wrist / fingers).toBeLessThan(0.56);
    }
  });

  test("nothing jumps from a frame to the next", () => {
    const jumps = moments.slice(2).map(({ isOnKeys }, i) => {
      const [a, b, c] = frames.slice(i, i + 3).map(({ fingertips }) => fingertips);
      const jump = b.map((tip, k) => tip.clone().multiplyScalar(2).sub(a[k]).sub(c[k]));
      const most = Math.max(...jump.flatMap((by) => by.toArray()).map(Math.abs));
      return { isOnKeys, most: 10 * most };
    });
    for (const { isOnKeys, most } of jumps) expect(most).toBeLessThan(isOnKeys ? 3.8 : 3.2);
    frames.slice(1).forEach(({ turn }, i) => {
      expect(MathUtils.radToDeg(turn.angleTo(frames[i].turn))).toBeLessThan(2.2);
    });
  });

  test("every stroke lands on the middle of its key, and takes it down", () => {
    for (const { at, finger, character } of plan.typing?.strokes ?? []) {
      const tipAfter = (time: number) => frames[Math.round((at + time) * FPS)].fingertips[finger];
      const tip = tipAfter(0);
      const key = middleOfKey(character);
      const across = (side === "left" ? -tip.x : tip.x) - key.x;
      // The space bar is wide, and a thumb strikes it nearer than its middle.
      const off = finger === THUMB ? tip.z - key.z : Math.hypot(across, tip.z - key.z);
      expect(10 * Math.abs(off)).toBeLessThan(finger === THUMB ? 4 : 2);
      expect(Math.abs(overGlass(tip) - 10 * KEY_HEIGHT)).toBeLessThan(1.5);
      expect(tip.y - tipAfter(0.04).y).toBeGreaterThan(0.05);
    }
  });

  test(
    "the skin stays out of the other fingers and the Mac",
    { timeout: SKIN_TIMEOUT },
    async () => {
      const skinAt = await loadSkin(bytes);
      for (const { time, isOnTrackpad } of moments.filter((_, i) => i % (FPS / SKIN_FPS) === 0)) {
        const skin = skinAt(time);
        for (const finger of [0, 1, 2]) {
          const [one, next] = FINGER_POINTS.slice(finger, finger + 2);
          const { nearest, deepest } = gapBetween(skin, one, skin, next);
          expect(10 * deepest).toBeLessThan(1.3);
          // On the glass they are side by side.
          if (isOnTrackpad) expect(10 * nearest).toBeLessThan(6);
        }
        const { nearest } = gapBetween(skin, THUMB_END, skin, FINGER_POINTS[0]);
        expect(10 * nearest).toBeGreaterThan(5);
        expect(10 * nearest).toBeLessThan(36);

        const overMac = HAND_POINTS.map((point) => skin.places[point]).filter(isOverMac);
        expect(Math.min(0, ...overMac.map(overGlass))).toBeGreaterThan(-2);
      }
    },
  );
});

const pairs = Object.values(Object.groupBy(hands.flat(), ({ name }) => name));
test.for(pairs.filter((pair) => pair!.length > 1))(
  "two hands never touch",
  { timeout: SKIN_TIMEOUT },
  async (pair) => {
    const [rightAt, leftAt] = await Promise.all(pair!.map(({ bytes }) => loadSkin(bytes)));
    const some = HAND_POINTS.filter((_, i) => i % 8 === 0);
    for (let time = 0; time < pair![0].plan.seconds; time += 0.4) {
      const left = leftAt(time);
      for (const place of left.places) place.x *= -1;
      expect(10 * gapBetween(rightAt(time), some, left, some).nearest).toBeGreaterThan(2.5);
    }
  },
);

type Hand = (typeof hands)[number][number];

function momentOf({ plan }: Hand, frame: Frame, time: number) {
  const onKeys = frame.grips[GRIPS.indexOf("keys")];
  const isInPicture = plan.awayAt(time).every((value) => Math.abs(value) < 1e-6);
  const isOnTrackpad = isInPicture && onKeys < 1e-6 && plan.liftedAt(time) < 1e-6;
  return {
    time,
    frame,
    isOnTrackpad,
    isOnKeys: isInPicture && onKeys > 0.5,
    /** Whether the fingers of the grip are on the glass. */
    isDown: isOnTrackpad && plan.heightAt(time) < 0.01,
    isThumbDown: plan.thumbDownAt(time) > 0.001 || plan.thumbDownAt(time + 0.2) > 0.001,
    touching: plan.touchingAt(time).map((share) => Math.round(share * 100) / 100),
  };
}

function wristIn({ turn, place }: Frame): Vector3 {
  return wristOf(turn).add(place);
}

function firstBone(finger: number, frame: Frame): [Vector3, Vector3] {
  const [knuckle, middle] = jointsAt(finger, frame);
  return [knuckle, middle];
}

function middleBend(finger: number, frame: Frame): number {
  const [knuckle, middle, last] = jointsAt(finger, frame);
  return MathUtils.radToDeg(middle.clone().sub(knuckle).angleTo(last.clone().sub(middle)));
}

/** How far the way from one place to another climbs. */
function slope(from: Vector3, to: Vector3): number {
  const { x, y, z } = to.clone().sub(from);
  return MathUtils.radToDeg(Math.atan2(y, Math.hypot(x, z)));
}

function overGlass({ y }: Vector3): number {
  return 10 * (y - GLASS_HEIGHT);
}

/** Not over its front edge, where the wrist comes from. */
function isOverMac({ x, z }: Vector3): boolean {
  return Math.abs(x) < 17.7 && z < 12.2;
}
