import * as THREE from "three";
import type { Point } from "../helpers/rect";
import { loadPackedFile, type PackedFile } from "../helpers/packed-file";
import { FINGERTIPS } from "./fingertips";
import type { Hand } from "./hand";

/** One time some of the fingers touch the glass, in seconds. */
type Contact = {
  /** Which ones, by their place in `FINGERTIPS`. */
  fingers: number[];
  /** When they land, or when what they do is recognised as a gesture. */
  from: number;
  /** Missing when they are still down at the end. */
  up?: number;
  isGesture?: true;
};

/** A finger on the glass, or one that was. */
export type Touch = {
  /** Where its tip is, or was when it lifted. */
  fingertip: THREE.Vector3;
  /** Seconds since it lifted, 0 while it is down. */
  age: number;
  /** Whether it is one of the fingers that make a gesture. */
  isGesture: boolean;
};

/** A key struck: when, in seconds, and what it types, in lower case. */
export type Keystroke = { at: number; character: string };

/** The header of a movement's file. */
export type MovementHeader = {
  frames: number;
  fps: number;
  length: number;
  /** The size of the hand's own units, in centimetres. */
  scale: number;
  /** For each bone, the one it hangs from, or -1 for the wrist. */
  before: number[];
  /** Where each bone turns, in the hand at rest. */
  hinge: THREE.Vector3Tuple[];
  /** In the order they begin. */
  contacts: Contact[];
  /** When each gesture is complete: a double tap touches the glass twice, and is one. */
  recognised: number[];
  /** When one finger clicks. */
  clicks?: number[];
  /** Every key the hands strike, between the two of them. */
  typed?: Keystroke[];
};

/** Something that changes all along a movement: a row of numbers for each frame. */
type Track = { values: Float32Array; width: number };

export async function loadMovement(url: string): Promise<Movement> {
  return new Movement(await loadPackedFile<MovementHeader>(url));
}

/** How the hand moves over a trackpad for a while: what gestures it makes, and how it points and
 * scrolls between them. Every movement ends in the pose it starts in, so it can start again. */
export class Movement {
  /** In seconds. */
  readonly duration: number;
  /** When each gesture is complete, in seconds. */
  readonly recognisedAt: readonly number[];
  /** When one finger clicks, in seconds. */
  readonly clickedAt: readonly number[];
  /** In order. */
  readonly typed: readonly Keystroke[];

  private readonly header: MovementHeader;
  /** Three numbers a bone: a quaternion without its last one. */
  private readonly turns: Track;
  private readonly wristPlaces: Track;
  private readonly grips: Track;
  /** How far one finger has gone to point, two to scroll, and more to drag, where the movement does
   * it. */
  private readonly pointed?: Track;
  private readonly dragged?: Track;
  private readonly scrolled?: Track;
  private readonly hinges: THREE.Vector3[];
  /** The bones, each after the one it hangs from. */
  private readonly boneOrder: number[];
  private readonly boneTurns: THREE.Quaternion[];
  private readonly bonePlaces: THREE.Vector3[];
  private readonly boneSize: THREE.Vector3;

  constructor(file: PackedFile<MovementHeader>) {
    const { header } = file;
    this.header = header;
    this.duration = header.length;
    this.recognisedAt = header.recognised;
    this.clickedAt = header.clicks ?? [];
    this.typed = header.typed ?? [];
    this.turns = readTrack(file, "turn");
    this.wristPlaces = readTrack(file, "place");
    this.grips = readTrack(file, "mix");
    if (header.parts.point) this.pointed = readTrack(file, "point");
    if (header.parts.drag) this.dragged = readTrack(file, "drag");
    if (header.parts.roll) this.scrolled = readTrack(file, "roll");
    this.hinges = header.hinge.map((hinge) =>
      new THREE.Vector3(...hinge).multiplyScalar(header.scale),
    );
    this.boneOrder = fromTheWrist(header.before);
    this.boneTurns = header.before.map(() => new THREE.Quaternion());
    this.bonePlaces = header.before.map(() => new THREE.Vector3());
    this.boneSize = new THREE.Vector3().setScalar(header.scale);
  }

  /** Puts `hand` where it is at `time`. */
  pose(hand: Pick<Hand, "bones" | "setGrip">, time: number) {
    this.moveBones(time);
    hand.bones.forEach(({ matrixWorld }, bone) => {
      matrixWorld.compose(this.bonePlaces[bone], this.boneTurns[bone], this.boneSize);
    });
    hand.setGrip(this.rowAt(this.grips, time));
  }

