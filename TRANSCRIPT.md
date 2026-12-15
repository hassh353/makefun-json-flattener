# Transcript

I built this entry from the written brief for the nested-JSON-to-dotted-CSV
bounty. The folder was cleared first so nothing stale could leak into the
submission, then I wrote `main.ts` from scratch using only the Node standard
library.

My first version was the straightforward design: parse the JSON once,
flatten each object recursively into a per-row `Map` of column name to cell
text while collecting every column name in a `Set`, sort the column names
with JavaScript's default sort, and emit the header plus one line per row.
Leaf formatting followed the brief exactly — strings as decoded, numbers as
`JSON.stringify` would render them, booleans as-is, arrays as compact JSON,
`null` as an empty cell that still names its column, and empty objects
contributing no column at all. Quoting was applied only to fields holding a
comma, a double quote, LF, or CR, with inner quotes doubled. I ran that
version against all five kit examples and compared the outputs byte-for-byte
with `cmp`; all five matched. I also generated a roughly 4 MB synthetic
input of 20,000 nested rows to get a feel for the runtime.

Since the contest rewards the least CPU time among correct entries, I then
revised the program rather than stopping at correct. Rows are now kept as
flat `[column, cell, column, cell, ...]` lists instead of hash maps, cells
are quoted once during flattening instead of during output assembly, the
quote check is a single regular-expression scan instead of four `indexOf`
passes, numbers and booleans take a cheaper formatting path (with the
overflow-to-`Infinity` case still rendering as `null`, matching
`JSON.stringify`), and final assembly goes through one column-to-index map
with pre-sized cell arrays. Using `Set`/`Map` for column bookkeeping keeps
keys such as `__proto__` and `constructor` harmless.

After the revision I re-ran all five kit examples (still byte-exact), checked
that the large synthetic output was unchanged, and ran a small suite of my
own edge cases: `__proto__`/`constructor` keys, a dotted key colliding with
a nested path across rows, commas and quotes inside keys and values, nested
arrays kept as JSON, `null` versus a missing field, empty input, rows with
no columns, number formatting (`1e999`, `-0`, `1e21`), CR quoting versus a
leading tab left unquoted, and default sort order across numeric-looking,
uppercase, and lowercase keys. All passed. Details and timings are in
`TEST_RESULTS.md`.

Finally I wrote the README (with the three make.fun badges for this bounty),
the MIT license, this transcript, and the test report. No network access,
no third-party packages, and no code copied from anywhere else.
