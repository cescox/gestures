import * as THREE from "three";
import { castShadow } from "./cast-shadow";
import { GLASS_HEIGHT, type Device } from "./device";
import { outlinePoints, part, slab } from "./shapes";

const THICKNESS = 0.5;

const glass = { x: 0, z: 6.6, width: 16, depth: 11.5 };
const outline = { width: glass.width, depth: glass.depth, radius: 0.85 };

export function magicTrackpad(): Device {
  const aluminium = new THREE.MeshStandardMaterial({
    color: 0x3a3a3e,
    roughness: 0.55,
    metalness: 0.35,
  });
  const blackGlass = new THREE.MeshStandardMaterial({ color: 0x1c1c1f, roughness: 0.35 });
  const deskHeight = GLASS_HEIGHT - THICKNESS;

  const body = new THREE.Group();
  body.position.set(glass.x, 0, glass.z);
  const base = part(
    slab(outline, [
      [0.5, -THICKNESS],
      [0.12, -0.42],
      [0, -0.3],
      [0, -0.06],
    ]),
    aluminium,
  );
  const top = part(
    slab(outline, [
      [0, -0.06],
      [0, -0.03],
      [0.05, 0],
    ]),
    blackGlass,
  );
  base.position.y = top.position.y = GLASS_HEIGHT;

  const edge = outlinePoints(outline, 0.1).map(([x, z]) => new THREE.Vector3(x, 0.3, z));
  const shadow = castShadow(edge, 0.3);
  shadow.position.y += deskHeight;

  body.add(base, top, shadow);
  return { body, deskHeight, glass };
}
