import * as THREE from "three";
import { rewriteShader, type ShaderChange } from "../helpers/rewrite-shader";
import foldsUrl from "./folds.webp?url";

// One even colour, satin, kept pleasant rather than real, and a little see-through, so that the
// trackpad, the keys and the marks of a touch show under it. What makes it skin and not plastic is
// the light inside it, which three's materials do not have: its shadows turn warm instead of grey,
// and a little blood shows over the joints. What makes it a hand and not clay is what a light model
// loses: the folds of the skin, kept in a picture, and the dark where the fingers meet.

const SKIN_COLOR = 0xc78f74;

/** How much shows through where it faces the camera, and where it turns away. */
const CLEARNESS = { facing: 0.4, turnedAway: 0.05 };

/** How far light reaches round into the shade, for red, green and blue: red travels furthest. */
const LIGHT_WRAP = "vec3( 0.55, 0.36, 0.30 )";

/** How deep the folds are drawn, 1 being as deep as they are. */
const FOLD_DEPTH = 0.85;

/** How the picture of the folds lies on the hand. It says how the skin leans, along the fingers in
 * its left half and across them in its right one. */
export type Folds = {
  /** For the hand, seen from above, and for the thumb, from the side it shows: what turns a point
   * of the hand at rest, as x, y, z and 1, into a place in the picture. */
  charts: { u: number[]; v: number[] }[];
  /** Which way the fingers point, and the thumb. */
  along: [fingers: THREE.Vector3Tuple, thumb: THREE.Vector3Tuple];
  /** The thumb's bones, from its base. */
  bones: number[];
  /** The lean that the picture's lightest grey means. */
  lean: number;
};

/** A hand drawn before the picture is there would show no folds, so it is waited for. */
export async function loadFolds(): Promise<THREE.Texture> {
  const folds = await new THREE.TextureLoader().loadAsync(foldsUrl);
  folds.anisotropy = 4;
  return folds;
}

/** Needs three attributes at each point of the hand: `blood`, how much of it shows; `openness`, how
 * much light gets there past the rest of the hand; and `thumbness`, 1 on the thumb. Something has to
 * say how far the hand is before its skin is drawn, or its far side shows through too. */
export function createSkin(picture: THREE.Texture, folds: Folds): THREE.Material {
  const material = new THREE.MeshPhysicalMaterial({
    color: SKIN_COLOR,
    roughness: 0.55,
    specularIntensity: 0.45,
    transparent: true,
  });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.folds = { value: picture };
    shader.vertexShader = rewriteShader(shader.vertexShader, passToFragments(folds));
    shader.fragmentShader = rewriteShader(shader.fragmentShader, [
      ...drawFolds(folds),
      ...SHOW_BLOOD,
      ...LIGHT_FROM_INSIDE,
      ...DARKEN_WHERE_CLOSED,
      ...SEE_THROUGH,
    ]);
  };
  return material;
}

/** What each point of the skin tells the light about itself. */
const PASSED = /* glsl */ `
  varying float vBlood;
  varying float vOpenness;
  varying float vThumbness;
  varying vec3 vRest;
  varying vec3 vAlong;
  varying vec3 vAcross;
`;

const passToFragments = ({ along: [fingers, thumb] }: Folds): ShaderChange[] => [
  [
    "#include <common>",
    /* glsl */ `#include <common>
      attribute float blood;
      attribute float openness;
      attribute float thumbness;
      ${PASSED}`,
  ],
  [
    "#include <begin_vertex>",
    /* glsl */ `#include <begin_vertex>
      vBlood = blood;
      vOpenness = openness;
      vThumbness = thumbness;
      vRest = position;`,
  ],
  [
    "#include <skinnormal_vertex>",
    /* glsl */ `vec3 facing = normalize( objectNormal );
      vec3 along = mix( ${vector(fingers)}, ${vector(thumb)}, thumbness );
      along = normalize( along - facing * dot( facing, along ) );
      vec3 across = cross( facing, along );
      #include <skinnormal_vertex>
      vAlong = normalMatrix * ( skinMatrix * vec4( along, 0.0 ) ).xyz;
      vAcross = normalMatrix * ( skinMatrix * vec4( across, 0.0 ) ).xyz;`,
  ],
];

