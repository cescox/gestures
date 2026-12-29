import { clamp, smooth } from "../../helpers/progress";
import { changeFront } from "../desktop";
import { wordsOf } from "../words";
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
      const start = Math.round(writing.written);
      const seconds = progress * DURATION;
      const said = clamp((seconds - SPEECH_START) / (DURATION - SPEECH_START));
      return {
        ...front,
        writing: {
          ...writing,
          written: start + lengthSaid(writing.text.slice(start), said),
          microphone: smooth(seconds / APPEARING),
        },
      };
    }),
};

/** How much of a text is there once a share of it is `said`: Dictation writes whole words. */
function lengthSaid(text: string, said: number): number {
  let start = 0;
  let length = 0;
  for (const word of wordsOf(text)) {
    const end = start + word.trimEnd().length;
    if (end > said * text.length) break;
    length = end;
    start += word.length;
  }
  return length;
}
