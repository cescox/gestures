import { doNothing } from "./action";
import { closeTab } from "./close-tab";
import { dictation } from "./dictation";
import { fill } from "./fill";
import { middleDrag } from "./middle-drag";
import { openApp } from "./open-app";
import { openLink } from "./open-link";
import { openWebsite } from "./open-website";
import { playPause } from "./play-pause";
import { reopenTab } from "./reopen-tab";
import { runShortcut } from "./run-shortcut";

/** Everything macOS can do in answer to a gesture, by name. */
export const actions = {
  "close-tab": closeTab,
  dictation,
  fill,
  // Only its keys are ever shown.
  "lock-screen": doNothing,
  "middle-drag": middleDrag,
  "open-browser": openApp("browser"),
  "open-link": openLink,
  "open-website": openWebsite("radio"),
  "play-pause": playPause,
  "reopen-tab": reopenTab,
  "run-shortcut": runShortcut,
};

export type ActionName = keyof typeof actions;
