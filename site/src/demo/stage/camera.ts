import * as THREE from "three";
import type { DeviceName } from "../devices";
import type { Rect } from "../helpers/rect";
import type { Framing, ViewName } from "./views";

type View = {
  from: THREE.Vector3Tuple;
  lookAt: THREE.Vector3Tuple;
  /** Half the height that is in the picture, over the camera's distance. */
  halfHeight: number;
  /** The narrowest picture what matters fits in, as width over height. */
  minAspect: number;
};

/** Each device as whoever is using it sees it. */
const VIEWS: Record<DeviceName, { whole: View } & Partial<Record<ViewName, View>>> = {
  macbook: {
    whole: { from: [0.8, 58, 45], lookAt: [0, 6.6, -2.6], halfHeight: 0.38, minAspect: 0.95 },
    display: { from: [0.8, 37, 63.8], lookAt: [0, 12.6, -2], halfHeight: 0.224, minAspect: 0.72 },
    hands: { from: [1, 49, 22.5], lookAt: [1, 1.6, 2.3], halfHeight: 0.285, minAspect: 1.35 },
  },
  "magic-trackpad": {
    whole: { from: [0.9, 40, 24.1], lookAt: [0.9, 1, 8.2], halfHeight: 0.315, minAspect: 0.74 },
  },
};

/** The narrowest frame that what matters of a device fits in as a demo begins, as width over
 * height. */
export const narrowestFrame = (device: DeviceName): number => VIEWS[device].whole.minAspect;

/** The camera stands this many times farther than its view says, with a lens as much longer:
 * fingers seen from close by look too thick for their hand. */
const LONGER_LENS = 1.8;

/** One place the camera can be in, in numbers it can go through on its way to another. */
type Shot = {
  target: THREE.Vector3;
  /** Where the camera is from the target. */
  away: THREE.Spherical;
  /** Half the height of the frame, over the distance. */
  halfHeight: number;
};

/** The camera over a device. */
export class DeviceCamera extends THREE.PerspectiveCamera {
  private readonly views: (typeof VIEWS)[DeviceName];

  constructor(device: DeviceName) {
    super(20, 1, 1, 400);
    this.views = VIEWS[device];
  }

  /** Goes to where `framing` says, for a canvas this wide for its height. The device is in the
   * `frame` part of the canvas, in shares of it, which shows what is round it too. */
  place(framing: Framing, canvasAspect: number, frame: Rect) {
    const { x, y, width, height } = frame;
    const { target, away, halfHeight } = this.shotOf(framing, (width / height) * canvasAspect);
    this.position.setFromSpherical(away).add(target);
    this.lookAt(target);
    this.fov = THREE.MathUtils.radToDeg(2 * Math.atan(halfHeight));
    // In heights of the canvas. It sets the camera's aspect too.
    this.setViewOffset(width * canvasAspect, height, -x * canvasAspect, -y, canvasAspect, 1);
  }

  private shotOf(framing: Framing, aspect: number): Shot {
    if (typeof framing === "string") {
      return takeShot(this.views[framing] ?? this.views.whole, aspect);
    }
    const { from, to, progress } = framing;
    return mixShots(this.shotOf(from, aspect), this.shotOf(to, aspect), progress);
  }
}

function takeShot({ from, lookAt, halfHeight, minAspect }: View, aspect: number): Shot {
  const target = new THREE.Vector3(...lookAt);
  const away = new THREE.Spherical().setFromVector3(new THREE.Vector3(...from).sub(target));
  away.radius *= LONGER_LENS;
  return {
    target,
    away,
    // A narrower picture takes in more height instead of cutting the device off.
    halfHeight: (halfHeight / LONGER_LENS) * Math.max(1, minAspect / aspect),
  };
}

function mixShots(from: Shot, to: Shot, progress: number): Shot {
  const mix = (a: number, b: number) => THREE.MathUtils.lerp(a, b, progress);
  // Sizes go by shares, so the picture grows as much in each moment as in the one before.
  const mixSizes = (a: number, b: number) => a * (b / a) ** progress;
  return {
    target: from.target.clone().lerp(to.target, progress),
    away: new THREE.Spherical(
      mixSizes(from.away.radius, to.away.radius),
      mix(from.away.phi, to.away.phi),
      mix(from.away.theta, to.away.theta),
    ),
    halfHeight: mixSizes(from.halfHeight, to.halfHeight),
  };
}
