import { expect, test as base, vi } from "vitest";
import { Player } from "./player";

const test = base.extend("film", ({}) => {
  const onChange = vi.fn<(isPlaying: boolean) => void>();
  const player = new Player(onChange);
  return {
    player,
    onChange,
    /** Goes on by `count` frames, `every` seconds apart. */
    run: (count: number, every = 0.05) => {
      for (let i = 0; i < count; i++) player.advance(every);
    },
  };
});

test("says when it plays and when it stops, and each time it is moved", ({ film }) => {
  film.player.play();
  film.player.pause();
  film.player.seek(0.5);
  film.player.seek(1);
  expect(film.onChange.mock.calls.flat()).toEqual([false, true, false, false, false]);
});

test("goes on from where it was paused", ({ film }) => {
  film.player.play();
  film.run(10);
  film.player.pause();
  film.run(20);
  expect(film.player.time).toBeCloseTo(0.5);
  film.player.play();
  film.run(2);
  expect(film.player.time).toBeCloseTo(0.6);
});

test("does not skip after a late frame", ({ film }) => {
  film.player.play();
  film.run(1, 30);
  expect(film.player.time).toBeCloseTo(0.1);
});

test("goes on with another film, from where it is told to", ({ film }) => {
  film.player.play();
  film.run(60);
  film.player.goOnFrom(3);
  film.run(2);
  expect(film.player.time).toBeCloseTo(3.1);
});
