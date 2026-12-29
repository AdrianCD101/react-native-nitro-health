import { Platform } from "react-native";
import { describe, expect, it } from "react-native-harness";
import { NitroHealth } from "react-native-nitro-health";
import type { HealthSample } from "react-native-nitro-health";

import {
  requireVerifiedPermissions,
  assertConclusiveRead,
  saveInterval,
  saveReadRange,
} from "./support/harnessSupport";

function assertOrigin(sample: HealthSample): void {
  expect(typeof sample.origin.identifier).toBe("string");
  expect(sample.origin.identifier.length).toBeGreaterThan(0);
  expect(["string", "undefined"]).toContain(typeof sample.origin.displayName);

  if (sample.device !== undefined) {
    expect([
      "unknown",
      "watch",
      "phone",
      "scale",
      "ring",
      "head-mounted",
      "fitness-band",
      "chest-strap",
      "smart-display",
      undefined,
    ]).toContain(sample.device.type);
    expect(["string", "undefined"]).toContain(typeof sample.device.manufacturer);
    expect(["string", "undefined"]).toContain(typeof sample.device.model);
  }
}

const recordingMethodReadRange = {
  startDate: new Date("2001-06-01T10:00:00.000Z"),
  endDate: new Date("2001-06-01T12:00:00.000Z"),
};

const manualRecordingInterval = {
  startDate: new Date("2001-06-01T10:03:17.000Z"),
  endDate: new Date("2001-06-01T10:09:41.000Z"),
};

const automaticRecordingInterval = {
  startDate: new Date("2001-06-01T11:13:17.000Z"),
  endDate: new Date("2001-06-01T11:19:41.000Z"),
};

