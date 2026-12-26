/** A key, by how many letter keys wide it is and what is printed on it. Two characters are printed
 * one above the other, as on the number keys. */
export type Key = { width: number; legend: string };

/** A key in its place, seen from above: its middle and its size, in centimetres. */
export type PlacedKey = { legend: string; x: number; z: number; width: number; depth: number };

/** What is printed beside the name of a modifier key. */
export const MODIFIER_SYMBOLS: Record<string, string> = {
  control: "⌃",
  option: "⌥",
  command: "⌘",
};

/** The one place that two arrows share. */
export const UP_AND_DOWN = "▲▼";

export const isArrow = (legend: string) => legend !== "" && "◀▲▼▶".includes(legend);

/** Whether it is one symbol, printed in the corner nearest the keyboard's edge. */
export const isCornerSymbol = (legend: string) => legend !== "" && "⌫⇥⇪↩⇧".includes(legend);

/** Whether a key types `character`, a small letter, a sign or a space. */
export function types({ legend }: Pick<Key, "legend">, character: string): boolean {
  if (character === " ") return legend === "";
  // Longer ones are the names of keys, as `F1` is.
  const isPrinted = /^[^a-z]?.$/i.test(legend);
  return isPrinted && legend.toLowerCase().includes(character);
}

/** A row of letter keys, but for the first and last, which can be wider. */
function row(legends: string, firstWidth = 1, lastWidth = 1): Key[] {
  const all = legends.split(" ");
  return all.map((legend, i) => {
    const width = i === 0 ? firstWidth : i === all.length - 1 ? lastWidth : 1;
    return { legend, width };
  });
}

/** The US keyboard, a row at a time from the back. All its rows are as wide as each other. */
export const keyboardRows: Key[][] = [
  row("esc F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 touch-id", 1.5),
  row("~` !1 @2 #3 $4 %5 ^6 &7 *8 (9 )0 _- += ⌫", 1, 1.5),
  row("⇥ Q W E R T Y U I O P {[ }] |\\", 1.5),
  row("⇪ A S D F G H J K L :; \"' ↩", 1.75, 1.75),
  row("⇧ Z X C V B N M <, >. ?/ ⇧", 2.25, 2.25),
  [
    ...row("fn control option command", 1, 1.25),
    { width: 5, legend: "" },
    ...row("command option ◀", 1.25),
    ...row(`${UP_AND_DOWN} ▶`),
  ],
];

/** The space from one key's middle to the next, and from one row's to the next. */
const KEY_PITCH = { x: 1.905, z: 1.855 };
const GAP = 0.24;
/** How deep a key is, from front to back. */
const KEY_DEPTH = KEY_PITCH.z - GAP;

/** The room the keys take, in centimetres, and where the back row's far edge is. */
export const KEYBOARD = {
  // All rows are as wide as the number row: 14.5 letter keys and the 13 gaps between them.
  width: 14.5 * (KEY_PITCH.x - GAP) + 13 * GAP,
  depth: keyboardRows.length * KEY_PITCH.z - GAP,
  back: -9.8725,
};

/** Every key where it is on the MacBook. */
export const placedKeys: PlacedKey[] = keyboardRows.flatMap((keys, i) =>
  placeRow(keys, KEYBOARD.back + i * KEY_PITCH.z),
);

/** Spreads a row's keys over the keyboard's width. `back` is the row's far edge. */
function placeRow(keys: Key[], back: number): PlacedKey[] {
  const widths = keys.reduce((sum, key) => sum + key.width, 0);
  const unit = (KEYBOARD.width - GAP * (keys.length - 1)) / widths;
  const z = back + KEY_DEPTH / 2;
  let left = -KEYBOARD.width / 2;
  return keys.flatMap((key) => {
    const width = key.width * unit;
    const x = left + width / 2;
    left += width + GAP;
    return isArrow(key.legend)
      ? placeArrows(key.legend, x, z, width)
      : { legend: key.legend, x, z, width, depth: KEY_DEPTH };
  });
}

/** The arrows are half as deep, up and down sharing one key's place. */
function placeArrows(legend: string, x: number, z: number, width: number): PlacedKey[] {
  const depth = KEY_DEPTH / 2 - 0.05;
  const offset = KEY_DEPTH / 4 + 0.025;
  if (legend !== UP_AND_DOWN) return [{ legend, x, z: z + offset, width, depth }];
  return [
    { legend: "▲", x, z: z - offset, width, depth },
    { legend: "▼", x, z: z + offset, width, depth },
  ];
}
