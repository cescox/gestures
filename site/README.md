# The Gestures website

The website of [Gestures](https://github.com/cescox/gestures), built with [Astro](https://astro.build) and [three.js](https://threejs.org).

```sh
pnpm install
pnpm dev
```

`pnpm test`, `pnpm lint` and `pnpm check` run the tests, the linter and the type checker. Every change to the site on `main` is checked and published on GitHub Pages.

## How it is organised

```
src/
  pages/           the home page, and its sections in _index/
  demo/            the interactive demos
    hand/          the hands and their movements
    devices/       the MacBook and the Magic Trackpad
    stage/         the 3D scene: camera, light, touch marks
    macos/         what is on the Mac's screen: its windows and actions
    page/          the HTML round a demo
    translations/  what the demos show, in each language
    helpers/       what more than one of them needs
tools/             what makes the movements and the preload images
```

What each folder of `demo/` may import is in `eslint.config.js`, and the linter checks it. The files at the root of `demo/` put the folders together; start from `Demo.astro` and `scene.ts`.

## A demo

A section picks a movement, and gives each of its gestures an action, in order:

```astro
<Demo
  device="macbook"
  desktop={{
    windows: [
      {
        app: "notes",
        writing: { text: "Ask Marco for a ride. And bring back the ladder.", written: 0 },
      },
    ],
  }}
  movement="typing"
  actions={["dictation"]}
  description="Two hands type a note on a MacBook. Then one makes a gesture, and the note goes on by voice."
/>
```

What a demo shows depends only on the time, so any moment of it can be drawn and tested on its own.

## To add

- **An action**: a file in `demo/macos/actions/`, its name in `index.ts` there, and its caption in `demo/page/captions.ts`.
- **A window**: a file in `demo/macos/windows/`, and its name in `index.ts` there.
- **A language**: its name in `languages.ts`, the page's copy in `pages/_index/copy/`, and what the demos show in `demo/translations/`, each with its name in `index.ts` there. What macOS and its apps say has to be in Apple's own words. Then `pnpm build:preload-images`, as below.
- **A movement**: see [`tools/hand-generator`](tools/hand-generator/README.md).

If what a demo opens with looks different, or three.js is updated, run `pnpm build:preload-images` with `pnpm dev` running: it makes the pictures shown while a demo loads.
