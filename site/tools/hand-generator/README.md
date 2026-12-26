# The hand generator

Makes the movements of the hands on the page, `src/demo/hand/movements/*.packed`, from a score: a short list of what a person does, and when.

```json
{
  "seconds": 6,
  "right": [
    { "at": 0, "fingers": 1, "do": "rest" },
    { "at": 1.3, "fingers": 3, "do": "tap", "from": [-0.1, 0.1] },
    { "at": 3.5, "fingers": 3, "do": "swipe", "from": [-0.1, -0.9], "by": [0, 1.3] },
    { "at": 5, "fingers": 1, "do": "rest", "from": [0, 0] }
  ]
}
```

`score.ts` says what can go in it. Times are in seconds, and places in centimetres of glass: to the right, and towards the person.

## A new movement

1. Write `scores/NAME.json`. It begins and ends at rest in the same place, so the page can play it again.
2. `pnpm build:movement NAME` makes its file, and one for the left hand if the score has one.
3. Add it to `src/demo/hand/movements/index.ts`.
4. `pnpm test` says whether the hand still moves as a real one does. If a finger goes through another, or something jumps, it is most often short of time or has far to go: move the score's events, not the limits.

Without a name, `pnpm build:movement` makes them all again. Do that after any change here: a test fails while a file isn't what its score makes.

## How it works

- `plan.ts` reads the score, and says where the hand goes at any moment, how high its fingers are, how hard they press and which grip it is in. `typing.ts` does the same for the keys.
- `perform.ts` moves the hand by the plan, a frame after another. The wrist stays near where it rests, the hand turns and arches over it, and the fingers reach for the rest: `solve-joints.ts` finds how to bend each one.
- `skeleton.ts` says where the bones and the fingertips are for the way the fingers are bent. `hand.json` has the bones of the hand in `src/demo/hand/hand.packed`, the skin of its fingertips and how it is held in each grip. They go together: another hand has others. The hand itself is made in Blender, outside this repository.
- `generate-movement.ts` puts it all in a file, with what the page has to know: when a gesture is recognised, when a finger touches the glass, and how far a pointer or a page goes.
- `movements.test.ts` looks at every movement with the skin that the page shows.
