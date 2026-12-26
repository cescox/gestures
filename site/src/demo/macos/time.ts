import { changeSong, frontWindow, type Desktop } from "./desktop";
import { wait } from "./passing";
import { playSongOn } from "./windows/music/song";

/** What goes on by itself while the person does nothing, from one moment to a later one, both in
 * seconds: a song plays, our own app performs a gesture, and what is only there for a moment has
 * had its time. */
export function passTime(desktop: Desktop, from: number, to: number): Desktop {
  const { banner, gestures } = desktop;
  const seconds = to - from;
  // In whole seconds counted from zero, so the song is the same however many steps it gets there
  // in.
  const playedSeconds = Math.floor(to) - Math.floor(from);
  const isAppInFront = frontWindow(desktop)?.app === "gestures";
  return {
    ...changeSong(desktop, (song) => playSongOn(song, playedSeconds)),
    banner: banner && wait(banner, seconds),
    gestures:
      gestures && isAppInFront ? { ...gestures, idle: (gestures.idle ?? 0) + seconds } : gestures,
  };
}
