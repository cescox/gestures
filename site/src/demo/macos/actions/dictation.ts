import { clamp, smooth } from "../../helpers/progress";
import { changeFront } from "../desktop";
import type { TimedAction } from "./action";

const DURATION = 3.2;
/** How long the microphone takes to appear, and when the first word is heard, in seconds. */
const APPEARING = 0.25;
const SPEECH_START = 0.7;

/** macOS's Dictation: a microphone at the end of the note in front, and the rest of the note as it
 * is said. It goes on listening afterwards. */
export const dictation: TimedAction = {
  duration: DURATION,
  change: (desktop, progress) =>
    changeFront(desktop, ({ writing, ...front }) => {
      if (!writing) return front;
      const seconds = progress * DURATION;
      const said = clamp((seconds - SPEECH_START) / (DURATION - SPEECH_START));
      return {
        ...front,
        writing: {
          ...writing,
          written: writing.written + lengthSaid(writing.text.slice(writing.written), said),
          microphone: smooth(seconds / APPEARING),
        },
      };
    }),
};

/** How much of a text is there once a share of it is `said`: Dictation writes whole words. */
function lengthSaid(text: string, said: number): number {
  const ends = [...text.matchAll(/\S+/g)].map(({ index, 0: word }) => index + word.length);
  return ends.findLast((end) => end <= said * text.length) ?? 0;
}
