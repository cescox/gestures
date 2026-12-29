import type { ActionName } from "../macos/actions";
import type { AppIconName } from "../macos/app-icons";
import { offeredActions } from "../macos/windows/gestures/offered-actions";
import type { Phrase } from "../translations";

/** What an action is called beside a demo, and the thing it stands in for. */
type Caption = { name: Phrase } & (
  | { keys: string[] }
  /** The sign on a key of its own. */
  | { sign: "microphone" | "play-pause" }
  /** A mouse with its wheel pressed, still or moving. */
  | { mouse: "click" | "drag" }
  | { app: AppIconName }
  /** A web address, or how one begins. */
  | { address: string }
);

/** An action that presses keys: the list in our own app says which. */
function pressing(name: Phrase): Caption {
  const listed = offeredActions
    .flatMap(({ actions }) => actions)
    .find((each) => each.name === name);
  if (!listed?.keys) throw new Error(`Our app lists no keys for ${name}`);
  return { name, keys: listed.keys.match(/fn|./gu)! };
}

/** Each by the name our own app gives it. */
export const captions: Record<ActionName, Caption> = {
  "close-tab": pressing("Close Tab"),
  dictation: { name: "Dictation", sign: "microphone" },
  fill: pressing("Fill"),
  "lock-screen": pressing("Lock Screen"),
  "middle-drag": { name: "Middle Drag", mouse: "drag" },
  "open-browser": { name: "Open App", app: "browser" },
  "open-link": { name: "Middle Click", mouse: "click" },
  "open-website": { name: "Open URL", address: "https://" },
  "play-pause": { name: "Play / Pause", sign: "play-pause" },
  "reopen-tab": pressing("Reopen Tab"),
  "run-shortcut": { name: "Run Shortcut", app: "shortcuts" },
};
