import { MathUtils, Quaternion, Vector3 } from "three";
import { atLeast, squash, wander } from "./easing.ts";
import { GLASS_HEIGHT, HOME_ROW, KEY_HEIGHT } from "./macbook.ts";
import type { Plan } from "./plan.ts";
import type { Offset } from "./score.ts";
import {
  fingertipAt,
  GRIPS,
  gripPose,
  THUMB,
  wristOf,
  type Bend,
  type Pose,
  type Side,
} from "./skeleton.ts";
import { solveHeight, solveJoints } from "./solve-joints.ts";
import type { KeysAim } from "./typing.ts";

const { degToRad, lerp } = MathUtils;

/** A hand at one moment: `grips` is how much of each it is in, in the order of `GRIPS`. */
export type Frame = Pose & { grips: number[]; fingertips: Vector3[] };

/** No fingers land together: when each does, in seconds, and how high it goes against the index. */
const LATENESS = [0, -0.012, 0.008, 0.02];
const RISES = [1, 1.08, 1, 0.9];
/** The index and the middle finger come apart when two touch, in centimetres. */
const APART = [-0.16, 0.07, 0, 0];
/** How much a finger with nothing to do turns aside with the index. */
const FOLLOWS = [0, 0.75, 0.6, 0.45];

const degrees = (base: number, side: number, middle: number) =>
  new Vector3(base, side, middle).multiplyScalar(degToRad(1));
/** How far the joints may leave the grip: the first one, that one aside, and the middle one. */
const FINGER_LIMITS = { least: degrees(-26, -11, -20), most: degrees(26, 11, 24) };
const THUMB_LIMITS = { least: degrees(-14, -12, -10), most: degrees(14, 12, 12) };

const Y = new Vector3(0, 1, 0);
const X = new Vector3(1, 0, 0);

/** Everything about a moment that more than one part of the hand goes by. */
type Moment = {
  time: number;
  grips: number[];
  /** How much the hand is in a grip of several fingers. */
  many: number;
  /** How much it is on the keys. */
  onKeys: number;
  keys?: KeysAim;
  second: number;
  /** How much each finger touches the glass, or is about to. */
  touching: number[];
  thumbDown: number;
  /** How high the fingers are, a moment later than they are, as the hand feels it. */
  height: number;
  press: number;
  lifted: number;
  fingers: Offset;
  wrist: Offset;
  /** How far the fingers are ahead of the wrist. */
  lead: Offset;
};

type Placed = Pick<Pose, "turn" | "place">;

/** The hand over the Mac, before its fingers are bent. */
type Held = Placed & {
  elbow: Vector3;
  /** Where the wrist would be if it had not moved, and where it is. */
  wristAtRest: Vector3;
  wrist: Vector3;
  /** How far the forearm has turned about the elbow. */
  forearmTurn: Quaternion;
  /** How far the fingers are drawn in: under 0 when they reach out. */
  drawnIn: number;
};

/** Moves a hand as filmed hands do. The wrist stays near where it rests, the hand turns and arches
 * over it, the fingers reach and draw in, and the thumb stays behind. Each frame goes on from the one
 * before, so they have to be asked in order. */
export class Performer {
  private readonly plan: Plan;
  private readonly poses: Pose[];
  /** In each grip: where the wrist is, where the fingertips are and how the hand is turned from the
   * grip of three fingers. */
  private readonly wrists: Vector3[];
  private readonly fingertips: Vector3[][];
  private readonly turns: Vector3[];
  /** How far the middle of each home key is from the finger that rests on it, towards the person. */
  private readonly keyMiddles: number[];

  // As the frame before left them.
  private joints = [0, 1, 2, 3].map(() => new Vector3());
  private thumbJoints = new Vector3();
  /** How far the index and the ring finger were turned aside. */
  private aside = [0, 0];
  /** Where the thumb was left on the glass. */
  private thumbSpot?: Vector3;
  private before?: { thumb: Bend; hand: Placed };

  constructor(plan: Plan, side: Side) {
    this.plan = plan;
    this.poses = GRIPS.map((grip) => gripPose(grip, side));
    this.wrists = this.poses.map(({ turn, place }) => wristOf(turn).add(place));
    this.fingertips = this.poses.map((pose) =>
      pose.bends.map((bend, finger) => fingertipAt(finger, bend, pose)),
    );
    const upright = this.poses[1].turn.clone().conjugate();
    this.turns = this.poses.map(({ turn }) => rotationVector(upright.clone().multiply(turn)));
    this.keyMiddles = this.fingertips[3].slice(0, THUMB).map(({ z }) => HOME_ROW - z);
  }

