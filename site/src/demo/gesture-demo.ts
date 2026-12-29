import { FrameLoop } from "./frame-loop";
import foldsUrl from "./hand/folds.webp?url";
import handUrl from "./hand/hand.packed?url";
import { movements, type MovementName } from "./hand/movements";
import { askFor } from "./helpers/packed-file";
import { clamp } from "./helpers/progress";
import type { Player } from "./player";
import type { SceneOptions } from "./scene";
import reflectionsUrl from "./stage/reflections.packed?url";
import { drawIn, translate } from "./translations";
import { toLanguage } from "../languages";

/** `<gesture-demo>`, as `Demo.astro` writes it. It loads its 3D scene when the reader gets near it,
 * and plays once most of it is on the screen. If it cannot, it shows its description instead. */
class GestureDemo extends HTMLElement {
  /** The demo's clock, there once its scene is loaded. Public for whoever wants to stop the demo at
   * one moment and look at it. */
  player?: Player;

  connectedCallback() {
    // Soon enough to be ready, but not while the page opens: loading one makes another stutter.
    onceSeen(this, { rootMargin: "15%" }, () => {
      this.load().catch((error: unknown) => {
        console.error(error);
        this.dataset.failed = "";
      });
    });
  }

  /** Fails if a file does not arrive, or the browser has no WebGL. */
  private async load() {
    const options = JSON.parse(this.dataset.scene!) as SceneOptions;
    if (options.followUp) askForFiles(options.movement, options.followUp.movement);
    const [{ loadScene }, { Show }, { preparePage }] = await Promise.all([
      import("./scene"),
      import("./show"),
      import("./page/prepare-page"),
      drawIn(toLanguage(document.documentElement.lang)),
    ]);
    const stage = this.querySelector<HTMLCanvasElement>(".stage")!;
    const [first, grown] = this.querySelectorAll<HTMLElement>(".frame:not(.still)");
    const pictures = [...this.querySelectorAll<HTMLCanvasElement>(".mac")];
    const button = this.querySelector("button")!;

    const markPage = preparePage(this, options.actions);
    const scene = await loadScene(options, { stage, frames: { first, grown }, pictures });
    let markDrawn!: () => void;
    const firstDrawing = new Promise<void>((resolve) => (markDrawn = resolve));
    const loop = new FrameLoop((elapsed) => {
      const hasMore = show.goOn(elapsed, this.scrolled());
      markPage(show);
      this.dataset.drawn = "";
      markDrawn();
      return hasMore;
    });
    const show = new Show(scene, (isPlaying) => {
      button.toggleAttribute("data-playing", isPlaying);
      button.setAttribute("aria-label", translate(isPlaying ? "Pause" : "Play"));
      loop.wake();
    });
    const { player } = show;
    this.player = player;

    button.hidden = false;
    button.addEventListener("click", () => (player.isPlaying ? player.pause() : player.play()));
    const redraw = () => loop.wake();
    new ResizeObserver(redraw).observe(stage);
    stage.addEventListener("webglcontextrestored", redraw);
    if (options.followUp) addEventListener("scroll", redraw, { passive: true });
    new IntersectionObserver((entries) => loop.setVisible(entries.at(-1)!.isIntersecting)).observe(
      this,
    );
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // Most of it, so nobody misses the first gesture, or of the window where that is lower.
      const threshold = 0.6 * Math.min(1, innerHeight / stage.clientHeight);
      onceSeen(stage, { threshold }, () => player.play());
    }
    // Not before, or the first drawing would wait for it.
    await firstDrawing;
    await new Promise((resolve) => setTimeout(resolve));
    await scene.prepareLater();
  }

  /** How far into its follow-up the reader has scrolled, from 0 to 1. Not at all, where it has none
   * or the page does not pin the view. */
  private scrolled(): number {
    if (this.dataset.followUp === undefined) return 0;
    const { top, height } = this.getBoundingClientRect();
    const scrollable = height - this.querySelector(".view")!.clientHeight;
    if (scrollable < 1) return 0;
    return clamp(-top / scrollable);
  }
}

/** Asks for what the first demo on the page needs, while its code is still on the way. */
function askForFiles(...names: MovementName[]) {
  [handUrl, reflectionsUrl, ...names.flatMap((name) => movements[name])].forEach(askFor);
  const folds = new Image();
  folds.crossOrigin = "anonymous";
  folds.src = foldsUrl;
}

/** Calls `then` the first time an element is on the screen, by as much as `options` ask. */
function onceSeen(element: Element, options: IntersectionObserverInit, then: () => void) {
  const observer = new IntersectionObserver((entries) => {
    if (!entries.at(-1)!.isIntersecting) return;
    observer.disconnect();
    then();
  }, options);
  observer.observe(element);
}

customElements.define("gesture-demo", GestureDemo);
