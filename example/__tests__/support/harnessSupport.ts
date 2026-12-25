/**
 * Shared fixtures and helpers for the NitroHealth harness suites
 * (NitroHealth.{permissions,reads,saves,statistics}.harness.ts).
 *
 * This module is not a test file: the harness testMatch only picks up `*.harness.*` names,
 * and the regular Jest config ignores `__tests__/support/` entirely.
 */
import { Platform } from "react-native";
import { NitroHealth } from "react-native-nitro-health";
import type { HealthPermission } from "react-native-nitro-health";

export const stepsReadPermission: Array<HealthPermission> = [
  { accessType: "read", dataType: "steps" },
];

export const distanceReadPermission: Array<HealthPermission> = [
  { accessType: "read", dataType: "distance" },
];

export const activeEnergyReadPermission: Array<HealthPermission> = [
  { accessType: "read", dataType: "active-energy-burned" },
];

export const activeEnergyWritePermission: Array<HealthPermission> = [
  { accessType: "write", dataType: "active-energy-burned" },
];

export const basalEnergyReadPermission: Array<HealthPermission> = [
  { accessType: "read", dataType: "basal-energy-burned" },
];

export const totalEnergyReadPermission: Array<HealthPermission> = [
  { accessType: "read", dataType: "total-energy-burned" },
];

export const hydrationReadPermission: Array<HealthPermission> = [
  { accessType: "read", dataType: "hydration" },
];

export const hydrationWritePermission: Array<HealthPermission> = [
  { accessType: "write", dataType: "hydration" },
];

export const floorsClimbedReadPermission: Array<HealthPermission> = [
  { accessType: "read", dataType: "floors-climbed" },
];

export const floorsClimbedWritePermission: Array<HealthPermission> = [
  { accessType: "write", dataType: "floors-climbed" },
];

export const heartRateReadPermission: Array<HealthPermission> = [
  { accessType: "read", dataType: "heart-rate" },
];

export const bloodPressureReadPermission: Array<HealthPermission> = [
  { accessType: "read", dataType: "blood-pressure" },
];

export const bloodPressureWritePermission: Array<HealthPermission> = [
  { accessType: "write", dataType: "blood-pressure" },
];

export const bloodGlucoseReadPermission: Array<HealthPermission> = [
  { accessType: "read", dataType: "blood-glucose" },
];

export const bloodGlucoseWritePermission: Array<HealthPermission> = [
  { accessType: "write", dataType: "blood-glucose" },
];

export const bodyTemperatureReadPermission: Array<HealthPermission> = [
  { accessType: "read", dataType: "body-temperature" },
];

export const bodyTemperatureWritePermission: Array<HealthPermission> = [
  { accessType: "write", dataType: "body-temperature" },
];

export const respiratoryRateReadPermission: Array<HealthPermission> = [
  { accessType: "read", dataType: "respiratory-rate" },
];

export const respiratoryRateWritePermission: Array<HealthPermission> = [
  { accessType: "write", dataType: "respiratory-rate" },
];

export const vo2MaxReadPermission: Array<HealthPermission> = [
  { accessType: "read", dataType: "vo2-max" },
];

export const vo2MaxWritePermission: Array<HealthPermission> = [
  { accessType: "write", dataType: "vo2-max" },
];

export const bodyFatReadPermission: Array<HealthPermission> = [
  { accessType: "read", dataType: "body-fat" },
];

export const bodyFatWritePermission: Array<HealthPermission> = [
  { accessType: "write", dataType: "body-fat" },
];

export const leanBodyMassReadPermission: Array<HealthPermission> = [
  { accessType: "read", dataType: "lean-body-mass" },
];

export const leanBodyMassWritePermission: Array<HealthPermission> = [
  { accessType: "write", dataType: "lean-body-mass" },
];

export const basalBodyTemperatureReadPermission: Array<HealthPermission> = [
  { accessType: "read", dataType: "basal-body-temperature" },
];

export const basalBodyTemperatureWritePermission: Array<HealthPermission> = [
  { accessType: "write", dataType: "basal-body-temperature" },
];

