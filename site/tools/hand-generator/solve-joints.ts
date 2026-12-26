import { MathUtils, Matrix3, Vector3 } from "three";

/** What a finger is asked for, and what it would rather do. */
type Wish = {
  /** Where its tip should be. */
  goal: Vector3;
  /** How much each of the three directions counts. */
  care: Vector3;
  /** How much each joint would rather not leave the grip. */
  stiffness: Vector3;
  /** How much each joint would rather stay `where` it was. */
  steadiness?: { amount: number; where: Vector3 };
  /** How far each joint can go. */
  limits: { least: Vector3; most: Vector3 };
  rounds: number;
  /** The most a joint can change in one round. */
  longestStep?: number;
};

/** How far to turn a finger's three joints, in radians, for its tip to come as near its goal as it
 * comfortably can. `tipAt` says where that takes the tip. */
export function solveJoints(
  tipAt: (joints: Vector3) => Vector3,
  start: Vector3,
  { goal, care, stiffness, steadiness, limits, rounds, longestStep = Infinity }: Wish,
): Vector3 {
  const joints = start.clone().clamp(limits.least, limits.most);
  for (let round = 0; round < rounds; round++) {
    const tip = tipAt(joints);
    const slopes = slopesAt(tipAt, joints, tip).map((slope) => slope.multiply(care));
    // The straight line that the tip would follow from here has to end at the goal.
    const target = goal.clone().sub(tip).multiply(care);
    slopes.forEach((slope, k) => target.addScaledVector(slope, joints.getComponent(k)));

    const pull = new Vector3(...slopes.map((slope) => slope.dot(target)));
    const matrix = slopes.map((a, row) =>
      slopes.map((b, column) => a.dot(b) + (row === column ? stiffness.getComponent(row) : 0)),
    );
    if (steadiness) {
      pull.addScaledVector(steadiness.where, steadiness.amount);
      matrix.forEach((row, k) => (row[k] += steadiness.amount));
    }
    const [[a, b, c], [d, e, f], [g, h, i]] = matrix;
    const step = pull.applyMatrix3(new Matrix3(a, b, c, d, e, f, g, h, i).invert()).sub(joints);
    joints.add(step.clampScalar(-longestStep, longestStep));
    joints.clamp(limits.least, limits.most);
  }
  return joints;
}

const NUDGE = 0.01;

/** How the tip moves with each joint. */
function slopesAt(tipAt: (joints: Vector3) => Vector3, joints: Vector3, tip: Vector3): Vector3[] {
  return [0, 1, 2].map((k) => {
    const nudged = joints.clone().setComponent(k, joints.getComponent(k) + NUDGE);
    return tipAt(nudged).sub(tip).divideScalar(NUDGE);
  });
}

/** How far to turn one joint for the tip to be exactly at `height`: the last touch, after the
 * comfortable compromise of `solveJoints`. */
export function solveHeight(
  heightAt: (angle: number) => number,
  height: number,
  { nudge, longestStep }: { nudge: number; longestStep: number },
): number {
  let angle = 0;
  for (let round = 0; round < 4; round++) {
    const now = heightAt(angle);
    const slope = (heightAt(angle + nudge) - now) / nudge;
    angle += MathUtils.clamp((height - now) / slope, -longestStep, longestStep);
  }
  return angle;
}
