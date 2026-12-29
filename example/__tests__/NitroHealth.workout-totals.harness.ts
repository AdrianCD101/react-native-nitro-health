import { Platform } from "react-native";
import { beforeEach, describe, expect, it } from "react-native-harness";
import { NitroHealth } from "react-native-nitro-health";
import type { HealthPermission, WorkoutSample } from "react-native-nitro-health";

import { requireVerifiedPermissions } from "./support/harnessSupport";

const interval = {
  startDate: new Date("2008-06-01T10:00:00.000Z"),
  endDate: new Date("2008-06-01T10:45:00.000Z"),
};

const range = {
  startDate: new Date("2008-06-01T00:00:00.000Z"),
  endDate: new Date("2008-06-02T00:00:00.000Z"),
};

const dataTypes = ["workout", "distance", "active-energy-burned"] as const;

const permissions = dataTypes.flatMap((dataType): Array<HealthPermission> => [
  { accessType: "write", dataType },
  { accessType: "read", dataType },
]);

const syncId = `run-${Date.now()}`;

const run = {
  ...interval,
  activityType: "running" as const,
  totalDistanceMeters: 5000,
  totalActiveEnergyBurnedKilocalories: 380,
};

async function readOnlyWorkout(): Promise<WorkoutSample> {
  const { samples } = await NitroHealth.readWorkouts({ ...range, origins: "own-app" });
  expect(samples).toHaveLength(1);

  const [workout] = samples;

  if (workout === undefined) {
    throw new Error("Expected one workout");
  }

  return workout;
}

async function savedDistances(): Promise<Array<number>> {
  const { samples } = await NitroHealth.readDistance({ ...range, origins: "own-app" });

  return samples.map((sample) => Math.round(sample.distanceMeters)).sort((a, b) => a - b);
}

async function savedEnergies(): Promise<Array<number>> {
  const { samples } = await NitroHealth.readActiveEnergyBurned({ ...range, origins: "own-app" });

  return samples.map((sample) => Math.round(sample.kilocalories)).sort((a, b) => a - b);
}

function expectTotal(metric: WorkoutSample["totalDistanceMeters"], value: number): void {
  if (metric.status !== "available") {
    throw new Error(`Expected a total of ${value}, got ${metric.status}`);
  }

  expect(Math.round(metric.value)).toBe(value);
}

async function expectOnlySeparateDistanceLeft(): Promise<void> {
  const { samples } = await NitroHealth.readWorkouts({ ...range, origins: "own-app" });
  expect(samples).toHaveLength(0);
  expect(await savedDistances()).toEqual([700]);
  expect(await savedEnergies()).toEqual([]);
}