describe("NitroHealth saves (native)", () => {
  it("rejects empty save sample arrays before crossing the native boundary", async () => {
    await expect(NitroHealth.saveSteps([])).rejects.toThrow("At least one sample is required");
    await expect(NitroHealth.saveDistance([])).rejects.toThrow("At least one sample is required");
    await expect(NitroHealth.saveActiveEnergyBurned([])).rejects.toThrow(
      "At least one sample is required",
    );
    await expect(NitroHealth.saveHydration([])).rejects.toThrow("At least one sample is required");
    await expect(NitroHealth.saveHeartRate([])).rejects.toThrow("At least one sample is required");
    await expect(NitroHealth.saveBodyMass([])).rejects.toThrow("At least one sample is required");
    await expect(NitroHealth.saveSleepSessions([])).rejects.toThrow(
      "At least one sleep session is required",
    );
  });

  it("rejects invalid save sample values before crossing the native boundary", async () => {
    await expect(NitroHealth.saveSteps([{ ...saveInterval, count: -1 }])).rejects.toThrow(
      "samples[0]: count must be a positive integer",
    );
    await expect(
      NitroHealth.saveDistance([{ ...saveInterval, scope: "walking-running", distanceMeters: -1 }]),
    ).rejects.toThrow("samples[0]: distanceMeters must be a non-negative number");
    await expect(
      NitroHealth.saveActiveEnergyBurned([{ ...saveInterval, kilocalories: -1 }]),
    ).rejects.toThrow("samples[0]: kilocalories must be a non-negative number");
    await expect(NitroHealth.saveHydration([{ ...saveInterval, milliliters: -1 }])).rejects.toThrow(
      "samples[0]: milliliters must be a non-negative number",
    );
    await expect(
      NitroHealth.saveHeartRate([{ date: saveInterval.startDate, bpm: 0 }]),
    ).rejects.toThrow("samples[0]: bpm must be between 1 and 300");
    await expect(
      NitroHealth.saveBodyMass([{ date: saveInterval.startDate, kilograms: 0 }]),
    ).rejects.toThrow("samples[0]: kilograms must be greater than 0");
  });

  it("rejects inverted save sample intervals before crossing the native boundary", async () => {
    await expect(
      NitroHealth.saveSteps([
        { startDate: saveInterval.endDate, endDate: saveInterval.startDate, count: 100 },
      ]),
    ).rejects.toThrow("samples[0]: startDate must be before endDate");
    await expect(
      NitroHealth.saveWorkout({
        startDate: saveInterval.endDate,
        endDate: saveInterval.startDate,
        activityType: "running",
      }),
    ).rejects.toThrow("workout: startDate must be before endDate");
  });

  it("rejects overlapping sleep stages before crossing the native boundary", async () => {
    await expect(
      NitroHealth.saveSleepSessions([
        {
          ...saveInterval,
          stages: [
            {
              startDate: saveInterval.startDate,
              endDate: new Date(saveInterval.startDate.getTime() + 20 * 60 * 1000),
              stage: "asleep-core",
            },
            {
              startDate: new Date(saveInterval.startDate.getTime() + 10 * 60 * 1000),
              endDate: saveInterval.endDate,
              stage: "asleep-deep",
            },
          ],
        },
      ]),
    ).rejects.toThrow(/interval overlaps/);
  });

  it("round-trips saved steps through native code when authorized", async () => {
    await requireVerifiedPermissions([
      { accessType: "write", dataType: "steps" },
      { accessType: "read", dataType: "steps" },
    ]);

    await NitroHealth.deleteRecordsByTimeRange("steps", saveReadRange);

    try {
      await NitroHealth.saveSteps([{ ...saveInterval, count: 321 }]);

      const page = await NitroHealth.readSteps(saveReadRange);

      assertConclusiveRead(page.samples);

      expect(page.samples.some((sample) => sample.count === 321)).toBe(true);
    } finally {
      await NitroHealth.deleteRecordsByTimeRange("steps", saveReadRange);
    }
  });

  it("round-trips caller-asserted step device provenance with platform fidelity", async () => {
    await requireVerifiedPermissions([
      { accessType: "write", dataType: "steps" },
      { accessType: "read", dataType: "steps" },
    ]);

    const count = 654_323;
    await NitroHealth.deleteRecordsByTimeRange("steps", saveReadRange);

    try {
      await NitroHealth.saveSteps([
        {
          ...saveInterval,
          count,
          device: {
            type: "watch",
            manufacturer: "Nitro Health",
            model: "Harness Sensor",
          },
          sync: { id: "nitro-health-harness-device-provenance", version: 1 },
        },
      ]);

      const page = await NitroHealth.readSteps(saveReadRange);
      assertConclusiveRead(page.samples);

      const match = page.samples.find(
        (sample) =>
          sample.count === count &&
          sample.startDate.getTime() === saveInterval.startDate.getTime() &&
          sample.endDate.getTime() === saveInterval.endDate.getTime(),
      );

      expect(match).toBeDefined();
      expect(match?.device?.manufacturer).toBe("Nitro Health");
      expect(match?.device?.model).toBe("Harness Sensor");
      expect(match?.device?.type).toBe(Platform.OS === "android" ? "watch" : undefined);
    } finally {
      await NitroHealth.deleteRecordsByTimeRange("steps", saveReadRange);
    }
  });

  it("round-trips manual and automatic step recording methods with platform fidelity", async () => {
    await requireVerifiedPermissions([
      { accessType: "write", dataType: "steps" },
      { accessType: "read", dataType: "steps" },
    ]);

    const manualCount = 654_321;
    const automaticCount = 654_322;

    await NitroHealth.deleteRecordsByTimeRange("steps", recordingMethodReadRange);

    try {
      const manualResult = await NitroHealth.saveSteps([
        {
          ...manualRecordingInterval,
          count: manualCount,
          recordingMethod: "manual",
          sync: { id: "nitro-health-harness-recording-method-manual", version: 1 },
        },
      ]);

      expect(manualResult).toEqual({
        status: "completed",
        storedRecordingMethods: ["manual"],
      });

      const manualPage = await NitroHealth.readSteps(recordingMethodReadRange);
      assertConclusiveRead(manualPage.samples);

      const manualMatches = manualPage.samples.filter(
        (sample) =>
          sample.count === manualCount &&
          sample.startDate.getTime() === manualRecordingInterval.startDate.getTime() &&
          sample.endDate.getTime() === manualRecordingInterval.endDate.getTime(),
      );

      expect(manualMatches).toHaveLength(1);
      expect(manualMatches[0]?.recordingMethod).toBe("manual");

      const automaticResult = await NitroHealth.saveSteps([
        {
          ...automaticRecordingInterval,
          count: automaticCount,
          recordingMethod: "automatically-recorded",
          sync: { id: "nitro-health-harness-recording-method-automatic", version: 1 },
        },
      ]);

      const expectedAutomaticMethod = Platform.OS === "ios" ? "unknown" : "automatically-recorded";
      expect(automaticResult).toEqual({
        status: "completed",
        storedRecordingMethods: [expectedAutomaticMethod],
      });

      const automaticPage = await NitroHealth.readSteps(recordingMethodReadRange);
      assertConclusiveRead(automaticPage.samples);

      const automaticMatches = automaticPage.samples.filter(
        (sample) =>
          sample.count === automaticCount &&
          sample.startDate.getTime() === automaticRecordingInterval.startDate.getTime() &&
          sample.endDate.getTime() === automaticRecordingInterval.endDate.getTime(),
      );

      expect(automaticMatches).toHaveLength(1);
      expect(automaticMatches[0]?.recordingMethod).toBe(expectedAutomaticMethod);
    } finally {
      await NitroHealth.deleteRecordsByTimeRange("steps", recordingMethodReadRange);
    }
  });

  it("round-trips walking/running distance and reports its storage scope", async () => {
    await requireVerifiedPermissions([
      { accessType: "write", dataType: "distance" },
      { accessType: "read", dataType: "distance" },
    ]);

    await NitroHealth.deleteRecordsByTimeRange("distance", saveReadRange);

    try {
      const result = await NitroHealth.saveDistance([
        { ...saveInterval, scope: "walking-running", distanceMeters: 1234 },
      ]);

      const expectedStoredScope =
        Platform.OS === "ios" ? "walking-running" : "activity-unspecified";
      expect(result).toEqual({
        status: "completed",
        storedScope: expectedStoredScope,
        storedRecordingMethods: ["unknown"],
      });
      const page = await NitroHealth.readDistance(saveReadRange);
      assertConclusiveRead(page.samples);

      const saved = page.samples.find(
        (sample) => sample.distanceMeters === 1234 && sample.scope === expectedStoredScope,
      );

      expect(saved).toBeDefined();

      if (saved !== undefined) {
        assertOrigin(saved);
      }
    } finally {
      await NitroHealth.deleteRecordsByTimeRange("distance", saveReadRange);
    }
  });

  it("round-trips saved body mass through native code when authorized", async () => {
    await requireVerifiedPermissions([
      { accessType: "write", dataType: "body-mass" },
      { accessType: "read", dataType: "body-mass" },
    ]);

    await NitroHealth.deleteRecordsByTimeRange("body-mass", saveReadRange);

    try {
      await NitroHealth.saveBodyMass([{ date: saveInterval.startDate, kilograms: 72.5 }]);

      const page = await NitroHealth.readBodyMass(saveReadRange);

      assertConclusiveRead(page.samples);

      expect(page.samples.some((sample) => sample.kilograms === 72.5)).toBe(true);
    } finally {
      await NitroHealth.deleteRecordsByTimeRange("body-mass", saveReadRange);
    }
  });

  it("round-trips saved hydration through native code when authorized", async () => {
    await requireVerifiedPermissions([
      { accessType: "write", dataType: "hydration" },
      { accessType: "read", dataType: "hydration" },
    ]);

    await NitroHealth.deleteRecordsByTimeRange("hydration", saveReadRange);

    try {
      await NitroHealth.saveHydration([
        {
          ...saveInterval,
          milliliters: 250.5,
          sync: { id: "nitro-health-harness-hydration-round-trip", version: 1 },
        },
      ]);
      const page = await NitroHealth.readHydration(saveReadRange);
      assertConclusiveRead(page.samples);

      const saved = page.samples.find(
        (sample) =>
          Math.abs(sample.milliliters - 250.5) < 0.001 &&
          sample.startDate.getTime() === saveInterval.startDate.getTime() &&
          sample.endDate.getTime() === saveInterval.endDate.getTime(),
      );

      expect(saved).toBeDefined();

      if (saved !== undefined) {
        assertOrigin(saved);
      }
    } finally {
      await NitroHealth.deleteRecordsByTimeRange("hydration", saveReadRange);
    }
  });

  it("round-trips saved heart rate through native code when authorized", async () => {
    await requireVerifiedPermissions([
      { accessType: "write", dataType: "heart-rate" },
      { accessType: "read", dataType: "heart-rate" },
    ]);

    await NitroHealth.deleteRecordsByTimeRange("heart-rate", saveReadRange);

    try {
      await NitroHealth.saveHeartRate([{ date: saveInterval.startDate, bpm: 123 }]);

      const page = await NitroHealth.readHeartRate(saveReadRange);

      assertConclusiveRead(page.samples);

      expect(page.samples.some((sample) => sample.bpm === 123)).toBe(true);
    } finally {
      await NitroHealth.deleteRecordsByTimeRange("heart-rate", saveReadRange);
    }
  });

  it("round-trips portable sleep stages through native code when authorized", async () => {
    await requireVerifiedPermissions([
      { accessType: "write", dataType: "sleep" },
      { accessType: "read", dataType: "sleep" },
    ]);

    const middleDate = new Date(
      saveInterval.startDate.getTime() +
        (saveInterval.endDate.getTime() - saveInterval.startDate.getTime()) / 2,
    );

    await NitroHealth.deleteRecordsByTimeRange("sleep", saveReadRange);

    try {
      await NitroHealth.saveSleepSessions([
        {
          ...saveInterval,
          timeZone: "UTC",
          stages: [
            {
              startDate: saveInterval.startDate,
              endDate: middleDate,
              stage: "asleep-core",
            },
            {
              startDate: middleDate,
              endDate: saveInterval.endDate,
              stage: "asleep-deep",
            },
          ],
        },
      ]);

      const page = await NitroHealth.readSleepSamples(saveReadRange);
      assertConclusiveRead(page.samples);

      const envelope = page.samples.find(
        (sample) =>
          sample.kind === "session-envelope" &&
          sample.startDate.getTime() === saveInterval.startDate.getTime() &&
          sample.endDate.getTime() === saveInterval.endDate.getTime(),
      );

      expect(envelope).toBeDefined();

      if (envelope?.kind === "session-envelope") {
        // HealthKit never links stages to their envelope, so iOS always
        // reports 'not-reported' even for sessions saved with stages.
        expect(envelope.stageData).toBe(Platform.OS === "ios" ? "not-reported" : "reported");
        expect("stage" in envelope).toBe(false);
      }

      expect(
        page.samples.some(
          (sample) =>
            sample.kind === "stage" &&
            sample.stage === "asleep-core" &&
            sample.startDate.getTime() === saveInterval.startDate.getTime() &&
            sample.endDate.getTime() === middleDate.getTime(),
        ),
      ).toBe(true);
      expect(
        page.samples.some(
          (sample) =>
            sample.kind === "stage" &&
            sample.stage === "asleep-deep" &&
            sample.startDate.getTime() === middleDate.getTime() &&
            sample.endDate.getTime() === saveInterval.endDate.getTime(),
        ),
      ).toBe(true);
    } finally {
      await NitroHealth.deleteRecordsByTimeRange("sleep", saveReadRange);
    }
  });

  it("round-trips a portable workout through native code when authorized", async () => {
    await requireVerifiedPermissions([
      { accessType: "write", dataType: "workout" },
      { accessType: "read", dataType: "workout" },
    ]);

    await NitroHealth.deleteRecordsByTimeRange("workout", saveReadRange);

    try {
      await NitroHealth.saveWorkout({
        ...saveInterval,
        activityType: "running",
        displayName: "Nitro Health Harness Run",
        timeZone: "UTC",
      });

      const page = await NitroHealth.readWorkouts(saveReadRange);
      assertConclusiveRead(page.samples);

      const saved = page.samples.find(
        (sample) =>
          sample.activity.status === "known" &&
          sample.activity.type === "running" &&
          sample.activity.portability === "portable" &&
          sample.displayName === "Nitro Health Harness Run" &&
          sample.startDate.getTime() === saveInterval.startDate.getTime() &&
          sample.endDate.getTime() === saveInterval.endDate.getTime(),
      );

      expect(saved).toBeDefined();

      if (saved !== undefined) {
        assertOrigin(saved);
      }
    } finally {
      await NitroHealth.deleteRecordsByTimeRange("workout", saveReadRange);
    }
  });

  describe("time zone round-trip", () => {
    // America/New_York springs forward on 2026-03-08 (a past date, so samples are writable):
    // 06:30Z is still EST (-05:00), 07:30Z is EDT (-04:00). Dedicated island, cleared around
    // each run.
    const dstReadRange = {
      startDate: new Date("2026-03-08T00:00:00.000Z"),
      endDate: new Date("2026-03-09T00:00:00.000Z"),
    };

    const dstStraddlingInterval = {
      startDate: new Date("2026-03-08T06:30:00.000Z"),
      endDate: new Date("2026-03-08T07:30:00.000Z"),
    };

    it("stores an explicit non-device zone and reads its per-instant offset back", async () => {
      await requireVerifiedPermissions([
        { accessType: "write", dataType: "steps" },
        { accessType: "read", dataType: "steps" },
      ]);

      await NitroHealth.deleteRecordsByTimeRange("steps", dstReadRange);

      try {
        await NitroHealth.saveSteps([
          {
            ...dstStraddlingInterval,
            count: 77,
            timeZone: "America/New_York",
            sync: { id: "nitro-health-harness-zone-roundtrip", version: 1 },
          },
        ]);

        const page = await NitroHealth.readSteps(dstReadRange);
        const saved = page.samples.find((sample) => sample.count === 77);
        expect(saved).toBeDefined();

        if (saved !== undefined) {
          // The interval straddles the spring-forward shift; the surfaced offset is
          // resolved at the sample's start, which is still EST.
          expect(saved.zoneOffset).toBe("-05:00");

          if (Platform.OS === "ios") {
            expect(saved.timeZone).toBe("America/New_York");
          } else {
            // Health Connect stores offsets only — the zone name is never available.
            expect(saved.timeZone).toBeUndefined();
          }
        }
      } finally {
        await NitroHealth.deleteRecordsByTimeRange("steps", dstReadRange);
      }
    });

    it("stores the device zone when timeZone is omitted", async () => {
      await requireVerifiedPermissions([
        { accessType: "write", dataType: "blood-glucose" },
        { accessType: "read", dataType: "blood-glucose" },
      ]);

      await NitroHealth.deleteRecordsByTimeRange("blood-glucose", saveReadRange);

      try {
        await NitroHealth.saveBloodGlucose([
          {
            date: saveInterval.startDate,
            millimolesPerLiter: 5.5,
            sync: { id: "nitro-health-harness-zone-default", version: 1 },
          },
        ]);

        const page = await NitroHealth.readBloodGlucose(saveReadRange);

        const saved = page.samples.find(
          (sample) => Math.abs(sample.millimolesPerLiter - 5.5) < 0.001,
        );

        expect(saved).toBeDefined();

        if (saved !== undefined) {
          // Omitted timeZone resolves to the device zone at write time on both platforms,
          // so our own write always reads back with a concrete offset.
          expect(typeof saved.zoneOffset).toBe("string");
          expect(saved.zoneOffset).toMatch(/^[+-]\d{2}:\d{2}$/);

          if (Platform.OS === "ios") {
            expect(typeof saved.timeZone).toBe("string");
          } else {
            expect(saved.timeZone).toBeUndefined();
          }
        }
      } finally {
        await NitroHealth.deleteRecordsByTimeRange("blood-glucose", saveReadRange);
      }
    });
  });

  describe("resting heart rate", () => {
    it("round-trips saved resting heart rate through native code when authorized", async () => {
      await requireVerifiedPermissions([
        { accessType: "write", dataType: "resting-heart-rate" },
        { accessType: "read", dataType: "resting-heart-rate" },
      ]);

      await NitroHealth.deleteRecordsByTimeRange("resting-heart-rate", saveReadRange);

      try {
        await NitroHealth.saveRestingHeartRate([{ date: saveInterval.startDate, bpm: 58 }]);

        const page = await NitroHealth.readRestingHeartRate(saveReadRange);

        assertConclusiveRead(page.samples);

        expect(page.samples.some((sample) => sample.bpm === 58)).toBe(true);
      } finally {
        await NitroHealth.deleteRecordsByTimeRange("resting-heart-rate", saveReadRange);
      }
    });
  });

  describe("oxygen saturation", () => {
    // The designated on-device proof of the iOS fraction conversion: iOS stores this value as
    // HealthKit's 0-1 fraction (percentage / 100) and reads it back multiplied by 100. A small
    // tolerance absorbs floating-point round-trip error; the value must still land in 0-100.
    it("round-trips saved oxygen saturation through native code when authorized", async () => {
      await requireVerifiedPermissions([
        { accessType: "write", dataType: "oxygen-saturation" },
        { accessType: "read", dataType: "oxygen-saturation" },
      ]);

      const savedPercentage = 97.5;

      await NitroHealth.deleteRecordsByTimeRange("oxygen-saturation", saveReadRange);

      try {
        await NitroHealth.saveOxygenSaturation([
          { date: saveInterval.startDate, percentage: savedPercentage },
        ]);

        const page = await NitroHealth.readOxygenSaturation(saveReadRange);

        assertConclusiveRead(page.samples);

        const match = page.samples.find(
          (sample) => Math.abs(sample.percentage - savedPercentage) < 0.01,
        );

        expect(match).toBeDefined();
        expect(match?.percentage).toBeGreaterThanOrEqual(0);
        expect(match?.percentage).toBeLessThanOrEqual(100);
      } finally {
        await NitroHealth.deleteRecordsByTimeRange("oxygen-saturation", saveReadRange);
      }
    });
  });

  describe("blood pressure", () => {
    // The designated on-device proof of iOS correlation atomicity: the save writes one
    // HKCorrelation (Android: one BloodPressureRecord) and the read must surface exactly one
    // sample carrying BOTH values under a single record identity — never two half-readings.
    it("round-trips a saved reading as one sample with both values when authorized", async () => {
      await requireVerifiedPermissions([
        { accessType: "write", dataType: "blood-pressure" },
        { accessType: "read", dataType: "blood-pressure" },
      ]);

      await NitroHealth.deleteRecordsByTimeRange("blood-pressure", saveReadRange);

      try {
        await NitroHealth.saveBloodPressure([
          {
            date: saveInterval.startDate,
            systolicMmHg: 118,
            diastolicMmHg: 76,
            metadata: {
              android: {
                bodyPosition: "sitting-down",
                measurementLocation: "left-upper-arm",
              },
            },
          },
        ]);

        const page = await NitroHealth.readBloodPressure(saveReadRange);

        assertConclusiveRead(page.samples);

        const matches = page.samples.filter(
          (sample) => sample.systolicMmHg === 118 && sample.diastolicMmHg === 76,
        );

        expect(matches.length).toBeGreaterThanOrEqual(1);
        expect(matches[0]?.identity.kind).toBe("record");

        if (Platform.OS === "android") {
          expect(matches[0]?.metadata).toEqual({
            android: {
              bodyPosition: "sitting-down",
              measurementLocation: "left-upper-arm",
            },
          });
        } else {
          expect(matches[0]?.metadata).toBeUndefined();
        }
      } finally {
        await NitroHealth.deleteRecordsByTimeRange("blood-pressure", saveReadRange);
      }
    });
  });

  describe("nutrition", () => {
    // The on-device proof of iOS food-correlation atomicity: the save writes one
    // HKCorrelation with one member per present nutrient (Android: one NutritionRecord)
    // and the read must surface exactly one entry carrying EVERY saved field under a
    // single record identity — never per-nutrient fragments, never dropped fields.
    it("round-trips a saved entry as one sample with every field when authorized", async () => {
      await requireVerifiedPermissions([
        { accessType: "write", dataType: "nutrition" },
        { accessType: "read", dataType: "nutrition" },
      ]);

      await NitroHealth.deleteRecordsByTimeRange("nutrition", saveReadRange);

      try {
        await NitroHealth.saveNutrition([
          {
            ...saveInterval,
            foodName: "Harness chicken salad",
            mealType: "lunch",
            energyKilocalories: 640,
            proteinGrams: 42,
            totalCarbohydrateGrams: 38.5,
            totalFatGrams: 22,
            dietaryFiberGrams: 6,
            sugarGrams: 9.5,
            sodiumMilligrams: 820,
            saturatedFatGrams: 3.5,
            cholesterolMilligrams: 95,
            potassiumMilligrams: 710,
            caffeineMilligrams: 40,
          },
        ]);

        const page = await NitroHealth.readNutrition(saveReadRange);

        assertConclusiveRead(page.samples);

        const matches = page.samples.filter(
          (sample) => sample.foodName === "Harness chicken salad",
        );

        expect(matches).toHaveLength(1);
        const match = matches[0];
        expect(match?.identity.kind).toBe("record");
        expect(match?.mealType).toBe("lunch");
        expect(match?.energyKilocalories).toBeCloseTo(640, 1);
        expect(match?.proteinGrams).toBeCloseTo(42, 1);
        expect(match?.totalCarbohydrateGrams).toBeCloseTo(38.5, 1);
        expect(match?.totalFatGrams).toBeCloseTo(22, 1);
        expect(match?.dietaryFiberGrams).toBeCloseTo(6, 1);
        expect(match?.sugarGrams).toBeCloseTo(9.5, 1);
        expect(match?.sodiumMilligrams).toBeCloseTo(820, 1);
        expect(match?.saturatedFatGrams).toBeCloseTo(3.5, 1);
        expect(match?.cholesterolMilligrams).toBeCloseTo(95, 1);
        expect(match?.potassiumMilligrams).toBeCloseTo(710, 1);
        expect(match?.caffeineMilligrams).toBeCloseTo(40, 1);
      } finally {
        await NitroHealth.deleteRecordsByTimeRange("nutrition", saveReadRange);
      }
    });

    it("omits absent nutrients on read-back instead of fabricating zeros", async () => {
      await requireVerifiedPermissions([
        { accessType: "write", dataType: "nutrition" },
        { accessType: "read", dataType: "nutrition" },
      ]);

      await NitroHealth.deleteRecordsByTimeRange("nutrition", saveReadRange);

      try {
        await NitroHealth.saveNutrition([
          { ...saveInterval, foodName: "Harness protein shake", proteinGrams: 30 },
        ]);

        const page = await NitroHealth.readNutrition(saveReadRange);
        assertConclusiveRead(page.samples);

        const match = page.samples.find((sample) => sample.foodName === "Harness protein shake");
        expect(match).toBeDefined();
        expect(match?.proteinGrams).toBeCloseTo(30, 1);
        expect(match?.energyKilocalories).toBeUndefined();
        expect(match?.sodiumMilligrams).toBeUndefined();
        expect(match?.caffeineMilligrams).toBeUndefined();
        expect(match?.mealType).toBeUndefined();
      } finally {
        await NitroHealth.deleteRecordsByTimeRange("nutrition", saveReadRange);
      }
    });
  });

  describe("blood glucose", () => {
    it("round-trips a saved reading in mmol/L when authorized", async () => {
      await requireVerifiedPermissions([
        { accessType: "write", dataType: "blood-glucose" },
        { accessType: "read", dataType: "blood-glucose" },
      ]);

      await NitroHealth.deleteRecordsByTimeRange("blood-glucose", saveReadRange);

      try {
        await NitroHealth.saveBloodGlucose([
          {
            date: saveInterval.startDate,
            millimolesPerLiter: 5.4,
            metadata: {
              android: {
                specimenSource: "capillary-blood",
                mealType: "breakfast",
                relationToMeal: "before-meal",
              },
              ios: { mealTime: "preprandial" },
            },
          },
        ]);

        const page = await NitroHealth.readBloodGlucose(saveReadRange);

        assertConclusiveRead(page.samples);

        // HealthKit stores glucose in its composed mole unit, so allow float round-tripping.
        const matches = page.samples.filter(
          (sample) => Math.abs(sample.millimolesPerLiter - 5.4) < 0.001,
        );

        expect(matches.length).toBe(1);
        expect(matches[0]?.identity.kind).toBe("record");

        if (Platform.OS === "android") {
          expect(matches[0]?.metadata).toEqual({
            android: {
              specimenSource: "capillary-blood",
              mealType: "breakfast",
              relationToMeal: "before-meal",
            },
          });
        } else {
          expect(matches[0]?.metadata).toEqual({ ios: { mealTime: "preprandial" } });
        }
      } finally {
        await NitroHealth.deleteRecordsByTimeRange("blood-glucose", saveReadRange);
      }
    });
  });

  describe("body temperature", () => {
    it("round-trips a saved reading in celsius when authorized", async () => {
      await requireVerifiedPermissions([
        { accessType: "write", dataType: "body-temperature" },
        { accessType: "read", dataType: "body-temperature" },
      ]);

      await NitroHealth.deleteRecordsByTimeRange("body-temperature", saveReadRange);

      try {
        await NitroHealth.saveBodyTemperature([
          {
            date: saveInterval.startDate,
            celsius: 36.6,
            metadata: {
              android: { measurementLocation: "mouth" },
              ios: { sensorLocation: "mouth" },
            },
          },
        ]);

        const page = await NitroHealth.readBodyTemperature(saveReadRange);

        assertConclusiveRead(page.samples);

        // HealthKit stores temperature canonically, so allow float round-tripping.
        const matches = page.samples.filter((sample) => Math.abs(sample.celsius - 36.6) < 0.001);

        expect(matches.length).toBe(1);
        expect(matches[0]?.identity.kind).toBe("record");

        if (Platform.OS === "android") {
          expect(matches[0]?.metadata).toEqual({
            android: { measurementLocation: "mouth" },
          });
        } else {
          expect(matches[0]?.metadata).toEqual({ ios: { sensorLocation: "mouth" } });
        }
      } finally {
        await NitroHealth.deleteRecordsByTimeRange("body-temperature", saveReadRange);
      }
    });
  });

  describe("respiratory rate", () => {
    it("round-trips a saved reading in breaths per minute when authorized", async () => {
      await requireVerifiedPermissions([
        { accessType: "write", dataType: "respiratory-rate" },
        { accessType: "read", dataType: "respiratory-rate" },
      ]);

      await NitroHealth.deleteRecordsByTimeRange("respiratory-rate", saveReadRange);

      try {
        await NitroHealth.saveRespiratoryRate([
          { date: saveInterval.startDate, breathsPerMinute: 16.5 },
        ]);

        const page = await NitroHealth.readRespiratoryRate(saveReadRange);

        assertConclusiveRead(page.samples);

        const matches = page.samples.filter(
          (sample) => Math.abs(sample.breathsPerMinute - 16.5) < 0.001,
        );

        expect(matches.length).toBeGreaterThanOrEqual(1);
        expect(matches[0]?.identity.kind).toBe("record");
      } finally {
        await NitroHealth.deleteRecordsByTimeRange("respiratory-rate", saveReadRange);
      }
    });
  });

  describe("VO2 max", () => {
    it("round-trips a saved reading in ml/kg/min when authorized", async () => {
      await requireVerifiedPermissions([
        { accessType: "write", dataType: "vo2-max" },
        { accessType: "read", dataType: "vo2-max" },
      ]);

      await NitroHealth.deleteRecordsByTimeRange("vo2-max", saveReadRange);

      try {
        await NitroHealth.saveVo2Max([
          {
            date: saveInterval.startDate,
            millilitersPerKilogramPerMinute: 42.5,
            metadata: {
              android: { measurementMethod: "multistage-fitness-test" },
              ios: { testType: "max-exercise" },
            },
          },
        ]);

        const page = await NitroHealth.readVo2Max(saveReadRange);
        assertConclusiveRead(page.samples);

        const matches = page.samples.filter(
          (sample) =>
            sample.date.getTime() === saveInterval.startDate.getTime() &&
            Math.abs(sample.millilitersPerKilogramPerMinute - 42.5) < 0.001,
        );

        expect(matches).toHaveLength(1);
        expect(matches[0]?.identity.kind).toBe("record");

        if (Platform.OS === "android") {
          expect(matches[0]?.metadata).toEqual({
            android: { measurementMethod: "multistage-fitness-test" },
          });
        } else {
          expect(matches[0]?.metadata).toEqual({ ios: { testType: "max-exercise" } });
        }
      } finally {
        await NitroHealth.deleteRecordsByTimeRange("vo2-max", saveReadRange);
      }
    });
  });

  describe("floors climbed", () => {
    const syncId = "nitro-health-harness-floors-round-trip";

    it("round-trips a saved floors interval when authorized", async () => {
      await requireVerifiedPermissions([
        { accessType: "write", dataType: "floors-climbed" },
        { accessType: "read", dataType: "floors-climbed" },
      ]);

      await NitroHealth.deleteRecordsByTimeRange("floors-climbed", saveReadRange);

      try {
        await NitroHealth.saveFloorsClimbed([
          { ...saveInterval, floors: 12.5, sync: { id: syncId, version: 1 } },
        ]);

        const page = await NitroHealth.readFloorsClimbed(saveReadRange);
        assertConclusiveRead(page.samples);

        const matches = page.samples.filter(
          (sample) =>
            Math.abs(sample.floors - 12.5) < 0.001 &&
            sample.startDate.getTime() === saveInterval.startDate.getTime() &&
            sample.endDate.getTime() === saveInterval.endDate.getTime(),
        );

        expect(matches).toHaveLength(1);
        expect(matches[0]?.identity.kind).toBe("record");
      } finally {
        await NitroHealth.deleteRecordsByTimeRange("floors-climbed", saveReadRange);
      }
    });
  });

  describe("body fat", () => {
    it("round-trips a saved reading in percent when authorized", async () => {
      await requireVerifiedPermissions([
        { accessType: "write", dataType: "body-fat" },
        { accessType: "read", dataType: "body-fat" },
      ]);

      await NitroHealth.deleteRecordsByTimeRange("body-fat", saveReadRange);

      try {
        await NitroHealth.saveBodyFat([{ date: saveInterval.startDate, percentage: 18.5 }]);

        const page = await NitroHealth.readBodyFat(saveReadRange);

        assertConclusiveRead(page.samples);

        // HealthKit stores body fat as a fraction (0-1); a matching 18.5 read back pins the
        // native *100 / /100 conversion pair.
        const matches = page.samples.filter((sample) => Math.abs(sample.percentage - 18.5) < 0.001);

        expect(matches.length).toBeGreaterThanOrEqual(1);
        expect(matches[0]?.identity.kind).toBe("record");
      } finally {
        await NitroHealth.deleteRecordsByTimeRange("body-fat", saveReadRange);
      }
    });
  });

  describe("lean body mass", () => {
    it("round-trips a saved reading in kilograms when authorized", async () => {
      await requireVerifiedPermissions([
        { accessType: "write", dataType: "lean-body-mass" },
        { accessType: "read", dataType: "lean-body-mass" },
      ]);

      await NitroHealth.deleteRecordsByTimeRange("lean-body-mass", saveReadRange);

      try {
        await NitroHealth.saveLeanBodyMass([{ date: saveInterval.startDate, kilograms: 55.4 }]);

        const page = await NitroHealth.readLeanBodyMass(saveReadRange);

        assertConclusiveRead(page.samples);

        const matches = page.samples.filter((sample) => Math.abs(sample.kilograms - 55.4) < 0.001);

        expect(matches.length).toBeGreaterThanOrEqual(1);
        expect(matches[0]?.identity.kind).toBe("record");
      } finally {
        await NitroHealth.deleteRecordsByTimeRange("lean-body-mass", saveReadRange);
      }
    });
  });

  describe("basal body temperature", () => {
    it("round-trips a saved reading in celsius when authorized", async () => {
      await requireVerifiedPermissions([
        { accessType: "write", dataType: "basal-body-temperature" },
        { accessType: "read", dataType: "basal-body-temperature" },
      ]);

      await NitroHealth.deleteRecordsByTimeRange("basal-body-temperature", saveReadRange);

      try {
        await NitroHealth.saveBasalBodyTemperature([
          {
            date: saveInterval.startDate,
            celsius: 36.4,
            metadata: {
              android: { measurementLocation: "ear" },
              ios: { sensorLocation: "ear" },
            },
          },
        ]);

        const page = await NitroHealth.readBasalBodyTemperature(saveReadRange);

        assertConclusiveRead(page.samples);

        const matches = page.samples.filter((sample) => Math.abs(sample.celsius - 36.4) < 0.001);

        expect(matches.length).toBe(1);
        expect(matches[0]?.identity.kind).toBe("record");

        if (Platform.OS === "android") {
          expect(matches[0]?.metadata).toEqual({ android: { measurementLocation: "ear" } });
        } else {
          expect(matches[0]?.metadata).toEqual({ ios: { sensorLocation: "ear" } });
        }
      } finally {
        await NitroHealth.deleteRecordsByTimeRange("basal-body-temperature", saveReadRange);
      }
    });
  });

  describe("height", () => {
    it("round-trips saved height through native code when authorized", async () => {
      await requireVerifiedPermissions([
        { accessType: "write", dataType: "height" },
        { accessType: "read", dataType: "height" },
      ]);

      await NitroHealth.deleteRecordsByTimeRange("height", saveReadRange);

      try {
        await NitroHealth.saveHeight([{ date: saveInterval.startDate, meters: 1.78 }]);

        const page = await NitroHealth.readHeight(saveReadRange);

        assertConclusiveRead(page.samples);

        expect(page.samples.some((sample) => sample.meters === 1.78)).toBe(true);
      } finally {
        await NitroHealth.deleteRecordsByTimeRange("height", saveReadRange);
      }
    });
  });
});
