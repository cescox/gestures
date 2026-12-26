import type { ActionName } from "../macos/actions";
import { drawAppIcon, type AppIconName } from "../macos/app-icons";
import type { Show } from "../show";

/** Draws the icons of apps in a demo's part of the page. Says how to mark, for the CSS, what the
 * demo is showing at any time. */
export function preparePage(demo: HTMLElement, actions: ActionName[]): (show: Show) => void {
  const all = (selector: string, within: Element = demo) => [
    ...within.querySelectorAll<HTMLElement>(selector),
  ];
  for (const icon of all("[data-app]") as HTMLCanvasElement[]) drawIcon(icon);

  const named = all("[data-action]");
  const keys = all("[data-pressed-by]");
  const tiles = all(".examples").map((examples) => all("[data-action]", examples));
  const words = all("[data-of]");
  const steps = all("ol li");

  return ({ gesture, lastGesture, approach, step }) => {
    const happening = gesture < 0 ? "" : actions[gesture];
    for (const each of named) {
      each.toggleAttribute("data-shown", each.dataset.action === happening);
    }
    for (const key of keys) {
      const pressedBy = key.dataset.pressedBy!.split(" ");
      key.toggleAttribute("data-pressed", pressedBy.includes(happening));
    }
    const done = actions.slice(0, lastGesture + 1);
    for (const examples of tiles) {
      const current = exampleOf(
        examples.map(({ dataset }) => dataset.action as ActionName),
        done,
      );
      for (const each of examples) {
        each.toggleAttribute("data-current", each.dataset.action === current);
      }
    }
    for (const each of words) {
      const shown = approach.words[each.dataset.of as keyof typeof approach.words];
      each.style.setProperty("--shown", String(shown));
      each.toggleAttribute("data-gone", shown === 0);
    }
    steps.forEach((each, i) => {
      each.toggleAttribute("data-current", i === step.index);
      const progress = i < step.index ? 1 : i === step.index ? step.progress : 0;
      each.style.setProperty("--progress", String(progress));
    });
  };
}

/** Draws an app's icon on its canvas, with room for its shadow round it. */
function drawIcon(canvas: HTMLCanvasElement) {
  const { width, dataset } = canvas;
  const app = dataset.app as AppIconName;
  drawAppIcon(canvas.getContext("2d")!, app, width / 8, width / 8, width * 0.75);
}

/** Which of a tile's `examples` to name: the last of the actions `done` that is one of them, or the
 * first before any is. */
export const exampleOf = (examples: ActionName[], done: ActionName[]): ActionName =>
  done.findLast((name) => examples.includes(name)) ?? examples[0];
