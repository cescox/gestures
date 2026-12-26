import * as THREE from "three";
import type { PackedFile } from "../helpers/packed-file";
import type { Folds } from "./skin";
import { rebuildTriangles } from "./triangles";

/** The header of `hand.packed`. */
export type HandHeader = {
  /** The size of the hand's own units, in centimetres. */
  scale: number;
  points: number;
  faces: number;
  bones: number;
  /** The middle of the hand, which its points are packed around. */
  off: THREE.Vector3Tuple;
  /** How each grip's bones are turned, as quaternions, and where they are. */
  poses: GripPose[];
  folds: Folds;
};

type GripPose = { q: number[]; t: number[] };

/** Which bones hold each point, and how much each does: `BONES_PER_POINT` of them a point. */
type SkinWeights = { bones: Uint8Array; shares: Float32Array };

const BONES_PER_POINT = 4;

/** The hand's geometry: at rest, with its bones' weights and a morph target for each grip. */
export function buildShape(file: PackedFile<HandHeader>): THREE.BufferGeometry {
  const { header, column, width } = file;
  const { points, units } = header;
  const { indices, origins } = rebuildTriangles(
    column("step"),
    column("far"),
    header.faces,
    points,
  );
  const decode = (name: string, guess: Guess) =>
    addGuesses(column(name), width(name), origins, guess).map((value) => value * units[name]);

  const rest = decode("rest", "pastTheEdge").map((value, i) => value + header.off[i % 3]);
  // The flesh is worked out for three grips, with one, three and four fingers on the glass, and a
  // hand blends them. It was scanned in the middle one, which has no change to pack.
  const grips = [
    decode("shape0", "middleOfTheEdge"),
    new Float32Array(points * 3),
    decode("shape2", "middleOfTheEdge"),
  ];
  const weights = readWeights(file, origins);
  const normals = header.poses.map((pose, i) =>
    normalsInGrip(pose, header.scale, rest, grips[i], indices, weights),
  );
  const [, scanNormals] = normals;

  const geometry = new THREE.BufferGeometry();
  const set = (name: string, values: THREE.TypedArray, size: number) =>
    geometry.setAttribute(name, new THREE.BufferAttribute(values, size));
  geometry.setIndex(new THREE.BufferAttribute(indices, 1));
  set("position", rest, 3);
  set("normal", scanNormals, 3);
  set("skinIndex", weights.bones, BONES_PER_POINT);
  set("skinWeight", weights.shares, BONES_PER_POINT);
  set("blood", decode("red", "middleOfTheEdge"), 1);
  set("openness", decode("open", "middleOfTheEdge"), 1);
  set("thumbness", thumbShares(weights, header.folds.bones), 1);

  geometry.morphTargetsRelative = true;
  geometry.morphAttributes.position = grips.map((grip) => new THREE.BufferAttribute(grip, 3));
  geometry.morphAttributes.normal = normals.map(
    (grip) =>
      new THREE.BufferAttribute(
        grip.map((value, i) => value - scanNormals[i]),
        3,
      ),
  );
  return geometry;
}

/** Where a point is expected to be, seen from the edge it was added at. */
type Guess = "pastTheEdge" | "middleOfTheEdge";

/** A column is packed as how far each value is from a guess made from the points before it. */
function addGuesses(
  packed: Int32Array,
  width: number,
  origins: Int32Array,
  guess: Guess,
): Float32Array {
  const values = packed.slice();
  for (let i = 0; i < values.length / width; i++) {
    const [a, b, across] = origins.subarray(i * 3, i * 3 + 3);
    if (a < 0) continue;
    for (let k = 0; k < width; k++) {
      const atA = values[a * width + k];
      const atB = values[b * width + k];
      if (b < 0) values[i * width + k] += atA;
      else if (guess === "pastTheEdge")
        values[i * width + k] += atA + atB - values[across * width + k];
      else values[i * width + k] += (atA + atB) >> 1;
    }
  }
  return Float32Array.from(values);
}

/** A point is held by the same bones as one of the points it was added at, or by a new set; its
 * shares are packed as the change from the mean of theirs. */
