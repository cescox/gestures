import * as THREE from "three";
import { isWebKit } from "../helpers/is-webkit";
import { rewriteShader } from "../helpers/rewrite-shader";
import { castShadow } from "./cast-shadow";
import { GLASS_HEIGHT, type Device, type Pictures } from "./device";
import { createKeyboard } from "./keyboard";
import { canvasTexture, outlinePoints, paintedTexture, part, plate, slab } from "./shapes";

// The 16-inch MacBook Pro of October 2026, open, in space black. Its measures are Apple's, and read
// off Apple's own pictures where it gives none.

const base = { width: 35.55, depth: 24.42, radius: 1.2 };
const lid = { width: 35.55, depth: 24, radius: 1 };
/** How far past upright the lid leans back, in radians. */
const LID_TILT = -0.32;
/** From the hinge to the lid's lower edge. */
const LID_GAP = 0.2;
const display = { width: 34.67, bottom: 1.25, radius: 0.55 };
const dynamicIsland = { width: 1.17, height: 0.63, fromTop: 0.12 };
const trackpad = { x: 0, z: 6.6, width: 16, depth: 10 };
const speaker = { width: 3.5, depth: 10.6, x: 15.9, z: -4.45 };

const aluminium = new THREE.MeshStandardMaterial({
  color: 0x37373b,
  roughness: 0.55,
  metalness: 0.72,
});
const trackpadGlass = new THREE.MeshStandardMaterial({
  color: 0x323236,
  roughness: 0.5,
  metalness: 0.55,
});
const hingeCap = new THREE.MeshStandardMaterial({
  color: 0x2a2a2d,
  roughness: 0.4,
  metalness: 0.6,
});
const rubber = new THREE.MeshStandardMaterial({ color: 0x0c0c0e, roughness: 0.6 });
const seam = new THREE.MeshBasicMaterial({ color: 0x0e0e10 });
const bezel = new THREE.MeshBasicMaterial({ color: 0x060607 });

/** The MacBook, with whatever is drawn on `screen` on its display. */
export function macBook(screen: HTMLCanvasElement): Device {
  const body = new THREE.Group();
  const height = (display.width * screen.height) / screen.width;
  const pictures = {
    current: pictureOf(screen),
    before: pictureOf(screen),
    progress: { value: 1 },
  };
  const openLid = createLid(createDisplay(pictures, height), height);
  const keyboard = createKeyboard();
  body.add(createBase(), createTrackpad(), keyboard.body, createSpeakers());
  body.add(createHinge(), openLid);
  body.updateMatrixWorld(true);

  const baseEdge = (y: number, inset: number) =>
    outlinePoints(base, inset).map(([x, z]) => new THREE.Vector3(x, y, z));
  const lidEdge = outlinePoints(lid).map(([x, y]) =>
    openLid.localToWorld(new THREE.Vector3(x, y + lid.depth / 2 + LID_GAP, -0.3)),
  );
  body.add(
    castShadow(baseEdge(0.3, 0.4), 0.32),
    castShadow(baseEdge(GLASS_HEIGHT, 0), 0.12),
    castShadow(lidEdge, 0.13),
  );
  return { body, deskHeight: 0, glass: trackpad, pictures, moveKeys: keyboard.moveKeys };
}

function pictureOf(screen: HTMLCanvasElement): THREE.Texture {
  const picture = canvasTexture(screen);
  // Sent as it is, from the top down, so that a part of it can be sent alone.
  picture.flipY = false;
  // Not marked as sRGB, though it is: a phone cannot copy a canvas into such a texture within its
  // graphics card, and takes it through the processor at every picture.
  picture.colorSpace = THREE.NoColorSpace;
  // Changes nothing in an opaque picture, and Safari then sends its pixels as it keeps them.
  picture.premultiplyAlpha = isWebKit;
  return picture;
}

function createBase(): THREE.Group {
  const group = new THREE.Group();
  const top = GLASS_HEIGHT;
  const profile: [number, number][] = [
    [0.6, 0.18],
    [0.34, 0.24],
    [0.12, 0.42],
    [0.02, 0.62],
    [0, 0.78],
    [0, top - 0.05],
    [0.05, top],
  ];
  group.add(part(slab(base, profile, 12), aluminium));
  for (const x of [-14.5, 14.5]) {
    for (const z of [-9.5, 9.5]) {
      const foot = part(new THREE.CylinderGeometry(0.75, 0.75, 0.18, 24), rubber);
      foot.position.set(x, 0.09, z);
      group.add(foot);
    }
  }
  // The scoop a thumb opens the lid from.
  const scoopShape = { width: 5.4, depth: 0.5, radius: 0.24 };
  const scoop = part(plate(scoopShape, 0.003), seam);
  scoop.position.set(0, GLASS_HEIGHT, base.depth / 2 - 0.2);
  scoop.scale.z = 0.55;
  group.add(scoop);
  return group;
}

/** Glass in the base's own colour, told from it by the seam round it. */
function createTrackpad(): THREE.Group {
  const group = new THREE.Group();
  const outline = { width: trackpad.width, depth: trackpad.depth, radius: 0.6 };
  group.add(part(plate(outline, 0.004), seam), part(plate(outline, 0.008, 0.045), trackpadGlass));
  group.position.set(trackpad.x, GLASS_HEIGHT, trackpad.z);
  return group;
}