  frameAt(time: number): Frame {
    const moment = this.momentAt(time);
    const hand = this.holdHand(moment);
    const relaxed = this.relax(moment, hand);
    const bends = this.moveFingers(moment, hand, relaxed);
    bends.push(this.moveThumb(moment, hand, relaxed[THUMB]));

    const away = new Vector3(...this.plan.awayAt(time));
    const pose = {
      bends,
      turn: hand.turn,
      place: hand.place.clone().add(away),
      elbow: hand.elbow.add(away),
    };
    const fingertips = bends.map((bend, finger) => fingertipAt(finger, bend, pose));
    return { ...pose, fingertips, grips: moment.grips };
  }

  private momentAt(time: number): Moment {
    const { plan } = this;
    const grips = plan.gripsAt(time);
    const onKeys = grips[3];
    const keys = plan.typing?.aimAt(time, this.keyMiddles);
    const wrist = plan.wristAt(time);
    // The wrist feels where the fingers have been in the last moment.
    const lately = [0, 0.01, 0.02, 0.03, 0.04, 0.05, 0.06].map((ago) => plan.fingersAt(time - ago));
    const [x, z] = [0, 1].map((k) => lately.reduce((sum, at) => sum + at[k], 0) / lately.length);
    return {
      time,
      grips,
      many: 1 - grips[0],
      onKeys,
      keys,
      second: plan.secondFingerDownAt(time),
      touching: plan.touchingAt(time),
      thumbDown: plan.thumbDownAt(time),
      height: plan.heightAt(time - 0.02),
      press: plan.pressAt(time),
      lifted: plan.liftedAt(time),
      fingers: plan.fingersAt(time),
      lead: [x - wrist[0], z - wrist[1]],
      wrist: [0, 1].map((k) => wrist[k] + (keys ? keys.hand[k] * onKeys : 0)) as Offset,
    };
  }

  /** Turns the forearm at the elbow and the hand at the wrist, and arches the hand. */
  private holdHand(moment: Moment): Held {
    const { time, grips, many, onKeys, height, press, lifted, lead } = moment;
    const wristAtRest = blend(this.wrists, grips);
    const elbow = blend(
      this.poses.map((pose) => pose.elbow),
      grips,
    );
    const arm = wristAtRest.clone().sub(elbow).setY(0);
    const along = arm.clone().normalize();
    const across = Y.clone().cross(along);
    const wrist = flat(moment.wrist);
    const drawnIn = -flat(lead).dot(along);

    const forearm = wrist.dot(across) / arm.length() + 0.0006 * wander(time, 1);
    const eight = degToRad(8);
    const aside = squash(0.049 * flat(lead).dot(across), eight, eight) + 0.0016 * wander(time, 2);
    const arch =
      squash(degToRad(7.5) * drawnIn, degToRad(-4.5), degToRad(11)) +
      degToRad(
        0.12 * wander(time, 4) + (0.35 * grips[0] + 1.8 * many) * height - 0.3 * press * (1 + many),
      );
    const turn = about(Y, forearm + aside)
      .multiply(about(X, arch))
      .multiply(this.poses[1].turn)
      .multiply(fromRotationVector(blend(this.turns, grips)));

    const at = wristAtRest.clone().add(wrist);
    at.y +=
      0.012 * wander(time, 3) +
      (0.05 + 0.05 * many + 0.5 * onKeys) * height -
      0.02 * press +
      lifted;
    return {
      turn,
      place: at.clone().sub(wristOf(turn)),
      elbow: elbow.addScaledVector(along, wrist.dot(along)),
      wristAtRest,
      wrist: at,
      forearmTurn: about(Y, forearm),
      drawnIn,
    };
  }

  /** How the fingers are bent before they look for the glass: as in the grip, and as fingers go along
   * with each other. */
  private relax(moment: Moment, { drawnIn }: Held): Bend[] {
    const { time, grips, many, second, touching, height } = moment;
    const bends = [0, 1, 2, 3, THUMB].map((finger) => this.gripBend(finger, grips));
    const [index, middle, ring, little, thumb] = bends;

    // A finger that lifts alone leans away from its neighbour, and the next ones rise a little.
    const alone = grips[0] * height * (1 - second);
    index.side += 0.075 * alone;
    index.middle += 0.1 * alone;
    index.last += 0.05 * alone;
    middle.base -= 0.045 * alone;
    ring.base -= 0.02 * alone;
    // The other two make room for the second finger.
    ring.side -= 0.09 * second * grips[0];
    little.side -= 0.09 * second * grips[0];

    // The idle fingers do part of what the touching ones do.
    const curl = squash(degToRad(5) * drawnIn, degToRad(-9), degToRad(12));
    const [withIndex, withRing] = this.aside;
    for (const finger of [1, 2, 3]) {
      const idle = 1 - touching[finger];
      const bend = bends[finger];
      bend.base -= 0.35 * idle * curl;
      bend.middle += idle * (0.6 * curl + 0.02 * wander(time, 5 + finger));
      bend.last += 0.3 * idle * curl;
      bend.side += idle * FOLLOWS[finger] * withIndex;
      if (finger === 3) bend.side += 0.8 * idle * withRing;
    }
    thumb.last += 0.04 * many * height + 0.3 * curl;
    return bends;
  }

