import type { App } from "../desktop";
import { browser } from "./browser/browser";
import { gestures } from "./gestures/gestures";
import { modeller } from "./modeller/modeller";
import { music } from "./music/music";
import { notes } from "./notes";
import { shortcuts } from "./shortcuts";
import type { WindowKind } from "./window";

export const windowKinds: Record<App, WindowKind> = {
  browser,
  gestures,
  modeller,
  music,
  notes,
  shortcuts,
};
