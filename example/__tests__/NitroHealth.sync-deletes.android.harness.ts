import { beforeEach, describe, expect, it } from "react-native-harness";
import { NitroHealth } from "react-native-nitro-health";
import { NitroModules } from "react-native-nitro-modules";

import type { NitroHealth as NitroHealthSpec } from "../../src/specs/nitro-health.nitro";
import { requireVerifiedPermissions } from "./support/harnessSupport";

// Health Connect's reference says that deleting an ID that doesn't exist fails. These tests call
// native code directly to see what happens for sync IDs, before the public method is designed (#163).
const nativeHealth = NitroModules.createHybridObject<NitroHealthSpec>("NitroHealth");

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

const completed = { deletedCountStatus: "unverifiable" };

async function savedCounts(): Promise<Array<number>> {
  const { samples } = await NitroHealth.readSteps(range);

  return samples.map((sample) => sample.count).sort((left, right) => left - right);
}

describe("Health Connect deletes by sync ID (native)", () => {
  beforeEach(async () => {
    await requireVerifiedPermissions([
      { accessType: "write", dataType: "steps" },
      { accessType: "read", dataType: "steps" },
    ]);
    await NitroHealth.deleteRecordsByTimeRange("steps", range);
    await NitroHealth.saveSteps([
      { ...interval, count: 101, sync: { id: firstId, version: 1 } },
      { ...interval, count: 202, sync: { id: secondId, version: 1 } },
    ]);
    expect(await savedCounts()).toEqual([101, 202]);
  });

  it("deletes only the record with that sync ID, not another one at the same time", async () => {
    await expect(nativeHealth.deleteRecordsBySyncIds("steps", [firstId])).resolves.toMatchObject(
      completed,
    );

    expect(await savedCounts()).toEqual([202]);
  });

  it("completes when no record ever had the sync ID", async () => {
    await expect(nativeHealth.deleteRecordsBySyncIds("steps", [unknownId])).resolves.toMatchObject(
      completed,
    );

    expect(await savedCounts()).toEqual([101, 202]);
  });

  it("completes when the record was already deleted", async () => {
    await nativeHealth.deleteRecordsBySyncIds("steps", [firstId]);

    await expect(nativeHealth.deleteRecordsBySyncIds("steps", [firstId])).resolves.toMatchObject(
      completed,
    );

    expect(await savedCounts()).toEqual([202]);
  });

  it("deletes the records that match when another ID in the call matches nothing", async () => {
    await expect(
      nativeHealth.deleteRecordsBySyncIds("steps", [unknownId, firstId]),
    ).resolves.toMatchObject(completed);

    expect(await savedCounts()).toEqual([202]);
  });
});
