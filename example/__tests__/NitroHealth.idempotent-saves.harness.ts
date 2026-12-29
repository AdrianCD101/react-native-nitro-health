import { Platform } from "react-native";
import { describe, expect, it } from "react-native-harness";
import { NitroHealth } from "react-native-nitro-health";
import type {
  BasalBodyTemperatureSample,
  BloodGlucoseSample,
  BloodPressureSample,
  BodyFatSample,
  BodyTemperatureSample,
  FloorsClimbedSample,
  HydrationSample,
  HealthDateRangeQuery,
  HealthPermission,
  NutritionSample,
  HealthSampleIdentity,
  LeanBodyMassSample,
  RespiratoryRateSample,
  SleepSample,
  StepSample,
  Vo2MaxSample,
  WorkoutSample,
} from "react-native-nitro-health";

import { requireVerifiedPermissions } from "./support/harnessSupport";

const stepReadWritePermissions: Array<HealthPermission> = [
  { accessType: "read", dataType: "steps" },
  { accessType: "write", dataType: "steps" },
];

const workoutReadWritePermissions: Array<HealthPermission> = [
  { accessType: "read", dataType: "workout" },
  { accessType: "write", dataType: "workout" },
];

const bloodPressureReadWritePermissions: Array<HealthPermission> = [
  { accessType: "read", dataType: "blood-pressure" },
  { accessType: "write", dataType: "blood-pressure" },
];

const bloodGlucoseReadWritePermissions: Array<HealthPermission> = [
  { accessType: "read", dataType: "blood-glucose" },
  { accessType: "write", dataType: "blood-glucose" },
];

const bodyTemperatureReadWritePermissions: Array<HealthPermission> = [
  { accessType: "read", dataType: "body-temperature" },
  { accessType: "write", dataType: "body-temperature" },
];

const respiratoryRateReadWritePermissions: Array<HealthPermission> = [
  { accessType: "read", dataType: "respiratory-rate" },
  { accessType: "write", dataType: "respiratory-rate" },
];

const vo2MaxReadWritePermissions: Array<HealthPermission> = [
  { accessType: "read", dataType: "vo2-max" },
  { accessType: "write", dataType: "vo2-max" },
];

const floorsClimbedReadWritePermissions: Array<HealthPermission> = [
  { accessType: "read", dataType: "floors-climbed" },
  { accessType: "write", dataType: "floors-climbed" },
];

const hydrationReadWritePermissions: Array<HealthPermission> = [
  { accessType: "read", dataType: "hydration" },
  { accessType: "write", dataType: "hydration" },
];

const bodyFatReadWritePermissions: Array<HealthPermission> = [
  { accessType: "read", dataType: "body-fat" },
  { accessType: "write", dataType: "body-fat" },
];

const leanBodyMassReadWritePermissions: Array<HealthPermission> = [
  { accessType: "read", dataType: "lean-body-mass" },
  { accessType: "write", dataType: "lean-body-mass" },
];

const basalBodyTemperatureReadWritePermissions: Array<HealthPermission> = [
  { accessType: "read", dataType: "basal-body-temperature" },
  { accessType: "write", dataType: "basal-body-temperature" },
];

const nutritionReadWritePermissions: Array<HealthPermission> = [
  { accessType: "read", dataType: "nutrition" },
  { accessType: "write", dataType: "nutrition" },
];

const sleepReadWritePermissions: Array<HealthPermission> = [
  { accessType: "read", dataType: "sleep" },
  { accessType: "write", dataType: "sleep" },
];

const idempotentInterval = {
  startDate: new Date("2004-06-01T09:00:00.000Z"),
  endDate: new Date("2004-06-01T09:30:00.000Z"),
};

const idempotentReadRange = {
  startDate: new Date("2004-06-01T00:00:00.000Z"),
  endDate: new Date("2004-06-02T00:00:00.000Z"),
};

function recordId(identity: HealthSampleIdentity): string {
  return identity.kind === "record" ? identity.id : identity.record.id;
}

function workoutDisplayName(workout: WorkoutSample): string | undefined {
  return workout.displayName;
}

async function readIdempotentStepSamples(
  expectedCounts: ReadonlyArray<number>,
): Promise<Array<StepSample>> {
  const samples: Array<StepSample> = [];
  let cursor: string | undefined;

  do {
    const page = await NitroHealth.readSteps({
      ...idempotentReadRange,
      limit: 1000,
      cursor,
    });

    samples.push(
      ...page.samples.filter(
        (sample) =>
          sample.startDate.getTime() === idempotentInterval.startDate.getTime() &&
          sample.endDate.getTime() === idempotentInterval.endDate.getTime() &&
          expectedCounts.includes(sample.count),
      ),
    );
    cursor = page.nextCursor;
  } while (cursor !== undefined);

  return samples;
}

async function readIdempotentBloodPressure(
  expectedSystolic: ReadonlyArray<number>,
): Promise<Array<BloodPressureSample>> {
  const page = await NitroHealth.readBloodPressure({ ...idempotentReadRange, limit: 1000 });

  return page.samples.filter(
    (sample) =>
      sample.date.getTime() === idempotentInterval.startDate.getTime() &&
      expectedSystolic.includes(sample.systolicMmHg),
  );
}

async function readIdempotentNutrition(
  expectedFoodNames: ReadonlyArray<string>,
): Promise<Array<NutritionSample>> {
  const page = await NitroHealth.readNutrition({ ...idempotentReadRange, limit: 1000 });

  return page.samples.filter(
    (sample) =>
      sample.startDate.getTime() === idempotentInterval.startDate.getTime() &&
      sample.foodName !== undefined &&
      expectedFoodNames.includes(sample.foodName),
  );
}

async function readIdempotentBloodGlucose(
  expectedMmolPerLiter: ReadonlyArray<number>,
): Promise<Array<BloodGlucoseSample>> {
  const page = await NitroHealth.readBloodGlucose({ ...idempotentReadRange, limit: 1000 });

  return page.samples.filter(
    (sample) =>
      sample.date.getTime() === idempotentInterval.startDate.getTime() &&
      expectedMmolPerLiter.some(
        (expected) => Math.abs(sample.millimolesPerLiter - expected) < 0.001,
      ),
  );
}

