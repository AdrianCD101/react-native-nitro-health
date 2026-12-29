import type {
  StatisticsOnlyHealthDataType,
  HealthDataType,
  HealthPermission,
  WritableHealthDataType,
} from "react-native-nitro-health";

export const healthDataTypes: Array<HealthDataType> = [
  "steps",
  "heart-rate",
  "blood-pressure",
  "blood-glucose",
  "body-temperature",
  "respiratory-rate",
  "body-fat",
  "lean-body-mass",
  "basal-body-temperature",
  "resting-heart-rate",
  "heart-rate-variability",
  "distance",
  "active-energy-burned",
  "hydration",
  "floors-climbed",
  "oxygen-saturation",
  "height",
  "vo2-max",
  "sleep",
  "body-mass",
  "workout",
  "nutrition",
  "mindfulness",
  "cycling-cadence",
  "wheelchair-pushes",
  "menstrual-flow",
];

// Statistics-only energy concepts; no raw reads or writes exist for these.
export const statisticsOnlyDataTypes: Array<StatisticsOnlyHealthDataType> = [
  "basal-energy-burned",
  "total-energy-burned",
];

export const writableDataTypes: Array<WritableHealthDataType> = [
  "steps",
  "heart-rate",
  "blood-pressure",
  "blood-glucose",
  "body-temperature",
  "respiratory-rate",
  "body-fat",
  "lean-body-mass",
  "basal-body-temperature",
  "resting-heart-rate",
  "distance",
  "active-energy-burned",
  "hydration",
  "floors-climbed",
  "oxygen-saturation",
  "height",
  "vo2-max",
  "sleep",
  "body-mass",
  "workout",
  "nutrition",
  "mindfulness",
  "cycling-cadence",
  "wheelchair-pushes",
  "menstrual-flow",
];

export const allHealthPermissions: Array<HealthPermission> = [
  ...healthDataTypes.map((dataType) => ({ accessType: "read" as const, dataType })),
  ...statisticsOnlyDataTypes.map((dataType) => ({ accessType: "read" as const, dataType })),
  ...writableDataTypes.map((dataType) => ({ accessType: "write" as const, dataType })),
];