describe("NitroHealth workout totals (native)", () => {
  beforeEach(async () => {
    await requireVerifiedPermissions(permissions);

    for (const dataType of dataTypes) {
      await NitroHealth.deleteRecordsByTimeRange(dataType, range);
    }
  });

  it("reads a run back with its distance and active energy", async () => {
    await NitroHealth.saveWorkout(run);

    const workout = await readOnlyWorkout();
    expectTotal(workout.totalDistanceMeters, 5000);
    expectTotal(workout.totalActiveEnergyBurnedKilocalories, 380);
    expect(await savedDistances()).toEqual([5000]);
    expect(await savedEnergies()).toEqual([380]);
  });

  it("reads a ride back with its distance", async () => {
    await NitroHealth.saveWorkout({
      ...interval,
      activityType: "cycling",
      totalDistanceMeters: 20_000,
    });

    expectTotal((await readOnlyWorkout()).totalDistanceMeters, 20_000);

    if (Platform.OS === "ios") {
      expect(await savedDistances()).toEqual([]);
    }
  });

  it("reports totals that were never saved as not reported", async () => {
    await NitroHealth.saveWorkout({ ...interval, activityType: "running" });

    const workout = await readOnlyWorkout();
    expect(workout.totalDistanceMeters).toEqual({ status: "not-reported" });
    expect(workout.totalActiveEnergyBurnedKilocalories).toEqual({ status: "not-reported" });
  });

  it("stores the distance of a swim on Android and rejects it on iOS", async () => {
    const swim = { ...interval, activityType: "swimming" as const, totalDistanceMeters: 1500 };

    if (Platform.OS === "ios") {
      await expect(NitroHealth.saveWorkout(swim)).rejects.toMatchObject({ code: "unsupported" });
      const { samples } = await NitroHealth.readWorkouts({ ...range, origins: "own-app" });
      expect(samples).toHaveLength(0);

      return;
    }

    await NitroHealth.saveWorkout(swim);
    expectTotal((await readOnlyWorkout()).totalDistanceMeters, 1500);
  });

  it("keeps one set of totals when the same version is saved again", async () => {
    const synced = { ...run, sync: { id: syncId, version: 1 } };
    await NitroHealth.saveWorkout(synced);
    await NitroHealth.saveWorkout(synced);

    expectTotal((await readOnlyWorkout()).totalDistanceMeters, 5000);
    expect(await savedDistances()).toEqual([5000]);
    expect(await savedEnergies()).toEqual([380]);
  });

  it("replaces and drops totals with a higher version", async () => {
    await NitroHealth.saveWorkout({ ...run, sync: { id: syncId, version: 1 } });
    await NitroHealth.saveWorkout({
      ...interval,
      activityType: "running",
      totalDistanceMeters: 4000,
      sync: { id: syncId, version: 2 },
    });

    const workout = await readOnlyWorkout();
    expectTotal(workout.totalDistanceMeters, 4000);
    expect(workout.totalActiveEnergyBurnedKilocalories).toEqual({ status: "not-reported" });
    expect(await savedDistances()).toEqual([4000]);
    expect(await savedEnergies()).toEqual([]);
  });

  it("keeps the newer totals when an older version is saved again", async () => {
    await NitroHealth.saveWorkout({ ...run, sync: { id: syncId, version: 2 } });
    await NitroHealth.saveWorkout({
      ...interval,
      activityType: "running",
      sync: { id: syncId, version: 1 },
    });

    expectTotal((await readOnlyWorkout()).totalDistanceMeters, 5000);
    expect(await savedDistances()).toEqual([5000]);
    expect(await savedEnergies()).toEqual([380]);
  });

  it("does not bring back a dropped total when an older version is saved again", async () => {
    const first = { ...run, sync: { id: syncId, version: 1 } };
    await NitroHealth.saveWorkout(first);
    await NitroHealth.saveWorkout({
      ...interval,
      activityType: "running",
      totalDistanceMeters: 4000,
      sync: { id: syncId, version: 2 },
    });
    await NitroHealth.saveWorkout(first);

    const workout = await readOnlyWorkout();
    expectTotal(workout.totalDistanceMeters, 4000);
    expect(workout.totalActiveEnergyBurnedKilocalories).toEqual({ status: "not-reported" });
    expect(await savedDistances()).toEqual([4000]);
    expect(await savedEnergies()).toEqual([]);
  });

  describe("deletes", () => {
    beforeEach(async () => {
      await NitroHealth.saveWorkout({ ...run, sync: { id: syncId, version: 1 } });
      await NitroHealth.saveDistance([
        { ...interval, scope: "walking-running", distanceMeters: 700 },
      ]);
      expect(await savedDistances()).toEqual([700, 5000]);
    });

    it("removes the totals with the workout by identity", async () => {
      const { identity } = await readOnlyWorkout();

      if (identity.kind !== "record") {
        throw new Error("Expected a workout record");
      }

      await NitroHealth.deleteRecordsByIds("workout", [identity]);
      await expectOnlySeparateDistanceLeft();
    });

    it("removes the totals with the workout by sync ID", async () => {
      await NitroHealth.deleteRecordsBySyncIds("workout", [syncId]);
      await expectOnlySeparateDistanceLeft();
    });

    it("removes the totals with the workout by time range", async () => {
      await NitroHealth.deleteRecordsByTimeRange("workout", range);
      await expectOnlySeparateDistanceLeft();
    });
  });

  it("removes the totals of a workout saved without a sync ID", async () => {
    await NitroHealth.saveWorkout(run);
    await NitroHealth.deleteRecordsByTimeRange("workout", range);

    expect(await savedDistances()).toEqual([]);
    expect(await savedEnergies()).toEqual([]);
  });

  it("includes the totals in changes", async () => {
    const token = await NitroHealth.createChangesToken("workout");
    await NitroHealth.saveWorkout(run);

    const result = await NitroHealth.getChanges("workout", token);

    if (result.tokenExpired) {
      throw new Error("Expected a usable changes token");
    }

    const totals = result.changes.flatMap((change) =>
      change.type === "upsert"
        ? change.samples
            .filter((sample) => sample.startDate.getTime() === interval.startDate.getTime())
            .map((sample) => sample.totalDistanceMeters)
        : [],
    );
    expect(totals).toHaveLength(1);
    expect(totals[0]?.status).toBe("available");
  });
});
