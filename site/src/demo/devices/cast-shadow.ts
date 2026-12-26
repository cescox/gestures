import * as THREE from "three";
import { paintedTexture } from "./shapes";

/** The middle of the window the light comes through, over the user's right shoulder. It is higher
 * than the suns that light the hand, which would throw the open lid's shadow far across the
 * desk. */
const WINDOW = new THREE.Vector3(16, 70, 26);
/** Half the window's width. The wider it is, the softer the shadow of anything tall. */
const WINDOW_RADIUS = 15.3;
const RAYS = 220;
/** How much of the desk the picture covers. */
const DESK = { width: 150, depth: 150 };
/** Spreads points evenly over a disc. */
const GOLDEN_ANGLE = 2.39996;

/**
 * The shadow an outline casts on the desk, painted once: thrown from many points of the
 * window, so it is dark at its foot and fades with height, as no shadow map does at this size.
 */
export function castShadow(outline: THREE.Vector3[], opacity: number): THREE.Mesh {
  const map = paintedTexture(DESK, 6, (ctx) => {
    ctx.globalCompositeOperation = "lighter";
    ctx.fillStyle = `rgba(0,0,0,${1 / RAYS})`;
    ctx.translate(DESK.width / 2, DESK.depth / 2);
    for (let ray = 0; ray < RAYS; ray++) {
      const angle = ray * GOLDEN_ANGLE;
      const radius = WINDOW_RADIUS * Math.sqrt((ray + 0.5) / RAYS);
      const from = new THREE.Vector3(radius * Math.cos(angle), 0, radius * Math.sin(angle));
      from.add(WINDOW);
      ctx.beginPath();
      for (const point of outline) {
        const { x, z } = whereItLands(point, from);
        ctx.lineTo(x, z);
      }
      ctx.fill();
    }
  });
  const material = new THREE.MeshBasicMaterial({
    map,
    opacity,
    transparent: true,
    depthWrite: false,
  });
  const plane = new THREE.PlaneGeometry(DESK.width, DESK.depth).rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(plane, material);
  mesh.position.y = 0.01;
  mesh.renderOrder = -1;
  return mesh;
}

function whereItLands(point: THREE.Vector3, light: THREE.Vector3): THREE.Vector3 {
  const beyond = point.y / (light.y - point.y);
  return point.clone().addScaledVector(point.clone().sub(light), beyond);
}
