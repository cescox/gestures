/** What to look for in a shader, and what to put in its place. */
export type ShaderChange = [from: string | RegExp, to: string];

/** Rewrites pieces of one of three's own shaders, in order. It fails if a new version of three no
 * longer has one of them, instead of leaving the shader as it was. */
export function rewriteShader(source: string, changes: ShaderChange[]): string {
  return changes.reduce((before, [from, to]) => {
    const after = before.replace(from, to);
    if (after === before) throw new Error(`three's shader no longer has ${from}`);
    return after;
  }, source);
}
