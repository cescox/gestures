// The hand's triangles are packed as a walk over its surface: each step adds the one triangle on
// the far side of an edge of what is already built. After Edgebreaker (Rossignac, 1999).

/** Which point the triangle past the current edge is made with. */
const enum Step {
  /** One not seen before. */
  New,
  /** The one after the edge, along the rim. */
  Next,
  /** The one before the edge, along the rim. */
  Previous,
  /** Both: the last hole closes. */
  Close,
  /** None: the surface ends here. */
  Edge,
  /** One further along the rim, which splits in two. */
  Split,
}

/** Two steps are packed in one number, as `first * STEP_BASE + second`. */
const STEP_BASE = 7;

type Triangles = {
  /** The three points of each triangle. */
  indices: Uint32Array;
  /** For each point, the three its packed values are measured from: the ends of the edge it was
   * added at and the point across that edge, or -1. */
  origins: Int32Array;
};

/** A place on the rim of what is built so far. The slots of a rim are linked in a ring. */
type Slot = {
  point: number;
  /** The point across the edge that starts here. */
  across: number;
  next: Slot;
  previous: Slot;
  /** Whether the surface ends at the edge that starts here. */
  isEdge: boolean;
  /** Whether it is still on a rim. */
  isLive: boolean;
};

function link(a: Slot, b: Slot) {
  a.next = b;
  b.previous = a;
}

/**
 * Walks `steps` until `triangleCount` triangles are made. `backReferences` names the points that
 * are already there by how many points ago they were made.
 */
export function rebuildTriangles(
  steps: Int32Array,
  backReferences: Int32Array,
  triangleCount: number,
  pointCount: number,
): Triangles {
  const indices = new Uint32Array(triangleCount * 3);
  const origins = new Int32Array(pointCount * 3).fill(-1);
  /** The last slot each point was given. */
  const slotOf: Slot[] = [];
  let pointsMade = 0;
  let trianglesMade = 0;
  let stepsRead = 0;
  let referencesRead = 0;

  const readStep = (): Step => {
    const pair = steps[stepsRead >> 1];
    return stepsRead++ & 1 ? pair % STEP_BASE : Math.trunc(pair / STEP_BASE);
  };
  const addSlot = (point: number, across: number): Slot => {
    const slot = { point, across, isEdge: false, isLive: true } as Slot;
    link(slot, slot);
    return (slotOf[point] = slot);
  };
  const addTriangle = (a: number, b: number, c: number) =>
    indices.set([a, b, c], 3 * trianglesMade++);
  const addPoint = (a: number, b: number, across: number) => {
    origins.set([a, b, across], pointsMade * 3);
    return pointsMade++;
  };

  /** Goes round the rim from `slot`, adding a triangle at each edge, until it closes. The rims that
   * split off are added to `pending`. */
  const goRound = (slot: Slot, pending: Slot[]) => {
    for (;;) {
      const start = slot;
      while (slot.isEdge) {
        slot = slot.next;
        if (slot === start) return;
      }

      const { previous: before, next: end } = slot;
      const { next: after } = end;
      const [a, b] = [slot.point, end.point];
      const step = readStep();
      switch (step) {
        case Step.Edge:
          slot.isEdge = true;
          break;
        case Step.New: {
          const c = addPoint(a, b, slot.across);
          const middle = addSlot(c, a);
          addTriangle(b, a, c);
          link(slot, middle);
          link(middle, end);
          slot.across = b;
          slot = middle;
          break;
        }
        case Step.Close:
          addTriangle(b, a, after.point);
          slot.isLive = end.isLive = before.isLive = false;
          return;
        case Step.Next:
          addTriangle(b, a, after.point);
          end.isLive = false;
          link(slot, after);
          slot.across = b;
          break;
        case Step.Previous:
          addTriangle(b, a, before.point);
          slot.isLive = false;
          link(before, end);
          before.across = a;
          before.isEdge = false;
          slot = before;
          break;
        case Step.Split: {
          const c = pointsMade - backReferences[referencesRead++];
          const existing = slotOf[c];
          addTriangle(b, a, c);
          const isOnRim = existing.isLive && existing !== slot && existing !== end;
          const tail = isOnRim ? existing.previous : slot;
          const split = addSlot(c, a);
          link(tail, split);
          link(split, end);
          slot.across = b;
          if (isOnRim) {
            link(slot, existing);
            pending.push(split);
          } else slot = split;
          break;
        }
        default:
          throw new Error(`No step ${step}: the hand's file is not what this code reads`);
      }
    }
  };

  while (trianglesMade < triangleCount) {
    // Each separate piece of the surface starts with a step of its own, then a whole triangle.
    readStep();
    const corners = [0, 0, 0].map(() => {
      const back = backReferences[referencesRead++];
      return back ? pointsMade - back : addPoint(pointsMade - 1, -1, -1);
    });
    addTriangle(corners[0], corners[1], corners[2]);
    const rim = corners.map((corner, i) => addSlot(corner, corners[(i + 2) % 3]));
    rim.forEach((slot, i) => link(slot, rim[(i + 1) % 3]));
    const pending = [rim[0]];
    while (pending.length) {
      const slot = pending.pop()!;
      if (slot.isLive) goRound(slot, pending);
    }
  }
  return { indices, origins };
}