  /** Bends the fingers for each fingertip to be where it is asked to. What they can't reach in
   * comfort, `hand` moves for. */
  private moveFingers(moment: Moment, hand: Held, relaxed: Bend[]): Bend[] {
    const { grips, onKeys, touching } = moment;
    const allTouching = touching.reduce((sum, share) => sum + share, 0);
    // How far the end of a finger follows its middle: on a key it stays firm.
    const lastFollows = 0.55 - 0.2 * onKeys;
    const bend = (finger: number, { x, y, z }: Vector3) =>
      addBend(relaxed[finger], { base: x, side: y, middle: z, last: lastFollows * z });
    const before = this.joints;

    const rounds = 3;
    for (let round = 0; round < rounds; round++) {
      const missed = new Vector3();
      this.joints = this.joints.map((start, finger) => {
        const tipAt = (joints: Vector3) => fingertipAt(finger, bend(finger, joints), hand);
        const goal = this.goalOf(finger, moment, hand, fingertipAt(finger, relaxed[finger], hand));
        const joints = solveJoints(tipAt, start, {
          goal,
          limits: FINGER_LIMITS,
          ...(onKeys
            ? {
                care: new Vector3(1.4, 5, 1.4),
                stiffness: new Vector3(0.16, 0.49, 0.81),
                steadiness: { amount: 0.1225, where: before[finger] },
                rounds: 8,
              }
            : {
                care: new Vector3(0.7, 1.6, 0.7),
                stiffness: new Vector3(0.08, 0.125, 0.08 / 1.21),
                rounds: 6,
                longestStep: 0.12,
              }),
        });
        const heightAt = (angle: number) => tipAt(joints.clone().setX(joints.x + angle)).y;
        joints.x += (1 - onKeys) * solveHeight(heightAt, goal.y, { nudge: 0.01, longestStep: 0.1 });

        const share = touching[finger] ** 2 / Math.max(1e-6, allTouching);
        missed.addScaledVector(goal.sub(tipAt(joints)), share * (1 - onKeys));
        return joints;
      });
      if (round < rounds - 1) hand.place.add(missed.setY(0));
    }
    this.aside = [this.joints[0].y * grips[0], this.joints[2].y * grips[1]];
    return this.joints.map((joints, finger) => bend(finger, joints));
  }

  /** Where a fingertip should be. One that has nothing to touch stays where it would be, over the
   * glass. */
  private goalOf(finger: number, moment: Moment, hand: Held, relaxed: Vector3): Vector3 {
    const { time, grips, onKeys, keys, second, press, lifted, fingers } = moment;
    const rest = blend(
      this.fingertips.map((tips) => tips[finger]),
      grips,
    );
    rest.x += second * grips[0] * APART[finger];

    const [aimX, aimY, aimZ] = keys?.fingers[finger] ?? [0, 0, 0];
    const rises = this.plan.heightAt(time - LATENESS[finger]) * RISES[finger];
    const pressed = GLASS_HEIGHT - 0.03 - 0.09 * press;
    const goal = new Vector3(
      rest.x + fingers[0] + aimX,
      pressed + rises + KEY_HEIGHT * onKeys + lifted + aimY,
      rest.z + fingers[1] + aimZ,
    );
    goal.lerp(
      relaxed.clone().setY(atLeast(relaxed.y, GLASS_HEIGHT + 0.5)),
      1 - moment.touching[finger],
    );

    if (keys) {
      // A finger with no key to strike turns with the hand: held to its own key, it would fold.
      const idle = onKeys * (1 - keys.busy[finger]);
      const withHand = rest.sub(hand.wristAtRest).applyQuaternion(hand.forearmTurn).add(hand.wrist);
      goal.x = lerp(goal.x, withHand.x, idle) + idle * keys.room[finger];
      goal.z = lerp(goal.z, withHand.z, idle);
    }
    return goal;
  }

