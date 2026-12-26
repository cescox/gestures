import { Bone, BufferGeometry, Material, Matrix4 } from "three";
import { expect, test } from "vitest";
import { Hand } from "./hand";

const moveTo = (bone: Bone, x: number) => bone.matrixWorld.makeTranslation(x, 0, 0);

test("on its way from one posture to another, the hand is between the two in all of it", () => {
  const shape = new BufferGeometry();
  const paint = new Material();
  const hand = new Hand(
    { shape, shadowShape: shape, skin: paint, sleeveShape: shape, cloth: paint, boneCount: 1 },
    "right",
    0,
  );
  moveTo(hand.bones[0], 2);
  hand.setGrip([1, 0, 0]);
  const before = hand.posture;

  moveTo(hand.bones[0], 6);
  hand.setGrip([0, 1, 0]);
  hand.goBackTowards(before, 0.25);
  expect(hand.posture.grip).toEqual([0.75, 0.25, 0]);
  expect(hand.posture.bones).toEqual([new Matrix4().makeTranslation(3, 0, 0)]);
});
