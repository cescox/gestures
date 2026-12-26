export type Point = { x: number; y: number };
export type Rect = Point & { width: number; height: number };

export const contains = (rect: Rect, { x, y }: Point): boolean =>
  x >= rect.x && x <= rect.x + rect.width && y >= rect.y && y <= rect.y + rect.height;

export const centerOf = ({ x, y, width, height }: Rect): Point => ({
  x: x + width / 2,
  y: y + height / 2,
});

/** The same, with its sides this much farther out. */
export const grow = ({ x, y, width, height }: Rect, by: number): Rect => ({
  x: x - by,
  y: y - by,
  width: width + 2 * by,
  height: height + 2 * by,
});

/** The smallest with both in it. */
export function around(a: Rect, b: Rect): Rect {
  const x = Math.min(a.x, b.x);
  const y = Math.min(a.y, b.y);
  return {
    x,
    y,
    width: Math.max(a.x + a.width, b.x + b.width) - x,
    height: Math.max(a.y + a.height, b.y + b.height) - y,
  };
}

/** `count` columns side by side, as wide as `area` with a `gap` between each and the next. */
export function columnsOf(
  { x, width }: Pick<Rect, "x" | "width">,
  count: number,
  gap: number,
): Pick<Rect, "x" | "width">[] {
  const columnWidth = (width - (count - 1) * gap) / count;
  return Array.from({ length: count }, (_, i) => ({
    x: x + i * (columnWidth + gap),
    width: columnWidth,
  }));
}

export function mixRects(from: Rect, to: Rect, progress: number): Rect {
  const mix = (side: keyof Rect) => from[side] + (to[side] - from[side]) * progress;
  return { x: mix("x"), y: mix("y"), width: mix("width"), height: mix("height") };
}
