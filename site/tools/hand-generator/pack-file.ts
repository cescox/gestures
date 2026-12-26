import { gzipSync } from "node:zlib";

/** Rows of numbers, and what a packed 1 is worth. */
export type Column = { rows: number[][]; unit: number };

/** Writes one of the site's packed files, which `src/demo/helpers/packed-file.ts` reads: a JSON
 * header, then columns of whole numbers, all of it gzipped. A column is packed as the change of the
 * change between its rows, as `readTrack` in `movement.ts` expects. */
export function packFile(header: object, columns: Record<string, Column>): Buffer {
  const parts: Record<string, number[]> = {};
  const units: Record<string, number> = {};
  const bytes: number[] = [];
  for (const [name, { rows, unit }] of Object.entries(columns)) {
    const width = rows[0].length;
    const whole = rows.map((row) => row.map((value) => Math.round(value / unit)));
    const packed = changes(changes(whole)).map((row) => row.map(foldSign));
    const values = Array.from({ length: width }, (_, k) => packed.map((row) => row[k])).flat();
    const most = values.reduce((a, b) => Math.max(a, b), 0);
    if (most > 0xffff) throw new Error(`"${name}" changes too fast to be packed.`);

    const twoBytes = most > 0xff;
    parts[name] = [bytes.length, rows.length, width, Number(twoBytes)];
    units[name] = unit;
    // All the low bytes come before all the high ones.
    for (const value of values) bytes.push(value & 0xff);
    if (twoBytes) for (const value of values) bytes.push(value >> 8);
  }

  const text = Buffer.from(JSON.stringify({ ...header, parts, units }));
  const length = Buffer.alloc(4);
  length.writeUInt32LE(text.length);
  return gzipSync(Buffer.concat([length, text, Buffer.from(bytes)]), { level: 9 });
}

function changes(rows: number[][]): number[][] {
  return rows.map((row, i) => (i ? row.map((value, k) => value - rows[i - 1][k]) : row));
}

/** The sign goes in the lowest bit: 0, -1, 1, -2, 2 are 0, 1, 2, 3, 4. */
function foldSign(value: number): number {
  return value < 0 ? -2 * value - 1 : 2 * value;
}
