import { hump, reach } from "./easing.ts";
import { KEY_IS_UP, keyTravelAt, middleOfKey } from "./macbook.ts";
import type { Offset } from "./score.ts";
import { THUMB, type Side } from "./skeleton.ts";

/** One key struck. */
export type Stroke = {
  at: number;
  /** In lower case: what is on the key. */
  character: string;
  hand: Side;
  /** From the index on; `THUMB` for the space bar. */
  finger: number;
  /** Where the key is from the one the finger rests on, in centimetres. A left hand's is in the
   * mirror. */
  key: Offset;
};

const ROWS = ["qwertyuiop", "asdfghjkl;", "zxcvbnm,./"];
const HOME_KEYS = ROWS[1];

/** Who strikes each column. */
const COLUMNS: { hand: Side; finger: number }[] = [
  ...[3, 2, 1, 0, 0].map((finger) => ({ hand: "left" as const, finger })),
  ...[0, 0, 1, 2, 3].map((finger) => ({ hand: "right" as const, finger })),
];
/** The column each finger rests on. */
const HOME = { left: [3, 2, 1, 0], right: [6, 7, 8, 9] };

/** Types `text` as an unhurried person does: quicker when the hands alternate, slower after a word,
 * and slower again after a sentence. */
export function typeText(text: string, start: number): Stroke[] {
  const strokes: Stroke[] = [];
  let at = start;
  [...text.toLowerCase()].forEach((character, i) => {
    const stroke = { at, character, ...keyOf(character) };
    const alternates = i > 0 && strokes[i - 1].hand !== stroke.hand;
    strokes.push(stroke);
    at += 0.225 + (alternates ? -0.03 : 0.03) + 0.035 * unevenness(i);
    if (character === " ") at += 0.05;
    if (".,".includes(character)) at += 0.35;
  });
  return strokes;
}

function keyOf(character: string): Omit<Stroke, "at" | "character"> {
  if (character === " ") return { hand: "right", finger: THUMB, key: [0, 0] };
  const row = ROWS.find((keys) => keys.includes(character));
  if (!row) throw new Error(`No finger for "${character}"`);
  const { hand, finger } = COLUMNS[row.indexOf(character)];
  const [to, from] = [character, HOME_KEYS[HOME[hand][finger]]].map(middleOfKey);
  const x = to.x - from.x;
  return { hand, finger, key: [hand === "left" ? -x : x, to.z - from.z] };
}

/** Between -1 and 1, and the same every time. */
function unevenness(i: number): number {
  const noise = Math.sin(i * 12.9898) * 43758.5453;
  return 2 * (noise - Math.floor(noise)) - 1;
}

type Point = [x: number, y: number, z: number];

/** A fingertip on its way to a key, or back. */
type FingerMove = {
  from: number;
  to: number;
  start: Offset;
  end: Offset;
  /** How high it was when it set off, and how high it goes. */
  startHeight: number;
  height: number;
  strikes: boolean;
};
type HandMove = { from: number; to: number; start: Offset; end: Offset };

/** What one hand is asked to do on the keys at a moment. */
export type KeysAim = {
  /** Where each fingertip goes from its own key. */
  fingers: Point[];
  /** How far each finger is on business of its own: at 0, it only goes along with the hand. */
  busy: number[];
  /** How far each gives way to a neighbour that comes towards it. */
  room: number[];
  /** How far the thumb is on its way to the space bar. A little under 0 as it draws up first. */
  bar: number;
  /** How far down it has the space bar, in centimetres. */
  barTravel: number;
  hand: Offset;
};

/** How much of the way to a key the hand makes, sideways and up or down the keyboard: a finger that
 * did it alone would fold. */
const HAND_SHARE: Offset = [0.5, 0.85];
/** How far it goes for a finger that doesn't rest on the middle of its key, from the index on: up the
 * keyboard for the little one, which is short, and for the thumb. */
const HAND_HELPS: Offset[] = [
  [0, 0],
  [0, 0.2],
  [0, 0.2],
  [0, -1],
  [-0.3, -0.85],
];

/** Where one hand's fingertips are as it types. */
export class TypingHand {
  readonly strokes: Stroke[];
  private readonly fingerMoves: FingerMove[][];
  private readonly handMoves: HandMove[] = [];

  constructor(strokes: Stroke[]) {
    this.strokes = strokes;
    this.fingerMoves = [0, 1, 2, 3].map((finger) => this.planFinger(finger));
    this.planHand();
  }

