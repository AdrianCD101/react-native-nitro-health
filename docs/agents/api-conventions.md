# API conventions

Where this repo adds to or departs from the `api-design` and `build-nitro-modules` skills.

## String literals: kebab-case in public, camelCase in transport

Every public string literal is kebab-case, as `api-design` asks. That includes data types (`heart-rate`), sleep stages (`asleep-rem`), workout activities (`american-football`) and platform-scoped metadata (`sitting-down`).

Nitro transport types (`src/specs/*.nitro.ts`, `src/Native*.ts`) use camelCase (`recordChild`, `heartRate`), because Nitrogen turns string literals into C++ enum cases and a hyphen isn't a valid identifier. The TypeScript facade converts between the two (see ADR-0005). Never put a kebab-case literal in a Nitro spec.

Some existing public literals are still camelCase or snake_case (`heartRate`, `asleepCore`, `notGranted`, `sitting_down`). They predate this rule and are being migrated; new literals follow it.

## Units

The unit is in the field name (`api-design`). The unit itself follows Health Connect's native unit (`millimolesPerLiter`, percent from 0 to 100), because Health Connect fixes its units and HealthKit's `HKUnit` converts any unit natively. Neither platform converts values in JS.

## Batch saves

Every `save*` takes an array and makes one native call, except `saveWorkout`, which takes one workout. HealthKit builds one workout per `HKWorkoutBuilder`, so a batch couldn't be all-or-nothing on iOS.
