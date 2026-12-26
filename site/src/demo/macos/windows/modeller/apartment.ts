import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

// An apartment cut open a little over the furniture, as architects show it: in metres, and dark
// where its walls are cut.

const WIDTH = 9;
const DEPTH = 6.4;
const [LEFT, RIGHT] = [-WIDTH / 2, WIDTH / 2];
const [BACK, FRONT] = [-DEPTH / 2, DEPTH / 2];
const CUT = 1.35;
const SILL = 0.5;
const OUTER_WALL = 0.26;
const INNER_WALL = 0.12;
const SLAB = 0.22;
/** Where the living room ends. */
const LIVING_END = 0.7;
/** Where the bedroom ends and the bath begins. */
const BEDROOM_END = 0.5;
/** Two faces that meet at less than this are one curve, in degrees. */
const CURVE = 28;

type Size = [width: number, height: number, depth: number];
type Place = [x: number, y: number, z: number];
type Corner = [x: number, z: number];
type Piece = { shape: THREE.BufferGeometry; material: THREE.Material };
/** A gap in a wall, by how far along the wall its middle is. */
type Opening = { at: number; width: number; kind: "door" | "window" };

/** Drawn a little farther than it is, so the edges show over it. */
const paint = (color: number, opacity = 1) =>
  new THREE.MeshStandardMaterial({
    color,
    opacity,
    transparent: opacity < 1,
    roughness: 0.9,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  });

const concrete = paint(0xccd2d9);
const plaster = paint(0xfaf9f7);
const cut = paint(0x5a6573);
const oak = paint(0xe9d9c0);
const tiles = paint(0xdde5ea);
const wood = paint(0xd0b08a);
const white = paint(0xffffff);
const stone = paint(0xa3acb7);
const wool = paint(0x9db4d2);
const rug = paint(0xf3ede3);
const blanket = paint(0xe9b795);
const glass = paint(0xb9d9ec, 0.45);
const ink = new THREE.LineBasicMaterial({ color: 0x77828f });

export function createApartment(): THREE.Object3D {
  const pieces = [
    ...createFloors(),
    ...createWalls(),
    ...createLivingRoom(),
    ...createKitchen(),
    ...createBedroom(),
    ...createBath(),
  ];
  const apartment = new THREE.Group().add(...createMeshes(pieces), createEdges(pieces));
  apartment.position.y = SLAB;
  return apartment;
}

/** One for each material: a mesh for each piece would be a drawing for each. */
function createMeshes(pieces: Piece[]) {
  const materials = new Set(pieces.map(({ material }) => material));
  return [...materials].map((material) => {
    const shapes = pieces.filter((piece) => piece.material === material);
    const mesh = new THREE.Mesh(mergeGeometries(shapes.map(({ shape }) => shape)), material);
    mesh.castShadow = material !== glass;
    mesh.receiveShadow = true;
    return mesh;
  });
}

/** The edges of every piece, as 3D apps show them. */
function createEdges(pieces: Piece[]) {
  const edges = pieces.map(({ shape }) => new THREE.EdgesGeometry(shape, CURVE));
  return new THREE.LineSegments(mergeGeometries(edges), ink);
}

/** A box, placed by the middle of its foot. */
function box([width, height, depth]: Size, material: THREE.Material, [x, y, z]: Place): Piece {
  const shape = new THREE.BoxGeometry(width, height, depth).translate(x, y + height / 2, z);
  return { shape, material };
}

/** The same, but round. */
function round(radius: number, height: number, material: THREE.Material, [x, y, z]: Place): Piece {
  const shape = new THREE.CylinderGeometry(radius, radius, height, 40);
  return { shape: shape.translate(x, y + height / 2, z), material };
}

/** Thick enough to hide the edges at the foot of what stands on them. */
function createFloors() {
  const [bathWidth, bathDepth] = [RIGHT - LIVING_END, FRONT - BEDROOM_END];
  const outside: Size = [WIDTH + 2 * OUTER_WALL, SLAB, DEPTH + 2 * OUTER_WALL];
  return [
    box(outside, concrete, [0, -SLAB, 0]),
    box([WIDTH, 0.02, DEPTH], oak, [0, 0, 0]),
    box([bathWidth, 0.04, bathDepth], tiles, [
      LIVING_END + bathWidth / 2,
      0,
      FRONT - bathDepth / 2,
    ]),
  ];
}

function createWalls() {
  const [left, right] = [LEFT - OUTER_WALL / 2, RIGHT + OUTER_WALL / 2];
  const [back, front] = [BACK - OUTER_WALL / 2, FRONT + OUTER_WALL / 2];
  return [
    wall([LEFT - OUTER_WALL, back], [RIGHT + OUTER_WALL, back], OUTER_WALL, [
      { at: 1.7, width: 1.3, kind: "window" },
      { at: 4.9, width: 0.95, kind: "door" },
      { at: 7.4, width: 1.6, kind: "window" },
    ]),
    wall([LEFT - OUTER_WALL, front], [RIGHT + OUTER_WALL, front], OUTER_WALL, [
      { at: 2.7, width: 2.5, kind: "window" },
      { at: 8.1, width: 0.8, kind: "window" },
    ]),
    wall([left, BACK], [left, FRONT], OUTER_WALL, [{ at: 4.5, width: 1.7, kind: "window" }]),
    wall([right, BACK], [right, FRONT], OUTER_WALL, [{ at: 1.7, width: 1.5, kind: "window" }]),
    wall([LIVING_END, BACK], [LIVING_END, FRONT], INNER_WALL, [
      { at: 2.9, width: 0.85, kind: "door" },
      { at: 4.6, width: 0.8, kind: "door" },
    ]),
    wall([LIVING_END + INNER_WALL / 2, BEDROOM_END], [RIGHT, BEDROOM_END], INNER_WALL),
  ].flat();
}