export const sleepReadPermission: Array<HealthPermission> = [
  { accessType: "read", dataType: "sleep" },
];

export const sleepWritePermission: Array<HealthPermission> = [
  { accessType: "write", dataType: "sleep" },
];

export const bodyMassReadPermission: Array<HealthPermission> = [
  { accessType: "read", dataType: "body-mass" },
];

export const restingHeartRateReadPermission: Array<HealthPermission> = [
  { accessType: "read", dataType: "resting-heart-rate" },
];

export const heartRateVariabilityReadPermission: Array<HealthPermission> = [
  { accessType: "read", dataType: "heart-rate-variability" },
];

export const oxygenSaturationReadPermission: Array<HealthPermission> = [
  { accessType: "read", dataType: "oxygen-saturation" },
];

export const heightReadPermission: Array<HealthPermission> = [
  { accessType: "read", dataType: "height" },
];

export const workoutReadPermission: Array<HealthPermission> = [
  { accessType: "read", dataType: "workout" },
];

export const workoutWritePermission: Array<HealthPermission> = [
  { accessType: "write", dataType: "workout" },
];

export const nutritionReadPermission: Array<HealthPermission> = [
  { accessType: "read", dataType: "nutrition" },
];

export const nutritionWritePermission: Array<HealthPermission> = [
  { accessType: "write", dataType: "nutrition" },
];

export const emptyRange = {
  startDate: new Date("2000-01-01T00:00:00.000Z"),
  endDate: new Date("2000-01-02T00:00:00.000Z"),
};

export const saveInterval = {
  startDate: new Date("2001-06-01T09:00:00.000Z"),
  endDate: new Date("2001-06-01T09:30:00.000Z"),
};

export const saveReadRange = {
  startDate: new Date("2001-06-01T00:00:00.000Z"),
  endDate: new Date("2001-06-02T00:00:00.000Z"),
};

// Dedicated to NitroHealth.deletes.harness.ts: the deletes suite removes data inside these
// ranges, so they must never overlap saveInterval/saveReadRange (or any other suite's fixtures).
export const deleteInterval = {
  startDate: new Date("2002-06-01T09:00:00.000Z"),
  endDate: new Date("2002-06-01T09:30:00.000Z"),
};

export const deleteReadRange = {
  startDate: new Date("2002-06-01T00:00:00.000Z"),
  endDate: new Date("2002-06-02T00:00:00.000Z"),
};

export const last7DaysRange = {
  startDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
  endDate: new Date(),
};

export const lastDayRange = {
  startDate: new Date(Date.now() - 24 * 60 * 60 * 1000),
  endDate: new Date(),
};

export async function requireVerifiedPermissions(
  permissions: Array<HealthPermission>,
): Promise<true> {
  const result = await NitroHealth.getPermissionStatuses(permissions);

  if (result.status === "unavailable") {
    throw new Error("Harness prerequisite failed: health data is unavailable");
  }

  if (
    result.statuses.length !== permissions.length ||
    result.statuses.some(
      ({ permission }, index) =>
        permission.accessType !== permissions[index]?.accessType ||
        permission.dataType !== permissions[index]?.dataType,
    )
  ) {
    throw new Error("Harness prerequisite failed: permission statuses did not match the request");
  }

  const unmet = result.statuses.filter(
    ({ permission, status }) =>
      status !== "granted" &&
      !(Platform.OS === "ios" && permission.accessType === "read" && status === "unverifiable"),
  );

  if (unmet.length > 0) {
    const details = unmet
      .map(({ permission, status }) => `${permission.accessType}:${permission.dataType}=${status}`)
      .join(", ");

    throw new Error(
      `Harness prerequisite failed: required permissions are not granted (${details})`,
    );
  }

  return true;
}

export function assertConclusiveRead(samples: ReadonlyArray<unknown>): void {
  if (Platform.OS === "ios" && samples.length === 0) {
    throw new Error(
      "Harness prerequisite failed: HealthKit returned no data after a write; verify read authorization",
    );
  }
}
