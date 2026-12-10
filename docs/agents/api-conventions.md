# API conventions

## String literals

Every public string literal is kebab-case, including data types (`heart-rate`), sleep stages (`asleep-rem`), workout activities (`american-football`) and platform-scoped metadata (`sitting-down`). Nitrogen handles kebab-case literals in specs (`'handed-off'` becomes `HANDED_OFF` / Swift `handedOff`), so transport types can use the same values.

Some existing literals are still camelCase or snake_case (`heartRate`, `asleepCore`, `notGranted`, `sitting_down`, and transport values such as `recordChild`). They predate this rule and are being migrated; new literals follow it.

## Units

The unit is in the field name, and it follows Health Connect's native unit (`millimolesPerLiter`, percent from 0 to 100), because Health Connect fixes its units and HealthKit's `HKUnit` converts any unit natively. Neither platform converts values in JS.

## Batch saves

Every `save*` takes an array except `saveWorkout`, which takes one workout. HealthKit builds one workout per `HKWorkoutBuilder`, so a batch would be several separate saves on iOS.
