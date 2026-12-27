# Coding standards

Read during review. Judgement rules only: nothing lint, typecheck or CI can check. Commands and
test layers are in `DEVELOPMENT.md`.

## Worth fixing

Verify every finding against `HEAD` and `docs/adr/` before reporting it: quote the live line on
`HEAD`, and treat an intentional ADR trade-off as a design revisit (ask before reopening), not
a bug.

A finding becomes a **bug** (an issue or fix) only with a real-app **repro**: the steps a
shipping app and its user take through `NitroHealth` on a supported device to reach it, and a
test that goes red on it with real inputs. Fix it when it loses or corrupts health data, crashes,
breaks a HealthKit or Health Connect contract, reports a wrong permission or availability state,
or gives a wrong result the app cannot detect. Fix a wrong error code or message only when the
docs promise otherwise and the change is small. File one bug per issue.

A finding whose only repro needs a seam that pauses native code, a microsecond timing window, an
unverified OS guess, an OS setting no user changes, or a store answer no real provider or
third-party writer can produce — or whose worst harm is hygiene — is a **gap**: record it as one
line in the PR or one ADR sentence, and leave the code as it is.

In an audit report, split findings into **Bugs** and **Gaps**; file issues for **Bugs** only.

Flag:

- A behaviour change whose commit or PR names no repro.
- A review, audit report, or issue that cites stale code, queues gaps as work, bundles hygiene
  with a bug, or re-raises an ADR decision without naming it.

## Proof

Every behaviour change ships with a test at the layer that decides the outcome
(`DEVELOPMENT.md` › Test Layers):

- **Jest** (`example/__tests__/*.test.ts`) when the TypeScript facade decides it: validation,
  mapping, pagination contracts, typed results. Jest proves nothing about HealthKit or Health
  Connect.
- **Native unit tests** (JVM under `android/src/test`, XCTest through `Package.swift`) for pure
  native helpers and shapes other apps can write but a test can't make the store return, DST and
  time-zone boundaries, corrupt or foreign cursors and tokens.
- **Harness** (`example/__tests__/*.harness.ts`) when the real store, permissions, or the React
  Native runtime decide it. A pure helper Harness can reach gets a Harness test.
- **Manual device case** (`DEVELOPMENT.md` › Manual Device Cases) for what a simulator or
  emulator can't show: observer delivery, real revocation, provider history limits, lifecycle
  scheduling.

Flag:

- A native or store behaviour change proven only by Jest.
- A permission, availability, observer, history or scheduling change whose PR names neither a
  Harness test nor a manual device case.
- A positive Harness test that returns early or passes when its prerequisites are unmet (missing
  grants, an empty read after a write). It must throw.
- A shared Harness suite whose body is mostly per-platform branches. It belongs in
  `<subject>.ios.harness.ts` and `<subject>.android.harness.ts`. Small platform differences and
  Android API-level gates stay as branches inside one shared test.
- A Metro reload offered as proof of a native rebuild or of process death, or a user force-quit
  offered as OS termination. Neither proves it.

## ADRs and Glossary

Flag:

- An ADR edit that appends dated history, prerelease notes, commit SHAs, `"before this"` /
  `"used to"` prose, or one-off manual run logs instead of rewriting cleanly in present tense.
- A new ADR that logs a changelog, feature spec, or reversible choice instead of a hard-to-reverse
  trade-off.
- A rule duplicated across ADRs, or a behaviour or API change that contradicts an existing ADR or
  `GLOSSARY.md` without reconciling it.

## Skills

Each skill under **Skills** in `AGENTS.md` is a review standard for the code it covers. Load it
for each area the diff touches, and cite the skill and its rule with each finding.

## Comments

Comments explain what the code cannot: public contracts, _why_ a choice exists, OS quirks, and
invariants (Google Style Guide / Ousterhout).

- **Public API** (`src/NitroHealth.ts`, `src/NitroHealthIOS.ts`, the public types in `src/`, `jest/mock.d.ts`):
  doc-comment the contract, errors, and platform caveats.
- **Internal code** (`src/specs/`, `src/internal/`, `ios/`, `android/`, `example/`, tests):
  leave helpers, local types, and UI components bare by default; add a one-line comment only for
  a non-obvious _why_, OS quirk, or invariant.
- **Lint suppressions:** `scripts/check-lint-suppressions.mjs` requires a reason after `--`.
  The reason names the invariant that makes the line safe.
- **Landmarks:** use section comments only when a long file holds distinct, unrelated groups.

Flag:

- A comment that restates the next line, a function's signature, or obvious control flow.
- Doc comments (`/** ... */`, `///`, KDoc) on private helpers, local types, or small UI
  components whose names already say what they do.
- Multi-sentence narration where one line states the constraint, or a stale comment that no longer
  matches the code.
- A suppression reason that restates the rule or calls it noisy without saying why it is wrong
  for that line.

## Cognitive Complexity

Score every hand-written function the diff adds or changes (Swift, Kotlin, TypeScript) with
SonarSource's [Cognitive Complexity](https://www.sonarsource.com/docs/CognitiveComplexity.pdf).
Skip `nitrogen/generated/`.

- +1 per break in linear flow: `if`, `else if`, `else`, ternary, `switch` or `when` (once),
  each loop, `catch`, a labelled jump, each run of like logical operators, recursion. A Swift
  `guard` counts as an `if`.
- +1 more per nesting level for `if`, ternary, `switch`, `when`, loops and `catch`. Closures,
  lambdas and nested functions raise the level without scoring.
- Shorthand scores nothing: `?.`, `??`, `?:`, `try?`.

Flag (for functions the diff adds or whose score it raises; skip pre-existing complexity the diff
did not worsen):

- A function over 15, with its score and the costliest structures.
- A function at 10 or more where one extraction or early return would cut the score sharply.
