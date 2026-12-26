import { Platform } from "react-native";
import { beforeEach, describe, expect, it } from "react-native-harness";
import { NitroHealth } from "react-native-nitro-health";
import type {
  HealthIdentityDeleteResult,
  HealthPermission,
  WritableHealthDataType,
} from "react-native-nitro-health";

import { requireVerifiedPermissions } from "./support/harnessSupport";

const interval = {
  startDate: new Date("2007-06-01T09:00:00.000Z"),
  endDate: new Date("2007-06-01T09:30:00.000Z"),
};

const range = {
  startDate: new Date("2007-06-01T00:00:00.000Z"),
  endDate: new Date("2007-06-02T00:00:00.000Z"),
};

const runId = Date.now().toString();
const firstId = `first-${runId}`;
const secondId = `second-${runId}`;
const unknownId = `unknown-${runId}`;

const dataTypes = [
  "steps",
  "hydration",
  "nutrition",
  "blood-pressure",
  "sleep",
] as const satisfies Array<WritableHealthDataType>;

const permissions = dataTypes.flatMap((dataType): Array<HealthPermission> => [
  { accessType: "write", dataType },
  { accessType: "read", dataType },
]);

function deleteResult(requestedCount: number, deletedCount: number): HealthIdentityDeleteResult {
  return {
    status: "completed",
    requestedCount,
    deletedCount:
      Platform.OS === "ios" ? { status: "known", value: deletedCount } : { status: "unverifiable" },
  };
}

async function savedStepCounts(): Promise<Array<number>> {
  const { samples } = await NitroHealth.readSteps(range);

  return samples.map((sample) => sample.count).sort((left, right) => left - right);
}

describe("NitroHealth deletes by sync ID (native)", () => {
  beforeEach(async () => {
    await requireVerifiedPermissions(permissions);

    for (const dataType of dataTypes) {
      await NitroHealth.deleteRecordsByTimeRange(dataType, range);
    }
  });

  describe("steps", () => {
    beforeEach(async () => {
      await NitroHealth.saveSteps([
        { ...interval, count: 101, sync: { id: firstId, version: 1 } },
        { ...interval, count: 202, sync: { id: secondId, version: 1 } },
      ]);
      expect(await savedStepCounts()).toEqual([101, 202]);
    });

    it("deletes only the record with that sync ID, not another one at the same time", async () => {
      const result = await NitroHealth.deleteRecordsBySyncIds("steps", [firstId]);

      expect(result).toEqual(deleteResult(1, 1));
      expect(await savedStepCounts()).toEqual([202]);
    });

    it("completes when no record ever had the sync ID", async () => {
      const result = await NitroHealth.deleteRecordsBySyncIds("steps", [unknownId]);

      expect(result).toEqual(deleteResult(1, 0));
      expect(await savedStepCounts()).toEqual([101, 202]);
    });

    it("completes when the record was already deleted", async () => {
      await NitroHealth.deleteRecordsBySyncIds("steps", [firstId]);
      const result = await NitroHealth.deleteRecordsBySyncIds("steps", [firstId]);

      expect(result).toEqual(deleteResult(1, 0));
      expect(await savedStepCounts()).toEqual([202]);
    });

    it("deletes the records that match when another ID matches nothing", async () => {
      const result = await NitroHealth.deleteRecordsBySyncIds("steps", [unknownId, firstId]);

      expect(result).toEqual(deleteResult(2, 1));
      expect(await savedStepCounts()).toEqual([202]);
    });

    it("deletes a record saved again with a higher version", async () => {
      await NitroHealth.saveSteps([{ ...interval, count: 303, sync: { id: firstId, version: 2 } }]);
      expect(await savedStepCounts()).toEqual([202, 303]);

      const result = await NitroHealth.deleteRecordsBySyncIds("steps", [firstId]);

      expect(result).toEqual(deleteResult(1, 1));
      expect(await savedStepCounts()).toEqual([202]);
    });

    it("lets the same sync ID and version be saved again after a delete", async () => {
      await NitroHealth.deleteRecordsBySyncIds("steps", [firstId]);
      await NitroHealth.saveSteps([{ ...interval, count: 101, sync: { id: firstId, version: 1 } }]);

      expect(await savedStepCounts()).toEqual([101, 202]);
    });

    it("leaves the same sync ID under another data type alone", async () => {
      await NitroHealth.saveHydration([
        { ...interval, milliliters: 250, sync: { id: firstId, version: 1 } },
      ]);

      await NitroHealth.deleteRecordsBySyncIds("steps", [firstId]);

      const { samples } = await NitroHealth.readHydration(range);
      expect(samples).toHaveLength(1);
    });
  });

  it("deletes a nutrition entry with all its nutrients", async () => {
    await NitroHealth.saveNutrition([
      {
        ...interval,
        proteinGrams: 42,
        energyKilocalories: 640,
        sync: { id: firstId, version: 1 },
      },
      { ...interval, sugarGrams: 9, sync: { id: secondId, version: 1 } },
    ]);
    await NitroHealth.saveNutrition([
      { ...interval, proteinGrams: 40, sync: { id: firstId, version: 2 } },
    ]);

    const result = await NitroHealth.deleteRecordsBySyncIds("nutrition", [firstId]);

    expect(result).toEqual(deleteResult(1, 1));
    const { samples } = await NitroHealth.readNutrition(range);
    expect(samples.map((sample) => sample.sugarGrams)).toEqual([9]);

    if (Platform.OS !== "ios") {
      return;
    }

    // HealthKit stores each nutrient as its own sample, and statistics also count the ones that no
    // longer belong to an entry.
    for (const dataType of ["nutrition-protein", "nutrition-energy-consumed"] as const) {
      await expect(
        NitroHealth.readStatistics(dataType, { ...range, bucket: "day", metrics: ["sum"] }),
      ).resolves.toEqual([]);
    }
  });

  it("deletes a blood pressure reading", async () => {
    await NitroHealth.saveBloodPressure([
      {
        date: interval.startDate,
        systolicMmHg: 121,
        diastolicMmHg: 79,
        sync: { id: firstId, version: 1 },
      },
    ]);

    const result = await NitroHealth.deleteRecordsBySyncIds("blood-pressure", [firstId]);

    expect(result).toEqual(deleteResult(1, 1));
    const { samples } = await NitroHealth.readBloodPressure(range);
    expect(samples).toHaveLength(0);
  });

  it("deletes a sleep session with all its stages", async () => {
    const middle = new Date("2007-06-01T09:15:00.000Z");
    await NitroHealth.saveSleepSessions([
      {
        ...interval,
        stages: [
          { startDate: interval.startDate, endDate: middle, stage: "asleep-core" },
          { startDate: middle, endDate: interval.endDate, stage: "asleep-deep" },
        ],
        sync: { id: firstId, version: 1 },
      },
    ]);
    expect((await NitroHealth.readSleepSamples(range)).samples).toHaveLength(3);

    const result = await NitroHealth.deleteRecordsBySyncIds("sleep", [firstId]);

    expect(result).toEqual(deleteResult(1, 1));
    expect((await NitroHealth.readSleepSamples(range)).samples).toHaveLength(0);
  });
});
