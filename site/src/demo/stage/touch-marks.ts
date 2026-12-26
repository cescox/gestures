import * as THREE from "three";
import { GLASS_HEIGHT, type Device } from "../devices/device";
import type { Touch } from "../hand/movement";
import { clamp } from "../helpers/progress";

/** How a touch is marked: how much of the dot and of the ring shows, and for how long once the
 * finger lifts, in seconds. The marks stay a while, then fade. */
type Look = { colour: number; dot: number; ring: number; stay: number; fade: number };

/** A tap is over too soon to be read, so its marks stay. */
const GESTURE: Look = { colour: 0x0070f5, dot: 0.42, ring: 0.95, stay: 0.3, fade: 0.6 };
/** A finger that points, scrolls or rests is felt and left alone, and our own app draws it in grey
 * too. */
const ANY_OTHER: Look = { colour: 0xe0e0e5, dot: 0.42, ring: 0, stay: 0, fade: 0.25 };

const MOST_FINGERS = 5;

const dotShape = new THREE.CircleGeometry(0.98, 64).rotateX(-Math.PI / 2);
const ringShape = new THREE.RingGeometry(0.9, 1.04, 72).rotateX(-Math.PI / 2);

type Shape = THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;

/** A dot under each finger on the glass: blue for those that make a gesture, with a ring that
 * spreads once they lift, and grey for any other. */
export class TouchMarks {
  readonly group = new THREE.Group();
  private readonly marks: { dot: Shape; ring: Shape }[];

  constructor(glass: Device["glass"]) {
    const edges = edgesOf(glass);
    this.marks = Array.from({ length: MOST_FINGERS }, () => ({
      dot: new THREE.Mesh(dotShape, createPaint(edges)),
      ring: new THREE.Mesh(ringShape, createPaint(edges)),
    }));
    for (const { dot, ring } of this.marks) this.group.add(dot, ring);
    this.group.position.y = GLASS_HEIGHT + 0.04;
  }

  /** Each is where `viewer` sees the fingertip against the glass. The place that the finger touches
   * is hidden under it, and from a slant a mark there looks beside it. */
  show(touches: (Touch | undefined)[], viewer: THREE.Vector3) {
    this.marks.forEach(({ dot, ring }, finger) => {
      const touch = touches[finger];
      const { colour, stay, fade, ...shown } = touch?.isGesture ? GESTURE : ANY_OTHER;
      const age = touch?.age ?? Infinity;
      const faded = clamp((age - stay) / fade);
      dot.visible = faded < 1;
      ring.visible = dot.visible && shown.ring > 0;
      if (!touch || !dot.visible) return;

      const toGlass = (viewer.y - GLASS_HEIGHT) / (viewer.y - touch.fingertip.y);
      const { x, z } = viewer.clone().lerp(touch.fingertip, toGlass);
      for (const { position, material } of [dot, ring]) {
        position.set(x, 0, z);
        material.color.set(colour);
      }
      dot.material.opacity = shown.dot * (1 - faded);
      ring.material.opacity = shown.ring * (1 - faded ** 2);
      const spread = 1 - (1 - Math.min(1, age / (stay + fade))) ** 3;
      ring.scale.setScalar(1 + 0.32 * spread);
    });
  }
}

/** Marks are cut off at the edges of the glass, which feels nothing past them. */
function edgesOf({ x, z, width, depth }: Device["glass"]): THREE.Plane[] {
  return [
    new THREE.Plane(new THREE.Vector3(1, 0, 0), width / 2 - x),
    new THREE.Plane(new THREE.Vector3(-1, 0, 0), width / 2 + x),
    new THREE.Plane(new THREE.Vector3(0, 0, 1), depth / 2 - z),
    new THREE.Plane(new THREE.Vector3(0, 0, -1), depth / 2 + z),
  ];
}

const createPaint = (clippingPlanes: THREE.Plane[]) =>
  new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, clippingPlanes });
