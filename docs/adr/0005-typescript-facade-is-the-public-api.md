# The TypeScript facade is the public API; the Nitro HybridObject is internal

Consumers call `NitroHealth` in `src/NitroHealth.ts`, a TypeScript facade over one internal HybridObject (`src/specs/nitro-health.nitro.ts`). The `Native*` transport types are never exported. The facade exists for these reasons:

1. **Identical rejection on both platforms.** JS validates inputs against Health Connect's ranges, so both platforms reject the same values (#35). Validating before HealthKit turns invalid combinations into catchable errors instead of HealthKit's uncatchable `NSInvalidArgumentException`, which crashes the app (#38).
2. **Nitro limitations shape the transport types.** Generated C++ equality and collection conformance (mrousavy/nitro#1376, #1186) force some transport structs into flatter shapes than the public types; the facade maps them into tagged public unions.
3. **Error mapping (planned).** Typed errors will need one JS choke point that turns native failure messages into error codes.

## Considered Options

- **Export the HybridObject 1:1:** rejected for the reasons above.