async function readIdempotentBodyTemperature(
  expectedCelsius: ReadonlyArray<number>,
): Promise<Array<BodyTemperatureSample>> {
  const page = await NitroHealth.readBodyTemperature({ ...idempotentReadRange, limit: 1000 });

  return page.samples.filter(
    (sample) =>
      sample.date.getTime() === idempotentInterval.startDate.getTime() &&
      expectedCelsius.some((expected) => Math.abs(sample.celsius - expected) < 0.001),
  );
}

async function readIdempotentRespiratoryRate(
  expectedBreathsPerMinute: ReadonlyArray<number>,
): Promise<Array<RespiratoryRateSample>> {
  const page = await NitroHealth.readRespiratoryRate({ ...idempotentReadRange, limit: 1000 });

  return page.samples.filter(
    (sample) =>
      sample.date.getTime() === idempotentInterval.startDate.getTime() &&
      expectedBreathsPerMinute.some(
        (expected) => Math.abs(sample.breathsPerMinute - expected) < 0.001,
      ),
  );
}

async function readIdempotentVo2Max(
  expectedMillilitersPerKilogramPerMinute: ReadonlyArray<number>,
): Promise<Array<Vo2MaxSample>> {
  const page = await NitroHealth.readVo2Max({ ...idempotentReadRange, limit: 1000 });

  return page.samples.filter(
    (sample) =>
      sample.date.getTime() === idempotentInterval.startDate.getTime() &&
      expectedMillilitersPerKilogramPerMinute.some(
        (expected) => Math.abs(sample.millilitersPerKilogramPerMinute - expected) < 0.001,
      ),
  );
}

async function readIdempotentFloorsClimbed(
  expectedFloors: ReadonlyArray<number>,
): Promise<Array<FloorsClimbedSample>> {
  const samples: Array<FloorsClimbedSample> = [];
  let cursor: string | undefined;

  do {
    const query: HealthDateRangeQuery = {
      ...idempotentReadRange,
      limit: 1000,
    };

    if (cursor !== undefined) {
      query.cursor = cursor;
    }
    const page = await NitroHealth.readFloorsClimbed(query);
    samples.push(...page.samples);
    cursor = page.nextCursor;
  } while (cursor !== undefined);

  return samples.filter(
    (sample) =>
      sample.startDate.getTime() === idempotentInterval.startDate.getTime() &&
      sample.endDate.getTime() === idempotentInterval.endDate.getTime() &&
      expectedFloors.some((expected) => Math.abs(sample.floors - expected) < 0.001),
  );
}

async function readIdempotentHydration(
  expectedMilliliters: ReadonlyArray<number>,
): Promise<Array<HydrationSample>> {
  const page = await NitroHealth.readHydration({ ...idempotentReadRange, limit: 1000 });

  return page.samples.filter(
    (sample) =>
      sample.startDate.getTime() === idempotentInterval.startDate.getTime() &&
      sample.endDate.getTime() === idempotentInterval.endDate.getTime() &&
      expectedMilliliters.some((expected) => Math.abs(sample.milliliters - expected) < 0.001),
  );
}

async function readIdempotentBodyFat(
  expectedPercentages: ReadonlyArray<number>,
): Promise<Array<BodyFatSample>> {
  const page = await NitroHealth.readBodyFat({ ...idempotentReadRange, limit: 1000 });

  return page.samples.filter(
    (sample) =>
      sample.date.getTime() === idempotentInterval.startDate.getTime() &&
      expectedPercentages.some((expected) => Math.abs(sample.percentage - expected) < 0.001),
  );
}

async function readIdempotentLeanBodyMass(
  expectedKilograms: ReadonlyArray<number>,
): Promise<Array<LeanBodyMassSample>> {
  const page = await NitroHealth.readLeanBodyMass({ ...idempotentReadRange, limit: 1000 });

  return page.samples.filter(
    (sample) =>
      sample.date.getTime() === idempotentInterval.startDate.getTime() &&
      expectedKilograms.some((expected) => Math.abs(sample.kilograms - expected) < 0.001),
  );
}

async function readIdempotentBasalBodyTemperature(
  expectedCelsius: ReadonlyArray<number>,
): Promise<Array<BasalBodyTemperatureSample>> {
  const page = await NitroHealth.readBasalBodyTemperature({ ...idempotentReadRange, limit: 1000 });

  return page.samples.filter(
    (sample) =>
      sample.date.getTime() === idempotentInterval.startDate.getTime() &&
      expectedCelsius.some((expected) => Math.abs(sample.celsius - expected) < 0.001),
  );
}

async function readIdempotentWorkouts(
  expectedDisplayNames: ReadonlyArray<string>,
): Promise<Array<WorkoutSample>> {
  const page = await NitroHealth.readWorkouts({ ...idempotentReadRange, limit: 1000 });

  return page.samples.filter(
    (workout) =>
      workout.startDate.getTime() === idempotentInterval.startDate.getTime() &&
      workout.endDate.getTime() === idempotentInterval.endDate.getTime() &&
      workoutDisplayName(workout) !== undefined &&
      expectedDisplayNames.includes(workoutDisplayName(workout) ?? ""),
  );
}

async function readIdempotentSleepSamples(): Promise<Array<SleepSample>> {
  const page = await NitroHealth.readSleepSamples({ ...idempotentReadRange, limit: 1000 });

  return page.samples.filter(
    (sample) =>
      sample.startDate.getTime() >= idempotentReadRange.startDate.getTime() &&
      sample.endDate.getTime() <= idempotentReadRange.endDate.getTime(),
  );
}

// Counts are asserted per stage value: iOS stores each stage as an independent
// sample while Android nests them inside one record, so stage values are the
// only shape both platforms report identically.
function sleepStageSamples(samples: ReadonlyArray<SleepSample>, stage: string): Array<SleepSample> {
  return samples.filter((sample) => sample.kind === "stage" && sample.stage === stage);
}

