import type { Language } from "../../languages";
import type { it } from "./it";

/** Something a demo says by itself, in English, which is how the code has it. */
export type Phrase = keyof typeof it;

/** A demo's own words in another language. */
export type Translation = Record<Phrase, string>;

type Translate = (phrase: Phrase) => string;

/** Each is a file of its own, so that a visitor only gets the one they read. */
const translations: Record<Exclude<Language, "en">, () => Promise<Translation>> = {
  it: async () => (await import("./it")).it,
  de: async () => (await import("./de")).de,
  fr: async () => (await import("./fr")).fr,
  es: async () => (await import("./es")).es,
  "pt-BR": async () => (await import("./pt-BR")).ptBR,
  pl: async () => (await import("./pl")).pl,
  tr: async () => (await import("./tr")).tr,
  vi: async () => (await import("./vi")).vi,
  ru: async () => (await import("./ru")).ru,
  uk: async () => (await import("./uk")).uk,
  "zh-Hans": async () => (await import("./zh-Hans")).zhHans,
  "zh-Hant": async () => (await import("./zh-Hant")).zhHant,
  ja: async () => (await import("./ja")).ja,
  ko: async () => (await import("./ko")).ko,
};

export async function translatorInto(language: Language): Promise<Translate> {
  if (language === "en") return (phrase) => phrase;
  const translation = await translations[language]();
  return (phrase) => translation[phrase];
}

/** What is drawn in the browser is all in one language, the page's. */
let translateHere: Translate = (phrase) => phrase;

export async function drawIn(language: Language) {
  translateHere = await translatorInto(language);
}

export const translate: Translate = (phrase) => translateHere(phrase);
