import type * as THREE from "three";

// Centimetres, with the trackpad's glass always at the same height, so the hand moves the same way
// on every device.

/** How high the glass is over the desk a MacBook stands on. */
export const GLASS_HEIGHT = 1.38;
/** How high the keys are over the glass. */
export const KEY_HEIGHT = 0.17;
/** The highest thing that a finger comes down on. */
export const TOUCHED_HEIGHT = GLASS_HEIGHT + KEY_HEIGHT;

/** What a device shows on its display, as the graphics card has it. */
export type Pictures = {
  /** It has to be sent what is drawn on the screen. */
  current: THREE.Texture;
  /** The picture it dissolves from. */
  before: THREE.Texture;
  /** How far it has dissolved from the one into the other, from 0 to 1. */
  progress: { value: number };
};

/** What the hand is on. */
export type Device = {
  body: THREE.Object3D;
  deskHeight: number;
  /** The glass that feels the fingers, seen from above. */
  glass: { x: number; z: number; width: number; depth: number };
  pictures?: Pictures;
  /** Puts the keys where they are at `time`, with a finger landing on some of them. */
  moveKeys?: (struck: readonly { at: number; character: string }[], time: number) => void;
};
