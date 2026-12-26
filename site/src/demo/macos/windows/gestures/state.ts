import type { Row } from "./layout";
import type { OfferedAction } from "./offered-actions";

/** The page the app is on, with the gestures of as many fingers. */
export const SHOWN_PAGE = "Four Fingers";

/** Our own app at one moment: what it keeps, and what is open in it. */
export type GesturesApp = {
  /** What each four-finger gesture does. The others are still empty. */
  actions: Partial<Record<Row, OfferedAction>>;
  sheet?: Sheet;
  /** Seconds since the last click in it. The gestures it performs on its picture of a trackpad go
   * by this. */
  idle?: number;
};

/** What a row opens, to choose what its gesture does. */
export type Sheet = {
  row: Row;
  /** From 0 to 1, less than 1 while it opens or closes. */
  opened: number;
  action?: OfferedAction;
  isListOpen?: boolean;
};
