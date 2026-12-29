import type { AppIconName } from "../../app-icons";
import type { Phrase } from "../../../translations";

/** Something a gesture can be given to do, as our app shows it. */
export type OfferedAction = {
  name: Phrase;
  /** What is drawn beside the name: the keys it presses, the sign of a media key, or the icon of
   * the app it opens. */
  keys?: string;
  media?: "play-pause" | "next" | "previous";
  app?: AppIconName;
};

type Group = { title?: Phrase; actions: OfferedAction[] };

/** The app's own list, word for word. */
export const offeredActions: Group[] = [
  {
    actions: [
      { name: "Key Combination…" },
      { name: "Modifier Key…" },
      { name: "Open App…" },
      { name: "Open URL…" },
      { name: "Run Shortcut…" },
    ],
  },
  { title: "Pointer", actions: [{ name: "Middle Click" }] },
  {
    title: "Edit",
    actions: [
      { name: "Copy", keys: "⌘C" },
      { name: "Cut", keys: "⌘X" },
      { name: "Paste", keys: "⌘V" },
      { name: "Paste as Text", keys: "⌥⇧⌘V" },
      { name: "Undo", keys: "⌘Z" },
      { name: "Dictation", keys: "fn" },
    ],
  },
  {
    title: "Tabs",
    actions: [
      { name: "Close Tab", keys: "⌘W" },
      { name: "New Tab", keys: "⌘T" },
      { name: "Reopen Tab", keys: "⇧⌘T" },
    ],
  },
  {
    title: "Keys",
    actions: [
      { name: "Escape", keys: "⎋" },
      { name: "Return", keys: "↩" },
    ],
  },
  {
    title: "Media",
    actions: [
      { name: "Play / Pause", media: "play-pause" },
      { name: "Next Track", media: "next" },
      { name: "Previous Track", media: "previous" },
      { name: "Volume Up" },
      { name: "Volume Down" },
      { name: "Mute" },
    ],
  },
  {
    title: "Screen",
    actions: [
      { name: "Screenshot", keys: "⇧⌘5" },
      { name: "Fill", keys: "fn⌃F" },
      { name: "Lock Screen", keys: "⌃⌘Q" },
    ],
  },
];
