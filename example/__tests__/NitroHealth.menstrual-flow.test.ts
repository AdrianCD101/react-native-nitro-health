import { mockNitroHealth, nativeRecordMetadata } from "./support/mockNitroHealth";

jest.mock("react-native-nitro-modules", () => ({
  NitroModules: {
    createHybridObject: jest.fn(() => mockNitroHealth),
  },
}));

import { NitroHealth } from "react-native-nitro-health";

const startDate = new Date("2026-01-01T00:00:00.000Z");
const endDate = new Date("2026-01-05T00:00:00.000Z");
const date = new Date("2026-01-01T09:00:00.000Z");
const metadata = { ios: { isCycleStart: true } };

describe("NitroHealth menstrual flow contract", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("reads a whole period as a range, with its cycle start on iOS", async () => {
    mockNitroHealth.readMenstrualFlow.mockResolvedValue({
      samples: [
        {
          ...nativeRecordMetadata("flow-1"),
          startTimeMs: startDate.getTime(),
          endTimeMs: endDate.getTime(),
          flow: "none",
          iosIsCycleStart: false,
        },
      ],
      nextCursor: "flow-cursor",
    });

    await expect(NitroHealth.readMenstrualFlow({ startDate, endDate })).resolves.toEqual({
      samples: [
        {
          identity: { kind: "record", id: "flow-1" },
          origin: { identifier: "com.example.health" },
          recordingMethod: "unknown",
          startDate,
          endDate,
          flow: "none",
          metadata: { ios: { isCycleStart: false } },
        },
      ],
      nextCursor: "flow-cursor",
    });
  });

  it("reads one instant without metadata on Android", async () => {
    mockNitroHealth.readMenstrualFlow.mockResolvedValue({
      samples: [
        {
          ...nativeRecordMetadata("flow-2"),
          startTimeMs: date.getTime(),
          endTimeMs: date.getTime(),
          flow: "unspecified",
        },
      ],
    });

    const { samples } = await NitroHealth.readMenstrualFlow({ startDate, endDate });

    expect(samples[0]).toMatchObject({ startDate: date, endDate: date, flow: "unspecified" });
    expect(samples[0]).not.toHaveProperty("metadata");
  });

  it.each(["unspecified", "light", "medium", "heavy"] as const)("saves %s flow", async (flow) => {
    await NitroHealth.saveMenstrualFlow([
      { date, flow, metadata, sync: { id: "flow-2026-01-01", version: 1 } },
    ]);

    expect(mockNitroHealth.saveMenstrualFlow).toHaveBeenCalledWith([
      {
        timeMs: date.getTime(),
        flow,
        iosIsCycleStart: true,
        writeMetadata: { provenance: {}, sync: { id: "flow-2026-01-01", version: 1 } },
      },
    ]);
  });

  it("rejects flow that Health Connect can't store", async () => {
    await expect(
      // @ts-expect-error deliberately read-only level
      NitroHealth.saveMenstrualFlow([{ date, flow: "none", metadata }]),
    ).rejects.toMatchObject({
      code: "invalid-argument",
      message: "samples[0]: flow must be one of: unspecified, light, medium, heavy",
    });
    expect(mockNitroHealth.saveMenstrualFlow).not.toHaveBeenCalled();
  });

  it("requires an answer for the cycle start on both platforms", async () => {
    await expect(
      // @ts-expect-error deliberately missing metadata
      NitroHealth.saveMenstrualFlow([{ date, flow: "light" }]),
    ).rejects.toThrow("samples[0]: metadata must be an object");
    await expect(
      // @ts-expect-error deliberately missing iOS block
      NitroHealth.saveMenstrualFlow([{ date, flow: "light", metadata: {} }]),
    ).rejects.toThrow("samples[0]: metadata.ios must be an object");
    await expect(
      // @ts-expect-error deliberately missing cycle start
      NitroHealth.saveMenstrualFlow([{ date, flow: "light", metadata: { ios: {} } }]),
    ).rejects.toThrow("samples[0]: metadata.ios.isCycleStart must be true or false");
    expect(mockNitroHealth.saveMenstrualFlow).not.toHaveBeenCalled();
  });

  it("rejects an empty save and an invalid date", async () => {
    await expect(NitroHealth.saveMenstrualFlow([])).rejects.toMatchObject({
      code: "invalid-argument",
    });
    await expect(
      NitroHealth.saveMenstrualFlow([{ date: new Date(Number.NaN), flow: "light", metadata }]),
    ).rejects.toThrow("samples[0]: a valid date is required");
  });
});
