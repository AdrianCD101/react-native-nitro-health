import { Platform } from "react-native";
import { afterEach, beforeEach, describe, expect, it } from "react-native-harness";
import { NitroHealth } from "react-native-nitro-health";
import type { CyclingCadenceSample } from "react-native-nitro-health";

import { requireVerifiedPermissions } from "./support/harnessSupport";

// 2010 belongs to these tests: averages and reads must come from their own readings only.
const range = {
  startDate: new Date("2010-06-01T00:00:00.000Z"),
  endDate: new Date("2010-06-02T00:00:00.000Z"),
};

const first = new Date("2010-06-01T07:00:00.000Z");
const second = new Date("2010-06-01T07:01:00.000Z");

async function readOwn(): Promise<Array<CyclingCadenceSample>> {
  const { samples } = await NitroHealth.readCyclingCadence({ ...range, origins: "own-app" });

  return samples;
}

describe("NitroHealth cycling cadence (native)", () => {
  beforeEach(async () => {
    await requireVerifiedPermissions([
      { accessType: "read", dataType: "cycling-cadence" },
      { accessType: "write", dataType: "cycling-cadence" },
    ]);
    await NitroHealth.deleteRecordsByTimeRange("cycling-cadence", range);
  });

  afterEach(async () => {
    await NitroHealth.deleteRecordsByTimeRange("cycling-cadence", range);
  });

  it("round-trips fractional readings in time order", async () => {
    await NitroHealth.saveCyclingCadence([
      { date: second, revolutionsPerMinute: 92 },
      { date: first, revolutionsPerMinute: 84.5 },
    ]);

    const samples = await readOwn();

    expect(samples.map(({ date }) => date)).toEqual([first, second]);
    expect(samples[0]?.revolutionsPerMinute).toBeCloseTo(84.5, 3);
    expect(samples[1]?.revolutionsPerMinute).toBeCloseTo(92, 3);
    expect(samples[0]?.identity.kind).toBe(Platform.OS === "android" ? "record-child" : "record");
  });

  it("replaces a reading saved again at a higher version, and deletes it by sync ID", async () => {
    const id = "nitro-health-harness-cadence";
    await NitroHealth.saveCyclingCadence([
      { date: first, revolutionsPerMinute: 80, sync: { id, version: 1 } },
    ]);
    await NitroHealth.saveCyclingCadence([
      { date: first, revolutionsPerMinute: 95, sync: { id, version: 2 } },
    ]);

    const samples = await readOwn();
    expect(samples).toHaveLength(1);
    expect(samples[0]?.revolutionsPerMinute).toBeCloseTo(95, 3);

    await NitroHealth.deleteRecordsBySyncIds("cycling-cadence", [id]);
    expect(await readOwn()).toHaveLength(0);
  });

  it("reports a saved and then deleted reading as changes", async () => {
    const token = await NitroHealth.createChangesToken("cycling-cadence");
    await NitroHealth.saveCyclingCadence([{ date: first, revolutionsPerMinute: 88 }]);

    const saved = await NitroHealth.getChanges("cycling-cadence", token);

    if (saved.tokenExpired) {
      throw new Error("The changes token expired");
    }
    const [upsert] = saved.changes.filter((change) => change.type === "upsert");

    if (upsert === undefined) {
      throw new Error("Expected an upsert");
    }
    expect(upsert.samples[0]?.revolutionsPerMinute).toBeCloseTo(88, 3);
    await NitroHealth.deleteRecordsByIds("cycling-cadence", [upsert.record]);

    const deleted = await NitroHealth.getChanges("cycling-cadence", saved.nextChangesToken);

    if (deleted.tokenExpired) {
      throw new Error("The changes token expired");
    }
    expect(deleted.changes).toContainEqual({ type: "delete", record: upsert.record });
  });

  it("computes the average, minimum and maximum of a day", async () => {
    await NitroHealth.saveCyclingCadence([
      { date: first, revolutionsPerMinute: 80 },
      { date: second, revolutionsPerMinute: 100 },
    ]);

    const buckets = await NitroHealth.readStatistics("cycling-cadence", {
      ...range,
      bucket: "day",
      metrics: ["avg", "min", "max"],
      timeZone: "UTC",
    });

    expect(buckets).toHaveLength(1);
    expect(buckets[0]?.min).toBeCloseTo(80, 3);
    expect(buckets[0]?.max).toBeCloseTo(100, 3);
    expect(buckets[0]?.avg).toBeCloseTo(90, 3);
  });
});
