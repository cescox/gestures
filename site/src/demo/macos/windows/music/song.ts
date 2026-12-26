/** How the song in the player is getting on. */
export type Song = {
  /** In whole seconds, as the player tells it. */
  elapsed: number;
  isPlaying: boolean;
  /** From 0 to 1, how far its cover has come forward. It sits back while the song is stopped. */
  raised?: number;
};

/** What the player has in it. The names are invented. */
export const SONG = {
  title: "Low Tide",
  artist: "The Late Ferries",
  seconds: 214,
  cover: "dusk",
} as const;

/** The same song after `seconds` more. It starts again at its end. */
export const playSongOn = (song: Song, seconds: number): Song =>
  song.isPlaying ? { ...song, elapsed: (song.elapsed + seconds) % SONG.seconds } : song;
