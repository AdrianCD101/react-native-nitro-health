import type {
  StatisticsOnlyHealthDataType,
  HealthDataType,
  HealthPermission,
  WritableHealthDataType,
} from "react-native-nitro-health";

export const healthDataTypes: Array<HealthDataType> = [
  "steps",
  "heartRate",
  "bloodPressure",
  "bloodGlucose",
  "bodyTemperature",
  "respiratoryRate",
  "bodyFat",
  "leanBodyMass",
  "basalBodyTemperature",
  "restingHeartRate",
  "heartRateVariability",
  "distance",
  "activeEnergyBurned",
  "hydration",
  "floorsClimbed",
  "oxygenSaturation",
  "height",
  "vo2Max",
  "sleep",
  "bodyMass",
  "workout",
  "nutrition",
];

// Statistics-only energy concepts; no raw reads or writes exist for these.
export const statisticsOnlyDataTypes: Array<StatisticsOnlyHealthDataType> = [
  "basalEnergyBurned",
  "totalEnergyBurned",
];

export const writableDataTypes: Array<WritableHealthDataType> = [
  "steps",
  "heartRate",
  "bloodPressure",
  "bloodGlucose",
  "bodyTemperature",
  "respiratoryRate",
  "bodyFat",
  "leanBodyMass",
  "basalBodyTemperature",
  "restingHeartRate",
  "distance",
  "activeEnergyBurned",
  "hydration",
  "floorsClimbed",
  "oxygenSaturation",
  "height",
  "vo2Max",
  "sleep",
  "bodyMass",
  "workout",
  "nutrition",
];

export const allHealthPermissions: Array<HealthPermission> = [
  ...healthDataTypes.map((dataType) => ({ accessType: "read" as const, dataType })),
  ...statisticsOnlyDataTypes.map((dataType) => ({ accessType: "read" as const, dataType })),
  ...writableDataTypes.map((dataType) => ({ accessType: "write" as const, dataType })),
];