/** Rows of fine holes either side of the keyboard: seen from here, a slightly darker band. */
function createSpeakers(): THREE.Group {
  const spacing = 0.13;
  const firstHole = 0.07;
  const map = paintedTexture(speaker, 80, (ctx) => {
    ctx.fillStyle = "rgb(0 0 0 / 0.15)";
    for (let y = firstHole; y < speaker.depth - 0.03; y += spacing) {
      for (let x = firstHole; x < speaker.width - 0.03; x += spacing) {
        ctx.beginPath();
        ctx.arc(x, y, 0.028, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  });
  // See-through black, so that they darken with the metal under them and need no light of their own:
  // a phone takes time over each kind of material.
  const holes = new THREE.MeshBasicMaterial({ map, transparent: true });
  const sheet = new THREE.PlaneGeometry(speaker.width, speaker.depth).rotateX(-Math.PI / 2);
  const group = new THREE.Group();
  for (const side of [-1, 1]) {
    const grille = new THREE.Mesh(sheet, holes);
    grille.position.set(side * speaker.x, GLASS_HEIGHT + 0.004, speaker.z);
    group.add(grille);
  }
  return group;
}

function createHinge(): THREE.Group {
  const barrel = (radius: number, length: number, material: THREE.Material) =>
    part(new THREE.CylinderGeometry(radius, radius, length, 24).rotateZ(Math.PI / 2), material);
  const group = new THREE.Group();
  group.add(barrel(0.42, 28, rubber));
  for (const x of [-13.2, 13.2]) {
    const cap = barrel(0.43, 1.55, hingeCap);
    cap.position.x = x;
    group.add(cap);
  }
  group.position.set(0, GLASS_HEIGHT - 0.12, -base.depth / 2 + 0.28);
  return group;
}

/** The lid, standing up from the back of the base, with the display on it. */
function createLid(screen: THREE.Mesh, height: number): THREE.Group {
  const face = { width: lid.width - 0.24, depth: lid.depth - 0.24, radius: lid.radius - 0.12 };
  const back = part(
    slab(
      lid,
      [
        [0.5, -0.39],
        [0.14, -0.34],
        [0, -0.22],
        [0, -0.05],
        [0.04, 0],
      ],
      12,
    ),
    aluminium,
  );
  const front = part(
    slab(
      face,
      [
        [0, 0],
        [0.02, 0.02],
      ],
      12,
    ),
    bezel,
  );
  for (const layer of [back, front]) {
    layer.rotation.x = Math.PI / 2;
    layer.position.y = lid.depth / 2 + LID_GAP;
  }

  screen.position.set(0, display.bottom, 0.03);
  const island = createDynamicIsland();
  const { fromTop } = dynamicIsland;
  island.position.set(0, display.bottom + height - fromTop - dynamicIsland.height, 0.035);

  const group = new THREE.Group();
  group.position.set(0, GLASS_HEIGHT - 0.05, -base.depth / 2 + 0.2);
  group.rotation.x = LID_TILT;
  group.add(back, front, screen, island);
  return group;
}

function createDisplay({ current, before, progress }: Pictures, height: number): THREE.Mesh {
  const shape = roundedRectangle(display.width, height, display.radius);
  const geometry = new THREE.ShapeGeometry(shape, 12);
  const uv = geometry.attributes.uv;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, uv.getX(i) / display.width + 0.5, 1 - uv.getY(i) / height);
  }

  const material = new THREE.MeshBasicMaterial({ map: current });
  // Read a little sharper than three would, so the small text on it stays legible, and made linear
  // here, as the textures do not say they are sRGB. The dissolve is made here too: on the canvas,
  // all of the screen would have to be sent at every step.
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { before: { value: before }, progress });
    shader.fragmentShader = rewriteShader(shader.fragmentShader, [
      [
        "#include <map_pars_fragment>",
        `#include <map_pars_fragment>
        uniform sampler2D before;
        uniform float progress;`,
      ],
      [
        "#include <map_fragment>",
        `vec4 shown = texture2D( map, vMapUv, -0.7 );
        if ( progress < 1.0 ) shown = mix( texture2D( before, vMapUv, -0.7 ), shown, progress );
        diffuseColor *= sRGBTransferEOTF( shown );`,
      ],
    ]);
  };
  return new THREE.Mesh(geometry, material);
}

/** Upright, with its foot in the middle at the origin. */
function roundedRectangle(width: number, height: number, radius: number): THREE.Shape {
  const [left, right] = [-width / 2 + radius, width / 2 - radius];
  const [bottom, top] = [radius, height - radius];
  const quarter = Math.PI / 2;
  return new THREE.Shape()
    .absarc(left, bottom, radius, 2 * quarter, 3 * quarter)
    .absarc(right, bottom, radius, 3 * quarter, 4 * quarter)
    .absarc(right, top, radius, 0, quarter)
    .absarc(left, top, radius, quarter, 2 * quarter);
}

function createDynamicIsland(): THREE.Group {
  const { width, height } = dynamicIsland;
  const pill = new THREE.Mesh(
    new THREE.ShapeGeometry(roundedRectangle(width, height, height / 2), 8),
    new THREE.MeshBasicMaterial({ color: 0x000000 }),
  );
  const lens = new THREE.Mesh(
    new THREE.CircleGeometry(0.1, 24),
    new THREE.MeshBasicMaterial({ color: 0x141a28 }),
  );
  lens.position.set((width - height) / 2, height / 2, 0.005);
  const group = new THREE.Group();
  group.add(pill, lens);
  return group;
}
