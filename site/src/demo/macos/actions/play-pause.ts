import { smooth } from "../../helpers/progress";
import { changeSong } from "../desktop";
import type { TimedAction } from "./action";

/** What the keyboard's play key does: it stops the music or starts it, whatever is in front. */
export const playPause: TimedAction = {
  duration: 0.4,
  change: (desktop, progress) =>
    changeSong(desktop, (song) => {
      const isPlaying = !song.isPlaying;
      return { ...song, isPlaying, raised: isPlaying ? smooth(progress) : 1 - smooth(progress) };
    }),
};
