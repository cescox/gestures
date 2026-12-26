import * as THREE from "three";
import { rewriteShader } from "../helpers/rewrite-shader";

// The end of a jumper's sleeve: a ribbed cuff that stands a little off the wrist, and above it the
// cloth, fuller and with a few folds. It goes on past the end of the scanned arm, until it is out of
// the picture. Like the scan, it is in metres, on the hand at rest.

const CLOTH_COLOR = 0x26262a;

/** The middle of the wrist, which way the arm goes from there, and which way it is wide and deep. */
const WRIST = new THREE.Vector3(0.0357, -0.017, 0.2075);
const ARM = new THREE.Vector3(0.2781, 0.4034, 0.8718);
const WIDE = new THREE.Vector3(0.9527, 0, -0.3039);
const DEEP = new THREE.Vector3(-0.1226, 0.915, -0.3843);

const WRIST_BONE = 19;
const FOREARM_BONE = 20;

/** The arm inside, a slice of it at a time. */
type Slice = {
  /** How far along the arm it is from the wrist. */
  along: number;
  middle: [wide: number, deep: number];
  /** Half of it, each way. */
  size: [wide: number, deep: number];
  /** How much of it the forearm's bone holds. The wrist's holds the rest. */
  forearm: number;
};

const SLICES: Slice[] = [
  { along: 0, middle: [0.0055, 0.005], size: [0.033, 0.0238], forearm: 0 },
  { along: 0.02, middle: [0, 0.0012], size: [0.033, 0.0242], forearm: 0.05 },
  { along: 0.045, middle: [-0.0015, -0.0016], size: [0.0366, 0.0281], forearm: 0.38 },
  { along: 0.08, middle: [-0.0024, -0.0026], size: [0.0406, 0.0329], forearm: 0.83 },
  { along: 0.13, middle: [-0.0017, -0.0022], size: [0.0445, 0.0379], forearm: 1 },
  { along: 0.2, middle: [0.0001, -0.0003], size: [0.0476, 0.0417], forearm: 1 },
  { along: 0.3, middle: [0.0015, 0.0011], size: [0.0485, 0.0435], forearm: 1 },
  { along: 0.62, middle: [0.0015, 0.0011], size: [0.0485, 0.0435], forearm: 1 },
];

/** The cloth, ring by ring: from inside the cuff, round its hem, and up the arm. */
type Ring = [
  along: number,
  /** How far it is off the skin. */
  off: number,
  /** 1 where it is ribbed. */
  ribbed: 0 | 0.5 | 1,
  /** How deep its folds are, 1 being the deepest. */
  folded: number,
];

const RINGS: Ring[] = [
  [0.05, 0.002, 0, 0],
  [0.028, 0.003, 0, 0],
  [0.012, 0.0036, 0, 0],
  [0.0085, 0.0042, 1, 0],
  [0.0072, 0.0054, 1, 0],
  [0.0085, 0.0068, 1, 0],
  [0.012, 0.0074, 1, 0],
  [0.02, 0.0072, 1, 0],
  [0.03, 0.0068, 1, 0],
  [0.04, 0.0066, 1, 0],
  [0.047, 0.0066, 1, 0],
  [0.0505, 0.0072, 0.5, 0.05],
  [0.054, 0.0105, 0, 0.35],
  [0.059, 0.0142, 0, 0.75],
  [0.066, 0.0168, 0, 1],
  [0.075, 0.0175, 0, 1],
  [0.086, 0.0164, 0, 0.95],
  [0.098, 0.015, 0, 0.85],
  [0.112, 0.0142, 0, 0.75],
  [0.13, 0.0138, 0, 0.6],
  [0.155, 0.0136, 0, 0.5],
  [0.19, 0.0136, 0, 0.45],
  [0.235, 0.0136, 0, 0.4],
  [0.3, 0.0136, 0, 0.4],
  [0.38, 0.0136, 0, 0.4],
  [0.6, 0.0136, 0, 0.4],
];
const POINTS_A_RING = 72;
const RIBS = 46;

/** Held by the hand's own bones, and unlike the hand the same in each of its `grips`. */
export function createSleeveShape(grips: number): THREE.BufferGeometry {
  const places: number[] = [];
  const turn: number[] = [];
  const ribbed: number[] = [];
  const bones: number[] = [];
  const shares: number[] = [];
  for (const [along, off, ribs, folded] of RINGS) {
    const { middle, size, forearm } = sliceAt(along);
    // The last point is where the first one is, and closes the ring.
    for (let i = 0; i <= POINTS_A_RING; i++) {
      const angle = (i / POINTS_A_RING) * Math.PI * 2;
      const cloth = off + folded * foldAt(angle, along);
      const place = WRIST.clone()
        .addScaledVector(ARM, along)
        .addScaledVector(WIDE, middle[0] + (size[0] + cloth) * Math.cos(angle))
        .addScaledVector(DEEP, middle[1] + (size[1] + cloth) * Math.sin(angle));
      places.push(...place);
      turn.push(i / POINTS_A_RING);
      ribbed.push(ribs);
      bones.push(WRIST_BONE, FOREARM_BONE, 0, 0);
      shares.push(1 - forearm, forearm, 0, 0);
    }
  }

  const shape = new THREE.BufferGeometry();
  shape.setIndex(trianglesBetweenRings());
  shape.setAttribute("position", new THREE.Float32BufferAttribute(places, 3));
  shape.setAttribute("turn", new THREE.Float32BufferAttribute(turn, 1));
  shape.setAttribute("ribbed", new THREE.Float32BufferAttribute(ribbed, 1));
  shape.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(bones, 4));
  shape.setAttribute("skinWeight", new THREE.Float32BufferAttribute(shares, 4));
  shape.computeVertexNormals();
  smoothSeam(shape);
  // Said as the hand says it, or the ink and the shadow would need graphics programs of their own.
  const noChange = Array(grips).fill(new THREE.Float32BufferAttribute(places.length, 3));
  shape.morphTargetsRelative = true;
  shape.morphAttributes = { position: noChange, normal: noChange };
  return shape;
}

