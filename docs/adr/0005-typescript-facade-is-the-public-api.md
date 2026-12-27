# The TypeScript facade is the public API; the Nitro HybridObject is internal

Consumers call `NitroHealth` in `src/NitroHealth.ts`, and `NitroHealthIOS` in `src/NitroHealthIOS.ts` for iOS-only features (ADR-0001). Both are TypeScript facades over one internal HybridObject (`src/specs/nitro-health.nitro.ts`). The `Native*` transport types are never exported. The facade exists for these reasons:

1. **Identical rejection on both platforms.** JS validates inputs against Health Connect's ranges, so both platforms reject the same values (#35). Validating before HealthKit turns invalid combinations into catchable errors instead of HealthKit's uncatchable `NSInvalidArgumentException`, which crashes the app (#38).
2. **Nitro limitations shape the transport types.** Generated C++ equality and collection conformance (mrousavy/nitro#1376, #1186) force some transport structs into flatter shapes than the public types; the facade maps them into tagged public unions.
3. **Error mapping.** The facade is the one place that turns native failure messages into error codes (ADR-0007).
4. **Native names stay fixed.** Public string values are kebab-case (`heart-rate`), and the facade maps them to the camelCase names in Swift and Kotlin (`heartRate`). Native code keeps those names because stored changes tokens and the iOS observer configuration contain them, so renaming them would break both on upgrade (#149).

## Considered Options

- **Export the HybridObject 1:1:** rejected for the reasons above.
