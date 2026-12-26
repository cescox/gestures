import { MathUtils, Matrix4, Quaternion, Vector3, type Vector3Tuple } from "three";
import { FINGERTIPS } from "../../src/demo/hand/fingertips.ts";
import { smooth } from "./easing.ts";
import hand from "./hand.json" with { type: "json" };

export type Side = "right" | "left";

/** The ways a hand is held on a Mac: with one, three or four fingers on the glass, or on the keys. */
export const GRIPS = ["one", "three", "four", "keys"] as const;
export type Grip = (typeof GRIPS)[number];

/** How a finger is bent at each joint, and turned aside at its first, in radians from how the hand
 * was scanned. */
export type Bend = { base: number; side: number; middle: number; last: number };

/** A hand at one moment, on the desk. */
export type Pose = {
  /** From the index on, the thumb last. */
  bends: Bend[];
  turn: Quaternion;
  place: Vector3;
  elbow: Vector3;
};

/** Where a bone takes what is on it, in the hand's own units. */
type Bone = { turn: Quaternion; place: Vector3 };

/** The end of a finger that touches the glass. Its skin moves with the finger's three bones: each
 * point goes some of the way with each. */
type Tip = {
  /** For each bone, how much of the tip it moves, and the middle of that part. */
  shares: number[];
  middles: Vector3[];
  /** The points that can be the lowest. */
  skin: { point: Vector3; shares: number[] }[];
};

type Finger = {
  /** Where each of its three bones turns, and its end. */
  joints: Vector3[];
  /** What each bends about. */
  axes: Vector3[];
  /** The bone in the palm, which doesn't move. A thumb has none. */
  palm?: Bone & { joint: Vector3 };
  /** Which way each bone points, seen from above. A thumb goes where its joints take it. */
  headings?: number[];
  tip: Tip;
};

/** Centimetres in the hand's own unit. */
export const SCALE = hand.scale;
export const THUMB = 4;
/** The bone of the wrist, after those of the fingers. The one of the forearm is last. */
const WRIST = 19;

const vector = (values: number[]) => new Vector3(...(values as Vector3Tuple));
const wrist = vector(hand.wrist);
const forearm = vector(hand.forearm);
const up = vector(hand.up);
const right = vector(hand.right);
const ahead = vector(hand.ahead);

const fingers = hand.fingers.map((finger): Finger => {
  const joints = finger.joints.map(vector);
  const tip = {
    shares: finger.tip.shares,
    middles: finger.tip.middles.map(vector),
    skin: finger.tip.skin.map(([x, y, z, ...shares]) => ({ point: vector([x, y, z]), shares })),
  };
  const axes = finger.axes.map(vector);
  if (!finger.palmTurn) return { joints, axes, tip };
  const [joint, ...rest] = joints;
  const turn = new Quaternion().fromArray(finger.palmTurn);
  const palm = { turn, place: placeAbout(joint, turn), joint };
  return { joints: rest, axes, palm, headings: finger.headings, tip };
});

/** For each bone, the one it hangs from, or -1 for the wrist, and where it turns: the header of a
 * movement's file. */
export const HIERARCHY = (() => {
  const before: number[] = [];
  const hinge: Vector3[] = [];
  for (const { joints, palm } of fingers) {
    const bones = palm ? [palm.joint, ...joints.slice(0, 3)] : joints.slice(0, 3);
    bones.forEach((joint, i) => {
      before.push(i ? before.length - 1 : WRIST);
      hinge.push(joint);
    });
  }
  return { before: [...before, -1, WRIST], hinge: [...hinge, wrist, forearm] };
})();

export function gripPose(grip: Grip, side: Side): Pose {
  const pose = hand.grips[grip === "keys" ? (`keys-${side}` as const) : grip];
  return {
    bends: pose.fingers,
    turn: new Quaternion().fromArray(pose.turn),
    place: vector(pose.place),
    elbow: vector(pose.elbow),
  };
}

/** Where the wrist is from the hand's place, turned by `turn`. */
export function wristOf(turn: Quaternion): Vector3 {
  return wrist.clone().multiplyScalar(SCALE).applyQuaternion(turn);
}

/** The middle of a fingertip on the desk, at the height of its lowest point. */
export function fingertipAt(
  finger: number,
  bend: Bend,
  { turn, place }: Pick<Pose, "turn" | "place">,
): Vector3 {
  const { tip } = fingers[finger];
  const bones = bonesOf(finger, bend);
  const middle = new Vector3();
  bones.forEach((bone, k) => {
    middle.add(tip.middles[k].clone().applyQuaternion(bone.turn));
    middle.addScaledVector(bone.place, tip.shares[k]);
  });
  middle.multiplyScalar(SCALE).applyQuaternion(turn).add(place);

  // How high a point is on the desk, without its other two coordinates: this is most of the work.
  const upInHand = new Vector3(0, SCALE, 0).applyQuaternion(turn.clone().conjugate());
  const heights = bones.map((bone) => ({
    along: upInHand.clone().applyQuaternion(bone.turn.clone().conjugate()),
    at: upInHand.dot(bone.place),
  }));
  let lowest = Infinity;
  for (const { point, shares } of tip.skin) {
    let height = 0;
    for (let k = 0; k < 3; k++) height += shares[k] * (heights[k].along.dot(point) + heights[k].at);
    lowest = Math.min(lowest, height);
  }
  return middle.setY(lowest + place.y);
}