  /** `keyMiddles` is where the middle of each home key is from its finger, towards the person. */
  aimAt(time: number, keyMiddles: number[]): KeysAim {
    const hand = this.handAt(time);
    const tips = this.fingerMoves.map((moves) => tipAt(moves, time));
    const busy = this.fingerMoves.map((moves) => busyAt(moves, time));
    const aside = tips.map(([x], i) => busy[i] * (x - hand[0]));
    return {
      hand,
      busy,
      bar: this.barAt(time),
      barTravel: this.barTravelAt(time),
      room: aside.map(
        (_, i) => 0.9 * (Math.max(0, aside[i - 1] ?? 0) + Math.min(0, aside[i + 1] ?? 0)),
      ),
      fingers: tips.map(([x, y, z], i) => {
        const own = busy[i];
        // Just off the keys, when it only goes along.
        const along = [hand[0], 0.12 * Math.hypot(...hand), hand[1]];
        return [
          own * x + (1 - own) * along[0],
          own * y + (1 - own) * along[1],
          own * (z + keyMiddles[i]) + (1 - own) * along[2],
        ];
      }),
    };
  }

  private planFinger(finger: number): FingerMove[] {
    const moves: FingerMove[] = [];
    let free = -Infinity;
    for (const { at, key } of this.strokes.filter((stroke) => stroke.finger === finger)) {
      const before = tipAt(moves, at - 0.2);
      const from = Math.max(free, at - 0.17 - 0.02 * distance([before[0], before[2]], key));
      const [x, startHeight, z] = tipAt(moves, from);
      const height = Math.min(0.75 + 0.06 * distance([x, z], key), 5 * (at - from));
      moves.push({ from, to: at, start: [x, z], end: key, startHeight, height, strikes: true });
      free = at + KEY_IS_UP;

      const away = Math.hypot(...key);
      if (away > 0.1) {
        moves.push({
          from: free,
          to: free + 0.2 + 0.03 * away,
          start: key,
          end: [0, 0],
          startHeight: 0,
          height: 0.15 + 0.07 * away,
          strikes: false,
        });
      }
    }
    return moves;
  }

  /** The hand goes from key to key with whichever finger strikes, and home when none is about to. */
  private planHand() {
    let here: Offset = [0, 0];
    let free = -Infinity;
    this.strokes.forEach(({ at, finger, key: [x, z] }, i) => {
      const [helpsX, helpsZ] = HAND_HELPS[finger];
      const end: Offset = [
        HAND_SHARE[0] * x + helpsX,
        HAND_SHARE[1] * z + Math.max(0, 0.12 * z) + helpsZ,
      ];
      this.handMoves.push({ from: Math.max(free, at - 0.26), to: at - 0.01, start: here, end });
      here = end;
      free = at + 0.03;

      const next = this.strokes[i + 1];
      if (!next || next.at - at > 0.6) {
        this.handMoves.push({ from: at + 0.08, to: at + 0.4, start: here, end: [0, 0] });
        here = [0, 0];
        free = at + 0.4;
      }
    });
  }

  private handAt(time: number): Offset {
    const move = this.handMoves.findLast(({ from }) => from <= time);
    if (!move) return [0, 0];
    return between(move.start, move.end, reach((time - move.from) / (move.to - move.from)));
  }

  private barTravelAt(time: number): number {
    return this.strokes
      .filter(({ finger }) => finger === THUMB)
      .reduce((sum, { at }) => sum + keyTravelAt(time - at), 0);
  }

  private barAt(time: number): number {
    return this.strokes
      .filter(({ finger, at }) => finger === THUMB && time - at > -0.3 && time - at < 0.4)
      .reduce((sum, { at }) => {
        const since = time - at;
        const drawnUp = 0.24 * hump((since + 0.28) / 0.16);
        const down = reach((since + 0.14) / 0.14) * (1 - reach((since - 0.06) / 0.24));
        return sum - drawnUp + down;
      }, 0);
  }
}

function tipAt(moves: FingerMove[], time: number): Point {
  const move = moves.findLast(({ from }) => from <= time);
  if (!move) return [0, 0, 0];
  const { from, to, start, end, startHeight, height, strikes } = move;
  const u = Math.min(1, (time - from) / (to - from));
  const [x, z] = between(start, end, reach(strikes ? u * 1.12 : u));
  const risen = strikes ? (u < 0.55 ? reach(u / 0.55) : 1 - ((u - 0.55) / 0.45) ** 2) : hump(u);
  const y = startHeight * (1 - reach(u / 0.6)) + height * risen;
  // Up is also forward: a finger that rose straight up would fold.
  const forward = 0.7 * Math.max(0, y);
  const since = time - to;
  return [x, strikes && since > 0 ? -keyTravelAt(since) : y, z - forward];
}

function busyAt(moves: FingerMove[], time: number): number {
  const strikes = moves.filter((move) => move.strikes && move.from < time && time < move.to + 0.4);
  const shares = strikes.map(({ from, to }) => {
    const sets = reach((time - from) / (0.6 * (to - from)));
    return sets * (1 - reach((time - to - 0.05) / 0.2));
  });
  return Math.max(0, ...shares);
}

function between(start: Offset, end: Offset, progress: number): Offset {
  return [start[0] + (end[0] - start[0]) * progress, start[1] + (end[1] - start[1]) * progress];
}

function distance(a: Offset, b: Offset): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1]);
}
