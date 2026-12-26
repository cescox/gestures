import * as THREE from "three";
import { breathe } from "../helpers/breathe";
import { loadPackedFile } from "../helpers/packed-file";
import { coarserShape } from "./coarser-shape";
import handUrl from "./hand.packed?url";
import { createOutline } from "./outline";
import { buildShape, type HandHeader } from "./shape";
import { loadFolds, createSkin } from "./skin";
import { createCloth, createSleeveShape } from "./sleeve";

type HandParts = {
  shape: THREE.BufferGeometry;
  /** The one that throws the shadows, with half the points: every sun draws it again. */
  shadowShape: THREE.BufferGeometry;
  skin: THREE.Material;
  sleeveShape: THREE.BufferGeometry;
  cloth: THREE.Material;
  boneCount: number;
};

/** How fine the shape that throws the shadows is, in centimetres. */
const SHADOW_CELL = 0.35;
/** How deep an edge is, for the ink to go round it, in centimetres. A finger over another is one, and
 * a crease of the palm is not; the hem is right over the wrist. */
const EDGE = { hand: 0.85, sleeve: 0.2 };
/** Says how far the hand is, for what is drawn after it, and draws nothing. */
const depthOnly = new THREE.MeshBasicMaterial({ colorWrite: false, transparent: true });
/** Throws the shadow and draws nothing. A copy, and with the shadow side of the sleeve, or it would
 * need graphics programs of its own. */
const shadowOnly = depthOnly.clone();
shadowOnly.depthWrite = false;
shadowOnly.shadowSide = THREE.DoubleSide;

let parts: Promise<HandParts> | undefined;

export type Side = "right" | "left";

/** A hand of its own for each demo. They all share one shape, one skin and one sleeve, made once.
 * What its fingers touch is no higher than `touchedHeight`. */
export async function loadHand(side: Side, touchedHeight: number): Promise<Hand> {
  parts ??= loadParts();
  try {
    return new Hand(await parts, side, touchedHeight);
  } catch (error) {
    // The next demo tries again.
    parts = undefined;
    throw error;
  }
}

async function loadParts(): Promise<HandParts> {
  const [file, folds] = await Promise.all([loadPackedFile<HandHeader>(handUrl), loadFolds()]);
  const { header } = file;
  const shape = buildShape(file);
  await breathe();
  const shadowShape = coarserShape(shape, SHADOW_CELL / header.scale);
  await breathe();
  return {
    shape,
    shadowShape,
    skin: createSkin(folds, header.folds),
    sleeveShape: createSleeveShape(header.poses.length),
    cloth: createCloth(),
    boneCount: header.bones,
  };
}

/** How a hand is held at one moment. */
type Posture = { bones: THREE.Matrix4[]; grip: number[] };

/** The scan of a real right hand, moved by its bones, in a sleeve and drawn round in ink. A left one
 * is the same hand in a mirror, and so are its movements. */
export class Hand {
  readonly body = new THREE.Group();
  /** Each is placed on the desk by a movement, in centimetres; none hangs from another. */
  readonly bones: THREE.Bone[];

  private readonly meshes: THREE.SkinnedMesh[];

  constructor(
    { shape, shadowShape, skin, sleeveShape, cloth, boneCount }: HandParts,
    side: Side,
    touchedHeight: number,
  ) {
    this.bones = Array.from({ length: boneCount }, () => new THREE.Bone());
    const shadow = new THREE.SkinnedMesh(shadowShape, shadowOnly);
    shadow.castShadow = true;
    const depth = new THREE.SkinnedMesh(shape, depthOnly);
    const outline = createOutline(shape, EDGE.hand, touchedHeight);
    const skinned = new THREE.SkinnedMesh(shape, skin);
    skinned.receiveShadow = true;

    const sleeve = new THREE.SkinnedMesh(sleeveShape, cloth);
    sleeve.castShadow = sleeve.receiveShadow = true;
    const sleeveOutline = createOutline(sleeveShape, EDGE.sleeve, touchedHeight);
    this.meshes = [shadow, depth, outline, skinned, sleeve, sleeveOutline];

    // Over whatever else is see-through, as the marks of a touch are.
    depth.renderOrder = 1;
    outline.renderOrder = sleeveOutline.renderOrder = 2;
    skinned.renderOrder = 3;

    const skeleton = new THREE.Skeleton(this.bones);
    for (const mesh of this.meshes) {
      // In three's usual mode the mirror of a left hand would cancel itself out.
      mesh.bindMode = THREE.DetachedBindMode;
      mesh.bind(skeleton);
      // The bones take it far from where three thinks its points are.
      mesh.frustumCulled = false;
      // Or three works it out from every point and bone, only to know what to draw first.
      mesh.boundingSphere = new THREE.Sphere();
      this.body.add(mesh);
    }
    if (side === "left") this.body.scale.x = -1;
  }

  /** How much of each grip the hand is in, adding up to 1. */
  setGrip(shares: number[]) {
    for (const mesh of this.meshes) mesh.morphTargetInfluences = shares;
  }

  get posture(): Posture {
    return {
      bones: this.bones.map(({ matrixWorld }) => matrixWorld.clone()),
      grip: this.meshes[0].morphTargetInfluences!,
    };
  }

  /** Takes it back towards how it was held `before`: all the way at 0, and not at all at 1. */
  goBackTowards(before: Posture, progress: number) {
    this.bones.forEach(({ matrixWorld }, i) => {
      const [from, to] = [partsOf(before.bones[i]), partsOf(matrixWorld)];
      matrixWorld.compose(
        from.place.lerp(to.place, progress),
        from.turn.slerp(to.turn, progress),
        to.size,
      );
    });
    const grip = this.meshes[0].morphTargetInfluences!;
    this.setGrip(grip.map((to, i) => THREE.MathUtils.lerp(before.grip[i], to, progress)));
  }
}

function partsOf(matrix: THREE.Matrix4) {
  const [place, turn, size] = [new THREE.Vector3(), new THREE.Quaternion(), new THREE.Vector3()];
  matrix.decompose(place, turn, size);
  return { place, turn, size };
}
