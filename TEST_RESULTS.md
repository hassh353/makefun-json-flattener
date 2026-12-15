# Test results

Program: `node main.ts` (Node v24.22.1 locally; only the standard library is
used). Kit examples were run through stdin/stdout mode and compared
byte-for-byte against the kit reference outputs with `cmp -s`. The same
checks were run twice: once on the first version and again after the
optimization revision described in `TRANSCRIPT.md`. Results were identical.

## Kit examples (byte-exact)

| Example | Result |
| --- | --- |
| ex1-brief | MATCH (byte-exact) |
| ex2-edges | MATCH (byte-exact) |
| ex3-empty | MATCH (byte-exact) |
| ex4-no-columns | MATCH (byte-exact) |
| p1-practice | MATCH (byte-exact) |

## Additional hand-written cases

Each case feeds a JSON array on stdin and compares stdout with the expected
CSV exactly. All passed:

- `__proto__` and `constructor` keys, including `__proto__` as a leaf in one
  row and as a nested object in another — PASS
- Dotted key colliding with a nested path across rows
  (`{"a.b":1}` vs `{"a":{"b":2}}` sharing column `a.b`) — PASS
- Commas and double quotes inside key names and string values; surrounding
  spaces left unquoted — PASS
- Nested array kept as compact JSON (`[1,{"b":2},[3]]`), `null` producing an
  empty cell that still names its column, and an empty-object row producing
  only separators — PASS
- Empty input array `[]` producing a single LF — PASS
- Rows with no columns at all (`[{}, {"a":{}}]`) producing a blank header
  plus one blank line per row — PASS
- Number formatting: `1e999` → `null`, `-0` → `0`, `1.50` → `1.5`,
  `1e21` → `1e+21` — PASS
- CR inside a string forcing quotes, while a leading tab and trailing space
  stay unquoted — PASS
- Booleans with a field missing in the other row — PASS
- Default sort order across numeric-looking, uppercase, and lowercase keys
  (`10,2,A,a,b`) — PASS

## Timing (rough, local)

Synthetic input: 20,000 rows with nested objects three levels deep, an array
field, a `null`/comma-bearing note field, and mixed scalars — 3,991,920
bytes in, 1,423,433 bytes of CSV out. Wall-clock per full process run
(including Node startup), three runs after the optimization revision:

- run 1: 0.377 s
- run 2: 0.383 s
- run 3: 0.359 s

The output on this input was byte-identical before and after the revision.
