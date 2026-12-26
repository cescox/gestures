import { expect, test as base } from "vitest";
import type { Act } from "./act";
import { Show } from "./show";

const FRAME = 1 / 60;

/** An opening that makes a gesture from 2 to 4 seconds, whose action lasts half a second, and a
 * follow-up three seconds long, with one step. */
const test = base.extend("demo", ({}) => {
  const drawn: { act: string; time: number; opened: number }[] = [];
  const act = (name: string, duration: number): Act => ({
    story: {
      duration,
      handTimeAt: (time) => time % duration,
      gestureAt: (time) => (name === "opening" && time >= 2 && time < 4 ? 0 : -1),
      lastGestureAt: (time) => (name === "opening" && time >= 2 ? 0 : -1),
      isBusyAt: (time) => name === "opening" && time > 2 && time < 2.5,
    },
    steps: name === "opening" ? [] : [{ title: "Only step", at: 0 }],
    draw: (time, _grown, opened) => drawn.push({ act: name, time, opened }),
  });
  const scene = {
    opening: act("opening", 60),
    openFollowUp: () => act("follow-up", 3),
    prepareLater: async () => {},
  };
  const show = new Show(scene, () => {});
  show.player.play();
  return {
    show,
    /** Goes on for `seconds` at a place in the scroll, and says what is there then. */
    stay: (seconds: number, scrolled: number) => {
      for (let i = 0; i < seconds / FRAME; i++) show.goOn(FRAME, scrolled);
      return drawn.at(-1)!;
    },
  };
});

test("opens the app on the way in, and plays once it can be read", ({ demo }) => {
  demo.stay(1, 0);
  expect(demo.stay(2, 0.25)).toEqual({ act: "follow-up", time: 0, opened: 1 });
  const { act, time } = demo.stay(1, 1);
  expect(act).toBe("follow-up");
  expect(time).toBeGreaterThan(0.5);
});

test("on the way back it closes the app, and goes on from where the opening was", ({ demo }) => {
  const { time } = demo.stay(1, 0);
  demo.stay(2, 1);
  const back = demo.stay(1, 0);
  expect(back).toMatchObject({ act: "opening", opened: 0 });
  expect(back.time).toBeGreaterThan(time);
  expect(back.time).toBeLessThan(time + 1.5);
});

test("lets a gesture and its action finish first", ({ demo }) => {
  demo.stay(2.1, 0);
  expect(demo.stay(0.2, 1).act).toBe("opening");
  expect(demo.stay(0.5, 1).act).toBe("follow-up");
});

test("names only the gestures of the opening", ({ demo }) => {
  demo.stay(2.1, 0);
  expect(demo.show.gesture).toBe(0);
  demo.stay(1, 1);
  expect(demo.show.gesture).toBe(-1);
});

test("sets off from where the still is, for a reader who has scrolled on before it", ({ demo }) => {
  demo.show.goOn(0, 1);
  expect(demo.show.approach.grown).toBe(0);
  demo.stay(1, 1);
  expect(demo.show.approach.grown).toBe(1);
});

test("starts its steps again with each round", ({ demo }) => {
  demo.stay(4.5, 1);
  expect(demo.show.player.time).toBeGreaterThan(3);
  expect(demo.show.step.index).toBe(0);
  expect(demo.show.step.progress).toBeLessThan(0.5);
});

test("has nothing more to draw once it is paused and still", ({ demo }) => {
  demo.stay(2, 1);
  expect(demo.show.goOn(FRAME, 1)).toBe(true);
  demo.show.player.pause();
  expect(demo.show.goOn(FRAME, 1)).toBe(false);
});
