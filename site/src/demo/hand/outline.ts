import * as THREE from "three";
import { rewriteShader } from "../helpers/rewrite-shader";

const INK = 0x0b0b0d;

/** How far a fingertip can be into what it touches. */
const DEEPEST_TOUCH = 0.3;

/** The ink line round a `shape`: its far side, drawn again a pen's width larger, so that it shows
 * only past the edges. It is `setBack` this far behind them, in centimetres: a fold less deep than
 * that is not an edge, and gets no line. What the fingers touch is no higher than `touchedHeight`. */
export function createOutline(
  shape: THREE.BufferGeometry,
  setBack: number,
  touchedHeight: number,
): THREE.SkinnedMesh {
  const pen = { value: 0 };
  const canvasSize = { value: new THREE.Vector2(1, 1) };
  // Drawn among what is see-through, which comes after all the rest.
  const ink = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide, transparent: true });
  ink.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, {
      pen,
      canvasSize,
      setBack: { value: setBack },
      touchedHeight: { value: touchedHeight },
    });
    shader.vertexShader = rewriteShader(shader.vertexShader, WIDEN);
  };

  const outline = new THREE.SkinnedMesh(shape, ink);
  outline.onBeforeRender = (renderer) => {
    renderer.getDrawingBufferSize(canvasSize.value);
    const { clientWidth, clientHeight } = renderer.domElement;
    pen.value = penWidth(clientHeight) * (canvasSize.value.x / clientWidth);
  };
  return outline;
}

/** In the page's pixels: a hand drawn small has a finer line. */
const penWidth = (canvasHeight: number) => Math.min(1.7, 0.9 + canvasHeight / 1100);

const WIDEN: [string, string][] = [
  [
    "#include <common>",
    /* glsl */ `#include <common>
      uniform float pen;
      uniform vec2 canvasSize;
      uniform float setBack;
      uniform float touchedHeight;`,
  ],
  [
    "#include <project_vertex>",
    /* glsl */ `#include <project_vertex>
      // three turns the normals of a far side round.
      vec2 away = -normalize( transformedNormal.xy + vec2( 1e-5 ) );
      // Thicker on the side away from the light, as a pen would.
      float inShade = smoothstep( -0.5, 0.8, dot( away, vec2( -0.5, -0.87 ) ) );
      float width = pen * mix( 0.75, 1.25, inShade );
      vec2 lens = vec2( projectionMatrix[ 0 ][ 0 ], projectionMatrix[ 1 ][ 1 ] );
      vec2 pixel = -2.0 * mvPosition.z / ( canvasSize * lens );
      vec4 inked = mvPosition + vec4( away * width * pixel, 0.0, 0.0 );
      gl_Position = projectionMatrix * inked;
      // Not as far back as what a finger is on, which would hide the line round its tip.
      vec3 up = viewMatrix[ 1 ].xyz;
      float height = dot( inked.xyz - viewMatrix[ 3 ].xyz, up ) - touchedHeight;
      float toTouched = height * inked.z / dot( inked.xyz, up );
      float back = clamp( toTouched, -${DEEPEST_TOUCH.toFixed(2)}, setBack );
      vec4 behind = projectionMatrix * ( inked - vec4( 0.0, 0.0, back, 0.0 ) );
      gl_Position.z = behind.z / behind.w * gl_Position.w;`,
  ],
];
