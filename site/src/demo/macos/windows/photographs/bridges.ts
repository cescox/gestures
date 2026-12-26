import { drawBox, gradient, takePen, type Ctx, type Line, type Stroke } from "../../canvas";
import { PHOTOGRAPH } from "./size";

const { width, height } = PHOTOGRAPH;

/** The road hangs from two cables. */
export function drawHangingBridge(ctx: Ctx) {
  const deck = 500;
  const towerTop = 150;
  const shore = 590;
  const towers = [290, 910];
  const spacing = 25;
  drawWater(ctx, shore, {
    sky: ["#9cc6e4", "#f1eadb"],
    bank: "#a9bfc4",
    water: ["#6fa3b8", "#38708a"],
  });

  const middle = (towers[0] + towers[1]) / 2;
  /** The cable sags to just above the road between the towers, and falls to the banks outside. */
  const cableAt = (x: number) => {
    const tower = x < middle ? towers[0] : towers[1];
    const isBetween = x >= towers[0] && x <= towers[1];
    const reach = isBetween ? middle - towers[0] : 420;
    const along = Math.min(1, Math.abs(x - tower) / reach);
    return towerTop + (deck - 26 - towerTop) * (1 - (1 - along) ** 2);
  };
  const hangers = Array.from({ length: width / spacing + 1 }, (_, i) => i * spacing);
  strokeLines(
    ctx,
    hangers.map((x) => [x, cableAt(x), x, deck]),
    { color: "rgba(150,58,40,0.75)", lineWidth: 3 },
  );
  strokeLines(
    ctx,
    hangers.slice(1).map((x) => [x - spacing, cableAt(x - spacing), x, cableAt(x)]),
    { color: "#b34a35", lineWidth: 10 },
  );

  for (const x of towers) {
    const pier = { x: x - 30, y: shore - 20, width: 60, height: 70 };
    drawBox(ctx, pier, { radius: 6, fill: "#8d8f8c" });
    for (const legX of [x - 24, x + 10]) {
      const leg = { x: legX, y: towerTop - 14, width: 14, height: shore - towerTop };
      drawBox(ctx, leg, { radius: 3, fill: "#c4543c" });
    }
    for (const y of [towerTop + 20, towerTop + 130, towerTop + 240]) {
      const beam = { x: x - 20, y, width: 40, height: 16 };
      drawBox(ctx, beam, { radius: 2, fill: "#b34a35" });
    }
  }
  drawBox(ctx, { x: 0, y: deck, width, height: 20 }, { fill: "#9c4431" });
}

/** Stone arches, each one pushing on the next. */
export function drawArchingBridge(ctx: Ctx) {
  const road = 250;
  const shore = 600;
  const foot = shore + 26;
  const arches = [-90, 230, 600, 970, 1290].map((x, i) => {
    const radius = 158 - 8 * Math.abs(i - 2);
    return { x, y: road + 60 + radius, radius };
  });
  drawWater(ctx, shore, {
    sky: ["#a8cbb9", "#eef2e2"],
    bank: "#7da283",
    water: ["#7fae9f", "#3f7468"],
  });

  ctx.beginPath();
  ctx.rect(0, road, width, foot - road);
  for (const { x, y, radius } of arches) {
    ctx.moveTo(x - radius, foot);
    ctx.arc(x, y, radius, Math.PI, 0);
    ctx.lineTo(x + radius, foot);
    ctx.closePath();
  }
  ctx.fillStyle = gradient(ctx, [0, road, 0, shore], ["#d9c4a0", "#a98f6d"]);
  ctx.fill("evenodd");

  const stones = 16;
  const stoneLength = 30;
  const joints = { color: "rgba(94,70,42,0.55)", lineWidth: 3 };
  for (const { x, y, radius } of arches) {
    const outer = radius + stoneLength;
    const lines = Array.from({ length: stones + 1 }, (_, i): Line => {
      const angle = Math.PI * (1 + i / stones);
      const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
      return [x + radius * cos, y + radius * sin, x + outer * cos, y + outer * sin];
    });
    strokeLines(ctx, lines, joints);
    ctx.beginPath();
    ctx.arc(x, y, outer, Math.PI, 0);
    ctx.stroke();
  }
  drawBox(ctx, { x: 0, y: road - 22, width, height: 26 }, { fill: "#c7ae88" });
}

