import type { Act, ActOptions } from "./act";
import { devices, type DeviceName } from "./devices";
import { TOUCHED_HEIGHT } from "./devices/device";
import { framingOnTheWay, type FollowUp, type OnTheWay } from "./follow-up";
import { loadHand, type Side } from "./hand/hand";
import { loadMovement, type Movement } from "./hand/movement";
import { movements } from "./hand/movements";
import { breathe } from "./helpers/breathe";
import { smooth } from "./helpers/progress";
import { actions } from "./macos/actions";
import { openApp } from "./macos/actions/open-app";
import type { Desktop } from "./macos/desktop";
import { prepareWindows, showOn } from "./macos/screen";
import { PIXELS_PER_POINT, SCREEN } from "./macos/size";
import { openPictures, preparePictures, type Tile } from "./page/tiles";
import { loadReflections } from "./stage/reflections";
import { Stage, type Frames } from "./stage/stage";
import { framingAt } from "./stage/views";
import { Story, type Leaving } from "./story";

/** What a demo shows. It goes from the page to the browser as JSON, so movements and actions are
 * given by name. */
export type SceneOptions = ActOptions & {
  device: DeviceName;
  /** The desktop before the first gesture, on the device's own display. */
  desktop?: Desktop;
  /** For a device without a display: what its gestures can do, each kind on a tile of its own. */
  tiles?: Tile[];
  followUp?: FollowUp;
};

export type Scene = {
  opening: Act;
  /** Gets ready what only shows later in the opening. To be waited for once the demo is seen. */
  prepareLater: () => Promise<void>;
  /** The act of the follow-up, on the desktop that the opening has at `time`. */
  openFollowUp?: (time: number) => Act;
};

type SceneElements = {
  /** For the hands and the device. */
  stage: HTMLCanvasElement;
  frames: Frames;
  /** For the tiles that have a picture. */
  pictures: HTMLCanvasElement[];
};

/** Which hand each file of a movement moves. */
const SIDES: Side[] = ["right", "left"];
const EMPTY: Desktop = { windows: [] };

