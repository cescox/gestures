import { toLanguage, type Language } from "../../../languages";
import { en } from "./en";
import { de } from "./de";
import { es } from "./es";
import { fr } from "./fr";
import { it } from "./it";
import { ja } from "./ja";
import { ko } from "./ko";
import { pl } from "./pl";
import { ptBR } from "./pt-BR";
import { ru } from "./ru";
import { tr } from "./tr";
import { uk } from "./uk";
import { vi } from "./vi";
import { zhHans } from "./zh-Hans";
import { zhHant } from "./zh-Hant";

/** What the page says, as the English one has it. */
export type Copy = typeof en;

const copies: Record<Language, Copy> = {
  en,
  it,
  de,
  fr,
  es,
  "pt-BR": ptBR,
  pl,
  tr,
  vi,
  ru,
  uk,
  "zh-Hans": zhHans,
  "zh-Hant": zhHant,
  ja,
  ko,
};

/** The copy for the language of a page: `copyFor(Astro.currentLocale)`. */
export const copyFor = (locale: string | undefined): Copy => copies[toLanguage(locale)];