  /** Puts `bonePlaces` and `boneTurns` where they are at `time`. */
  private moveBones(time: number) {
    const { from, to, mix } = this.framesAt(time);
    for (const bone of this.boneOrder) {
      const turn = this.boneTurns[bone];
      const place = this.bonePlaces[bone];
      this.readTurn(bone, from, turn).slerp(this.readTurn(bone, to, nextTurn), mix);

      const parent = this.header.before[bone];
      if (parent < 0) {
        place.fromArray(this.rowAt(this.wristPlaces, time));
      } else {
        // A bone and its parent meet at the hinge, wherever the parent has taken it.
        const hinge = this.hinges[bone];
        const parentTurn = this.boneTurns[parent];
        turn.premultiply(parentTurn);
        place.copy(this.bonePlaces[parent]);
        place.add(arm.copy(hinge).applyQuaternion(parentTurn));
        place.sub(arm.copy(hinge).applyQuaternion(turn));
      }
    }
  }

  /** The last touch of each finger by `time`, or none if it has yet to touch the glass. */
  touchesAt(time: number): (Touch | undefined)[] {
    return FINGERTIPS.map(({ bone, middle }, finger) => {
      const contact = this.header.contacts.findLast(
        ({ fingers, from }) => from <= time && fingers.includes(finger),
      );
      if (!contact) return undefined;
      const { up = Infinity, isGesture = false } = contact;
      this.moveBones(Math.min(time, up));
      const fingertip = new THREE.Vector3(...middle)
        .multiplyScalar(this.header.scale)
        .applyQuaternion(this.boneTurns[bone])
        .add(this.bonePlaces[bone]);
      return { fingertip, age: Math.max(0, time - up), isGesture };
    });
  }

  /** Seconds since the fingers of the last gesture lifted: 0 while they are down, and endless before
   * the first. */
  gestureAgeAt(time: number): number {
    const gesture = this.header.contacts.findLast((c) => c.isGesture && c.from <= time);
    return gesture ? Math.max(0, time - gesture.up!) : Infinity;
  }

  /** How far one finger has taken the pointer by `time`, in centimetres of glass: to the right, and
   * towards the person. */
  pointedAt(time: number): Point {
    return this.travelAt(this.pointed, time);
  }

  /** How far a gesture that lasts has gone by `time`, in the same way. */
  draggedAt(time: number): Point {
    return this.travelAt(this.dragged, time);
  }

  /** How far two fingers have taken what is under them by `time`, in centimetres of glass towards
   * the person. It coasts on for a moment after they lift. */
  scrolledAt(time: number): number {
    return this.scrolled ? this.rowAt(this.scrolled, time)[0] : 0;
  }

  private travelAt(track: Track | undefined, time: number): Point {
    if (!track) return { x: 0, y: 0 };
    const [x, y] = this.rowAt(track, time);
    return { x, y };
  }

  private rowAt({ values, width }: Track, time: number): number[] {
    const { from, to, mix } = this.framesAt(time);
    return Array.from({ length: width }, (_, i) =>
      THREE.MathUtils.lerp(values[from * width + i], values[to * width + i], mix),
    );
  }

  /** The frames either side of `time`, and how far it is from the first to the second. */
  private framesAt(time: number) {
    const last = this.header.frames - 1;
    const frame = THREE.MathUtils.clamp(time * this.header.fps, 0, last);
    const from = Math.floor(frame);
    return { from, to: Math.min(from + 1, last), mix: frame - from };
  }

  private readTurn(bone: number, frame: number, out: THREE.Quaternion) {
    const { values, width } = this.turns;
    const i = frame * width + bone * 3;
    const [x, y, z] = values.subarray(i, i + 3);
    return out.set(x, y, z, Math.sqrt(Math.max(0, 1 - x * x - y * y - z * z)));
  }
}

// Filled again for each bone, instead of a new one each time.
const nextTurn = new THREE.Quaternion();
const arm = new THREE.Vector3();

/** A track is packed as the change of the change between its frames. */
function readTrack({ header, ...file }: PackedFile<MovementHeader>, name: string): Track {
  const width = file.width(name);
  const packed = file.column(name);
  for (let pass = 0; pass < 2; pass++) {
    for (let i = width; i < packed.length; i++) packed[i] += packed[i - width];
  }
  const values = Float32Array.from(packed, (value) => value * header.units[name]);
  return { values, width };
}

function fromTheWrist(parents: number[], parent = -1): number[] {
  return parents.flatMap((p, bone) => (p === parent ? [bone, ...fromTheWrist(parents, bone)] : []));
}
