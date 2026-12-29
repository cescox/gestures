import { readdirSync } from "node:fs";
import { parse } from "node:path";
import js from "@eslint/js";
import astro from "eslint-plugin-astro";
import { defineConfig } from "eslint/config";
import ts from "typescript-eslint";

/** What each folder of `demo/` may import from, beside itself. `root` is the files that put the
 * folders together. */
const KNOWN = {
  helpers: ["three"],
  translations: [],
  hand: ["helpers", "three"],
  devices: ["helpers", "three"],
  stage: ["devices", "hand", "helpers", "three"],
  // Drawn flat, but for the one app with something in 3D in it.
  macos: ["helpers", "translations"],
  "macos/windows/modeller": ["helpers", "three", "translations"],
  page: ["devices", "helpers", "macos", "root", "translations"],
};

const inDemo = readdirSync("src/demo", { withFileTypes: true });
const folders = inDemo.filter((entry) => entry.isDirectory()).map(({ name }) => name);
const rootFiles = inDemo.filter((entry) => entry.isFile()).map(({ name }) => parse(name).name);

/** How an import from each of them looks. */
const IMPORTS = {
  three: "^three(/|$)",
  root: `\\.\\./(${rootFiles.join("|")})(\\.astro)?$`,
  ...Object.fromEntries(folders.map((folder) => [folder, `/${folder}(/|$)`])),
};

const keepToKnown = ([folder, known]) => {
  const allowed = [folder.split("/")[0], ...known];
  const unknown = Object.keys(IMPORTS).filter((place) => !allowed.includes(place));
  const regex = unknown.map((place) => IMPORTS[place]).join("|");
  const message = `${folder} may only import from ${known.join(", ")}.`;
  return {
    files: [`src/demo/${folder}/**/*.{ts,astro}`],
    rules: { "no-restricted-imports": ["error", { patterns: [{ regex, message }] }] },
  };
};

export default defineConfig(
  { ignores: ["dist", ".astro"] },
  js.configs.recommended,
  ts.configs.strict,
  astro.configs.recommended,
  {
    rules: {
      "@typescript-eslint/no-non-null-assertion": "off",
      // Vitest reads a fixture's empty pattern to know that it needs no other.
      "no-empty-pattern": ["error", { allowObjectPatternsAsParameters: true }],
    },
  },
  Object.entries(KNOWN).map(keepToKnown),
);
