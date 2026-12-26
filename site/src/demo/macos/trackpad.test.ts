import { expect, test } from "vitest";
import type { Desktop } from "./desktop";
import { click, movePointer, scroll } from "./trackpad";

const desktop: Desktop = {
  windows: [{ app: "browser", tabs: [{ page: "walk" }, { page: "bread" }] }],
  pointer: { x: 500, y: 400 },
};
const scrolledBy = (by: number) => scroll(desktop, by).windows[0].tabs!;

test("fingers going away from the person take the page up with them", () => {
  const [read, other] = scrolledBy(-1);
  expect(read.scrolled).toBeGreaterThan(0);
  expect(other).toEqual({ page: "bread" });
});

test("a page stops at its top and at its foot", () => {
  expect(scrolledBy(1)[0].scrolled).toBe(0);
  expect(scrolledBy(-1000)).toEqual(scrolledBy(-100));
});

test("the pointer goes the way the finger goes", () => {
  const { pointer } = movePointer(desktop, { x: 1, y: -1 });
  expect(pointer!.x).toBeGreaterThan(500);
  expect(pointer!.y).toBeLessThan(400);
});

test("a click brings the window under the pointer to the front, and leaves the others", () => {
  const windows: Desktop["windows"] = [{ app: "browser" }, { app: "modeller" }];
  const frontAfterClickAt = (x: number) =>
    click({ windows, pointer: { x, y: 400 } }, 1).windows.at(-1)!.app;
  expect(frontAfterClickAt(1100)).toBe("browser");
  expect(frontAfterClickAt(600)).toBe("modeller");
  expect(frontAfterClickAt(5)).toBe("modeller");
});