/** Steel arms balanced on their piers, meeting in the middle. */
export function drawLeaningBridge(ctx: Ctx) {
  const road = 430;
  const towerTop = 170;
  const shore = 590;
  const foot = shore - 14;
  const armLength = 292;
  const halfTower = 30;
  const beams = { color: "#a93a48", lineWidth: 15 };
  const braces = { color: "#8f3140", lineWidth: 7 };
  drawWater(ctx, shore, {
    sky: ["#4a4f86", "#e7a99a"],
    bank: "#5a4f7a",
    water: ["#6d5f8f", "#2b2f58"],
  });

  for (const x of [300, 900]) {
    for (const side of [-1, 1]) {
      const xAt = (along: number) => x + side * (halfTower + (armLength - halfTower) * along);
      // An arm is deepest over its pier, and thins to where it meets the next one.
      const upperAt = (along: number) => towerTop + (road - 24 - towerTop) * along;
      const lowerAt = (along: number) => foot + (road + 24 - foot) * Math.sqrt(along);
      /** Goes from one edge to the other, or stays on it, in each panel of the arm. */
      const inPanels = (edgeAt: typeof upperAt, nextEdgeAt: typeof upperAt): Line[] =>
        [0, 0.2, 0.4, 0.6, 0.8].map((from) => {
          const to = from + 0.2;
          return [xAt(from), edgeAt(from), xAt(to), nextEdgeAt(to)];
        });
      strokeLines(ctx, [...inPanels(upperAt, lowerAt), ...inPanels(lowerAt, upperAt)], braces);
      strokeLines(ctx, [...inPanels(upperAt, upperAt), ...inPanels(lowerAt, lowerAt)], beams);
      strokeLines(
        ctx,
        [
          [xAt(0), towerTop, xAt(0), foot],
          [xAt(1), road - 24, xAt(1), road + 24],
        ],
        beams,
      );
    }
    const [left, right] = [x - halfTower, x + halfTower];
    strokeLines(ctx, [[left, towerTop, right, towerTop]], beams);
    strokeLines(
      ctx,
      [
        [left, towerTop, right, road],
        [right, towerTop, left, road],
      ],
      braces,
    );
    const pier = { x: x - 56, y: shore - 16, width: 112, height: 62 };
    drawBox(ctx, pier, { radius: 8, fill: "#8b8497" });
  }
  drawBox(ctx, { x: 0, y: road, width, height: 14 }, { fill: "#6f2733" });
}

type Setting = { sky: string[]; bank: string; water: string[] };

/** The sky, the far bank, and the water a bridge stands in, down from `shore`. */
function drawWater(ctx: Ctx, shore: number, { sky, bank, water }: Setting) {
  ctx.fillStyle = gradient(ctx, [0, 0, 0, shore], sky);
  ctx.fillRect(0, 0, width, shore);

  ctx.beginPath();
  ctx.moveTo(0, shore);
  for (let x = 0; x <= width; x += 20) {
    ctx.lineTo(x, shore - 34 - 22 * Math.sin(x / 150) - 12 * Math.sin(x / 61 + 2));
  }
  ctx.lineTo(width, shore);
  ctx.fillStyle = bank;
  ctx.fill();

  ctx.fillStyle = gradient(ctx, [0, shore, 0, height], water);
  ctx.fillRect(0, shore, width, height - shore);
  ctx.fillStyle = "rgba(255,255,255,0.22)";
  for (let ripple = 0; ripple < 26; ripple++) {
    const x = (ripple * 347) % width;
    const y = shore + 14 + ((ripple * 53) % (height - shore));
    ctx.fillRect(x, y, 60 + ((ripple * 29) % 90), 3);
  }
}

function strokeLines(ctx: Ctx, lines: Line[], pen: Stroke) {
  ctx.beginPath();
  for (const [x0, y0, x1, y1] of lines) {
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
  }
  takePen(ctx, pen);
  ctx.stroke();
}
