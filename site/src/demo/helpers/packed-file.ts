/** Where a column is among the bytes: its offset, rows, numbers in a row, and bytes in a number. */
type ColumnLayout = [offset: number, rows: number, width: number, twoBytes: 0 | 1];

/** What the header of any file says about its columns. */
type Columns = {
  parts: Record<string, ColumnLayout>;
  /** What a packed 1 is worth in each column. */
  units: Record<string, number>;
};

/** One of the small files that are made beforehand, like the hand and its movements: a JSON header,
 * then columns of whole numbers, all of it gzipped. */
export type PackedFile<Header> = {
  header: Header & Columns;
  /** A column's numbers, row by row. */
  column: (name: string) => Int32Array;
  /** How many numbers a row of the column has. */
  width: (name: string) => number;
};

const asked = new Map<string, Promise<Response>>();

/** Asks for a file that is to be loaded once the code that needs it has arrived. `<link
 * rel="preload">` would do, but Safari downloads the file again. */
export function askFor(url: string) {
  asked.set(url, fetch(url));
}

export async function loadPackedFile<Header>(url: string): Promise<PackedFile<Header>> {
  const request = asked.get(url) ?? fetch(url);
  // It can be read only once.
  asked.delete(url);
  const response = await request;
  if (!response.ok || !response.body) throw new Error(`${url}: ${response.status}`);
  return unpack<Header>(response.body);
}

export async function unpack<Header>(
  packed: ReadableStream<Uint8Array<ArrayBuffer>>,
): Promise<PackedFile<Header>> {
  const unzipped = packed.pipeThrough(new DecompressionStream("gzip"));
  const buffer = await new Response(unzipped).arrayBuffer();

  const headerLength = new DataView(buffer).getUint32(0, true);
  const headerText = new TextDecoder().decode(new Uint8Array(buffer, 4, headerLength));
  const header = JSON.parse(headerText) as Header & Columns;
  const bytes = new Uint8Array(buffer, 4 + headerLength);

  return {
    header,
    width: (name) => header.parts[name][2],
    column: (name) => readColumn(bytes, header.parts[name]),
  };
}

function readColumn(bytes: Uint8Array, [offset, rows, width, twoBytes]: ColumnLayout): Int32Array {
  const count = rows * width;
  const values = new Int32Array(count);
  for (let place = 0; place < width; place++) {
    for (let row = 0; row < rows; row++) {
      const i = offset + place * rows + row;
      // All the low bytes come before all the high ones.
      const folded = bytes[i] | (twoBytes ? bytes[i + count] << 8 : 0);
      values[row * width + place] = unfoldSign(folded);
    }
  }
  return values;
}

/** The sign is packed in the lowest bit: 0, 1, 2, 3, 4 are 0, -1, 1, -2, 2. */
function unfoldSign(folded: number): number {
  return folded & 1 ? -(folded + 1) / 2 : folded / 2;
}
