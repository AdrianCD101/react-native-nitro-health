import { mockNitroHealth, nativeRecordChildMetadata } from "./support/mockNitroHealth";

jest.mock("react-native-nitro-modules", () => ({
  NitroModules: {
    createHybridObject: jest.fn(() => mockNitroHealth),
  },
}));

import { NitroHealth } from "react-native-nitro-health";

const date = new Date("2026-01-01T07:00:00.000Z");
const endDate = new Date("2026-01-02T00:00:00.000Z");

describe("NitroHealth cycling cadence contract", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("reads each reading of a series as a record child", async () => {
    mockNitroHealth.readCyclingCadence.mockResolvedValue({
      samples: [
        {
          ...nativeRecordChildMetadata("ride-1#0", "ride-1"),
          timeMs: date.getTime(),
          revolutionsPerMinute: 85.5,
        },
      ],
    });

    const { samples } = await NitroHealth.readCyclingCadence({ startDate: date, endDate });

    expect(samples).toEqual([
      expect.objectContaining({
        identity: {
          kind: "record-child",
          id: "ride-1#0",
          record: { kind: "record", id: "ride-1" },
        },
        date,
        revolutionsPerMinute: 85.5,
      }),
    ]);
  });

  it("saves fractional readings unchanged", async () => {
    await NitroHealth.saveCyclingCadence([{ date, revolutionsPerMinute: 85.5 }]);

    expect(mockNitroHealth.saveCyclingCadence).toHaveBeenCalledWith([
      expect.objectContaining({ timeMs: date.getTime(), revolutionsPerMinute: 85.5 }),
    ]);
  });

  it.each([-1, 10_001, Number.NaN])("rejects %d rpm", async (revolutionsPerMinute) => {
    await expect(
      NitroHealth.saveCyclingCadence([{ date, revolutionsPerMinute }]),
    ).rejects.toMatchObject({ code: "invalid-argument" });
    expect(mockNitroHealth.saveCyclingCadence).not.toHaveBeenCalled();
  });
});
