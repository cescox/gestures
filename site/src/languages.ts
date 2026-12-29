/** The languages of the site, each by the name its readers give it. The first is the one at the
 * site's own address. */
export const languages = {
  en: "English",
  it: "Italiano",
  de: "Deutsch",
  fr: "Français",
  es: "Español",
  "pt-BR": "Português (Brasil)",
  pl: "Polski",
  tr: "Türkçe",
  vi: "Tiếng Việt",
  ru: "Русский",
  uk: "Українська",
  "zh-Hans": "简体中文",
  "zh-Hant": "繁體中文",
  ja: "日本語",
  ko: "한국어",
};

export type Language = keyof typeof languages;

export const allLanguages = Object.keys(languages) as Language[];
export const [DEFAULT_LANGUAGE] = allLanguages;

/** The one a page is in, from what Astro or the browser says of it. */
export const toLanguage = (name: string | undefined): Language =>
  allLanguages.find((each) => each === name) ?? DEFAULT_LANGUAGE;

/** The same for "zh-TW" and "zh-Hant", and for "pt" and "pt-BR". */
const written = (name: string) => {
  const { language, script } = new Intl.Locale(name).maximize();
  return `${language}-${script}`;
};

/** The first language a reader asks for that the site is in. */
export const firstOurs = (asked: readonly string[]): Language | undefined =>
  asked
    .map((name) => allLanguages.find((each) => written(each) === written(name)))
    .find((each) => each !== undefined);