function sliceAt(along: number): Omit<Slice, "along"> {
  const next = SLICES.findIndex((slice) => slice.along > along);
  const [from, to] = [SLICES[next - 1], SLICES[next]];
  const progress = (along - from.along) / (to.along - from.along);
  const mix = (a: number, b: number) => THREE.MathUtils.lerp(a, b, progress);
  return {
    middle: [mix(from.middle[0], to.middle[0]), mix(from.middle[1], to.middle[1])],
    size: [mix(from.size[0], to.size[0]), mix(from.size[1], to.size[1])],
    forearm: mix(from.forearm, to.forearm),
  };
}

/** How far a fold takes the cloth out, or in: a few long ones that lean as they climb, none like
 * another. */
function foldAt(angle: number, along: number): number {
  const crest = (wave: number) => 1 - 2 * Math.abs(Math.sin(wave)) ** 0.8;
  return (
    0.0016 * crest(1.5 * angle + 24 * along + 0.4) * Math.sin(angle + 0.9) +
    0.0014 * crest(2.5 * angle - 31 * along + 1.9) +
    0.0008 * Math.sin(5 * angle + 50 * along)
  );
}

function trianglesBetweenRings(): number[] {
  const triangles: number[] = [];
  const row = POINTS_A_RING + 1;
  for (let ring = 0; ring < RINGS.length - 1; ring++) {
    for (let i = 0; i < POINTS_A_RING; i++) {
      const a = ring * row + i;
      triangles.push(a, a + 1, a + row, a + row, a + 1, a + row + 1);
    }
  }
  return triangles;
}

/** The two points that close each ring face the same way, or a line shows between them. */
function smoothSeam(shape: THREE.BufferGeometry) {
  const { normal } = shape.attributes;
  const [first, last] = [new THREE.Vector3(), new THREE.Vector3()];
  for (let i = 0; i < normal.count; i += POINTS_A_RING + 1) {
    first.fromBufferAttribute(normal, i).add(last.fromBufferAttribute(normal, i + POINTS_A_RING));
    first.normalize();
    normal.setXYZ(i, ...first.toArray());
    normal.setXYZ(i + POINTS_A_RING, ...first.toArray());
  }
}

export function createCloth(): THREE.Material {
  const cloth = new THREE.MeshStandardMaterial({
    color: CLOTH_COLOR,
    roughness: 0.95,
    // Its inside shows round the wrist.
    side: THREE.DoubleSide,
  });
  cloth.onBeforeCompile = (shader) => {
    shader.vertexShader = rewriteShader(shader.vertexShader, [
      [
        "#include <common>",
        /* glsl */ `#include <common>
          attribute float turn;
          attribute float ribbed;
          varying float vTurn;
          varying float vRibbed;`,
      ],
      [
        "#include <begin_vertex>",
        /* glsl */ `#include <begin_vertex>
          vTurn = turn;
          vRibbed = ribbed;`,
      ],
    ]);
    shader.fragmentShader = rewriteShader(shader.fragmentShader, [
      [
        "#include <common>",
        /* glsl */ `#include <common>
          varying float vTurn;
          varying float vRibbed;`,
      ],
      [
        "#include <color_fragment>",
        /* glsl */ `float rib = vTurn * ${RIBS.toFixed(1)};
          // Where they are too fine for the pixels, they become one tone instead of flickering.
          float drawn = vRibbed * ( 1.0 - smoothstep( 0.25, 0.6, fwidth( rib ) ) );
          float raised = smoothstep( 0.05, 0.75, 0.5 + 0.5 * cos( rib * PI2 ) );
          diffuseColor.rgb *= mix( 1.0, mix( 0.45, 1.25, raised ), drawn );`,
      ],
      [
        "#include <opaque_fragment>",
        /* glsl */ `// Wool catches the light where it turns away.
          float slant = 1.0 - saturate( abs( dot( normal, normalize( vViewPosition ) ) ) );
          outgoingLight += ( 0.03 + 0.35 * diffuse ) * slant * slant * slant;
          #include <opaque_fragment>`,
      ],
    ]);
  };
  return cloth;
}