describe("NitroHealth idempotent saves (native)", () => {
  it("keeps exactly one step record when the same versioned save is retried", async () => {
    await requireVerifiedPermissions(stepReadWritePermissions);

    await NitroHealth.deleteRecordsByTimeRange("steps", idempotentReadRange);

    try {
      const sample = {
        ...idempotentInterval,
        count: 710_001,
        sync: { id: "nitro-health-harness-retry", version: 1 },
      };

      await NitroHealth.saveSteps([sample]);
      await NitroHealth.saveSteps([sample]);

      const samples = await readIdempotentStepSamples([710_001]);
      expect(samples).toHaveLength(1);
      expect(samples[0]?.count).toBe(710_001);
    } finally {
      await NitroHealth.deleteRecordsByTimeRange("steps", idempotentReadRange);
    }
  });

  it("replaces a step record at a higher version with platform-specific identity", async () => {
    await requireVerifiedPermissions(stepReadWritePermissions);

    await NitroHealth.deleteRecordsByTimeRange("steps", idempotentReadRange);

    try {
      await NitroHealth.saveSteps([
        {
          ...idempotentInterval,
          count: 720_001,
          device: { type: "watch", manufacturer: "Nitro Health", model: "Initial Sensor" },
          sync: { id: "nitro-health-harness-higher-version", version: 1 },
        },
      ]);

      const initialSamples = await readIdempotentStepSamples([720_001, 720_002]);
      expect(initialSamples).toHaveLength(1);
      const initialSample = initialSamples[0];

      if (initialSample === undefined) {
        return;
      }

      await NitroHealth.saveSteps([
        {
          ...idempotentInterval,
          count: 720_002,
          device: { type: "phone", manufacturer: "Nitro Health", model: "Replacement Sensor" },
          sync: { id: "nitro-health-harness-higher-version", version: 2 },
        },
      ]);

      const replacementSamples = await readIdempotentStepSamples([720_001, 720_002]);

      expect(replacementSamples).toHaveLength(1);
      const replacementSample = replacementSamples[0];

      if (replacementSample === undefined) {
        return;
      }

      expect(replacementSample.count).toBe(720_002);
      expect(replacementSample.device?.manufacturer).toBe("Nitro Health");
      expect(replacementSample.device?.model).toBe("Replacement Sensor");
      expect(replacementSample.device?.type).toBe(Platform.OS === "android" ? "phone" : undefined);

      if (Platform.OS === "android") {
        expect(recordId(replacementSample.identity)).toBe(recordId(initialSample.identity));
      } else if (Platform.OS === "ios") {
        expect(recordId(replacementSample.identity)).not.toBe(recordId(initialSample.identity));
      }
    } finally {
      await NitroHealth.deleteRecordsByTimeRange("steps", idempotentReadRange);
    }
  });

  it("does not overwrite a step record with a lower version", async () => {
    await requireVerifiedPermissions(stepReadWritePermissions);

    await NitroHealth.deleteRecordsByTimeRange("steps", idempotentReadRange);

    try {
      const currentResult = await NitroHealth.saveSteps([
        {
          ...idempotentInterval,
          count: 730_002,
          device: { type: "watch", manufacturer: "Nitro Health", model: "Current Sensor" },
          recordingMethod: "manual",
          sync: { id: "nitro-health-harness-lower-version", version: 2 },
        },
      ]);

      expect(currentResult.storedRecordingMethods).toEqual(["manual"]);

      const currentSamples = await readIdempotentStepSamples([730_001, 730_002]);
      expect(currentSamples).toHaveLength(1);
      const currentSample = currentSamples[0];

      if (currentSample === undefined) {
        return;
      }

      const lowerVersionResult = await NitroHealth.saveSteps([
        {
          ...idempotentInterval,
          count: 730_001,
          device: { type: "phone", manufacturer: "Nitro Health", model: "Stale Sensor" },
          recordingMethod: "automatically-recorded",
          sync: { id: "nitro-health-harness-lower-version", version: 1 },
        },
      ]);

      const afterLowerVersion = await readIdempotentStepSamples([730_001, 730_002]);

      expect(afterLowerVersion).toHaveLength(1);
      expect(afterLowerVersion[0]?.count).toBe(730_002);
      expect(afterLowerVersion[0]?.device?.manufacturer).toBe("Nitro Health");
      expect(afterLowerVersion[0]?.device?.model).toBe("Current Sensor");
      expect(afterLowerVersion[0]?.device?.type).toBe(
        Platform.OS === "android" ? "watch" : undefined,
      );
      expect(afterLowerVersion[0]?.recordingMethod).toBe("manual");
      expect(lowerVersionResult.storedRecordingMethods).toEqual(["manual"]);
      expect(afterLowerVersion[0] ? recordId(afterLowerVersion[0].identity) : undefined).toBe(
        recordId(currentSample.identity),
      );
    } finally {
      await NitroHealth.deleteRecordsByTimeRange("steps", idempotentReadRange);
    }
  });

  it("keeps exactly one workout when the same versioned save is retried", async () => {
    await requireVerifiedPermissions(workoutReadWritePermissions);

    await NitroHealth.deleteRecordsByTimeRange("workout", idempotentReadRange);

    try {
      const workout = {
        ...idempotentInterval,
        activityType: "running" as const,
        displayName: "Nitro Retry Workout",
        timeZone: "UTC",
        sync: { id: "nitro-health-harness-workout-retry", version: 1 },
      };

      await NitroHealth.saveWorkout(workout);
      await NitroHealth.saveWorkout(workout);

      const workouts = await readIdempotentWorkouts(["Nitro Retry Workout"]);
      expect(workouts).toHaveLength(1);
    } finally {
      await NitroHealth.deleteRecordsByTimeRange("workout", idempotentReadRange);
    }
  });

  it("keeps the newer workout when a lower version is saved", async () => {
    await requireVerifiedPermissions(workoutReadWritePermissions);

    await NitroHealth.deleteRecordsByTimeRange("workout", idempotentReadRange);

    try {
      const workout = { ...idempotentInterval, activityType: "running" as const };
      const syncId = "nitro-health-harness-workout-lower-version";
      await NitroHealth.saveWorkout({
        ...workout,
        displayName: "Nitro Workout Version 2",
        sync: { id: syncId, version: 2 },
      });

      await expect(
        NitroHealth.saveWorkout({
          ...workout,
          displayName: "Nitro Workout Version 1",
          sync: { id: syncId, version: 1 },
        }),
      ).resolves.toMatchObject({ status: "completed" });

      const stored = await readIdempotentWorkouts([
        "Nitro Workout Version 1",
        "Nitro Workout Version 2",
      ]);
      expect(stored.map(workoutDisplayName)).toEqual(["Nitro Workout Version 2"]);
    } finally {
      await NitroHealth.deleteRecordsByTimeRange("workout", idempotentReadRange);
    }
  });

  // The acceptance gate for correlation sync metadata (plan risk R3): retries and versioned
  // replaces must leave exactly one reading — a leftover old correlation would surface as a
  // second sample here. Member samples carry derived '<id>#systolic'/'#diastolic' identities
  // so the same save replaces them alongside the correlation.
  it("keeps exactly one blood pressure reading when the same versioned save is retried", async () => {
    await requireVerifiedPermissions(bloodPressureReadWritePermissions);

    await NitroHealth.deleteRecordsByTimeRange("blood-pressure", idempotentReadRange);

    try {
      const sample = {
        date: idempotentInterval.startDate,
        systolicMmHg: 141,
        diastolicMmHg: 91,
        sync: { id: "nitro-health-harness-bp-retry", version: 1 },
      };

      await NitroHealth.saveBloodPressure([sample]);
      await NitroHealth.saveBloodPressure([sample]);

      const samples = await readIdempotentBloodPressure([141]);
      expect(samples).toHaveLength(1);
      expect(samples[0]?.diastolicMmHg).toBe(91);
    } finally {
      await NitroHealth.deleteRecordsByTimeRange("blood-pressure", idempotentReadRange);
    }
  });

  it("replaces a blood pressure reading at a higher version with platform-specific identity", async () => {
    await requireVerifiedPermissions(bloodPressureReadWritePermissions);

    await NitroHealth.deleteRecordsByTimeRange("blood-pressure", idempotentReadRange);

    try {
      const syncId = "nitro-health-harness-bp-higher-version";
      await NitroHealth.saveBloodPressure([
        {
          date: idempotentInterval.startDate,
          systolicMmHg: 142,
          diastolicMmHg: 92,
          sync: { id: syncId, version: 1 },
        },
      ]);

      const initial = await readIdempotentBloodPressure([142, 143]);
      expect(initial).toHaveLength(1);
      const initialSample = initial[0];

      if (initialSample === undefined) {
        return;
      }

      await NitroHealth.saveBloodPressure([
        {
          date: idempotentInterval.startDate,
          systolicMmHg: 143,
          diastolicMmHg: 93,
          sync: { id: syncId, version: 2 },
        },
      ]);

      const replacement = await readIdempotentBloodPressure([142, 143]);
      expect(replacement).toHaveLength(1);
      const replacementSample = replacement[0];

      if (replacementSample === undefined) {
        return;
      }

      expect(replacementSample.systolicMmHg).toBe(143);
      expect(replacementSample.diastolicMmHg).toBe(93);

      if (Platform.OS === "android") {
        expect(recordId(replacementSample.identity)).toBe(recordId(initialSample.identity));
      } else if (Platform.OS === "ios") {
        expect(recordId(replacementSample.identity)).not.toBe(recordId(initialSample.identity));
      }
    } finally {
      await NitroHealth.deleteRecordsByTimeRange("blood-pressure", idempotentReadRange);
    }
  });

  // On iOS a versioned nutrition re-save must replace the correlation AND every dietary
  // member sample (via the per-member sync-id suffixes); a duplicate or a nutrient-count
  // mismatch here means members were orphaned.
  it("keeps exactly one nutrition entry when the same versioned save is retried", async () => {
    await requireVerifiedPermissions(nutritionReadWritePermissions);

    await NitroHealth.deleteRecordsByTimeRange("nutrition", idempotentReadRange);

    try {
      const sample = {
        ...idempotentInterval,
        foodName: "Harness idempotent meal",
        mealType: "dinner" as const,
        energyKilocalories: 550,
        proteinGrams: 35,
        sync: { id: "nitro-health-harness-nutrition-retry", version: 1 },
      };

      await NitroHealth.saveNutrition([sample]);
      await NitroHealth.saveNutrition([sample]);

      const samples = await readIdempotentNutrition(["Harness idempotent meal"]);
      expect(samples).toHaveLength(1);
      expect(samples[0]?.energyKilocalories).toBeCloseTo(550, 1);
      expect(samples[0]?.proteinGrams).toBeCloseTo(35, 1);
      expect(samples[0]?.mealType).toBe("dinner");
    } finally {
      await NitroHealth.deleteRecordsByTimeRange("nutrition", idempotentReadRange);
    }
  });

  it("replaces a nutrition entry at a higher version with platform-specific identity", async () => {
    await requireVerifiedPermissions(nutritionReadWritePermissions);

    await NitroHealth.deleteRecordsByTimeRange("nutrition", idempotentReadRange);

    try {
      const syncId = "nitro-health-harness-nutrition-higher-version";
      await NitroHealth.saveNutrition([
        {
          ...idempotentInterval,
          foodName: "Harness versioned meal v1",
          energyKilocalories: 500,
          proteinGrams: 30,
          sync: { id: syncId, version: 1 },
        },
      ]);

      const initial = await readIdempotentNutrition([
        "Harness versioned meal v1",
        "Harness versioned meal v2",
      ]);

      expect(initial).toHaveLength(1);
      const initialSample = initial[0];

      if (initialSample === undefined) {
        return;
      }

      // v2 drops protein and adds sodium: replacement must not leave a stale protein
      // member behind on iOS.
      await NitroHealth.saveNutrition([
        {
          ...idempotentInterval,
          foodName: "Harness versioned meal v2",
          energyKilocalories: 520,
          sodiumMilligrams: 700,
          sync: { id: syncId, version: 2 },
        },
      ]);

      const replacement = await readIdempotentNutrition([
        "Harness versioned meal v1",
        "Harness versioned meal v2",
      ]);

      expect(replacement).toHaveLength(1);
      const replacementSample = replacement[0];

      if (replacementSample === undefined) {
        return;
      }

      expect(replacementSample.foodName).toBe("Harness versioned meal v2");
      expect(replacementSample.energyKilocalories).toBeCloseTo(520, 1);
      expect(replacementSample.sodiumMilligrams).toBeCloseTo(700, 1);
      expect(replacementSample.proteinGrams).toBeUndefined();

      if (Platform.OS === "android") {
        expect(recordId(replacementSample.identity)).toBe(recordId(initialSample.identity));
      } else if (Platform.OS === "ios") {
        expect(recordId(replacementSample.identity)).not.toBe(recordId(initialSample.identity));
      }
    } finally {
      await NitroHealth.deleteRecordsByTimeRange("nutrition", idempotentReadRange);
    }
  });

  it("keeps exactly one sleep session when the same versioned save is retried", async () => {
    await requireVerifiedPermissions(sleepReadWritePermissions);

    await NitroHealth.deleteRecordsByTimeRange("sleep", idempotentReadRange);

    try {
      const session = {
        ...idempotentInterval,
        stages: [
          {
            startDate: idempotentInterval.startDate,
            endDate: new Date("2004-06-01T09:15:00.000Z"),
            stage: "asleep-core" as const,
          },
          {
            startDate: new Date("2004-06-01T09:15:00.000Z"),
            endDate: idempotentInterval.endDate,
            stage: "asleep-deep" as const,
          },
        ],
        sync: { id: "nitro-health-harness-sleep-retry", version: 1 },
      };

      await NitroHealth.saveSleepSessions([session]);
      await NitroHealth.saveSleepSessions([session]);

      const samples = await readIdempotentSleepSamples();
      expect(sleepStageSamples(samples, "asleep-core")).toHaveLength(1);
      expect(sleepStageSamples(samples, "asleep-deep")).toHaveLength(1);
    } finally {
      await NitroHealth.deleteRecordsByTimeRange("sleep", idempotentReadRange);
    }
  });

  it("replaces a sleep session at a higher version and removes dropped stages", async () => {
    await requireVerifiedPermissions(sleepReadWritePermissions);

    await NitroHealth.deleteRecordsByTimeRange("sleep", idempotentReadRange);

    try {
      const syncId = "nitro-health-harness-sleep-higher-version";
      const stageBoundary = new Date("2004-06-01T09:10:00.000Z");
      await NitroHealth.saveSleepSessions([
        {
          ...idempotentInterval,
          stages: [
            {
              startDate: idempotentInterval.startDate,
              endDate: stageBoundary,
              stage: "asleep-core" as const,
            },
            {
              startDate: stageBoundary,
              endDate: new Date("2004-06-01T09:20:00.000Z"),
              stage: "asleep-deep" as const,
            },
            {
              startDate: new Date("2004-06-01T09:20:00.000Z"),
              endDate: idempotentInterval.endDate,
              stage: "asleep-rem" as const,
            },
          ],
          sync: { id: syncId, version: 1 },
        },
      ]);

      // v2 drops the deep and REM stages: replacement must not leave stale stage
      // samples behind on iOS.
      await NitroHealth.saveSleepSessions([
        {
          ...idempotentInterval,
          stages: [
            {
              startDate: idempotentInterval.startDate,
              endDate: stageBoundary,
              stage: "asleep-core" as const,
            },
          ],
          sync: { id: syncId, version: 2 },
        },
      ]);

      const samples = await readIdempotentSleepSamples();
      expect(sleepStageSamples(samples, "asleep-core")).toHaveLength(1);
      expect(sleepStageSamples(samples, "asleep-deep")).toHaveLength(0);
      expect(sleepStageSamples(samples, "asleep-rem")).toHaveLength(0);
    } finally {
      await NitroHealth.deleteRecordsByTimeRange("sleep", idempotentReadRange);
    }
  });

  it("keeps exactly one blood glucose reading when the same versioned save is retried", async () => {
    await requireVerifiedPermissions(bloodGlucoseReadWritePermissions);

    await NitroHealth.deleteRecordsByTimeRange("blood-glucose", idempotentReadRange);

    try {
      const sample = {
        date: idempotentInterval.startDate,
        millimolesPerLiter: 6.1,
        sync: { id: "nitro-health-harness-bg-retry", version: 1 },
      };

      await NitroHealth.saveBloodGlucose([sample]);
      await NitroHealth.saveBloodGlucose([sample]);

      const samples = await readIdempotentBloodGlucose([6.1]);
      expect(samples).toHaveLength(1);
    } finally {
      await NitroHealth.deleteRecordsByTimeRange("blood-glucose", idempotentReadRange);
    }
  });

  it("replaces a blood glucose reading at a higher version with platform-specific identity", async () => {
    await requireVerifiedPermissions(bloodGlucoseReadWritePermissions);

    await NitroHealth.deleteRecordsByTimeRange("blood-glucose", idempotentReadRange);

    try {
      const syncId = "nitro-health-harness-bg-higher-version";
      await NitroHealth.saveBloodGlucose([
        {
          date: idempotentInterval.startDate,
          millimolesPerLiter: 6.2,
          sync: { id: syncId, version: 1 },
        },
      ]);

      const initial = await readIdempotentBloodGlucose([6.2, 6.3]);
      expect(initial).toHaveLength(1);
      const initialSample = initial[0];

      if (initialSample === undefined) {
        return;
      }

      await NitroHealth.saveBloodGlucose([
        {
          date: idempotentInterval.startDate,
          millimolesPerLiter: 6.3,
          sync: { id: syncId, version: 2 },
        },
      ]);

      const replacement = await readIdempotentBloodGlucose([6.2, 6.3]);
      expect(replacement).toHaveLength(1);
      const replacementSample = replacement[0];

      if (replacementSample === undefined) {
        return;
      }

      expect(Math.abs(replacementSample.millimolesPerLiter - 6.3)).toBeLessThan(0.001);

      if (Platform.OS === "android") {
        expect(recordId(replacementSample.identity)).toBe(recordId(initialSample.identity));
      } else if (Platform.OS === "ios") {
        expect(recordId(replacementSample.identity)).not.toBe(recordId(initialSample.identity));
      }
    } finally {
      await NitroHealth.deleteRecordsByTimeRange("blood-glucose", idempotentReadRange);
    }
  });

  it("keeps exactly one body temperature reading when the same versioned save is retried", async () => {
    await requireVerifiedPermissions(bodyTemperatureReadWritePermissions);

    await NitroHealth.deleteRecordsByTimeRange("body-temperature", idempotentReadRange);

    try {
      const sample = {
        date: idempotentInterval.startDate,
        celsius: 37.1,
        sync: { id: "nitro-health-harness-bt-retry", version: 1 },
      };

      await NitroHealth.saveBodyTemperature([sample]);
      await NitroHealth.saveBodyTemperature([sample]);

      const samples = await readIdempotentBodyTemperature([37.1]);
      expect(samples).toHaveLength(1);
    } finally {
      await NitroHealth.deleteRecordsByTimeRange("body-temperature", idempotentReadRange);
    }
  });

  it("replaces a body temperature reading at a higher version with platform-specific identity", async () => {
    await requireVerifiedPermissions(bodyTemperatureReadWritePermissions);

    await NitroHealth.deleteRecordsByTimeRange("body-temperature", idempotentReadRange);

    try {
      const syncId = "nitro-health-harness-bt-higher-version";
      await NitroHealth.saveBodyTemperature([
        {
          date: idempotentInterval.startDate,
          celsius: 37.1,
          sync: { id: syncId, version: 1 },
        },
      ]);

      const initial = await readIdempotentBodyTemperature([37.1, 37.2]);
      expect(initial).toHaveLength(1);
      const initialSample = initial[0];

      if (initialSample === undefined) {
        return;
      }

      await NitroHealth.saveBodyTemperature([
        {
          date: idempotentInterval.startDate,
          celsius: 37.2,
          sync: { id: syncId, version: 2 },
        },
      ]);

      const replacement = await readIdempotentBodyTemperature([37.1, 37.2]);
      expect(replacement).toHaveLength(1);
      const replacementSample = replacement[0];

      if (replacementSample === undefined) {
        return;
      }

      expect(Math.abs(replacementSample.celsius - 37.2)).toBeLessThan(0.001);

      if (Platform.OS === "android") {
        expect(recordId(replacementSample.identity)).toBe(recordId(initialSample.identity));
      } else if (Platform.OS === "ios") {
        expect(recordId(replacementSample.identity)).not.toBe(recordId(initialSample.identity));
      }
    } finally {
      await NitroHealth.deleteRecordsByTimeRange("body-temperature", idempotentReadRange);
    }
  });

  it("keeps exactly one respiratory rate reading when the same versioned save is retried", async () => {
    await requireVerifiedPermissions(respiratoryRateReadWritePermissions);

    await NitroHealth.deleteRecordsByTimeRange("respiratory-rate", idempotentReadRange);

    try {
      const sample = {
        date: idempotentInterval.startDate,
        breathsPerMinute: 16.5,
        sync: { id: "nitro-health-harness-rr-retry", version: 1 },
      };

      await NitroHealth.saveRespiratoryRate([sample]);
      await NitroHealth.saveRespiratoryRate([sample]);

      const samples = await readIdempotentRespiratoryRate([16.5]);
      expect(samples).toHaveLength(1);
    } finally {
      await NitroHealth.deleteRecordsByTimeRange("respiratory-rate", idempotentReadRange);
    }
  });

  it("replaces a respiratory rate reading at a higher version with platform-specific identity", async () => {
    await requireVerifiedPermissions(respiratoryRateReadWritePermissions);

    await NitroHealth.deleteRecordsByTimeRange("respiratory-rate", idempotentReadRange);

    try {
      const syncId = "nitro-health-harness-rr-higher-version";
      await NitroHealth.saveRespiratoryRate([
        {
          date: idempotentInterval.startDate,
          breathsPerMinute: 16.5,
          sync: { id: syncId, version: 1 },
        },
      ]);

      const initial = await readIdempotentRespiratoryRate([16.5, 17.5]);
      expect(initial).toHaveLength(1);
      const initialSample = initial[0];

      if (initialSample === undefined) {
        return;
      }

      await NitroHealth.saveRespiratoryRate([
        {
          date: idempotentInterval.startDate,
          breathsPerMinute: 17.5,
          sync: { id: syncId, version: 2 },
        },
      ]);

      const replacement = await readIdempotentRespiratoryRate([16.5, 17.5]);
      expect(replacement).toHaveLength(1);
      const replacementSample = replacement[0];

      if (replacementSample === undefined) {
        return;
      }

      expect(Math.abs(replacementSample.breathsPerMinute - 17.5)).toBeLessThan(0.001);

      if (Platform.OS === "android") {
        expect(recordId(replacementSample.identity)).toBe(recordId(initialSample.identity));
      } else if (Platform.OS === "ios") {
        expect(recordId(replacementSample.identity)).not.toBe(recordId(initialSample.identity));
      }
    } finally {
      await NitroHealth.deleteRecordsByTimeRange("respiratory-rate", idempotentReadRange);
    }
  });

  it("keeps exactly one VO2 max reading when the same versioned save is retried", async () => {
    await requireVerifiedPermissions(vo2MaxReadWritePermissions);

    await NitroHealth.deleteRecordsByTimeRange("vo2-max", idempotentReadRange);

    try {
      const sample = {
        date: idempotentInterval.startDate,
        millilitersPerKilogramPerMinute: 42.5,
        sync: { id: "nitro-health-harness-vo2-retry", version: 1 },
      };

      await NitroHealth.saveVo2Max([sample]);
      await NitroHealth.saveVo2Max([sample]);

      const samples = await readIdempotentVo2Max([42.5]);
      expect(samples).toHaveLength(1);
    } finally {
      await NitroHealth.deleteRecordsByTimeRange("vo2-max", idempotentReadRange);
    }
  });

  it("replaces a VO2 max reading at a higher version with platform-specific identity", async () => {
    await requireVerifiedPermissions(vo2MaxReadWritePermissions);

    await NitroHealth.deleteRecordsByTimeRange("vo2-max", idempotentReadRange);

    try {
      const syncId = "nitro-health-harness-vo2-higher-version";
      await NitroHealth.saveVo2Max([
        {
          date: idempotentInterval.startDate,
          millilitersPerKilogramPerMinute: 42.5,
          sync: { id: syncId, version: 1 },
        },
      ]);

      const initial = await readIdempotentVo2Max([42.5, 43.5]);
      expect(initial).toHaveLength(1);
      const initialSample = initial[0];

      if (initialSample === undefined) {
        return;
      }

      await NitroHealth.saveVo2Max([
        {
          date: idempotentInterval.startDate,
          millilitersPerKilogramPerMinute: 43.5,
          sync: { id: syncId, version: 2 },
        },
      ]);

      const replacement = await readIdempotentVo2Max([42.5, 43.5]);
      expect(replacement).toHaveLength(1);
      const replacementSample = replacement[0];

      if (replacementSample === undefined) {
        return;
      }

      expect(Math.abs(replacementSample.millilitersPerKilogramPerMinute - 43.5)).toBeLessThan(
        0.001,
      );

      if (Platform.OS === "android") {
        expect(recordId(replacementSample.identity)).toBe(recordId(initialSample.identity));
      } else if (Platform.OS === "ios") {
        expect(recordId(replacementSample.identity)).not.toBe(recordId(initialSample.identity));
      }
    } finally {
      await NitroHealth.deleteRecordsByTimeRange("vo2-max", idempotentReadRange);
    }
  });

  it("keeps exactly one floors climbed interval when the same versioned save is retried", async () => {
    await requireVerifiedPermissions(floorsClimbedReadWritePermissions);

    await NitroHealth.deleteRecordsByTimeRange("floors-climbed", idempotentReadRange);

    try {
      const sample = {
        ...idempotentInterval,
        floors: 11.5,
        sync: { id: "nitro-health-harness-floors-retry", version: 1 },
      };

      await NitroHealth.saveFloorsClimbed([sample]);
      await NitroHealth.saveFloorsClimbed([sample]);

      const samples = await readIdempotentFloorsClimbed([11.5]);
      expect(samples).toHaveLength(1);
    } finally {
      await NitroHealth.deleteRecordsByTimeRange("floors-climbed", idempotentReadRange);
    }
  });

  it("keeps exactly one hydration interval when the same versioned save is retried", async () => {
    await requireVerifiedPermissions(hydrationReadWritePermissions);

    await NitroHealth.deleteRecordsByTimeRange("hydration", idempotentReadRange);

    try {
      const sample = {
        ...idempotentInterval,
        milliliters: 625.5,
        sync: { id: "nitro-health-harness-hydration-retry", version: 1 },
      };

      await NitroHealth.saveHydration([sample]);
      await NitroHealth.saveHydration([sample]);

      const samples = await readIdempotentHydration([625.5]);
      expect(samples).toHaveLength(1);
    } finally {
      await NitroHealth.deleteRecordsByTimeRange("hydration", idempotentReadRange);
    }
  });

  it("replaces a floors climbed interval at a higher version with platform-specific identity", async () => {
    await requireVerifiedPermissions(floorsClimbedReadWritePermissions);

    await NitroHealth.deleteRecordsByTimeRange("floors-climbed", idempotentReadRange);

    try {
      const syncId = "nitro-health-harness-floors-higher-version";
      await NitroHealth.saveFloorsClimbed([
        {
          ...idempotentInterval,
          floors: 11.5,
          sync: { id: syncId, version: 1 },
        },
      ]);

      const initial = await readIdempotentFloorsClimbed([11.5, 12.5]);
      expect(initial).toHaveLength(1);
      const initialSample = initial[0];

      if (initialSample === undefined) {
        return;
      }

      await NitroHealth.saveFloorsClimbed([
        {
          ...idempotentInterval,
          floors: 12.5,
          sync: { id: syncId, version: 2 },
        },
      ]);

      const replacement = await readIdempotentFloorsClimbed([11.5, 12.5]);
      expect(replacement).toHaveLength(1);
      const replacementSample = replacement[0];

      if (replacementSample === undefined) {
        return;
      }

      expect(Math.abs(replacementSample.floors - 12.5)).toBeLessThan(0.001);

      if (Platform.OS === "android") {
        expect(recordId(replacementSample.identity)).toBe(recordId(initialSample.identity));
      } else if (Platform.OS === "ios") {
        expect(recordId(replacementSample.identity)).not.toBe(recordId(initialSample.identity));
      }
    } finally {
      await NitroHealth.deleteRecordsByTimeRange("floors-climbed", idempotentReadRange);
    }
  });

  it("keeps exactly one body fat reading when the same versioned save is retried", async () => {
    await requireVerifiedPermissions(bodyFatReadWritePermissions);

    await NitroHealth.deleteRecordsByTimeRange("body-fat", idempotentReadRange);

    try {
      const sample = {
        date: idempotentInterval.startDate,
        percentage: 18.5,
        sync: { id: "nitro-health-harness-bf-retry", version: 1 },
      };

      await NitroHealth.saveBodyFat([sample]);
      await NitroHealth.saveBodyFat([sample]);

      const samples = await readIdempotentBodyFat([18.5]);
      expect(samples).toHaveLength(1);
    } finally {
      await NitroHealth.deleteRecordsByTimeRange("body-fat", idempotentReadRange);
    }
  });

  it("replaces a body fat reading at a higher version with platform-specific identity", async () => {
    await requireVerifiedPermissions(bodyFatReadWritePermissions);

    await NitroHealth.deleteRecordsByTimeRange("body-fat", idempotentReadRange);

    try {
      const syncId = "nitro-health-harness-bf-higher-version";
      await NitroHealth.saveBodyFat([
        {
          date: idempotentInterval.startDate,
          percentage: 18.5,
          sync: { id: syncId, version: 1 },
        },
      ]);

      const initial = await readIdempotentBodyFat([18.5, 19.5]);
      expect(initial).toHaveLength(1);
      const initialSample = initial[0];

      if (initialSample === undefined) {
        return;
      }

      await NitroHealth.saveBodyFat([
        {
          date: idempotentInterval.startDate,
          percentage: 19.5,
          sync: { id: syncId, version: 2 },
        },
      ]);

      const replacement = await readIdempotentBodyFat([18.5, 19.5]);
      expect(replacement).toHaveLength(1);
      const replacementSample = replacement[0];

      if (replacementSample === undefined) {
        return;
      }

      expect(Math.abs(replacementSample.percentage - 19.5)).toBeLessThan(0.001);

      if (Platform.OS === "android") {
        expect(recordId(replacementSample.identity)).toBe(recordId(initialSample.identity));
      } else if (Platform.OS === "ios") {
        expect(recordId(replacementSample.identity)).not.toBe(recordId(initialSample.identity));
      }
    } finally {
      await NitroHealth.deleteRecordsByTimeRange("body-fat", idempotentReadRange);
    }
  });

  it("keeps exactly one lean body mass reading when the same versioned save is retried", async () => {
    await requireVerifiedPermissions(leanBodyMassReadWritePermissions);

    await NitroHealth.deleteRecordsByTimeRange("lean-body-mass", idempotentReadRange);

    try {
      const sample = {
        date: idempotentInterval.startDate,
        kilograms: 55.4,
        sync: { id: "nitro-health-harness-lbm-retry", version: 1 },
      };

      await NitroHealth.saveLeanBodyMass([sample]);
      await NitroHealth.saveLeanBodyMass([sample]);

      const samples = await readIdempotentLeanBodyMass([55.4]);
      expect(samples).toHaveLength(1);
    } finally {
      await NitroHealth.deleteRecordsByTimeRange("lean-body-mass", idempotentReadRange);
    }
  });

  it("replaces a lean body mass reading at a higher version with platform-specific identity", async () => {
    await requireVerifiedPermissions(leanBodyMassReadWritePermissions);

    await NitroHealth.deleteRecordsByTimeRange("lean-body-mass", idempotentReadRange);

    try {
      const syncId = "nitro-health-harness-lbm-higher-version";
      await NitroHealth.saveLeanBodyMass([
        {
          date: idempotentInterval.startDate,
          kilograms: 55.4,
          sync: { id: syncId, version: 1 },
        },
      ]);

      const initial = await readIdempotentLeanBodyMass([55.4, 56.4]);
      expect(initial).toHaveLength(1);
      const initialSample = initial[0];

      if (initialSample === undefined) {
        return;
      }

      await NitroHealth.saveLeanBodyMass([
        {
          date: idempotentInterval.startDate,
          kilograms: 56.4,
          sync: { id: syncId, version: 2 },
        },
      ]);

      const replacement = await readIdempotentLeanBodyMass([55.4, 56.4]);
      expect(replacement).toHaveLength(1);
      const replacementSample = replacement[0];

      if (replacementSample === undefined) {
        return;
      }

      expect(Math.abs(replacementSample.kilograms - 56.4)).toBeLessThan(0.001);

      if (Platform.OS === "android") {
        expect(recordId(replacementSample.identity)).toBe(recordId(initialSample.identity));
      } else if (Platform.OS === "ios") {
        expect(recordId(replacementSample.identity)).not.toBe(recordId(initialSample.identity));
      }
    } finally {
      await NitroHealth.deleteRecordsByTimeRange("lean-body-mass", idempotentReadRange);
    }
  });

  it("keeps exactly one basal body temperature reading when the same versioned save is retried", async () => {
    await requireVerifiedPermissions(basalBodyTemperatureReadWritePermissions);

    await NitroHealth.deleteRecordsByTimeRange("basal-body-temperature", idempotentReadRange);

    try {
      const sample = {
        date: idempotentInterval.startDate,
        celsius: 36.4,
        sync: { id: "nitro-health-harness-bbt-retry", version: 1 },
      };

      await NitroHealth.saveBasalBodyTemperature([sample]);
      await NitroHealth.saveBasalBodyTemperature([sample]);

      const samples = await readIdempotentBasalBodyTemperature([36.4]);
      expect(samples).toHaveLength(1);
    } finally {
      await NitroHealth.deleteRecordsByTimeRange("basal-body-temperature", idempotentReadRange);
    }
  });

  it("replaces a basal body temperature reading at a higher version with platform-specific identity", async () => {
    await requireVerifiedPermissions(basalBodyTemperatureReadWritePermissions);

    await NitroHealth.deleteRecordsByTimeRange("basal-body-temperature", idempotentReadRange);

    try {
      const syncId = "nitro-health-harness-bbt-higher-version";
      await NitroHealth.saveBasalBodyTemperature([
        {
          date: idempotentInterval.startDate,
          celsius: 36.4,
          sync: { id: syncId, version: 1 },
        },
      ]);

      const initial = await readIdempotentBasalBodyTemperature([36.4, 36.5]);
      expect(initial).toHaveLength(1);
      const initialSample = initial[0];

      if (initialSample === undefined) {
        return;
      }

      await NitroHealth.saveBasalBodyTemperature([
        {
          date: idempotentInterval.startDate,
          celsius: 36.5,
          sync: { id: syncId, version: 2 },
        },
      ]);

      const replacement = await readIdempotentBasalBodyTemperature([36.4, 36.5]);
      expect(replacement).toHaveLength(1);
      const replacementSample = replacement[0];

      if (replacementSample === undefined) {
        return;
      }

      expect(Math.abs(replacementSample.celsius - 36.5)).toBeLessThan(0.001);

      if (Platform.OS === "android") {
        expect(recordId(replacementSample.identity)).toBe(recordId(initialSample.identity));
      } else if (Platform.OS === "ios") {
        expect(recordId(replacementSample.identity)).not.toBe(recordId(initialSample.identity));
      }
    } finally {
      await NitroHealth.deleteRecordsByTimeRange("basal-body-temperature", idempotentReadRange);
    }
  });

  it("replaces a workout at a higher version with platform-specific identity", async () => {
    await requireVerifiedPermissions(workoutReadWritePermissions);

    await NitroHealth.deleteRecordsByTimeRange("workout", idempotentReadRange);

    try {
      const syncId = "nitro-health-harness-workout-higher-version";
      await NitroHealth.saveWorkout({
        ...idempotentInterval,
        activityType: "running",
        displayName: "Nitro Workout Version 1",
        sync: { id: syncId, version: 1 },
      });

      const initial = await readIdempotentWorkouts([
        "Nitro Workout Version 1",
        "Nitro Workout Version 2",
      ]);

      expect(initial).toHaveLength(1);

      await NitroHealth.saveWorkout({
        ...idempotentInterval,
        activityType: "running",
        displayName: "Nitro Workout Version 2",
        sync: { id: syncId, version: 2 },
      });

      const replacement = await readIdempotentWorkouts([
        "Nitro Workout Version 1",
        "Nitro Workout Version 2",
      ]);

      expect(replacement).toHaveLength(1);
      expect(replacement[0] ? workoutDisplayName(replacement[0]) : undefined).toBe(
        "Nitro Workout Version 2",
      );

      if (Platform.OS === "android") {
        expect(replacement[0] ? recordId(replacement[0].identity) : undefined).toBe(
          initial[0] ? recordId(initial[0].identity) : undefined,
        );
      } else if (Platform.OS === "ios") {
        expect(replacement[0] ? recordId(replacement[0].identity) : undefined).not.toBe(
          initial[0] ? recordId(initial[0].identity) : undefined,
        );
      }
    } finally {
      await NitroHealth.deleteRecordsByTimeRange("workout", idempotentReadRange);
    }
  });
});
