import * as THREE from "three";
import { createRenderer } from "../../../helpers/create-renderer";
import { compilePrograms, drawUnseen } from "../../../helpers/prepare-to-draw";
import { untilStill } from "../../../helpers/until-still";
import { createApartment } from "./apartment";
import type { Orbit } from "./orbit";

const BACKGROUND = 0xe9edf2;
const DISTANCE = 28;
/** What the camera looks at: a little over the apartment's floor. */
const TARGET = new THREE.Vector3(0, 0.4, 0);

/** The model as the app draws it, in a picture of its own that is drawn again only when its size
 * changes, or it is seen from somewhere else. */
export class ModelView {
  readonly picture = document.createElement("canvas");
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(24, 1, 1, 120);
  private shown?: Orbit;
  private prepared?: Promise<void>;
  private isReady = false;

  constructor() {
    this.renderer = createRenderer({
      canvas: this.picture,
      antialias: true,
      preserveDrawingBuffer: true,
    });
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.scene.background = new THREE.Color(BACKGROUND);
    this.scene.fog = new THREE.Fog(BACKGROUND, 40, 75);
    this.scene.add(createApartment(), createGrid(), createShade(), createSun());
    this.scene.add(new THREE.HemisphereLight(0xf7f9fc, 0xc6ccd4, 2.4));
    this.picture.addEventListener("webglcontextrestored", () => {
      this.renderer.shadowMap.autoUpdate = true;
      this.shown = undefined;
    });
  }

  setSize(width: number, height: number) {
    if (this.picture.width === width && this.picture.height === height) return;
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.shown = undefined;
  }

  /** Drawn before this is done, the model makes the page wait. Every demo with the app in it asks,
   * and it is done once. It takes as long as the reader goes on scrolling. */
  prepare(): Promise<void> {
    return (this.prepared ??= this.getReady());
  }

  private async getReady() {
    const compiled = compilePrograms(this.renderer, this.scene, this.camera);
    await compiled;
    // Its largest program would make a scroll stop.
    await untilStill();
    await drawUnseen(this.renderer, this.scene, this.camera, compiled);
    this.isReady = true;
  }

  draw(orbit: Orbit): HTMLCanvasElement {
    const { around, above } = orbit;
    if (this.shown?.around !== around || this.shown.above !== above) {
      this.camera.position.setFromSphericalCoords(DISTANCE, Math.PI / 2 - above, around);
      this.camera.position.add(TARGET);
      this.camera.lookAt(TARGET);
      this.renderer.render(this.scene, this.camera);
      // Until then, getting ready draws over the picture and the shadows.
      if (!this.isReady) return this.picture;
      // Nothing in the model moves, so its shadows are worked out once.
      this.renderer.shadowMap.autoUpdate = false;
      this.shown = orbit;
    }
    return this.picture;
  }
}

/** The app's floor, which fades out before it ends. */
function createGrid() {
  return new THREE.GridHelper(120, 80, 0xb4bfcd, 0xcfd7e1);
}

/** The model's shadow on the app's floor. */
function createShade() {
  const shape = new THREE.PlaneGeometry(30, 30).rotateX(-Math.PI / 2);
  const shade = new THREE.Mesh(shape, new THREE.ShadowMaterial({ opacity: 0.11 }));
  // In the grid's own plane, it would break the grid's lines.
  shade.position.y = 0.004;
  shade.receiveShadow = true;
  return shade;
}

function createSun() {
  const sun = new THREE.DirectionalLight(0xfff6ea, 2.2);
  sun.position.set(14, 20, 16);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.045;
  sun.shadow.radius = 5;
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 60 });
  return sun;
}