/** Puts the hands, the device and macOS together. */
export async function loadScene(options: SceneOptions, elements: SceneElements): Promise<Scene> {
  const { device: deviceName, desktop = EMPTY, tiles = [], views = [], followUp } = options;
  const [hands, moves, nextMoves, reflections] = await Promise.all([
    Promise.all(movements[options.movement].map((_, i) => loadHand(SIDES[i], TOUCHED_HEIGHT))),
    loadMovements(options),
    followUp && loadMovements(followUp),
    loadReflections(),
  ]);
  const screen = document.createElement("canvas");
  const sharpness = sharpnessFor(elements.frames);
  const draw = showOn(screen, undefined, sharpness);
  const device = devices[deviceName](screen);
  await breathe();
  const stage = new Stage(elements.stage, elements.frames, deviceName, device, hands, reflections);
  /** What the display has kept to dissolve from. */
  let kept: Desktop | undefined;
  const showDesktop = (desktop: Desktop, leaving?: Leaving) => {
    if (leaving && leaving.desktop !== kept) {
      kept = leaving.desktop;
      stage.sendPicture(draw(kept));
      stage.keepPicture();
    }
    stage.sendPicture(draw(desktop));
    stage.showKept(leaving?.shown ?? 0);
  };
  const showPictures = openPictures(tiles, moves[0], options.actions, elements.pictures);
  const story = storyOf(options, desktop, moves[0]);
  const show = (time: number) => {
    if (options.desktop) showDesktop(story.desktopAt(time), story.leavingAt(time));
    showPictures(time);
  };
  const framing = (handTime: number, way: OnTheWay) =>
    framingOnTheWay(framingAt(views, handTime), followUp?.views ?? [], way);

  // One after the other: whatever one asks the graphics card waits for what the others gave it.
  await stage.prepare();
  await preparePictures(tiles);
  await rehearse(moves[0], showPictures);
  if (options.desktop) showDesktop(story.desktopAt(0));
  await breathe();

  const prepareLater = async () => {
    if (!options.desktop) return;
    await prepareWindows(desktop);
    // Nobody sees this screen: the device's own shows the demo by then.
    const rehearsal = showOn(document.createElement("canvas"), undefined, sharpness);
    await rehearse(moves[0], (time) => rehearsal(story.desktopAt(time)));
  };

  const opening: Act = {
    story,
    steps: options.steps ?? [],
    draw: (time, grown) => {
      const handTime = story.handTimeAt(time);
      show(time);
      stage.draw(
        { movements: moves, time: handTime },
        framing(handTime, { grown, opened: 0, time: 0 }),
        grown,
      );
    },
  };
  if (!followUp || !nextMoves) return { opening, prepareLater };

  /** The story of the follow-up, on the desktop that the opening has at `openingTime`. */
  const followUpOn = (openingTime: number) => {
    const desktopBefore = story.desktopAt(openingTime);
    const withOurApp = openApp("gestures").change(desktopBefore, 1);
    // Its hand points from where the opening's does, and that one may have been stopped anywhere.
    const first = { ...withOurApp, pointer: desktop.pointer };
    return { desktopBefore, nextStory: storyOf(followUp, first, nextMoves[0]) };
  };
  const { nextStory } = followUpOn(0);
  await rehearse(nextMoves[0], (time) => showDesktop(nextStory.desktopAt(time)));

  const openFollowUp = (openingTime: number): Act => {
    const poseBefore = { movements: moves, time: story.handTimeAt(openingTime) };
    const { desktopBefore, nextStory } = followUpOn(openingTime);
    return {
      story: nextStory,
      steps: followUp.steps ?? [],
      draw: (time, grown, opened) => {
        const handTime = nextStory.handTimeAt(time);
        const progress = smooth(opened);
        // The desktop before is kept even while our app hides it, ready for when it closes.
        const before = { desktop: desktopBefore, shown: 1 - progress };
        const last = progress < 1 ? undefined : nextStory.leavingAt(time);
        showDesktop(nextStory.desktopAt(time), last ?? before);
        stage.draw(
          { movements: nextMoves, time: handTime },
          framing(poseBefore.time, { grown, opened: progress, time: handTime }),
          grown,
          progress < 1 ? { ...poseBefore, progress } : undefined,
        );
      },
    };
  };
  return { opening, openFollowUp, prepareLater };
}

/** How sharp a device's screen has to be, in pixels for each of its points: as wide as the longest
 * side of its largest frame, as it is never seen larger than that. In quarters, so its shape stays
 * the same. */
function sharpnessFor({ first, grown }: Frames): number {
  // The grown one is not on the page where the view is not pinned.
  const { clientWidth, clientHeight } = grown?.clientWidth ? grown : first;
  const pixels = Math.max(clientWidth, clientHeight) * Math.min(devicePixelRatio, 2);
  const needed = Math.ceil((4 * pixels) / SCREEN.width) / 4;
  return Math.min(PIXELS_PER_POINT, Math.max(1, needed));
}

/** Shows once what each action leaves on the screen, with a breath for the page after each. The
 * pictures in the windows are drawn as they are first needed, and this is the time for it. */
async function rehearse({ recognisedAt, duration }: Movement, show: (time: number) => void) {
  // Just before the end, where the next round begins.
  for (const time of [...recognisedAt.slice(1), duration - 0.01]) {
    show(time);
    await breathe();
  }
}

const storyOf = (act: ActOptions, opening: Desktop, hand: Movement) =>
  new Story({
    opening,
    hand,
    actions: act.actions.map((name) => actions[name]),
    pause: act.pause,
  });

const loadMovements = ({ movement }: ActOptions): Promise<Movement[]> =>
  Promise.all(movements[movement].map(loadMovement));
