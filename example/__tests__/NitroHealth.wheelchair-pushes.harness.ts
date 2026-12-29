import { afterEach, beforeEach, describe, expect, it } from "react-native-harness";
import { NitroHealth } from "react-native-nitro-health";
import type { WheelchairPushesSample } from "react-native-nitro-health";

import { isActivityAggregationVisible } from "./support/aggregationVisibility";
import { requireVerifiedPermissions } from "./support/harnessSupport";

// 2011 belongs to these tests: totals and reads must come from their own samples only.
const range = {
  startDate: new Date("2011-06-01T00:00:00.000Z"),
  endDate: new Date("2011-06-02T00:00:00.000Z"),
};

const morning = {
  startDate: new Date("2011-06-01T09:00:00.000Z"),
  endDate: new Date("2011-06-01T09:30:00.000Z"),
};

const evening = {
  startDate: new Date("2011-06-01T18:00:00.000Z"),
  endDate: new Date("2011-06-01T18:15:00.000Z"),
};

async function readOwn(): Promise<Array<WheelchairPushesSample>> {
  const { samples } = await NitroHealth.readWheelchairPushes({ ...range, origins: "own-app" });

  return samples;
}

describe("NitroHealth wheelchair pushes (native)", () => {
  beforeEach(async () => {
    await requireVerifiedPermissions([
      { accessType: "read", dataType: "wheelchair-pushes" },
      { accessType: "write", dataType: "wheelchair-pushes" },
      { accessType: "read", dataType: "steps" },
      { accessType: "write", dataType: "steps" },
    ]);
    await NitroHealth.deleteRecordsByTimeRange("wheelchair-pushes", range);
  });

  afterEach(async () => {
    await NitroHealth.deleteRecordsByTimeRange("wheelchair-pushes", range);
  });

  it("round-trips counts and adds them up per day", async () => {
    await NitroHealth.saveWheelchairPushes([
      { ...morning, count: 420, timeZone: "UTC" },
      { ...evening, count: 80, timeZone: "UTC" },
    ]);

    const samples = await readOwn();
    expect(samples.map(({ startDate, endDate, count }) => ({ startDate, endDate, count }))).toEqual(
      [
        { ...morning, count: 420 },
        { ...evening, count: 80 },
      ],
    );
    expect(samples[0]?.identity.kind).toBe("record");

    const buckets = await NitroHealth.readStatistics("wheelchair-pushes", {
      ...range,
      bucket: "day",
      metrics: ["sum"],
      timeZone: "UTC",
    });
    // Health Connect leaves out this app's pushes wherever it leaves out its steps.
    const expectedSums = (await isActivityAggregationVisible()) ? [500] : [];
    expect(buckets.map(({ sum }) => sum)).toEqual(expectedSums);
  });

  it("replaces a count saved again at a higher version, and deletes it by sync ID", async () => {
    const id = "nitro-health-harness-pushes";
    await NitroHealth.saveWheelchairPushes([{ ...morning, count: 100, sync: { id, version: 1 } }]);
    await NitroHealth.saveWheelchairPushes([{ ...morning, count: 150, sync: { id, version: 2 } }]);

    expect((await readOwn()).map(({ count }) => count)).toEqual([150]);

    await NitroHealth.deleteRecordsBySyncIds("wheelchair-pushes", [id]);
    expect(await readOwn()).toHaveLength(0);
  });

  it("reports a saved and then deleted count as changes", async () => {
    const token = await NitroHealth.createChangesToken("wheelchair-pushes");
    await NitroHealth.saveWheelchairPushes([{ ...morning, count: 210 }]);

    const saved = await NitroHealth.getChanges("wheelchair-pushes", token);

    if (saved.tokenExpired) {
      throw new Error("The changes token expired");
    }
    const [upsert] = saved.changes.filter((change) => change.type === "upsert");

    if (upsert === undefined) {
      throw new Error("Expected an upsert");
    }
    expect(upsert.samples[0]?.count).toBe(210);
    await NitroHealth.deleteRecordsByIds("wheelchair-pushes", [upsert.record]);

    const deleted = await NitroHealth.getChanges("wheelchair-pushes", saved.nextChangesToken);

    if (deleted.tokenExpired) {
      throw new Error("The changes token expired");
    }
    expect(deleted.changes).toContainEqual({ type: "delete", record: upsert.record });
  });
});
