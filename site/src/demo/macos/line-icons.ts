import { INK, takePen, type Ctx } from "./canvas";

/** The size of the grid the icons are drawn on. */
const GRID = 24;

const outlines = {
  sidebar:
    "M6.5 5h11A2.5 2.5 0 0 1 20 7.5v9a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5v-9A2.5 2.5 0 0 1 6.5 5zM10 5v14",
  back: "M14.5 5.5L8 12l6.5 6.5",
  forward: "M9.5 5.5L16 12l-6.5 6.5",
  reload: "M18.5 13a6.5 6.5 0 1 1-1.8-5.5M17 3.5v4.2h-4.2",
  share: "M12 14.5V3.5M8.3 7L12 3.5 15.7 7M8 10H6v10h12V10h-2",
  plus: "M12 5v14M5 12h14",
  tabs: "M8 8V6a1.5 1.5 0 0 1 1.5-1.5h8.5A1.5 1.5 0 0 1 19.5 6v8.5A1.5 1.5 0 0 1 18 16h-2M6 8h8.5A1.5 1.5 0 0 1 16 9.5V18a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 18V9.5A1.5 1.5 0 0 1 6 8z",
  search: "M10.5 4.5a6 6 0 1 1 0 12 6 6 0 0 1 0-12zM15 15l5 5",
  list: "M9 6.5h11M9 12h11M9 17.5h11M4.5 6.5h.01M4.5 12h.01M4.5 17.5h.01",
  pencil: "M19 11v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h7M10 14l9.5-9.5",
  envelope: "M4 6.5h16v11H4zM4 7l8 6 8-6",
  cube: "M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9",
  ruler: "M4 15.5L15.5 4 20 8.5 8.5 20zM8 11.5l2 2M11 8.5l2 2M14 5.5l2 2",
  move: "M12 3.5v17M3.5 12h17M9.5 6L12 3.5 14.5 6M9.5 18l2.5 2.5 2.5-2.5M6 9.5L3.5 12 6 14.5M18 9.5l2.5 2.5-2.5 2.5",
  prompt: "M5.5 7.5L10 12l-4.5 4.5M12 17h6.5",
  note: "M9.5 17.5V6.5L18 4.5v11M9.5 17.5a2.3 2.3 0 1 1-4.6 0 2.3 2.3 0 0 1 4.6 0zM18 15.5a2.3 2.3 0 1 1-4.6 0 2.3 2.3 0 0 1 4.6 0z",
  close: "M7 7l10 10M17 7L7 17",
  window: "M3.5 6h17v12h-17zM3.5 9.5h17",
  photo:
    "M6 5h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM4.5 17.5l5-5.5 4 4 2.5-2.5 3.7 3.7M15.5 9h.01",
  microphone:
    "M12 3.5a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0v-5a3 3 0 0 1 3-3zM6.2 11a5.8 5.8 0 0 0 11.6 0M12 16.8v3.7M8.5 20.5h7",
  check: "M5.5 12.5l4.5 4.5 8.5-9.5",
  hand: "M9 12.5V5.8a1.7 1.7 0 0 1 3.4 0V11l4.3.9a2.3 2.3 0 0 1 1.8 2.7l-.8 3.6a3.2 3.2 0 0 1-3.1 2.5h-2.3a4 4 0 0 1-3.3-1.7L6 14.7a1.5 1.5 0 0 1 2.3-1.9zM6.7 8.5a4.2 4.2 0 1 1 8 0",
  gear: "M12 8.8a3.2 3.2 0 1 1 0 6.4 3.2 3.2 0 0 1 0-6.4zM10.6 3.5h2.8l.5 2.5 1.7.8 2.2-1.4 2 2-1.4 2.2.7 1.7 2.5.5v2.8l-2.5.5-.7 1.7 1.4 2.2-2 2-2.2-1.4-1.7.7-.5 2.5h-2.8l-.5-2.5-1.7-.7-2.2 1.4-2-2 1.4-2.2-.8-1.7-2.4-.5v-2.8l2.4-.5.8-1.7-1.4-2.2 2-2 2.2 1.4 1.7-.8z",
};

export type LineIcon = keyof typeof outlines;

type IconStyle = { size?: number; color?: string; lineWidth?: number };

/** Draws an icon with its middle at `x`, `y`. */
export function drawLineIcon(
  ctx: Ctx,
  name: LineIcon,
  x: number,
  y: number,
  { size = 18, color = INK, lineWidth = 1.7 }: IconStyle = {},
) {
  ctx.save();
  ctx.translate(x - size / 2, y - size / 2);
  ctx.scale(size / GRID, size / GRID);
  takePen(ctx, { color, lineWidth });
  ctx.stroke(new Path2D(outlines[name]));
  ctx.restore();
}
