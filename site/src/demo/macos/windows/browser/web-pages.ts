import { columnsOf, contains, type Point, type Rect } from "../../../helpers/rect";
import {
  drawBox,
  drawParagraph,
  drawText,
  fitting,
  HAIRLINE,
  INK,
  measureText,
  SECONDARY_INK,
  SOFT_INK,
  type Ctx,
  type TextStyle,
} from "../../canvas";
import { drawPhotograph, type Photograph } from "../photographs";
import { translate, type Phrase } from "../../../translations";

const MARGIN = 64;
/** An article, from its top: what shows before anyone scrolls, its last words, and a link. The
 * other pages are only as tall as the first. */
const START_HEIGHT = 606;
const ENDING_HEIGHT = 190;
const LINK_HEIGHT = 140;

/** A page anyone could have open. Every name in them is invented. */
type WebPage = {
  title: Phrase;
  address: string;
  height: number;
  /** The page its link goes to. */
  next?: WebPageName;
  /** Draws all of it in `area`, which can start above the window and end below it. */
  draw: (ctx: Ctx, area: Rect, pointer?: Point) => void;
};

export type WebPageName = "walk" | "bread" | "bridges" | "radio";

export const webPages: Record<WebPageName, WebPage> = {
  walk: article({
    title: "Hut to hut in five days",
    drawStart: drawWalk,
    lastHeading: "The last two days",
    ending: [
      "On the third evening the clouds stay below the hut, and the summits stand out of them like islands. Nobody says much at supper.",
      "The last day is a road, then a village, then a bus. Buy the bread there: it is still made in the oven behind the church.",
    ],
    next: "bread",
    picture: "loaf",
  }),
  bread: article({
    title: "Bread, slowly",
    drawStart: drawRecipe,
    lastHeading: "In the morning",
    ending: [
      "Heat the oven with the pot inside, as hot as it goes. Turn the dough out onto flour, fold it twice, and let it rest while you wait.",
      "Bake it covered for half an hour, then open for fifteen minutes. The crust should be darker than you think, and arch like a bridge.",
    ],
    next: "bridges",
    picture: "arching-bridge",
  }),
  bridges: article({
    title: "How a bridge stands",
    drawStart: drawBridges,
    lastHeading: "What they share",
    ending: [
      "All three do the same thing in the end: they take a weight in the middle of a river and carry it, by one way or another, to the ground.",
      "The oldest ones still in use were built for feet and hooves. The best way to see them is the way they were meant to be crossed, on foot.",
    ],
    next: "walk",
    picture: "ridge",
  }),
  radio: {
    title: "Radio from everywhere",
    address: "longwave.example",
    height: START_HEIGHT,
    draw: drawRadio,
  },
};

type Article = {
  title: Phrase;
  /** Draws what shows before anyone scrolls. */
  drawStart: (ctx: Ctx, area: Rect) => void;
  lastHeading: Phrase;
  /** Its last words, in two columns. */
  ending: [Phrase, Phrase];
  next: WebPageName;
  /** The picture beside the link to the next one. */
  picture: Photograph;
};

/** One of a magazine's articles, with a link to the next at its foot, in the same place in all. */
function article({ title, drawStart, lastHeading, ending, next, picture }: Article): WebPage {
  return {
    title,
    address: "slowdays.example",
    height: START_HEIGHT + ENDING_HEIGHT + LINK_HEIGHT + MARGIN,
    next,
    draw: (ctx, { x, y, width }, pointer) => {
      drawStart(ctx, { x, y, width, height: START_HEIGHT });
      drawText(ctx, translate(lastHeading), x + MARGIN, y + START_HEIGHT, {
        size: 24,
        weight: 600,
        serif: true,
      });
      drawColumns(ctx, ending, { x, y: y + START_HEIGHT + 40, width });
      const link = {
        ...insideMargins({ x, width }),
        y: y + START_HEIGHT + ENDING_HEIGHT,
        height: LINK_HEIGHT,
      };
      const isPointedAt = pointer !== undefined && contains(link, pointer);
      drawLink(ctx, link, webPages[next].title, picture, isPointedAt);
    },
  };
}

const insideMargins = ({ x, width }: Pick<Rect, "x" | "width">) => ({
  x: x + MARGIN,
  width: width - 2 * MARGIN,
});

function drawLink(ctx: Ctx, box: Rect, title: Phrase, picture: Photograph, isPointedAt: boolean) {
  const photo = { ...box, width: Math.min(210, box.width * 0.3) };
  const left = box.x + photo.width + 28;
  const middle = box.y + box.height / 2;
  drawBox(ctx, box, { radius: 14, fill: isPointedAt ? "#e4e9f2" : "#f3f3f5" });
  drawPhotograph(ctx, picture, photo, [14, 0, 0, 14]);
  drawText(ctx, translate("Read next"), left, middle - 24, { size: 16, color: SECONDARY_INK });
  const written = translate(title);
  const width = box.x + box.width - 24 - left;
  const style = fitting(ctx, written, width, { size: 32, weight: 600, serif: true });
  drawText(ctx, written, left, middle + 12, style);
  if (!isPointedAt) return;
  ctx.fillStyle = INK;
  ctx.fillRect(left, middle + 30, measureText(ctx, written, style), 1.6);
}

/** A line of its own, smaller where a language needs more than `width` for it. */
function drawHeading(
  ctx: Ctx,
  phrase: Phrase,
  { x, y, width }: Omit<Rect, "height">,
  style: TextStyle & { size: number },
) {
  const written = translate(phrase);
  drawText(ctx, written, x, y, fitting(ctx, written, width, style));
}

