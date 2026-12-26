import type { Point, Rect } from "../helpers/rect";
import { actions, type ActionName } from "../macos/actions";
import { doNothing } from "../macos/actions/action";
import type { Desktop } from "../macos/desktop";
import { prepareWindows, showOn } from "../macos/screen";
import { SCREEN } from "../macos/size";
import { Story, type HandWork } from "../story";

/** One kind of thing a gesture can do. */
export type Tile = {
  title: string;
  /** What it is good for. */
  message: string;
  /** Those of the demo's actions that are of this kind. */
  examples: ActionName[];
  /** A Mac of its own that answers them, or a keyboard that presses their keys and is as wide as
   * two. */
  picture: MacPicture | "keyboard";
};

type MacPicture = {
  /** The desktop before the first of the tile's examples. */
  desktop: Desktop;
  /** The part of the screen to show, in the screen's own shape. */
  area: Point & { width: number };
};

/** How many pixels across a Mac is: as many as the widest one has on a sharp display. */
const PICTURE_WIDTH = 640;

/** Gets ready what the tiles' pictures show. */
export const preparePictures = (tiles: Tile[]): Promise<unknown> =>
  Promise.all(
    tiles.map(({ picture }) => picture !== "keyboard" && prepareWindows(picture.desktop)),
  );

/** Opens the tiles' pictures of a Mac, on their canvases. Says how to draw them all at any time. */
export function openPictures(
  tiles: Tile[],
  hand: HandWork,
  names: ActionName[],
  canvases: HTMLCanvasElement[],
): (time: number) => void {
  const macs = tiles.flatMap(({ examples, picture }) =>
    picture === "keyboard" ? [] : [{ examples, ...picture }],
  );
  const pictures = macs.map(({ examples, desktop, area }, i) => {
    const answers = names.map((name) => (examples.includes(name) ? actions[name] : doNothing));
    return {
      story: new Story({ opening: desktop, hand, actions: answers }),
      show: showOn(canvases[i], inScreenShape(area), PICTURE_WIDTH / area.width),
      style: canvases[i].style,
    };
  });
  return (time) => {
    for (const { story, show, style } of pictures) {
      // The canvas fades over its still, which shows what each round starts from.
      const leaving = story.leavingAt(time);
      show(leaving?.desktop ?? story.desktopAt(time));
      style.opacity = String(leaving?.shown ?? 1);
    }
  };
}

const inScreenShape = ({ x, y, width }: MacPicture["area"]): Rect => ({
  x,
  y,
  width,
  height: Math.round((width * SCREEN.height) / SCREEN.width),
});
