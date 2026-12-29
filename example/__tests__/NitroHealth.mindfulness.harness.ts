import { Platform } from "react-native";
import { afterEach, beforeEach, describe, expect, it } from "react-native-harness";
import { NitroHealth } from "react-native-nitro-health";
import type { MindfulnessSample } from "react-native-nitro-health";

import { requireVerifiedPermissions } from "./support/harnessSupport";

// 2009 belongs to these tests: totals and reads must come from their own sessions only.
const range = {
  startDate: new Date("2009-06-01T00:00:00.000Z"),
  endDate: new Date("2009-06-02T00:00:00.000Z"),
};

const morning = {
  startDate: new Date("2009-06-01T07:00:00.000Z"),
  endDate: new Date("2009-06-01T07:10:00.000Z"),
  timeZone: "UTC",
};

const evening = {
  startDate: new Date("2009-06-01T20:00:00.000Z"),
  endDate: new Date("2009-06-01T20:20:00.000Z"),
  timeZone: "UTC",
};

const android = { title: "Morning", notes: "Felt calm", sessionType: "breathing" } as const;

async function readOnlySession(): Promise<MindfulnessSample> {
  const { samples } = await NitroHealth.readMindfulness({ ...range, origins: "own-app" });
  expect(samples).toHaveLength(1);

  const [session] = samples;

  if (session === undefined) {
    throw new Error("Expected one mindfulness session");
  }

  return session;
}

async function dailyDurations(): Promise<Array<number>> {
  const buckets = await NitroHealth.readStatistics("mindfulness", {
    ...range,
    bucket: "day",
    metrics: ["duration"],
    timeZone: "UTC",
  });

  return buckets.map((bucket) => bucket.duration);
}

describe("NitroHealth mindfulness (native)", () => {
  beforeEach(async () => {
    await requireVerifiedPermissions([
      { accessType: "read", dataType: "mindfulness" },
      { accessType: "write", dataType: "mindfulness" },
    ]);
    await NitroHealth.deleteRecordsByTimeRange("mindfulness", range);
  });

  afterEach(async () => {
    await NitroHealth.deleteRecordsByTimeRange("mindfulness", range);
  });

  it("round-trips a session, with its title, notes and type on Android", async () => {
    await NitroHealth.saveMindfulness([{ ...morning, metadata: { android } }]);

    const session = await readOnlySession();

    expect(session.identity.kind).toBe("record");
    expect(session.startDate).toEqual(morning.startDate);
    expect(session.endDate).toEqual(morning.endDate);
    expect(session.metadata).toEqual(Platform.OS === "android" ? { android } : undefined);
  });

  it("reads a session saved without metadata, with an unknown type on Android", async () => {
    await NitroHealth.saveMindfulness([morning]);

    expect((await readOnlySession()).metadata).toEqual(
      Platform.OS === "android" ? { android: { sessionType: "unknown" } } : undefined,
    );
  });

  it("replaces a session saved again at a higher version, and deletes it by sync ID", async () => {
    const sync = { id: "nitro-health-harness-mindfulness" };
    await NitroHealth.saveMindfulness([{ ...morning, sync: { ...sync, version: 1 } }]);
    await NitroHealth.saveMindfulness([{ ...evening, sync: { ...sync, version: 2 } }]);

    expect((await readOnlySession()).startDate).toEqual(evening.startDate);

    await NitroHealth.deleteRecordsBySyncIds("mindfulness", [sync.id]);

    const { samples } = await NitroHealth.readMindfulness(range);
    expect(samples).toHaveLength(0);
  });

  it("reports a saved and then deleted session as changes", async () => {
    const token = await NitroHealth.createChangesToken("mindfulness");
    await NitroHealth.saveMindfulness([morning]);

    const saved = await NitroHealth.getChanges("mindfulness", token);

    if (saved.tokenExpired) {
      throw new Error("The changes token expired");
    }
    const [upsert] = saved.changes.filter((change) => change.type === "upsert");
    expect(upsert?.samples[0]?.startDate).toEqual(morning.startDate);

    if (upsert === undefined) {
      throw new Error("Expected an upsert");
    }
    await NitroHealth.deleteRecordsByIds("mindfulness", [upsert.record]);

    const deleted = await NitroHealth.getChanges("mindfulness", saved.nextChangesToken);

    if (deleted.tokenExpired) {
      throw new Error("The changes token expired");
    }
    expect(deleted.changes).toContainEqual({ type: "delete", record: upsert.record });
  });

  it("adds up the time of a day's sessions", async () => {
    await NitroHealth.saveMindfulness([morning, evening]);

    expect(await dailyDurations()).toEqual([30 * 60]);
  });

  it("counts time covered by two sessions once", async () => {
    await NitroHealth.saveMindfulness([
      evening,
      {
        startDate: new Date("2009-06-01T20:10:00.000Z"),
        endDate: new Date("2009-06-01T20:30:00.000Z"),
        timeZone: "UTC",
      },
    ]);

    expect(await dailyDurations()).toEqual([30 * 60]);
  });

  it("counts only the part of a session that is inside the range", async () => {
    await NitroHealth.saveMindfulness([evening]);

    const buckets = await NitroHealth.readStatistics("mindfulness", {
      startDate: new Date("2009-06-01T20:15:00.000Z"),
      endDate: range.endDate,
      bucket: "hour",
      metrics: ["duration"],
    });

    expect(buckets.map((bucket) => bucket.duration)).toEqual([5 * 60]);
  });

  // Health Connect uses the clock where a session was recorded, and HealthKit the instant.
  it("counts a session from another time zone toward the platform's day", async () => {
    // 08:00 on June 2 in Tokyo is still 19:00 on June 1 in New York.
    await NitroHealth.saveMindfulness([
      {
        startDate: new Date("2009-06-01T23:00:00.000Z"),
        endDate: new Date("2009-06-01T23:10:00.000Z"),
        timeZone: "Asia/Tokyo",
      },
    ]);

    const buckets = await NitroHealth.readStatistics("mindfulness", {
      startDate: new Date("2009-06-01T04:00:00.000Z"),
      endDate: new Date("2009-06-03T04:00:00.000Z"),
      bucket: "day",
      metrics: ["duration"],
      timeZone: "America/New_York",
    });

    expect(buckets.map(({ startDate, duration }) => ({ startDate, duration }))).toEqual([
      {
        startDate: new Date(
          Platform.OS === "android" ? "2009-06-02T04:00:00.000Z" : "2009-06-01T04:00:00.000Z",
        ),
        duration: 10 * 60,
      },
    ]);
  });

  it("leaves out a day without sessions", async () => {
    expect(await dailyDurations()).toEqual([]);
  });
});
