import { expect, test } from "vitest";
import { changeFront, frontWindow, type Desktop } from "./desktop";

const desktop: Desktop = { windows: [{ app: "notes" }, { app: "browser", inDock: 0.2 }] };

test("the last window is in front", () => {
  expect(frontWindow(desktop)!.app).toBe("browser");
});

test("a window in the Dock is not in front", () => {
  const minimized = changeFront(desktop, (front) => ({ ...front, inDock: 1 }));
  expect(frontWindow(minimized)!.app).toBe("notes");
});

test("no window is in front when all are in the Dock", () => {
  expect(frontWindow({ windows: [{ app: "notes", inDock: 1 }] })).toBeUndefined();
});

test("changing the front window leaves the others, and the desktop it came from", () => {
  const changed = changeFront(desktop, (front) => ({ ...front, inDock: 0.4 }));
  expect(changed.windows).toEqual([{ app: "notes" }, { app: "browser", inDock: 0.4 }]);
  expect(desktop.windows[1].inDock).toBe(0.2);
});
