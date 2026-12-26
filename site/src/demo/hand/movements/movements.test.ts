import { readFile } from "node:fs/promises";
import { basename } from "node:path";
import { Bone, DetachedBindMode, Skeleton, SkinnedMesh, Vector3 } from "three";
import { expect, test } from "vitest";
import { unpack } from "../../helpers/packed-file";
import { Movement, type MovementHeader } from "../movement";
import { buildShape, type HandHeader } from "../shape";
import { movements } from "./index";

/** In centimetres, and in the bones' own turns: less than anyone can see. */
const UNSEEN = 0.02;

/** Every movement, and the one for the other hand where there is one. */
const files = Object.values(movements)
  .flat()
  .map((url) => basename(url, ".packed"));

async function readMovement(name: string): Promise<Movement> {
  const bytes = await readFile(new URL(`${name}.packed`, import.meta.url));
  return new Movement(await unpack<MovementHeader>(new Blob([bytes]).stream()));
}

/** Every bone's place and turn, and the hand's grip, at a moment of a movement: numbers in a
 * row. */
function poseAt(movement: Movement, time: number): number[] {
  const bones = Array.from({ length: 21 }, () => new Bone());
  let grip: number[] = [];
  movement.pose({ bones, setGrip: (shares) => (grip = shares) }, time);
  return [...bones.flatMap((bone) => bone.matrixWorld.elements), ...grip];
}

test.for(files)("%s ends as it starts, so it can start again", async (name) => {
  const movement = await readMovement(name);
  const start = poseAt(movement, 0);
  const end = poseAt(movement, movement.duration);
  expect(Math.max(...end.map((value, i) => Math.abs(value - start[i])))).toBeLessThan(UNSEEN);
});

test("the opening leaves the pointer where it found it, for its next round", async () => {
  const movement = await readMovement("six-gestures");
  const pointed = movement.pointedAt(movement.duration);
  const dragged = movement.draggedAt(movement.duration);
  expect(Math.hypot(pointed.x + dragged.x, pointed.y + dragged.y)).toBeLessThan(UNSEEN);
});

test.for(files)("%s has what it does in order, and time after the last", async (name) => {
  const { duration, recognisedAt, clickedAt, typed } = await readMovement(name);
  const all = [recognisedAt, clickedAt, typed.map(({ at }) => at)];
  expect(all.flat().length).toBeGreaterThan(0);
  for (const times of all) expect(times).toEqual(times.toSorted((a, b) => a - b));
  expect(Math.max(...all.flat())).toBeLessThan(duration - 1);
});

const withTouches = files.filter((name) => name !== "typing-left");
test.for(withTouches)("%s has each touch at the end of its finger", async (name) => {
  const movement = await readMovement(name);
  const bytes = await readFile(new URL("../hand.packed", import.meta.url));
  const shape = buildShape(await unpack<HandHeader>(new Blob([bytes]).stream()));
  const bones = Array.from({ length: 21 }, () => new Bone());
  const hand = new SkinnedMesh(shape);
  hand.bindMode = DetachedBindMode;
  hand.bind(new Skeleton(bones));
  const { skinIndex, skinWeight } = shape.attributes;
  /** The points of the skin that move with the last bone of each finger, from the index on, the
   * thumb last. */
  const skinOfTips = [3, 7, 11, 15, 18].map((bone) =>
    Array.from({ length: skinIndex.count }, (_, point) => point).filter((point) =>
      [0, 1, 2, 3].some(
        (i) => skinIndex.getComponent(point, i) === bone && skinWeight.getComponent(point, i) > 0.5,
      ),
    ),
  );

  for (let time = 0; time < movement.duration; time += 0.1) {
    movement.touchesAt(time).forEach((touch, finger) => {
      if (!touch) return;
      // It stays where the finger was when it lifted.
      movement.pose(
        { bones, setGrip: (shares) => (hand.morphTargetInfluences = shares) },
        time - touch.age,
      );
      const skin = skinOfTips[finger].map((point) => hand.getVertexPosition(point, new Vector3()));
      const middle = skin.reduce((sum, place) => sum.add(place), new Vector3());
      middle.divideScalar(skin.length);
      // Centimetres: less than half a finger.
      expect(touch.fingertip.distanceTo(middle)).toBeLessThan(0.6);
    });
  }
});

test("a finger that rests makes no gesture, even beside those that do", async () => {
  const typing = await readMovement("typing");
  const downAt = (time: number) =>
    typing.touchesAt(time).map((touch) => touch?.age === 0 && touch.isGesture);
  const hand = typing.touchesAt(9.5);
  expect(hand.map((touch) => touch?.age)).toEqual([0, 0, 0, 0, 0]);
  expect(downAt(9.5)).toEqual([false, false, false, false, false]);
  expect(downAt(13.97)).toEqual([true, true, true, false, false]);
  expect(typing.touchesAt(13.97)[4]!.age).toBe(0);
});

test("only the right hand makes gestures", async () => {
  const [right, left] = await Promise.all(["typing", "typing-left"].map(readMovement));
  expect(right.recognisedAt).toHaveLength(1);
  expect(left.recognisedAt).toEqual([]);
});
