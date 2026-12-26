import * as THREE from "three";
import type { DeviceName } from "../devices";
import type { Device } from "../devices/device";
import type { Hand } from "../hand/hand";
import type { Movement } from "../hand/movement";
import { breathe } from "../helpers/breathe";
import { createRenderer } from "../helpers/create-renderer";
import { isWebKit } from "../helpers/is-webkit";
import { compilePrograms, drawUnseen } from "../helpers/prepare-to-draw";
import { mixRects, type Rect } from "../helpers/rect";
import { DeviceCamera } from "./camera";
import { createDesk, createSuns } from "./lighting";
import { TouchMarks } from "./touch-marks";
import type { Framing } from "./views";

/** The hands at one moment, with a movement for each. */
type Pose = { movements: Movement[]; time: number };

/** A pose the hands are still on their way from, and how much of the way they have done, from 0 to
 * 1. */
type PoseBefore = Pose & { progress: number };

/** The parts of the page to have the device in: at first, and once it has grown. */
export type Frames = { first: HTMLElement; grown?: HTMLElement };

/** The hands over a device, with nothing behind them but their shadows. */
export class Stage {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera: DeviceCamera;
  private readonly marks: TouchMarks;
  /** A part of the device's picture on a canvas of its own, for Safari. */
  private readonly cutOut = document.createElement("canvas");

  /** The first hand is the one whose touches are marked. */
  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly frames: Frames,
    deviceName: DeviceName,
    private readonly device: Device,
    private readonly hands: Hand[],
    reflections: THREE.Texture,
  ) {
    this.renderer = createRenderer({ canvas, antialias: true, alpha: true });
    this.renderer.localClippingEnabled = true;

    this.camera = new DeviceCamera(deviceName);
    this.marks = new TouchMarks(device.glass);
    this.scene.add(...createSuns(), createDesk(device.deskHeight));
    this.scene.add(device.body, ...hands.map(({ body }) => body), this.marks.group);

    this.scene.environment = reflections;
    this.scene.environmentIntensity = 0.45;
  }

  /** To be waited for before the first drawing. */
  async prepare() {
    this.fitCanvas();
    await breathe();
    const compiled = compilePrograms(this.renderer, this.scene, this.camera);
    await drawUnseen(this.renderer, this.scene, this.camera, compiled);
  }

  /** Sends the graphics card the `parts` that are new of the picture on the device's display, in its
   * pixels. To send all of it costs more than to draw all the rest. */
  sendPicture(parts: Rect[]) {
    const picture = this.device.pictures?.current;
    if (!picture) return;
    const canvas = picture.image as HTMLCanvasElement;
    parts.forEach(({ x, y, width, height }, i) => {
      // three makes the smaller sizes of the picture again after each, and once is enough.
      picture.mipmapsAutoUpdate = i === parts.length - 1;
      const from = new THREE.Vector2(x, y);
      if (isWebKit) {
        // Safari reads all of a canvas to send any part of it, so the part goes on one of its own.
        // Not by `getImageData`, which a private window makes many times slower.
        Object.assign(this.cutOut, { width, height });
        this.cutOut.getContext("2d")!.drawImage(canvas, -x, -y);
        this.renderer.copyTextureToTexture(new THREE.Texture(this.cutOut), picture, null, from);
      } else {
        const part = new THREE.Box2(from, new THREE.Vector2(x + width, y + height));
        // Not `picture` itself, which three would copy as the graphics card has it.
        this.renderer.copyTextureToTexture(new THREE.Texture(canvas), picture, part, from);
      }
    });
  }

  /** Keeps what is on the display now, for the next picture to dissolve from. */
  keepPicture() {
    const { pictures } = this.device;
    if (pictures) this.renderer.copyTextureToTexture(pictures.current, pictures.before);
  }

  /** Shows the picture it kept over the new one, by as much as `shown`, from 0 to 1. */
  showKept(shown: number) {
    const { pictures } = this.device;
    if (pictures) pictures.progress.value = 1 - shown;
  }

  /** Draws a pose from where `framing` says, with the device `grown` from 0 to 1. */
  draw(pose: Pose, framing: Framing, grown: number, before?: PoseBefore) {
    const { clientWidth: width, clientHeight: height } = this.canvas;
    if (!width || !height) return;
    this.fitCanvas();
    this.hands.forEach((hand, i) => poseHand(hand, i, pose, before));
    this.device.moveKeys?.(pose.movements[0].typed, pose.time);
    this.camera.place(framing, width / height, this.frameArea(grown));
    // On their way from another pose, the hands are in the air.
    const touches = before ? [] : pose.movements[0].touchesAt(pose.time);
    this.marks.show(touches, this.camera.position);
    this.renderer.render(this.scene, this.camera);
  }

  /** Follows the size the canvas has on the page, and the sharpness of the display it is on. */
  private fitCanvas() {
    const { clientWidth: width, clientHeight: height } = this.canvas;
    const pixelRatio = Math.min(devicePixelRatio, 2);
    const size = this.renderer.getSize(new THREE.Vector2());
    const isFitted = size.x === width && size.y === height;
    if (isFitted && this.renderer.getPixelRatio() === pixelRatio) return;
    this.renderer.setDrawingBufferSize(width, height, pixelRatio);
  }

  /** Where in the canvas the device goes, on its way from the first frame to the grown one. */
  private frameArea(progress: number): Rect {
    const { first, grown = first } = this.frames;
    return mixRects(this.areaOf(first), this.areaOf(grown), progress);
  }

  private areaOf(frame: HTMLElement): Rect {
    const canvas = this.canvas.getBoundingClientRect();
    const { x, y, width, height } = frame.getBoundingClientRect();
    return {
      x: (x - canvas.x) / canvas.width,
      y: (y - canvas.y) / canvas.height,
      width: width / canvas.width,
      height: height / canvas.height,
    };
  }
}

function poseHand(hand: Hand, i: number, { movements, time }: Pose, before?: PoseBefore) {
  if (!before) return movements[i].pose(hand, time);
  before.movements[i].pose(hand, before.time);
  const { posture } = hand;
  movements[i].pose(hand, time);
  hand.goBackTowards(posture, before.progress);
}
