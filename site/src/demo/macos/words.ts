// Made when a text needs it: not every browser has one.
let segmenter: Intl.Segmenter | undefined;

/** A text in the pieces a line can break between, each with the space or the punctuation after it.
 * Chinese and Japanese have no spaces to break at. */
export function wordsOf(text: string): string[] {
  // Not at every `\s`: one of them is the space that keeps its two words together.
  if (!/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(text)) {
    return text.match(/^ +|[^ ]+ */g) ?? [];
  }
  segmenter ??= new Intl.Segmenter(undefined, { granularity: "word" });
  const words: string[] = [];
  let opening = "";
  for (const { segment } of segmenter.segment(text)) {
    if (/^\p{Ps}+$/u.test(segment)) opening += segment;
    else if (words.length && !opening && /^[\p{P}\s]+$/u.test(segment)) {
      words[words.length - 1] += segment;
    } else {
      words.push(opening + segment);
      opening = "";
    }
  }
  return words;
}
