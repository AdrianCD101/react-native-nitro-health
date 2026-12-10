# The TypeScript facade is the public API; the Nitro HybridObject is internal

Consumers call `NitroHealth` in `src/NitroHealth.ts`, a TypeScript facade over one internal HybridObject (`src/specs/nitro-health.nitro.ts`). The `Native*` transport types are never exported. This deliberately departs from the usual Nitro practice of exporting the HybridObject 1:1, for three reasons:

1. **Identical rejection on both platforms.** JS validates inputs against Health Connect's ranges, so both platforms reject the same values (#35). Validating before HealthKit turns invalid combinations into catchable errors instead of HealthKit's uncatchable `NSInvalidArgumentException`, which crashes the app (#38).
2. **Nitro can't express the public shapes.** Discriminated unions of structs, and generated C++ equality (mrousavy/nitro#1376), force flat transport structs that the facade maps into tagged public unions.
3. **Error mapping.** Native failures need one JS choke point to become typed errors.

## Considered Options

- **Export the HybridObject 1:1:** rejected for the three reasons above.
