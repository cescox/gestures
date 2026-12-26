import { expect, test } from "vitest";
import { exampleOf } from "./prepare-page";

test("a tile names its first example until one of them happens", () => {
  expect(exampleOf(["fill", "lock-screen"], [])).toBe("fill");
  expect(exampleOf(["fill", "lock-screen"], ["open-link"])).toBe("fill");
});

test("a tile goes on naming its last one while others happen elsewhere", () => {
  const done = ["fill", "lock-screen", "open-link"] as const;
  expect(exampleOf(["fill", "lock-screen"], [...done])).toBe("lock-screen");
});
