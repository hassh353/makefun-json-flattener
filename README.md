# makefun-json-flattener
[![make.fun · u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![rank](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/hassh353/makefun-json-flattener/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![reward](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/hassh353/makefun-json-flattener/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)

A small, dependency-free Node program that turns a JSON array of objects
into dotted-path CSV. Plain nested objects are flattened recursively, so a
value reached through keys `user`, then `addr`, then `city` lands in the
`user.addr.city` column. Every other value — string, number, boolean,
`null`, or array — occupies a single cell; arrays are written as compact
JSON rather than being opened up. The header lists each column name that
appears in any row exactly once, in JavaScript's default string sort order,
and rows follow the input order with empty cells where a field is absent.
Fields are quoted only when they contain a comma, a double quote, or a line
break, with inner quotes doubled, and every line ends with LF.

Because this entry is judged on CPU time among correct solutions, the
implementation parses the input once, collects columns and cells in a
single flattening pass (rows are held as flat column/cell lists, cells are
quoted exactly once), and then assembles the output through a
column-to-index map. Column names are tracked in a `Set` and `Map`, so keys
like `__proto__` or `constructor` behave like any other name.

## Running

With the contest layout, the program reads the single `/input/<id>.in`
file and writes `/output/<id>.out`:

```sh
node main.ts
```

Without an `/input` directory it reads stdin and writes stdout instead,
which is handy for local checks:

```sh
echo '[{"user":{"name":"Ana","age":31},"tags":["x","y"]},{"user":{"name":"Budi"}}]' | node main.ts
```

```csv
tags,user.age,user.name
"[""x"",""y""]",31,Ana
,,Budi
```

Only the Node standard library is used; there is nothing to install.