  /** The thumb stays near where it was: it goes with the wrist, and only a little with the
   * fingers. */
  private moveThumb(moment: Moment, hand: Held, relaxed: Bend): Bend {
    const { time, grips, many, onKeys, height, lifted, lead, wrist, thumbDown } = moment;
    const bar = moment.keys?.bar ?? 0;
    const pressed = GLASS_HEIGHT - 0.02;
    const clear = GLASS_HEIGHT + 0.42;
    const rest = blend(
      this.fingertips.map((tips) => tips[THUMB]),
      grips,
    );
    const over = atLeast(rest.y + (0.25 * many + 0.05) * height, clear) + lifted;
    const toBar = rest.y - GLASS_HEIGHT - KEY_HEIGHT * onKeys + 0.02;
    const goal = new Vector3(
      rest.x + wrist[0] + givesWay(lead[0]),
      lerp(over - toBar * bar - (moment.keys?.barTravel ?? 0), pressed, thumbDown),
      rest.z + wrist[1] + 0.2 * lead[1] - 0.75 * bar,
    );
    const spot = this.spotOfThumb(thumbDown);
    if (spot) {
      goal.x = lerp(goal.x, spot.x, thumbDown);
      goal.z = lerp(goal.z, spot.z, thumbDown);
    }

    const bend = ({ x, y, z }: Vector3) =>
      addBend(relaxed, { base: x, side: y, middle: z, last: 0 });
    this.thumbJoints = solveJoints(
      (joints) => fingertipAt(THUMB, bend(joints), hand),
      this.thumbJoints,
      {
        goal,
        care: new Vector3(0.7 + 1.8 * thumbDown, 1.6 + 0.9 * thumbDown, 0.7 + 1.8 * thumbDown),
        stiffness: new Vector3().setScalar(4 - 3.6 * thumbDown - 1.5 * bar),
        limits: THUMB_LIMITS,
        rounds: 5,
      },
    );

    const thumb = bend(this.thumbJoints);
    const adrift = degToRad(1 - thumbDown);
    thumb.base += 0.6 * adrift * wander(time, 11);
    thumb.middle += 0.8 * adrift * wander(0.8 * time, 12);
    const heightAt = (angle: number) =>
      fingertipAt(THUMB, { ...thumb, side: thumb.side + angle }, hand).y;
    const free = lerp(atLeast(heightAt(0), clear), goal.y, bar);
    thumb.side += solveHeight(heightAt, lerp(free, pressed, thumbDown), {
      nudge: 0.02,
      longestStep: 0.08,
    });
    this.before = { thumb, hand };
    return thumb;
  }

  /** Where the thumb came down, for as long as it stays. */
  private spotOfThumb(thumbDown: number): Vector3 | undefined {
    if (thumbDown <= 0) this.thumbSpot = undefined;
    else if (thumbDown > 0.999 && !this.thumbSpot && this.before) {
      this.thumbSpot = fingertipAt(THUMB, this.before.thumb, this.before.hand);
    }
    return this.thumbSpot;
  }

  private gripBend(finger: number, grips: number[]): Bend {
    return this.poses.reduce((sum, { bends }, i) => addBend(sum, bends[finger], grips[i]), {
      base: 0,
      side: 0,
      middle: 0,
      last: 0,
    });
  }
}

/** The thumb makes room when the index comes its way, and is not dragged against the hand when it
 * goes. */
function givesWay(lead: number): number {
  return 0.3 * lead - 0.2 * (Math.log1p(Math.exp(-lead / 0.4)) - Math.LN2);
}

function addBend(bend: Bend, by: Bend, times = 1): Bend {
  return {
    base: bend.base + by.base * times,
    side: bend.side + by.side * times,
    middle: bend.middle + by.middle * times,
    last: bend.last + by.last * times,
  };
}

function flat([x, z]: Offset): Vector3 {
  return new Vector3(x, 0, z);
}

function blend(values: Vector3[], shares: number[]): Vector3 {
  return values.reduce((sum, value, i) => sum.addScaledVector(value, shares[i]), new Vector3());
}

function about(axis: Vector3, angle: number): Quaternion {
  return new Quaternion().setFromAxisAngle(axis, angle);
}

/** A turn as the axis it goes about, as long as its angle: turns that can be blended. */
function rotationVector({ x, y, z, w }: Quaternion): Vector3 {
  const axis = new Vector3(x, y, z).multiplyScalar(w < 0 ? -1 : 1);
  const sine = axis.length();
  return axis.setLength(2 * Math.atan2(sine, Math.abs(w)));
}

function fromRotationVector(vector: Vector3): Quaternion {
  return about(vector.clone().normalize(), vector.length());
}