/** A wall from one corner to another, along the front or a side. */
function wall([x0, z0]: Corner, [x1, z1]: Corner, thickness: number, openings: Opening[] = []) {
  const isAlongFront = z0 === z1;
  const pieces: Piece[] = [];
  const add = (from: number, to: number, bottom: number, top: number, material = plaster) => {
    const [length, middle] = [to - from, (from + to) / 2];
    const deep = material === glass ? 0.05 : thickness;
    pieces.push(
      isAlongFront
        ? box([length, top - bottom, deep], material, [x0 + middle, bottom, z0])
        : box([deep, top - bottom, length], material, [x0, bottom, z0 + middle]),
    );
  };
  const addWhole = (from: number, to: number) => {
    add(from, to, 0, CUT);
    add(from, to, CUT, CUT + 0.02, cut);
  };
  let reached = 0;
  for (const { at, width, kind } of openings) {
    const [from, to] = [at - width / 2, at + width / 2];
    addWhole(reached, from);
    if (kind === "window") {
      add(from, to, 0, SILL);
      add(from, to, SILL, CUT, glass);
    }
    reached = to;
  }
  addWhole(reached, isAlongFront ? x1 - x0 : z1 - z0);
  return pieces;
}

function createLivingRoom() {
  return [
    box([2.9, 0.04, 2.1], rug, [-2.7, 0, 1.6]),
    box([2.7, 0.42, 0.95], wool, [-2.75, 0, 2.6]),
    box([2.7, 0.4, 0.26], wool, [-2.75, 0.42, 2.95]),
    box([0.95, 0.42, 0.9], wool, [-3.625, 0, 1.675]),
    round(0.45, 0.34, wood, [-2.2, 0, 1.4]),
    box([1.8, 0.07, 0.9], wood, [-1.4, 0.68, -0.6]),
    box([0.9, 0.68, 0.3], wood, [-1.4, 0, -0.6]),
    ...[-1.85, -0.95].flatMap((x) => [
      box([0.44, 0.46, 0.4], white, [x, 0, -1.28]),
      box([0.44, 0.46, 0.4], white, [x, 0, 0.08]),
    ]),
  ];
}

function createKitchen() {
  const backCounter = BACK + 0.31;
  const leftCounter = LEFT + 0.31;
  return [
    box([3.4, 0.86, 0.62], white, [LEFT + 1.7, 0, backCounter]),
    box([3.4, 0.05, 0.62], stone, [LEFT + 1.7, 0.86, backCounter]),
    box([0.62, 0.86, 1.5], white, [leftCounter, 0, backCounter + 1.06]),
    box([0.62, 0.05, 1.5], stone, [leftCounter, 0.86, backCounter + 1.06]),
    box([0.62, 0.02, 0.38], white, [LEFT + 1.7, 0.91, backCounter]),
    box([0.44, 0.02, 0.56], cut, [leftCounter, 0.91, backCounter + 1.1]),
    box([0.7, CUT, 0.62], white, [LEFT + 3.8, 0, backCounter]),
  ];
}

function createBedroom() {
  const bedMiddle = 3.05;
  return [
    box([1.75, 0.3, 2.1], wood, [bedMiddle, 0, BACK + 1.1]),
    box([1.65, 0.2, 2], white, [bedMiddle, 0.3, BACK + 1.1]),
    box([1.7, 0.08, 1.3], blanket, [bedMiddle, 0.45, BACK + 1.48]),
    ...[-0.4, 0.4].map((x) => box([0.62, 0.14, 0.36], white, [bedMiddle + x, 0.5, BACK + 0.36])),
    ...[-1.12, 1.12].map((x) => box([0.42, 0.45, 0.4], wood, [bedMiddle + x, 0, BACK + 0.24])),
    box([2.2, CUT, 0.55], white, [RIGHT - 1.12, 0, BEDROOM_END - 0.36]),
  ];
}

function createBath() {
  return [
    box([1.75, 0.52, 0.8], white, [RIGHT - 0.92, 0, FRONT - 0.44]),
    box([1.5, 0.02, 0.56], tiles, [RIGHT - 0.92, 0.52, FRONT - 0.44]),
    box([1.1, 0.78, 0.48], wood, [RIGHT - 0.62, 0, BEDROOM_END + 0.32]),
    round(0.2, 0.08, white, [RIGHT - 0.62, 0.78, BEDROOM_END + 0.32]),
    box([0.4, 0.76, 0.18], white, [LIVING_END + 1.35, 0, BEDROOM_END + 0.17]),
    round(0.2, 0.44, white, [LIVING_END + 1.35, 0, BEDROOM_END + 0.48]),
  ];
}
