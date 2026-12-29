import { describe, expect, it } from "react-native-harness";
import { NitroHealth } from "react-native-nitro-health";
import type { HealthMetricValue, HealthSample, StepSample } from "react-native-nitro-health";

import {
  emptyRange,
  requireVerifiedPermissions,
  assertConclusiveRead,
  saveReadRange,
} from "./support/harnessSupport";

function assertSampleIdentityAndOrigin(sample: HealthSample): void {
  expect(["record", "record-child"]).toContain(sample.identity.kind);
  expect(typeof sample.identity.id).toBe("string");
  expect(sample.identity.id.length).toBeGreaterThan(0);

  if (sample.identity.kind === "record-child") {
    expect(sample.identity.record.kind).toBe("record");
    expect(typeof sample.identity.record.id).toBe("string");
    expect(sample.identity.record.id.length).toBeGreaterThan(0);
  }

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
    expect(
      sample.device.type !== undefined ||
        sample.device.manufacturer !== undefined ||
        sample.device.model !== undefined,
    ).toBe(true);
  }
}

function assertMetric(metric: HealthMetricValue): void {
  expect(["available", "not-reported", "unsupported"]).toContain(metric.status);

  if (metric.status === "available") {
    expect(typeof metric.value).toBe("number");
    expect(Number.isFinite(metric.value)).toBe(true);
  }
}

