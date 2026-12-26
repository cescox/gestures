/** Which side of the model shows, in radians: how far around it the view is, and how far above. */
export type Orbit = { around: number; above: number };

export const FIRST_ORBIT: Orbit = { around: 0.6, above: 0.85 };

const LOWEST = 0.12;
const HIGHEST = 1.2;

/** The view once the model has been turned by hand: to the right, and towards the person. */
export function turnModel({ around, above }: Orbit, right: number, towards: number): Orbit {
  return {
    around: around - right,
    above: Math.min(HIGHEST, Math.max(LOWEST, above + towards)),
  };
}
