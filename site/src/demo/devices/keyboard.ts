import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { GLASS_HEIGHT, KEY_HEIGHT, type Device } from "./device";
import { drawLegend } from "./key-legends";
import { keyTravelAt } from "./key-travel";
import { KEYBOARD, placedKeys, types, type PlacedKey } from "./keyboard-layout";
import { paintedTexture, part, plate, slab } from "./shapes";

/** The black well shows this much round the keys. */
const WELL_MARGIN = 0.22;

const wellMaterial = new THREE.MeshStandardMaterial({ color: 0x020203, roughness: 0.9 });
const keyMaterial = new THREE.MeshStandardMaterial({ color: 0x0b0b0d, roughness: 0.55 });

export function createKeyboard(): Required<Pick<Device, "body" | "moveKeys">> {
  const area = {
    width: KEYBOARD.width + 2 * WELL_MARGIN,
    depth: KEYBOARD.depth + 2 * WELL_MARGIN,
  };
  const middle = KEYBOARD.back + KEYBOARD.depth / 2;

  const well = part(plate({ ...area, radius: 0.45 }, 0.004), wellMaterial);
  well.position.z = middle;
  const caps = joinKeys(placedKeys.map(keyCap));

  const legends = paintedTexture(area, 72, (ctx) => {
    ctx.translate(area.width / 2, area.depth / 2 - middle);
    for (const key of placedKeys) drawLegend(ctx, key);
  });
  const prints = joinKeys(placedKeys.map((key) => keyPrint(key, { ...area, middle })));

  const body = new THREE.Group();
  body.position.y = GLASS_HEIGHT;
  body.add(
    well,
    part(caps.geometry, keyMaterial),
    new THREE.Mesh(
      prints.geometry,
      new THREE.MeshBasicMaterial({ map: legends, transparent: true, depthWrite: false }),
    ),
  );

  let down = new Set<string>();
  const moveKeys: Device["moveKeys"] = (struck, time) => {
    const travels = new Map([...down].map((character) => [character, 0]));
    for (const { at, character } of struck) {
      const travel = keyTravelAt(time - at);
      if (travel > 0) travels.set(character, travel);
    }
    for (const [character, travel] of travels) {
      const key = placedKeys.findIndex((key) => types(key, character));
      caps.lower(key, travel);
      prints.lower(key, travel);
    }
    down = new Set([...travels.keys()].filter((character) => travels.get(character)! > 0));
  };
  return { body, moveKeys };
}

/** A part of every key in one geometry, to be drawn at once. `lower` puts a key's `travel`
 * centimetres under where it rests. */
function joinKeys(parts: THREE.BufferGeometry[]) {
  const geometry = mergeGeometries(parts);
  const position = geometry.getAttribute("position") as THREE.BufferAttribute;
  const atRest = position.clone();
  const count = position.count / parts.length;
  const lower = (key: number, travel: number) => {
    for (let point = key * count; point < (key + 1) * count; point++) {
      position.setY(point, atRest.getY(point) - travel);
    }
    position.addUpdateRange(3 * key * count, 3 * count);
    position.needsUpdate = true;
  };
  return { geometry, lower };
}

/** The part of the legends' picture that is over a key. The picture is of an area whose middle is
 * `middle` towards the person. */
function keyPrint(
  { x, z, width, depth }: PlacedKey,
  area: { width: number; depth: number; middle: number },
): THREE.BufferGeometry {
  const geometry = new THREE.PlaneGeometry(width, depth).rotateX(-Math.PI / 2);
  geometry.translate(x, KEY_HEIGHT, z);
  const { position, uv } = geometry.attributes;
  for (let i = 0; i < uv.count; i++) {
    const down = position.getZ(i) - area.middle;
    uv.setXY(i, position.getX(i) / area.width + 0.5, 0.5 - down / area.depth);
  }
  return geometry;
}

function keyCap({ x, z, width, depth }: PlacedKey): THREE.BufferGeometry {
  const profile: [number, number][] = [
    [-0.02, 0],
    [0, 0.12],
    [0.02, 0.15],
    [0.05, KEY_HEIGHT - 0.005],
  ];
  return slab({ width, depth, radius: 0.19 }, profile, 4).translate(x, 0, z);
}