/** How every bone is turned on the desk, and where the wrist is. */
export function bonesAt({ bends, turn, place, elbow }: Pose): {
  turns: Quaternion[];
  wrist: Vector3;
} {
  const turns = bends.flatMap((bend, finger) => {
    const { palm } = fingers[finger];
    const bones = palm ? [palm, ...bonesOf(finger, bend)] : bonesOf(finger, bend);
    return bones.map((bone) => turn.clone().multiply(bone.turn));
  });
  return { turns: [...turns, turn, forearmTurn(turn, place, elbow)], wrist: place };
}

/** Where a finger's joints are on the desk, from the first one to its end. */
export function jointsAt(finger: number, { bends, turn, place }: Pose): Vector3[] {
  const { joints } = fingers[finger];
  const bones = bonesOf(finger, bends[finger]);
  return joints.map((joint, i) => {
    const bone = bones[Math.min(i, bones.length - 1)];
    const inHand = joint.clone().applyQuaternion(bone.turn).add(bone.place);
    return inHand.multiplyScalar(SCALE).applyQuaternion(turn).add(place);
  });
}

/** Where the site's marks go: the middle of each fingertip as the cameras see it, from how the bones
 * are turned. */
export function fingertipMiddles({ turns, wrist: place }: ReturnType<typeof bonesAt>): Vector3[] {
  return FINGERTIPS.map(({ bone, middle }) => {
    const chain = [bone];
    while (HIERARCHY.before[chain[0]] >= 0) chain.unshift(HIERARCHY.before[chain[0]]);
    // From the wrist out: a bone and the one it hangs from meet at the hinge.
    const at = place.clone();
    chain.slice(1).forEach((child, i) => {
      const hinge = HIERARCHY.hinge[child].clone().multiplyScalar(SCALE);
      at.add(hinge.clone().applyQuaternion(turns[chain[i]]));
      at.sub(hinge.applyQuaternion(turns[child]));
    });
    return at.add(vector(middle).multiplyScalar(SCALE).applyQuaternion(turns[bone]));
  });
}

/** Where each bone of a finger is in the hand, from the palm on. */
function bonesOf(finger: number, bend: Bend): Bone[] {
  const { joints, axes, palm, headings } = fingers[finger];
  const bones: Bone[] = [];
  let before: Bone = palm ?? { turn: new Quaternion(), place: new Vector3() };
  [bend.base, bend.middle, bend.last].forEach((angle, k) => {
    const joint = joints[k];
    const along = joints[k + 1].clone().sub(joint).normalize();
    const turn = new Quaternion().setFromAxisAngle(axes[k], angle);
    if (!headings && k === 0) {
      const aside = along.clone().cross(axes[k]);
      turn.premultiply(new Quaternion().setFromAxisAngle(along, hand.thumbTwist));
      turn.premultiply(new Quaternion().setFromAxisAngle(aside, bend.side));
    }
    turn.premultiply(before.turn);
    if (headings) straighten(turn, along, headings[k] - bend.side);
    const place = joint.clone().applyQuaternion(before.turn).add(before.place);
    place.sub(joint.clone().applyQuaternion(turn));
    before = { turn, place };
    bones.push(before);
  });
  return bones;
}

/** Turns a bone back onto its finger's line: seen from above, a finger is straight however far it is
 * bent. One bent past straight down points backwards along the same line, and stays. One across the
 * line is let be, or it would jump from one way to the other. */
function straighten(turn: Quaternion, along: Vector3, heading: number) {
  const direction = along.clone().applyQuaternion(turn);
  const x = direction.dot(right);
  const z = direction.dot(ahead);
  const flatness = smooth((Math.hypot(x, z) - 0.12) / 0.3);
  const off =
    MathUtils.euclideanModulo(Math.atan2(x, z) - heading + Math.PI / 2, Math.PI) - Math.PI / 2;
  const isAcross = smooth((Math.abs(off) - 1.25) / 0.3);
  turn.premultiply(new Quaternion().setFromAxisAngle(up, off * (1 - isAcross) * flatness));
}

/** What a bone's place is if it turns about `joint`. */
function placeAbout(joint: Vector3, turn: Quaternion): Vector3 {
  return joint.clone().sub(joint.clone().applyQuaternion(turn));
}

/** The forearm goes from the wrist to the elbow, whatever the hand does. The skin at the wrist was
 * joined to it with the hand in the grip of three fingers. */
function forearmTurn(turn: Quaternion, place: Vector3, elbow: Vector3): Quaternion {
  return towardsElbow(turn, place, elbow).multiply(forearmInHand);
}

function towardsElbow(turn: Quaternion, place: Vector3, elbow: Vector3): Quaternion {
  const start = forearm.clone().multiplyScalar(SCALE).applyQuaternion(turn).add(place);
  const along = elbow.clone().sub(start).normalize();
  const across = new Vector3(1, 0, 0).applyQuaternion(turn);
  across.addScaledVector(along, -across.dot(along)).normalize();
  const basis = new Matrix4().makeBasis(across, along.clone().cross(across), along);
  return new Quaternion().setFromRotationMatrix(basis);
}

const joined = gripPose("three", "right");
const forearmInHand = towardsElbow(joined.turn, joined.place, joined.elbow)
  .conjugate()
  .multiply(joined.turn);
