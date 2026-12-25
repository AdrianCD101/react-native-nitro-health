import { mockNitroHealth } from "./support/mockNitroHealth";

jest.mock("react-native-nitro-modules", () => ({
  NitroModules: {
    createHybridObject: jest.fn(() => mockNitroHealth),
  },
}));

import { NitroHealth } from "react-native-nitro-health";
import type { HealthRecordChange } from "react-native-nitro-health";

const startDate = new Date("2026-03-08T12:00:00.000Z");
const endDate = new Date("2026-03-08T13:00:00.000Z");

const sampleBase = (id: string) => ({
  identity: { kind: "record" as const, id },
  origin: { identifier: "com.example.health" },
  recordingMethod: "unknown" as const,
});

const stepsUpsert: HealthRecordChange<"steps"> = {
  type: "upsert",
  record: { kind: "record", id: "steps-1" },
  samples: [{ ...sampleBase("steps-1"), startDate, endDate, count: 10 }],
};

const heightUpsert: HealthRecordChange<"height"> = {
  type: "upsert",
  record: { kind: "record", id: "height-1" },
  samples: [{ ...sampleBase("height-1"), date: startDate, meters: 1.8 }],
};

const deletion: HealthRecordChange<"steps"> = {
  type: "delete",
  record: { kind: "record", id: "steps-2" },
};

describe("NitroHealth changed days", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockNitroHealth.getDays.mockResolvedValue({ days: [], timeZone: "America/New_York" });
  });

  it("returns the native days as query ranges", async () => {
    mockNitroHealth.getDays.mockResolvedValueOnce({
      days: [
        {
          date: "2026-03-08",
          startTimeMs: Date.parse("2026-03-08T05:00:00.000Z"),
          endTimeMs: Date.parse("2026-03-09T04:00:00.000Z"),
        },
      ],
      timeZone: "America/New_York",
    });

    await expect(
      NitroHealth.getChangedDays([stepsUpsert], { timeZone: "America/New_York" }),
    ).resolves.toEqual({
      days: [
        {
          date: "2026-03-08",
          startDate: new Date("2026-03-08T05:00:00.000Z"),
          endDate: new Date("2026-03-09T04:00:00.000Z"),
        },
      ],
      hasUndatedChanges: false,
      timeZone: "America/New_York",
    });
  });

  it("sends intervals and instants of several data types as ranges", async () => {
    await NitroHealth.getChangedDays([stepsUpsert, heightUpsert, deletion]);

    expect(mockNitroHealth.getDays).toHaveBeenCalledWith(
      [
        { startTimeMs: startDate.getTime(), endTimeMs: endDate.getTime() },
        { startTimeMs: startDate.getTime(), endTimeMs: startDate.getTime() },
      ],
      undefined,
    );
  });

  it("sends the UTC offset a sample was recorded at", async () => {
    await NitroHealth.getChangedDays([
      {
        ...stepsUpsert,
        samples: [
          { ...sampleBase("steps-1"), startDate, endDate, count: 10, zoneOffset: "+09:00" },
        ],
      },
    ]);

    expect(mockNitroHealth.getDays).toHaveBeenCalledWith(
      [
        {
          startTimeMs: startDate.getTime(),
          endTimeMs: endDate.getTime(),
          zoneOffset: "+09:00",
        },
      ],
      undefined,
    );
  });

  it.each<{ change: string; changes: Array<HealthRecordChange<"steps">>; expected: boolean }>([
    { change: "no change", changes: [], expected: false },
    { change: "an upsert with samples", changes: [stepsUpsert], expected: false },
    { change: "a deletion", changes: [stepsUpsert, deletion], expected: true },
    {
      change: "an upsert without samples",
      changes: [{ ...stepsUpsert, samples: [] }],
      expected: true,
    },
  ])("reports hasUndatedChanges $expected for $change", async ({ changes, expected }) => {
    await expect(NitroHealth.getChangedDays(changes)).resolves.toMatchObject({
      hasUndatedChanges: expected,
    });
  });

  it("rejects invalid input before crossing the native boundary", async () => {
    const storedChange: HealthRecordChange<"steps"> = {
      ...stepsUpsert,
      samples: [{ ...sampleBase("steps-1"), startDate, endDate: new Date(Number.NaN), count: 10 }],
    };

    await expect(NitroHealth.getChangedDays([storedChange])).rejects.toMatchObject({
      code: "invalid-argument",
      message: "changes[0].samples[0]: a valid endDate is required",
    });
    await expect(
      NitroHealth.getChangedDays([stepsUpsert], { timeZone: " " }),
    ).rejects.toMatchObject({ code: "invalid-argument" });
    expect(mockNitroHealth.getDays).not.toHaveBeenCalled();
  });
});
