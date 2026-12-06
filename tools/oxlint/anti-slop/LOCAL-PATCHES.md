# Local patches to the vendored anti-slop plugin

`tools/oxlint/anti-slop` is a vendor drop of [dmmulroy/anti-slop], landed
file-by-file as `build(lint): vendor anti-slop …`. It is no longer pristine.
Everything below is a candidate upstream PR; check this file before re-vendoring
so a refresh does not silently drop the changes.

## Why these exist

`no-unknown-parameters` and `no-unknown-returns` flagged 244 sites here. Working
through them, two shapes turned out not to be slop, and the rules had no way to
tell:

1. **The boundary decoder.** `parseStkCallbackBody(body: unknown)` whose first
   statement is `stkCallbackSchema.parse(body)` is the I/O boundary the rule's
   own message asks for — "run the expected schema or parser at the I/O boundary
   before calling this function". Annotating its input as anything but `unknown`
   would assert that an untrusted HTTP body is already valid, which is the thing
   being checked. The rule flagged it anyway.

2. **No domain type exists.** A deep-clone, deep-equal or stable-hash primitive
   whose contract really is "any value", and a hand-written view of a foreign
   API whose real signatures are not callable. Typing `packages/schema`'s
   snapshot walkers as that package's own `JsonValue` breaks callers, because
   `JsonValue` rejects `{ a: undefined }` and those walkers exist partly to
   handle it. Widening the parameter to a bare `<T>` would satisfy the linter
   while changing nothing — which is the slop the plugin exists to stop.

The alternative to patching was a per-file `files:` override, which switches the
rule off for whole modules and hides the real cases that appear in them later.

## The patches

- `shared/untyped-justification.ts` (new) — scans for a `STRUCTURAL: <prose>`
  marker comment on a node, on the statement declaring it, or on that
  statement's `export`. Mirrors `require-safety-comment-for-type-assertion`'s
  `SAFETY:` idiom, including the configurable `markers` option, so the plugin
  keeps one way of saying "the author justified this".
- `shared/decoded-parameters.ts` (new) — walks a function body for a
  `.parse` / `.parseAsync` / `.safeParse` / `.safeParseAsync` member call whose
  first argument is an identifier of the given name.
- `rules/no-unknown-parameters.ts` — two extra exemptions: the parameter is
  decoded in this body, or a marker comment justifies it. The pre-existing
  `cause` and type-predicate exemptions are untouched.
- `rules/no-unknown-returns.ts` — one extra exemption: a marker comment
  justifies it. No decoder exemption, because a decoder returns a parsed domain
  type, so an `unknown` return is never that shape.

Both rules' messages are unchanged, so a reader who hits one still gets the
original instruction.

## Not vendored

- `effect/` (`no-service-constructor-imports`) is left out. It polices Effect
  service constructors, and no Senly package depends on `effect`.

## Tests

The vendored `*.test.ts` files run under the repo's `bun test`:

```bash
bun test tools/oxlint/anti-slop/rules/no-unknown-parameters.test.ts
bun test tools/oxlint/anti-slop/rules/no-unknown-returns.test.ts
```

Each patch added valid cases for the shape it exempts and invalid cases pinning
the ways the exemption must NOT apply — a marker with no prose after the colon,
a marker placed after the function, and a body that decodes a different
identifier than the flagged parameter.

[dmmulroy/anti-slop]: https://github.com/dmmulroy/anti-slop
