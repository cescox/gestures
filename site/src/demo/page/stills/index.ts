import type { ImageMetadata } from "astro";
import type { ActionName } from "../../macos/actions";
import type { SceneOptions } from "../../scene";
import dictation from "./dictation.webp";
import middleDrag from "./middle-drag.webp";
import nineGestures from "./nine-gestures.webp";
import openLink from "./open-link.webp";
import openBrowser from "./open-browser.webp";
import playPause from "./play-pause.webp";
import runShortcut from "./run-shortcut.webp";
import sixGestures from "./six-gestures.webp";
import typing from "./typing.webp";

/** The first moment of a demo, by its movement. `tools/build-preload-images.js` takes them
 * all, and a new one has to be added here. */
export const stills: Partial<Record<SceneOptions["movement"], ImageMetadata>> = {
  "six-gestures": sixGestures,
  "nine-gestures": nineGestures,
  typing,
};

/** The Mac on a tile at the same moment, by the first of the tile's examples. */
export const tileStills: Partial<Record<ActionName, ImageMetadata>> = {
  dictation,
  "middle-drag": middleDrag,
  "open-link": openLink,
  "open-browser": openBrowser,
  "play-pause": playPause,
  "run-shortcut": runShortcut,
};
