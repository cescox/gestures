import * as THREE from "three";

/** A rounded rectangle seen from above. */
type Outline = { width: number; depth: number; radius: number };

/** The points round an outline brought in by `inset` on every side. */
export function outlinePoints(
  { width, depth, radius }: Outline,
  inset = 0,
  stepsPerCorner = 8,
): [x: number, z: number][] {
  const r = Math.max(0.01, radius - inset);
  const cx = width / 2 - inset - r;
  const cz = depth / 2 - inset - r;
  const corners = [
    [cx, cz],
    [-cx, cz],
    [-cx, -cz],
    [cx, -cz],
  ];
  return corners.flatMap(([x, z], corner) =>
    Array.from({ length: stepsPerCorner + 1 }, (_, i): [number, number] => {
      const angle = ((corner + i / stepsPerCorner) * Math.PI) / 2;
      return [x + r * Math.cos(angle), z + r * Math.sin(angle)];
    }),
  );
}

/**
 * A solid with an outline and a side profile: how far in its edge is at each height, from the
 * bottom up. The flat top has its own normals, so its edge stays crisp. The underside, never seen,
 * is open.
 */
export function slab(
  outline: Outline,
  profile: [inset: number, y: number][],
  stepsPerCorner = 8,
): THREE.BufferGeometry {
  const rings = profile.map(([inset, y]) =>
    outlinePoints(outline, inset, stepsPerCorner).map(([x, z]) => [x, y, z]),
  );
  const ringSize = rings[0].length;
  const positions = rings.flat(2);
  const indices: number[] = [];
  for (let ring = 0; ring < rings.length - 1; ring++) {
    for (let i = 0; i < ringSize; i++) {
      const a = ring * ringSize + i;
      const b = ring * ringSize + ((i + 1) % ringSize);
      indices.push(a, a + ringSize, b, b, a + ringSize, b + ringSize);
    }
  }

  const topRing = positions.length / 3;
  const topCentre = topRing + ringSize;
  positions.push(...rings.at(-1)!.flat(), 0, profile.at(-1)![1], 0);
  for (let i = 0; i < ringSize; i++) {
    indices.push(topCentre, topRing + ((i + 1) % ringSize), topRing + i);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

/** The thinnest of slabs: something flat laid on another. */
export const plate = (outline: Outline, height: number, inset = 0): THREE.BufferGeometry =>
  slab(outline, [
    [inset, 0],
    [inset, height],
  ]);

/** A part of a device, which the hand throws its shadow on. */
export function part(geometry: THREE.BufferGeometry, material: THREE.Material): THREE.Mesh {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.receiveShadow = true;
  return mesh;
}

/** A picture `width` by `depth` centimetres, drawn in centimetres from its top left. */
export function paintedTexture(
  { width, depth }: { width: number; depth: number },
  pixelsPerCentimetre: number,
  paint: (ctx: CanvasRenderingContext2D) => void,
): THREE.Texture {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * pixelsPerCentimetre);
  canvas.height = Math.round(depth * pixelsPerCentimetre);
  const texture = canvasTexture(canvas);
  const draw = () => {
    const ctx = canvas.getContext("2d")!;
    ctx.scale(pixelsPerCentimetre, pixelsPerCentimetre);
    paint(ctx);
    texture.needsUpdate = true;
  };
  draw();
  // The browser can take a canvas's memory away, and give it back empty.
  canvas.addEventListener("contextrestored", draw);
  return texture;
}

/** What is drawn on a canvas, still sharp where it is seen from the side. */
export function canvasTexture(canvas: HTMLCanvasElement): THREE.Texture {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 16;
  return texture;
}
