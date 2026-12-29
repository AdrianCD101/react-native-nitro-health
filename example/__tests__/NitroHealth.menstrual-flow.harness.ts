import { Platform } from "react-native";
import { afterEach, beforeEach, describe, expect, it } from "react-native-harness";
import { NitroHealth } from "react-native-nitro-health";
import type { MenstrualFlowSample } from "react-native-nitro-health";

import { requireVerifiedPermissions } from "./support/harnessSupport";

// 2012 belongs to these tests: reads must return their own samples only.
const range = {
  startDate: new Date("2012-06-01T00:00:00.000Z"),
  endDate: new Date("2012-06-03T00:00:00.000Z"),
};

const firstDay = {
  date: new Date("2012-06-01T09:00:00.000Z"),
  flow: "medium",
  metadata: { ios: { isCycleStart: true } },
} as const;

const secondDay = {
  date: new Date("2012-06-02T09:00:00.000Z"),
  flow: "light",
  metadata: { ios: { isCycleStart: false } },
} as const;

async function readFlow(): Promise<Array<MenstrualFlowSample>> {
  const { samples } = await NitroHealth.readMenstrualFlow({ ...range, origins: "own-app" });

  return samples;
}

describe("NitroHealth menstrual flow (native)", () => {
  beforeEach(async () => {
    await requireVerifiedPermissions([
      { accessType: "read", dataType: "menstrual-flow" },
      { accessType: "write", dataType: "menstrual-flow" },
    ]);
    await NitroHealth.deleteRecordsByTimeRange("menstrual-flow", range);
  });

  afterEach(async () => {
    await NitroHealth.deleteRecordsByTimeRange("menstrual-flow", range);
  });

  it("round-trips flow at one instant, with the cycle start on iOS", async () => {
    await NitroHealth.saveMenstrualFlow([firstDay, secondDay]);

    const samples = await readFlow();

    expect(
      samples.map(({ startDate, endDate, flow, metadata }) => ({
        startDate,
        endDate,
        flow,
        metadata,
      })),
    ).toEqual(
      [firstDay, secondDay].map(({ date, flow, metadata }) => ({
        startDate: date,
        endDate: date,
        flow,
        metadata: Platform.OS === "ios" ? metadata : undefined,
      })),
    );
    expect(samples.every((sample) => sample.identity.kind === "record")).toBe(true);
  });

  it("keeps every level that can be written", async () => {
    const levels = ["unspecified", "light", "medium", "heavy"] as const;
    await NitroHealth.saveMenstrualFlow(
      levels.map((flow, index) => ({
        ...secondDay,
        date: new Date(secondDay.date.getTime() + index * 60_000),
        flow,
      })),
    );

    expect((await readFlow()).map((sample) => sample.flow)).toEqual([...levels]);
  });

  it("replaces flow saved again at a higher version, and deletes it by sync ID", async () => {
    const id = "nitro-health-harness-menstrual-flow";
    await NitroHealth.saveMenstrualFlow([{ ...firstDay, sync: { id, version: 1 } }]);
    await NitroHealth.saveMenstrualFlow([{ ...firstDay, flow: "heavy", sync: { id, version: 2 } }]);

    expect((await readFlow()).map((sample) => sample.flow)).toEqual(["heavy"]);

    await NitroHealth.deleteRecordsBySyncIds("menstrual-flow", [id]);

    expect(await readFlow()).toHaveLength(0);
  });

  it("reports saved and then deleted flow as changes", async () => {
    const token = await NitroHealth.createChangesToken("menstrual-flow");
    await NitroHealth.saveMenstrualFlow([firstDay]);

    const saved = await NitroHealth.getChanges("menstrual-flow", token);

    if (saved.tokenExpired) {
      throw new Error("The changes token expired");
    }
    const [upsert] = saved.changes.filter((change) => change.type === "upsert");

    if (upsert === undefined) {
      throw new Error("Expected an upsert");
    }
    expect(upsert.samples[0]?.flow).toBe(firstDay.flow);

    const { days } = await NitroHealth.getChangedDays([upsert], { timeZone: "UTC" });
    expect(days.map((day) => day.date)).toEqual(["2012-06-01"]);

    await NitroHealth.deleteRecordsByIds("menstrual-flow", [upsert.record]);

    const deleted = await NitroHealth.getChanges("menstrual-flow", saved.nextChangesToken);

    if (deleted.tokenExpired) {
      throw new Error("The changes token expired");
    }
    expect(deleted.changes).toContainEqual({ type: "delete", record: upsert.record });
  });
});