describe("NitroHealth reads (native)", () => {
  it("reads steps through native code", async () => {
    const page = await NitroHealth.readSteps(emptyRange);
    expect(Array.isArray(page.samples)).toBe(true);
    expect(["string", "undefined"]).toContain(typeof page.nextCursor);
    for (const sample of page.samples) {
      assertSampleIdentityAndOrigin(sample);
    }
  });

  it("reads distance with identity, source identifier, and semantic scope", async () => {
    const page = await NitroHealth.readDistance(emptyRange);

    expect(Array.isArray(page.samples)).toBe(true);

    for (const sample of page.samples) {
      assertSampleIdentityAndOrigin(sample);
      expect(typeof sample.distanceMeters).toBe("number");
      expect(["walking-running", "activity-unspecified"]).toContain(sample.scope);
    }
  });

  it("rejects invalid activity quantity ranges before crossing the native boundary", async () => {
    const invalidRange = {
      startDate: new Date("2026-01-02T00:00:00.000Z"),
      endDate: new Date("2026-01-01T00:00:00.000Z"),
    };

    await expect(NitroHealth.readDistance(invalidRange)).rejects.toThrow(
      "startDate must be before endDate",
    );
    await expect(NitroHealth.readActiveEnergyBurned(invalidRange)).rejects.toThrow(
      "startDate must be before endDate",
    );
  });

  it("reads active energy, heart rate, and body mass with identity and origin", async () => {
    const energy = await NitroHealth.readActiveEnergyBurned(emptyRange);

    for (const sample of energy.samples) {
      assertSampleIdentityAndOrigin(sample);
      expect(typeof sample.kilocalories).toBe("number");
    }

    const heartRate = await NitroHealth.readHeartRate(emptyRange);

    for (const sample of heartRate.samples) {
      assertSampleIdentityAndOrigin(sample);
      expect(typeof sample.bpm).toBe("number");
    }

    const bodyMass = await NitroHealth.readBodyMass(emptyRange);

    for (const sample of bodyMass.samples) {
      assertSampleIdentityAndOrigin(sample);
      expect(sample.date).toBeInstanceOf(Date);
      expect(typeof sample.kilograms).toBe("number");
    }
  });

  it("reads hydration intervals in milliliters with identity and origin", async () => {
    const page = await NitroHealth.readHydration(emptyRange);

    for (const sample of page.samples) {
      assertSampleIdentityAndOrigin(sample);
      expect(sample.identity.kind).toBe("record");
      expect(sample.milliliters).toBeGreaterThanOrEqual(0);
      expect(sample.endDate.getTime()).toBeGreaterThan(sample.startDate.getTime());
    }
  });

  it("returns tagged stage-less sleep envelopes and explicit sleep stages", async () => {
    const page = await NitroHealth.readSleepSamples(emptyRange);

    expect(Array.isArray(page.samples)).toBe(true);

    for (const sample of page.samples) {
      assertSampleIdentityAndOrigin(sample);
      expect(sample.startDate).toBeInstanceOf(Date);
      expect(sample.endDate).toBeInstanceOf(Date);

      if (sample.kind === "session-envelope") {
        expect(["reported", "not-reported"]).toContain(sample.stageData);
        expect("stage" in sample).toBe(false);
      } else {
        expect(typeof sample.stage).toBe("string");

        if (sample.identity.kind === "record-child") {
          expect(sample.identity.record.id.length).toBeGreaterThan(0);
        }
      }
    }
  });

  it("reads semantic workout activity, durations, metadata, and totals", async () => {
    const page = await NitroHealth.readWorkouts(emptyRange);

    expect(Array.isArray(page.samples)).toBe(true);

    for (const workout of page.samples) {
      assertSampleIdentityAndOrigin(workout);
      expect(workout.startDate).toBeInstanceOf(Date);
      expect(workout.endDate).toBeInstanceOf(Date);
      expect(typeof workout.elapsedDurationSeconds).toBe("number");
      expect(workout.elapsedDurationSeconds).toBeGreaterThanOrEqual(0);
      assertMetric(workout.activeDurationSeconds);

      if (workout.activity.status === "known") {
        expect(typeof workout.activity.type).toBe("string");
        expect(["portable", "read-only"]).toContain(workout.activity.portability);
        expect(["exact", "broadened"]).toContain(workout.activity.mapping);
      } else {
        expect(workout.activity).toEqual({ status: "unknown" });
      }

      expect(["string", "undefined"]).toContain(typeof workout.displayName);
      assertMetric(workout.totalDistanceMeters);
      assertMetric(workout.totalActiveEnergyBurnedKilocalories);
    }
  });

  it("reads resting heart rate, HRV, oxygen saturation, and height with origins", async () => {
    const restingHeartRate = await NitroHealth.readRestingHeartRate(emptyRange);

    for (const sample of restingHeartRate.samples) {
      assertSampleIdentityAndOrigin(sample);
      expect(typeof sample.bpm).toBe("number");
    }

    const heartRateVariability = await NitroHealth.readHeartRateVariability(emptyRange);

    for (const sample of heartRateVariability.samples) {
      assertSampleIdentityAndOrigin(sample);
      expect(typeof sample.milliseconds).toBe("number");
      expect(["sdnn", "rmssd"]).toContain(sample.method);
    }

    const oxygenSaturation = await NitroHealth.readOxygenSaturation(emptyRange);

    for (const sample of oxygenSaturation.samples) {
      assertSampleIdentityAndOrigin(sample);
      expect(sample.percentage).toBeGreaterThanOrEqual(0);
      expect(sample.percentage).toBeLessThanOrEqual(100);
    }

    const height = await NitroHealth.readHeight(emptyRange);

    for (const sample of height.samples) {
      assertSampleIdentityAndOrigin(sample);
      expect(typeof sample.meters).toBe("number");
    }
  });

  it("reads blood pressure as one sample carrying both values under a record identity", async () => {
    const page = await NitroHealth.readBloodPressure(emptyRange);

    for (const sample of page.samples) {
      assertSampleIdentityAndOrigin(sample);
      expect(sample.identity.kind).toBe("record");
      expect(sample.systolicMmHg).toBeGreaterThanOrEqual(20);
      expect(sample.systolicMmHg).toBeLessThanOrEqual(200);
      expect(sample.diastolicMmHg).toBeGreaterThanOrEqual(10);
      expect(sample.diastolicMmHg).toBeLessThanOrEqual(180);
    }
  });

  it("reads nutrition entries as one sample per eating event under a record identity", async () => {
    const page = await NitroHealth.readNutrition(emptyRange);

    for (const sample of page.samples) {
      assertSampleIdentityAndOrigin(sample);
      expect(sample.identity.kind).toBe("record");
      expect(sample.endDate.getTime()).toBeGreaterThanOrEqual(sample.startDate.getTime());

      for (const value of [
        sample.energyKilocalories,
        sample.proteinGrams,
        sample.totalCarbohydrateGrams,
        sample.totalFatGrams,
        sample.dietaryFiberGrams,
        sample.sugarGrams,
        sample.sodiumMilligrams,
        sample.saturatedFatGrams,
        sample.cholesterolMilligrams,
        sample.potassiumMilligrams,
        sample.caffeineMilligrams,
      ]) {
        if (value !== undefined) {
          expect(value).toBeGreaterThanOrEqual(0);
        }
      }
    }
  });

  it("reads blood glucose readings under a record identity with plausible mmol/L values", async () => {
    const page = await NitroHealth.readBloodGlucose(emptyRange);

    for (const sample of page.samples) {
      assertSampleIdentityAndOrigin(sample);
      expect(sample.identity.kind).toBe("record");
      expect(sample.millimolesPerLiter).toBeGreaterThanOrEqual(0.5);
      expect(sample.millimolesPerLiter).toBeLessThanOrEqual(50);
    }
  });

  it("reads body temperature readings under a record identity with plausible celsius values", async () => {
    const page = await NitroHealth.readBodyTemperature(emptyRange);

    for (const sample of page.samples) {
      assertSampleIdentityAndOrigin(sample);
      expect(sample.identity.kind).toBe("record");
      expect(sample.celsius).toBeGreaterThanOrEqual(20);
      expect(sample.celsius).toBeLessThanOrEqual(45);
    }
  });

  it("reads respiratory rate readings under a record identity with plausible values", async () => {
    const page = await NitroHealth.readRespiratoryRate(emptyRange);

    for (const sample of page.samples) {
      assertSampleIdentityAndOrigin(sample);
      expect(sample.identity.kind).toBe("record");
      expect(sample.breathsPerMinute).toBeGreaterThanOrEqual(0);
      expect(sample.breathsPerMinute).toBeLessThanOrEqual(120);
    }
  });

  it("reads VO2 max readings under a record identity with plausible values", async () => {
    const page = await NitroHealth.readVo2Max(emptyRange);

    for (const sample of page.samples) {
      assertSampleIdentityAndOrigin(sample);
      expect(sample.identity.kind).toBe("record");
      expect(sample.millilitersPerKilogramPerMinute).toBeGreaterThanOrEqual(0);
      expect(sample.millilitersPerKilogramPerMinute).toBeLessThanOrEqual(100);
    }
  });

  it("reads floors climbed intervals under a record identity with plausible values", async () => {
    const page = await NitroHealth.readFloorsClimbed(emptyRange);

    for (const sample of page.samples) {
      assertSampleIdentityAndOrigin(sample);
      expect(sample.identity.kind).toBe("record");
      expect(sample.floors).toBeGreaterThanOrEqual(0);
      expect(sample.endDate.getTime()).toBeGreaterThan(sample.startDate.getTime());
    }
  });

  it("reads body fat readings under a record identity with plausible percentages", async () => {
    const page = await NitroHealth.readBodyFat(emptyRange);

    for (const sample of page.samples) {
      assertSampleIdentityAndOrigin(sample);
      expect(sample.identity.kind).toBe("record");
      expect(sample.percentage).toBeGreaterThanOrEqual(0);
      expect(sample.percentage).toBeLessThanOrEqual(100);
    }
  });

  it("reads lean body mass readings under a record identity with plausible kilograms", async () => {
    const page = await NitroHealth.readLeanBodyMass(emptyRange);

    for (const sample of page.samples) {
      assertSampleIdentityAndOrigin(sample);
      expect(sample.identity.kind).toBe("record");
      expect(sample.kilograms).toBeGreaterThan(0);
      expect(sample.kilograms).toBeLessThanOrEqual(1000);
    }
  });

  it("reads basal body temperature readings under a record identity with plausible celsius values", async () => {
    const page = await NitroHealth.readBasalBodyTemperature(emptyRange);

    for (const sample of page.samples) {
      assertSampleIdentityAndOrigin(sample);
      expect(sample.identity.kind).toBe("record");
      expect(sample.celsius).toBeGreaterThanOrEqual(20);
      expect(sample.celsius).toBeLessThanOrEqual(45);
    }
  });

  describe("pagination", () => {
    const pagingIntervals = [10, 11, 12, 13, 14].map((hour) => ({
      startDate: new Date(`2001-06-01T${hour}:00:00.000Z`),
      endDate: new Date(`2001-06-01T${hour}:30:00.000Z`),
    }));

    it("walks step pages to exhaustion without duplicating or dropping identities", async () => {
      await requireVerifiedPermissions([
        { accessType: "write", dataType: "steps" },
        { accessType: "read", dataType: "steps" },
      ]);

      await NitroHealth.saveSteps(
        pagingIntervals.map((interval, index) => ({ ...interval, count: 100 + index })),
      );

      const fullPage = await NitroHealth.readSteps({ ...saveReadRange, limit: 1000 });
      assertConclusiveRead(fullPage.samples);

      expect(fullPage.nextCursor).toBeUndefined();
      expect(fullPage.samples.length).toBeGreaterThanOrEqual(pagingIntervals.length);

      const collected: Array<StepSample> = [];
      let cursor: string | undefined;
      let pages = 0;
      const maxPages = Math.ceil(fullPage.samples.length / 2) + 3;

      do {
        const page = await NitroHealth.readSteps({ ...saveReadRange, limit: 2, cursor });
        collected.push(...page.samples);
        cursor = page.nextCursor;
        pages += 1;

        if (cursor !== undefined) {
          expect(page.samples.length).toBe(2);
        }
      } while (cursor !== undefined && pages < maxPages);

      expect(cursor).toBeUndefined();
      expect(collected.length).toBe(fullPage.samples.length);
      expect(new Set(collected.map((sample) => sample.identity.id)).size).toBe(collected.length);
    });

    it("rejects a garbage cursor with a descriptive error", async () => {
      const query = { ...saveReadRange, cursor: "not-a-real-cursor" };

      await expect(NitroHealth.readSteps(query)).rejects.toMatchObject({
        name: "HealthError",
        code: "invalid-cursor",
      });
      // Matches the whole message, so a leftover code tag or native stack trace fails the test.
      await expect(NitroHealth.readSteps(query)).rejects.toThrow(/^Invalid cursor[^\n]*$/);
    });
  });
});
