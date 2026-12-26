/** The longest the page may be kept waiting, in milliseconds. */
const LONGEST_WAIT = 12;
let lastBreath = 0;

/** Lets the page do what it has been waiting to do, if it has waited for long enough. */
export async function breathe() {
  if (performance.now() - lastBreath < LONGEST_WAIT) return;
  await new Promise((resolve) => setTimeout(resolve));
  lastBreath = performance.now();
}
