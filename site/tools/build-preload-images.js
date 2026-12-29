// Makes beforehand the pictures that every visitor would have to wait for: the light of the room
// that the hand and the devices reflect, and what each demo shows until it can draw itself. To be
// run again when three is updated, or anything a demo opens with looks different:
// `pnpm build:preload-images`, with `pnpm dev` running.
import { Buffer } from "node:buffer";
import { mkdirSync, writeFileSync } from "node:fs";
import { argv } from "node:process";
import { setTimeout } from "node:timers/promises";
import { gzipSync } from "node:zlib";
import { launch } from "puppeteer-core";
import config from "../astro.config.mjs";
import { allLanguages, DEFAULT_LANGUAGE } from "../src/languages.ts";

const address = argv[2] ?? `http://localhost:4321${config.base ?? ""}/`;
const REFLECTIONS = "src/demo/stage/reflections.packed";
const STILLS = "src/demo/page/stills";

/** The height of the frame the device is in. The picture is twice as tall, as `Still.astro` has it,
 * and wide enough for the shadows. */
const FRAME = 560;
const WIDTH = 2.4 * FRAME;
const HEIGHT = 2 * FRAME;

/** While a demo is `now`, nothing but its stage shows. */
const ONLY_THE_STAGE = `
  html:has(.now), html:has(.now) * {
    visibility: hidden;
    background: none !important;
  }
  .now .stage {
    visibility: visible;
    position: fixed !important;
    inset: 0;
    width: 100vw;
    height: 100vh;
  }
  /* Wider than the narrowest frame of any view, or the device would be drawn smaller. */
  .now .frame {
    position: fixed;
    inset: 25vh 20vw !important;
    margin: 0 !important;
  }
`;

const browser = await launch({ channel: "chrome", args: ["--enable-gpu"] });
const reflections = await makeReflections();
const stills = new Map();
for (const language of allLanguages) await takeStills(language);
await browser.close();
// Only now: `pnpm dev` loads the page again as soon as one of its files changes.
writeFileSync(REFLECTIONS, reflections);
for (const language of allLanguages) mkdirSync(`${STILLS}/${language}`, { recursive: true });
for (const [name, picture] of stills) writeFileSync(`${STILLS}/${name}.webp`, picture);

async function makeReflections() {
  const page = await browser.newPage();
  await page.goto(address);
  // Not `evaluate`, which fails if `pnpm dev` loads the page again meanwhile.
  const baked = await page.waitForFunction(async () => {
    const { bakeReflections } = await import("/src/demo/stage/bake-reflections.ts");
    return bakeReflections();
  });
  const { three, light } = await baked.jsonValue();
  await page.close();

  // As `packed-file.ts` reads it. Its numbers have their sign in the lowest bit, and none of these
  // is below 0.
  const parts = { light: [0, light.length, 1, 1] };
  const header = Buffer.from(JSON.stringify({ three, parts, units: { light: 1 } }));
  const length = Buffer.alloc(4);
  length.writeUInt32LE(header.length);
  const low = Buffer.from(light.map((value) => (value * 2) & 255));
  const high = Buffer.from(light.map((value) => (value * 2) >> 8));
  return gzipSync(Buffer.concat([length, header, low, high]), { level: 9 });
}

/** The first moment of each demo, with nothing behind it, and what the Macs on its tiles show
 * then. Each is named for its language and what it shows. */
async function takeStills(language) {
  const page = await browser.newPage();
  await page.setViewport({ width: WIDTH, height: HEIGHT, deviceScaleFactor: 2 });
  // Or a demo plays as soon as it is seen.
  await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  // With the new reflections, which are not in their file yet.
  await page.setRequestInterception(true);
  page.on("request", (request) =>
    request.url().endsWith(REFLECTIONS)
      ? request.respond({ body: reflections })
      : request.continue(),
  );
  await page.goto(language === DEFAULT_LANGUAGE ? address : `${address}${language}/`);
  await page.addStyleTag({ content: ONLY_THE_STAGE });
  for (const demo of await page.$$("gesture-demo")) {
    await demo.evaluate((element) => element.scrollIntoView());
    await page.waitForFunction((element) => element.player, {}, demo);
    const movement = await demo.evaluate((element) => {
      element.classList.add("now");
      return JSON.parse(element.dataset.scene).movement;
    });
    await setTimeout(1000);
    const picture = await page.screenshot({ type: "webp", quality: 80, omitBackground: true });
    stills.set(`${language}/${movement}`, picture);
    await demo.evaluate((element) => element.classList.remove("now"));
    const macs = await demo.$$eval(".tile:has(.mac)", (tiles) =>
      tiles.map((tile) => ({
        name: tile.querySelector("[data-action]").dataset.action,
        url: tile.querySelector(".mac").toDataURL("image/webp", 0.8),
      })),
    );
    for (const { name, url } of macs) {
      stills.set(`${language}/${name}`, Buffer.from(url.split(",")[1], "base64"));
    }
  }
  await page.close();
}
