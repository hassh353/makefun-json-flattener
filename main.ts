import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

// A field is quoted exactly when it holds a comma, a double quote, LF, or CR.
const NEEDS_QUOTE = /[,"\n\r]/;

function quote(field: string): string {
  return NEEDS_QUOTE.test(field)
    ? '"' + field.replaceAll('"', '""') + '"'
    : field;
}

// The CSV-ready (already quoted) text for one leaf value.
function cellText(value: unknown): string {
  if (value === null) return "";
  const t = typeof value;
  if (t === "string") return quote(value as string);
  if (t === "boolean") return value ? "true" : "false";
  if (t === "number") {
    // String() matches JSON.stringify for every finite number; a literal
    // that overflowed to Infinity while parsing stringifies as "null".
    const n = value as number;
    return n === Infinity || n === -Infinity ? "null" : String(n);
  }
  // Arrays are kept whole as compact JSON; nested values stay inside.
  return quote(JSON.stringify(value) as string);
}

// One row is kept as a flat [column, cell, column, cell, ...] list, so
// flattening needs no per-row hash map. Cells are quoted here, once.
function flatten(
  obj: Record<string, unknown>,
  prefix: string,
  row: string[],
  columns: Set<string>,
): void {
  for (const key of Object.keys(obj)) {
    const value = obj[key];
    if (value !== null && typeof value === "object" && !Array.isArray(value)) {
      flatten(value as Record<string, unknown>, prefix + key + ".", row, columns);
    } else {
      const column = prefix + key;
      row.push(column, cellText(value));
      columns.add(column);
    }
  }
}

function convert(text: string): string {
  const data = JSON.parse(text) as Record<string, unknown>[];
  const columns = new Set<string>();
  const rows: string[][] = new Array(data.length);
  for (let i = 0; i < data.length; i++) {
    const row: string[] = [];
    flatten(data[i], "", row, columns);
    rows[i] = row;
  }
  const sorted = [...columns].sort();
  const index = new Map<string, number>();
  for (let j = 0; j < sorted.length; j++) index.set(sorted[j], j);
  const lines: string[] = new Array(rows.length + 1);
  lines[0] = sorted.map(quote).join(",");
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const cells: string[] = new Array(sorted.length).fill("");
    for (let k = 0; k < row.length; k += 2) {
      cells[index.get(row[k]) as number] = row[k + 1];
    }
    lines[i + 1] = cells.join(",");
  }
  return lines.join("\n") + "\n";
}

if (existsSync("/input")) {
  const name = readdirSync("/input").find((n) => n.endsWith(".in"));
  if (name !== undefined) {
    const id = name.slice(0, -3);
    const input = readFileSync("/input/" + name, "utf8");
    mkdirSync("/output", { recursive: true });
    writeFileSync("/output/" + id + ".out", convert(input));
  }
} else {
  const input = readFileSync(0, "utf8");
  process.stdout.write(convert(input));
}
