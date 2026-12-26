import type { Rect } from "../../../helpers/rect";
import { drawBox, drawText, INK, SECONDARY_INK, type Ctx } from "../../canvas";
import { drawPhotograph, type Photograph } from "../photographs";
import { drawPlayIcon, drawSkipIcon } from "../player-icons";
import type { WindowKind } from "../window";
import { SONG } from "./song";

const MARGIN = 26;
/** From the top of the window to the cover. */
const TOP = 58;
/** Of the song's name, its progress and the buttons. */
const DETAILS_HEIGHT = 174;
/** How much smaller the cover is on each side while the song is stopped. */
const SET_BACK = 20;
const RED = "#f2304a";

export const music: WindowKind = {
  appName: "Music",
  drawContent: (ctx, place, { song = { elapsed: 0, isPlaying: false } }) => {
    const { elapsed, isPlaying, raised = isPlaying ? 1 : 0 } = song;
    const { title, artist, seconds, cover } = SONG;
    const { coverPlace, left, foot, width } = layOut(place);
    drawCover(ctx, cover, coverPlace, raised);

    drawText(ctx, title, left, foot + 32, { size: 20, weight: 700 });
    drawText(ctx, artist, left, foot + 57, { size: 16, color: SECONDARY_INK });

    const bar = { x: left, y: foot + 82, width, height: 6 };
    const played = { ...bar, width: (width * elapsed) / seconds };
    drawBox(ctx, bar, { radius: 3, fill: "#e3e3e7" });
    drawBox(ctx, played, { radius: 3, fill: isPlaying ? RED : "#a2a2a8" });
    const time = { size: 13, color: SECONDARY_INK };
    drawText(ctx, clock(elapsed), left, bar.y + 21, time);
    drawText(ctx, `-${clock(seconds - elapsed)}`, left + width, bar.y + 21, {
      ...time,
      align: "right",
    });

    const middle = { x: left + width / 2, y: bar.y + 62 };
    drawPlayIcon(ctx, middle, 32, INK, isPlaying);
    drawSkipIcon(ctx, { ...middle, x: middle.x - 72 }, 19, INK, "back");
    drawSkipIcon(ctx, { ...middle, x: middle.x + 72 }, 19, INK, "forward");
  },
};

/** Where the cover goes, and the song's details: under it from `foot`, or beside it in a window
 * wider than it is tall. */
function layOut(place: Rect) {
  const left = place.x + MARGIN;
  const top = place.y + TOP;
  const isWide = place.width > place.height;
  const side = isWide ? place.height - TOP - MARGIN : place.width - 2 * MARGIN;
  const coverPlace = { x: left, y: top, width: side, height: side };
  if (!isWide) return { coverPlace, left, foot: top + side, width: side };
  const detailsLeft = left + side + MARGIN;
  return {
    coverPlace,
    left: detailsLeft,
    foot: top + (side - DETAILS_HEIGHT) / 2,
    width: place.x + place.width - MARGIN - detailsLeft,
  };
}

function drawCover(
  ctx: Ctx,
  photograph: Photograph,
  { x, y, width, height }: Rect,
  raised: number,
) {
  const inset = SET_BACK * (1 - raised);
  const cover = {
    x: x + inset,
    y: y + inset,
    width: width - 2 * inset,
    height: height - 2 * inset,
  };
  const shadow = { blur: 12 + 20 * raised, offsetY: 4 + 9 * raised, opacity: 0.3 };
  drawBox(ctx, cover, { radius: 12, fill: "#20264a", shadow });
  drawPhotograph(ctx, photograph, cover, 12);
}

const clock = (seconds: number): string =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
