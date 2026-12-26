import { readFile } from "node:fs/promises";
import type { Side } from "./skeleton.ts";

/** Centimetres of glass: to the right, and towards the person. */
export type Offset = [x: number, z: number];

/** What the fingers do on the glass or the keys. */
export type TouchEvent = {
  /** In seconds, as every time in a score: when the fingers land. */
  at: number;
  do: "rest" | "trace" | "tap" | "click" | "swipe" | "scroll" | "drag";
  /** How many, from the index on, or the four on the home row. */
  fingers: 1 | 2 | 3 | 4 | "keys";
  /** Where the hand goes first, from its place at the start. Where it is, if missing. */
  from?: Offset;
  /** How far the fingers go. */
  by?: Offset;
  /** How far a drag goes, one stretch after another. */
  path?: Offset[];
  /** How long they stay. */
  for?: number;
  /** How much of the way to `from` the wrist goes. If missing, as little as a hand at ease. */
  arm?: number;
  /** Whether the thumb is left on the glass. */
  thumb?: boolean;
  /** How far the fingers rise before they land, in centimetres. */
  high?: number;
};

export type TypeEvent = { at: number; do: "type"; text: string };
/** The fingers rise, and stay up until what they do next. */
export type LiftEvent = { at: number; do: "lift" };
/** The hand comes into the picture, or goes. */
export type PassEvent = { at: number; do: "arrive" | "leave"; for: number };

export type ScoreEvent = TouchEvent | TypeEvent | LiftEvent | PassEvent;

/** What a person does, in order. */
export type Score = { seconds: number } & { [side in Side]?: ScoreEvent[] };

export async function readScore(name: string): Promise<Score> {
  const file = new URL(`scores/${name}.json`, import.meta.url);
  return JSON.parse(await readFile(file, "utf8")) as Score;
}

export const SIDES: Side[] = ["right", "left"];

/** What the site calls the file of one hand's movement. */
export function fileName(name: string, side: Side): string {
  return side === "left" ? `${name}-left.packed` : `${name}.packed`;
}