/** Two columns of an article's words, the first line of each at `y`. */
function drawColumns(ctx: Ctx, texts: [Phrase, Phrase], { x, y, width }: Omit<Rect, "height">) {
  const columns = columnsOf(insideMargins({ x, width }), 2, 48);
  texts.forEach((text, i) => {
    drawParagraph(ctx, translate(text), {
      ...columns[i],
      y,
      lineHeight: 27,
      size: 16,
      color: SOFT_INK,
      serif: true,
    });
  });
}

function drawWalk(ctx: Ctx, { x, y, width, height }: Rect) {
  const photo = { x, y, width, height: height * 0.62 };
  const foot = y + photo.height;
  const { x: left, width: textWidth } = insideMargins({ x, width });
  drawPhotograph(ctx, "ridge", photo);
  const heading = { size: 46, color: "#fff", weight: 600, serif: true };
  drawHeading(ctx, "Hut to hut", { x: left, y: foot - 136, width: textWidth }, heading);
  drawHeading(ctx, "in five days", { x: left, y: foot - 84, width: textWidth }, heading);
  drawText(ctx, translate("A ridge walk for the first week of September"), left + 2, foot - 42, {
    size: 18,
    color: "rgba(255,255,255,0.92)",
    weight: 500,
  });

  drawColumns(
    ctx,
    [
      "The path leaves the village by the old mill and climbs through larch for an hour before the first view opens. Start early: the hut serves soup until two, and after that there is only cake.",
      "Day two is the long one. Carry water past the saddle, and keep the lake on your left until the cairns begin. The last hour is downhill all the way, with the hut in sight and never any closer.",
    ],
    { x, y: foot + 40, width },
  );
}

function drawRecipe(ctx: Ctx, { x, y, width }: Rect) {
  const side = Math.min(420, width * 0.42);
  const photo = { x: x + MARGIN, y: y + 56, width: side, height: side };
  drawPhotograph(ctx, "loaf", photo, 14);

  const left = photo.x + side + 56;
  const textWidth = x + width - MARGIN - left;
  const size = Math.min(44, textWidth * 0.155);
  const line = { x: left, width: textWidth };
  drawHeading(ctx, "Bread, slowly", { ...line, y: y + 88 }, { size, weight: 600, serif: true });
  const subtitle = { size: 18, color: SECONDARY_INK };
  drawHeading(ctx, "One bowl, one night, one oven", { ...line, y: y + 130 }, subtitle);
  const ingredients: Phrase[] = [
    "500 g strong flour",
    "350 g water, cool",
    "10 g salt",
    "A pinch of yeast",
  ];
  ingredients.forEach((ingredient, i) => {
    const lineY = y + 184 + i * 42;
    drawText(ctx, translate(ingredient), left, lineY, { size: 17 });
    ctx.fillStyle = HAIRLINE;
    ctx.fillRect(left, lineY + 21, textWidth, 1);
  });
  drawParagraph(
    ctx,
    translate(
      "Stir until no flour is left, cover, and go to bed. In the morning it will have doubled.",
    ),
    {
      x: left,
      y: y + 372,
      width: textWidth,
      lineHeight: 28,
      size: 17,
      color: SOFT_INK,
      serif: true,
    },
  );
}

function drawBridges(ctx: Ctx, { x, y, width }: Rect) {
  const middle = x + width / 2;
  drawHeading(
    ctx,
    "How a bridge stands",
    { x: middle, y: y + 74, width: insideMargins({ x, width }).width },
    { size: 44, weight: 600, align: "center", serif: true },
  );
  drawText(ctx, translate("Three answers, from stone to steel"), middle, y + 116, {
    size: 18,
    color: SECONDARY_INK,
    align: "center",
  });

  const kinds = [
    {
      name: "Hanging",
      photo: "hanging-bridge",
      text: "The road hangs from two cables, and the cables pull on the banks.",
    },
    {
      name: "Arching",
      photo: "arching-bridge",
      text: "Every stone pushes the next one down and out, into the ground.",
    },
    {
      name: "Leaning",
      photo: "leaning-bridge",
      text: "Each arm balances on its pier, and they meet in the middle.",
    },
  ] as const;
  const columns = columnsOf(insideMargins({ x, width }), kinds.length, 24);
  kinds.forEach(({ name, photo, text }, i) => {
    const column = columns[i];
    drawPhotograph(ctx, photo, { ...column, y: y + 160, height: 230 }, 14);
    drawText(ctx, translate(name), column.x, y + 418, { size: 19, weight: 600 });
    drawParagraph(ctx, translate(text), {
      x: column.x,
      y: y + 448,
      width: column.width - 8,
      lineHeight: 23,
      size: 15,
      color: "#4a4a4e",
    });
  });
}

function drawRadio(ctx: Ctx, { x, y, width }: Rect) {
  drawText(ctx, translate("Radio from everywhere"), x + MARGIN, y + 74, { size: 40, weight: 700 });
  const stations = [
    ["Lisbon", "ridge"],
    ["Osaka", "valley"],
    ["Reykjavík", "dusk"],
    ["Oaxaca", "meadow"],
    ["Tromsø", "coast"],
    ["Dakar", "dawn"],
    ["Hobart", "ridge"],
    ["Trieste", "valley"],
  ] as const;
  const columns = columnsOf(insideMargins({ x, width }), 4, 24);
  stations.forEach(([city, photo], i) => {
    const column = columns[i % columns.length];
    const height = column.width * 0.7;
    const top = y + 124 + Math.floor(i / columns.length) * (height + 54);
    drawPhotograph(ctx, photo, { ...column, y: top, height }, 12);
    drawText(ctx, translate(city), column.x, top + height + 20, { size: 15, weight: 600 });
  });
}