/** Leans the skin as the picture says. */
function drawFolds({ charts, lean }: Folds): ShaderChange[] {
  const [onHand, onThumb] = charts.map(
    ({ u, v }) => `leanAt( vec2( dot( ${vector(u)}, rest ), dot( ${vector(v)}, rest ) ) )`,
  );
  return [
    [
      "#include <common>",
      /* glsl */ `#include <common>
        uniform sampler2D folds;
        ${PASSED}
        vec2 leanAt( vec2 at ) {
          vec2 grey = vec2( texture2D( folds, at ).r, texture2D( folds, at + vec2( 0.5, 0.0 ) ).r );
          return ( grey * 255.0 - 128.0 ) * ${(lean / 127).toFixed(6)};
        }`,
    ],
    [
      "#include <normal_fragment_maps>",
      /* glsl */ `vec4 rest = vec4( vRest, 1.0 );
        vec2 fold = ${FOLD_DEPTH.toFixed(2)} * mix( ${onHand}, ${onThumb}, vThumbness );
        vec3 leaning = fold.x * normalize( vAlong ) + fold.y * normalize( vAcross );
        normal = normalize( normal + leaning );`,
    ],
  ];
}

const SHOW_BLOOD: ShaderChange[] = [
  [
    "#include <color_fragment>",
    "diffuseColor.rgb *= mix( vec3( 1.0 ), vec3( 0.97, 0.74, 0.68 ), 0.45 * vBlood );",
  ],
];

/** Wraps the light round the hand, and warms its shadows. */
const LIGHT_FROM_INSIDE: ShaderChange[] = [
  [
    "#include <lights_physical_pars_fragment>",
    rewriteShader(THREE.ShaderChunk.lights_physical_pars_fragment, [
      [
        /#define RE_Direct\s+RE_Direct_Physical/,
        /* glsl */ `
        vec3 warmShade( float lit ) {
          return pow( vec3( max( lit, 1e-4 ) ), vec3( 0.55, 0.82, 0.95 ) );
        }
        void RE_Direct_Skin( const in IncidentLight light, const in vec3 at, const in vec3 normal, const in vec3 view, const in vec3 coat, const in PhysicalMaterial material, inout ReflectedLight reflected ) {
          ReflectedLight usual = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
          RE_Direct_Physical( light, at, normal, view, coat, material, usual );
          reflected.directSpecular += usual.directSpecular;
          vec3 wrap = ${LIGHT_WRAP};
          vec3 lit = saturate( ( dot( normal, light.direction ) + wrap ) / ( ( 1.0 + wrap ) * ( 1.0 + wrap * 0.55 ) ) );
          reflected.directDiffuse += lit * light.color * BRDF_Lambert( material.diffuseContribution );
        }
        #define RE_Direct RE_Direct_Skin`,
      ],
    ]),
  ],
  [
    "#include <lights_fragment_begin>",
    rewriteShader(THREE.ShaderChunk.lights_fragment_begin, [
      [
        /directLight\.color \*= \( directLight\.visible && receiveShadow \) \? (getShadow\( directionalShadowMap[^;]*?\)) : 1\.0;/,
        "directLight.color *= directLight.visible && receiveShadow ? warmShade( $1 ) : vec3( 1.0 );",
      ],
    ]) + "\nreflectedLight.indirectDiffuse += 0.08 * diffuseColor.rgb * vec3( 1.0, 0.90, 0.86 );",
  ],
];

/** Darkens the skin where the rest of the hand keeps the light out, red the least. */
const DARKEN_WHERE_CLOSED: ShaderChange[] = [
  [
    "#include <lights_fragment_end>",
    /* glsl */ `#include <lights_fragment_end>
    vec3 reached = pow( vec3( saturate( vOpenness * 1.04 ) ), vec3( 0.62, 0.90, 1.0 ) );
    reflectedLight.indirectDiffuse *= reached;
    reflectedLight.indirectSpecular *= reached;
    reflectedLight.directDiffuse *= mix( vec3( 1.0 ), reached, 0.7 );
    reflectedLight.directSpecular *= reached;`,
  ],
];

const SEE_THROUGH: ShaderChange[] = [
  [
    "#include <opaque_fragment>",
    /* glsl */ `// A little lighter, or what is dark under it would dull it.
    outgoingLight = mix( outgoingLight, sqrt( outgoingLight ), 0.18 );
    // Without the folds, which would show as scratches.
    float slant = 1.0 - saturate( dot( normalize( vNormal ), normalize( vViewPosition ) ) );
    float clearness = mix( ${CLEARNESS.facing.toFixed(2)}, ${CLEARNESS.turnedAway.toFixed(2)}, smoothstep( 0.3, 1.0, slant ) );
    diffuseColor.a = 1.0 - clearness;
    #include <opaque_fragment>`,
  ],
];

const vector = (values: number[]) =>
  `vec${values.length}( ${values.map((value) => value.toFixed(6)).join(", ")} )`;
