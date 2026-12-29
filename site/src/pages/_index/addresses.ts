import { getAbsoluteLocaleUrl, getRelativeLocaleUrl } from "astro:i18n";
import type { Language } from "@/languages";

/** With its capitals, as in "pt-BR": GitHub Pages tells them apart. */
const AS_WRITTEN = { normalizeLocale: false };

/** The page in a language, for a link to it. */
export const pathOf = (language: Language) => getRelativeLocaleUrl(language, "", AS_WRITTEN);

/** The same with the site's own address, for who reads it from outside. */
export const addressOf = (language: Language) => getAbsoluteLocaleUrl(language, "", AS_WRITTEN);
