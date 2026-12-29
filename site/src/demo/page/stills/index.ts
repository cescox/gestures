import type { ImageMetadata } from "astro";
import type { Language } from "../../../languages";
import type { ActionName } from "../../macos/actions";
import type { SceneOptions } from "../../scene";

const pictures = import.meta.glob<ImageMetadata>("./*/*.webp", { eager: true, import: "default" });

/** The first moment of a demo, by its movement, or of the Mac on a tile, by the first of the tile's
 * examples. `tools/build-preload-images.js` takes them all. */
export const stillOf = (
  name: SceneOptions["movement"] | ActionName,
  language: Language,
): ImageMetadata | undefined => pictures[`./${language}/${name}.webp`];
