import type { Point, Rect } from "../../helpers/rect";
import {
  drawBox,
  drawParagraph,
  drawText,
  gradient,
  HAIRLINE,
  scaleRound,
  SECONDARY_INK,
  truncate,
  type Ctx,
  type TextStyle,
} from "../canvas";
import type { Writing } from "../desktop";
import { drawLineIcon } from "../line-icons";
import { drawToolbarButtons, type WindowKind } from "./window";
import { translate, type Phrase } from "../../translations";

const YELLOW = "#e9ae1d";
const BLUE = "#007aff";

type OlderNote = { title: Phrase; firstLine: Phrase; date: Phrase };

const olderNotes: OlderNote[] = [
  { title: "Lisbon", firstLine: "Two nights near the river", date: "Yesterday" },
  { title: "Books to lend", firstLine: "The one about maps", date: "Friday" },
  { title: "Bike", firstLine: "Front brake, new cable", date: "June 2" },
];

/** What is written in a new note is its title, in large letters. Larger than Notes has them, so
 * they can be read on a small picture of a Mac. */
const TITLE = { size: 44, weight: 700, lineHeight: 56 };
const CARET = { width: 4, height: 50 };
const MICROPHONE = { width: 58, height: 44 };

export const notes: WindowKind = {
  appName: "Notes",
  drawContent: (ctx, place, { writing = { text: "", written: 0 } }) => {
    const listWidth = Math.min(270, place.width * 0.32);
    const rest = { ...place, x: place.x + listWidth, width: place.width - listWidth };
    drawList(ctx, { ...place, width: listWidth }, textSoFar(writing));
    drawOpenNote(ctx, rest, writing);
  },
};

const textSoFar = ({ text, written }: Writing): string => text.slice(0, Math.round(written));

/** All the notes, the new one first and selected. */
function drawList(ctx: Ctx, { x, y, width, height }: Rect, newTitle: string) {
  ctx.fillStyle = "#f5f5f7";
  ctx.fillRect(x, y, width, height);
  ctx.fillStyle = HAIRLINE;
  ctx.fillRect(x + width, y, 1, height);
  const newNote = {
    title: newTitle || translate("New Note"),
    firstLine: translate("No additional text"),
    date: translate("9:41 AM"),
  };
  const older = olderNotes.map(({ title, firstLine, date }) => ({
    title: translate(title),
    firstLine: translate(firstLine),
    date: translate(date),
  }));
  [newNote, ...older].forEach(({ title, firstLine, date }, i) => {
    const top = y + 62 + i * 68;
    const selection = { x: x + 10, y: top, width: width - 20, height: 60 };
    if (i === 0) drawBox(ctx, selection, { radius: 12, fill: "#fbe08a" });
    const writeLine = (text: string, lineY: number, style: TextStyle) =>
      drawText(ctx, truncate(ctx, text, width - 48, style), x + 26, lineY, style);
    writeLine(title, top + 21, { size: 14, weight: 600 });
    writeLine(`${date}   ${firstLine}`, top + 41, { size: 12.5, color: SECONDARY_INK });
  });
}

/** The note being written, with the caret where it has got to. */
function drawOpenNote(ctx: Ctx, place: Rect, writing: Writing) {
  drawToolbarButtons(ctx, place, ["list", "share", "search"]);
  drawToolbarButtons(ctx, place, ["pencil"], { left: 18 });
  const { microphone = 0 } = writing;
  const start = { x: place.x + 40, y: place.y + 104, width: place.width - 80 };
  const end = drawParagraph(ctx, textSoFar(writing), { ...start, ...TITLE });
  const x = end.x + 5;
  drawCaret(ctx, { x, y: end.y }, microphone);
  if (microphone) drawMicrophone(ctx, { x, y: end.y + CARET.height / 2 + 7 }, microphone);
}

/** Where the next letter goes. It glows blue while Dictation listens. */
function drawCaret(ctx: Ctx, { x, y }: Point, microphone: number) {
  const { width, height } = CARET;
  const box = { x: x - width / 2, y: y - height / 2, width, height };
  if (!microphone) return drawBox(ctx, box, { radius: 2, fill: YELLOW });
  const glow = { x: x - 22, y: box.y - 4, width: 44, height: height + 8 };
  drawBox(ctx, glow, { fill: glowAcross(ctx, glow, microphone) });
  drawBox(ctx, box, { radius: 2, fill: BLUE });
}

/** Blue in the middle, and nothing at either side. */
const glowAcross = (ctx: Ctx, { x, y, width }: Rect, strength: number) =>
  gradient(
    ctx,
    [x, y, x + width, y],
    [0, 0.05, 0.26, 0.05, 0].map((opacity) => `rgba(0,122,255,${opacity * strength})`),
  );

/** What Dictation shows while it listens, hanging from a point under the caret. */
function drawMicrophone(ctx: Ctx, top: Point, shown: number) {
  const { width, height } = MICROPHONE;
  ctx.save();
  ctx.globalAlpha *= shown;
  scaleRound(ctx, top, 0.6 + 0.4 * shown);
  const box = { ...top, x: top.x - width / 2, width, height };
  drawBox(ctx, box, { radius: height / 2, fill: BLUE });
  drawLineIcon(ctx, "microphone", top.x, top.y + height / 2, {
    size: 32,
    color: "#fff",
    lineWidth: 1.6,
  });
  ctx.restore();
}
