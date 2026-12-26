import { changeFront, type Desktop } from "./desktop";

/** Types one more character of the note in front, if there is one being written. */
export const typeCharacter = (desktop: Desktop): Desktop =>
  changeFront(desktop, (front) =>
    front.writing
      ? { ...front, writing: { ...front.writing, written: front.writing.written + 1 } }
      : front,
  );
