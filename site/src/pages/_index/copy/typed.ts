/** How many keys the hands press in the "typing" movement. */
export const KEYS_TYPED = 21;

/** How many characters each key writes, for the keys to write a note's first sentence. */
export const perKey = (note: string): number => (note.search(/[.。]/) + 1) / KEYS_TYPED;
