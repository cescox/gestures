/** Whether two values, of what JSON can hold, are the same all through. */
export const isSame = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);