function readWeights({ header, column }: PackedFile<HandHeader>, origins: Int32Array): SkinWeights {
  const { points, bones: boneCount, units } = header;
  const source = column("who");
  const newSets = column("sets");
  const changes = column("weight");
  const NEW_SET = 2;

  const bones = new Uint8Array(points * BONES_PER_POINT);
  const shares = new Float32Array(points * BONES_PER_POINT);
  const wholeShare = Math.round(1 / units.weight);
  /** Every bone's share of every point, in packed units. */
  const packedShares = new Int32Array(points * boneCount);
  let setsRead = 0;
  for (let i = 0; i < points; i++) {
    const at = i * BONES_PER_POINT;
    const near = [origins[i * 3], origins[i * 3 + 1]].filter((origin) => origin >= 0);
    if (source[i] < NEW_SET) {
      const from = near[source[i]] * BONES_PER_POINT;
      bones.copyWithin(at, from, from + BONES_PER_POINT);
    } else {
      for (let k = 0; k < BONES_PER_POINT; k++) bones[at + k] = newSets[setsRead++];
    }

    let left = wholeShare;
    for (let k = 0; k < BONES_PER_POINT; k++) {
      const bone = bones[at + k];
      const shareAt = (origin: number) => packedShares[origin * boneCount + bone];
      const guess = near.length ? (shareAt(near[0]) + shareAt(near[near.length - 1])) >> 1 : 0;
      const isLast = k === BONES_PER_POINT - 1;
      const share = isLast ? left : guess + changes[i * 3 + k];
      left -= share;
      packedShares[i * boneCount + bone] = share;
      shares[at + k] = share / wholeShare;
    }
  }
  return { bones, shares };
}

/** 1 on the thumb and 0 on the hand, passing from one to the other round the thumb's base. */
function thumbShares({ bones, shares }: SkinWeights, [base, ...rest]: number[]): Float32Array {
  const thumb = new Float32Array(bones.length / BONES_PER_POINT);
  bones.forEach((bone, i) => {
    const part = bone === base ? 0.35 : rest.includes(bone) ? 1 : 0;
    thumb[Math.floor(i / BONES_PER_POINT)] += shares[i] * part;
  });
  return thumb.map((share) => THREE.MathUtils.smoothstep(share, 0.35, 0.75));
}

/** Which way the skin faces in a grip. Worked out with the bones as the grip has them, then turned
 * back to the hand at rest, where three expects normals to be. */
function normalsInGrip(
  { q, t }: GripPose,
  scale: number,
  rest: Float32Array,
  change: Float32Array,
  indices: Uint32Array,
  { bones, shares }: SkinWeights,
): Float32Array {
  const points = rest.length / 3;
  const size = new THREE.Vector3().setScalar(scale);
  const matrices = Array.from({ length: t.length / 3 }, (_, bone) => {
    const place = new THREE.Vector3().fromArray(t, bone * 3);
    const turn = new THREE.Quaternion().fromArray(q, bone * 4).normalize();
    return new THREE.Matrix4().compose(place, turn, size).elements;
  });

  /** How each point is turned, as a 3 by 3 matrix row by row, and where it is in the grip. */
  const turns = new Float32Array(points * 9);
  const places = new Float32Array(points * 3);
  for (let i = 0; i < points; i++) {
    const x = rest[i * 3] + change[i * 3];
    const y = rest[i * 3 + 1] + change[i * 3 + 1];
    const z = rest[i * 3 + 2] + change[i * 3 + 2];
    for (let k = 0; k < BONES_PER_POINT; k++) {
      const share = shares[i * BONES_PER_POINT + k];
      if (!share) continue;
      const m = matrices[bones[i * BONES_PER_POINT + k]];
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) turns[i * 9 + c * 3 + r] += share * m[c * 4 + r];
        places[i * 3 + r] += share * (m[r] * x + m[4 + r] * y + m[8 + r] * z + m[12 + r]);
      }
    }
  }

  const facing = facingOf(places, indices);
  const normals = new Float32Array(points * 3);
  for (let i = 0; i < points; i++) {
    for (let c = 0; c < 3; c++) {
      for (let r = 0; r < 3; r++) {
        normals[i * 3 + c] += turns[i * 9 + c * 3 + r] * facing[i * 3 + r];
      }
    }
    const length = Math.hypot(normals[i * 3], normals[i * 3 + 1], normals[i * 3 + 2]) || 1;
    for (let c = 0; c < 3; c++) normals[i * 3 + c] /= length;
  }
  return normals;
}

/** Which way the surface faces at each point, as three works it out. */
function facingOf(places: Float32Array, indices: Uint32Array): ArrayLike<number> {
  const surface = new THREE.BufferGeometry();
  surface.setAttribute("position", new THREE.BufferAttribute(places, 3));
  surface.setIndex(new THREE.BufferAttribute(indices, 1));
  surface.computeVertexNormals();
  return surface.attributes.normal.array;
}
