import { changeFront, type Desktop } from "./desktop";

/** Types what one more key writes in the note in front, if there is one being written. */
export const pressKey = (desktop: Desktop): Desktop =>
  changeFront(desktop, (front) => {
    const { writing } = front;
    if (!writing) return front;
    const written = writing.written + (writing.perKey ?? 1);
    return { ...front, writing: { ...writing, written } };
  });
