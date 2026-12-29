import { mockNitroHealth, nativeRecordMetadata } from "./support/mockNitroHealth";

jest.mock("react-native-nitro-modules", () => ({
  NitroModules: {
    createHybridObject: jest.fn(() => mockNitroHealth),
  },
}));

import { NitroHealth } from "react-native-nitro-health";

const startDate = new Date("2026-01-01T09:00:00.000Z");
const endDate = new Date("2026-01-01T09:30:00.000Z");
const nativeInterval = { startTimeMs: startDate.getTime(), endTimeMs: endDate.getTime() };

describe("NitroHealth wheelchair pushes contract", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("reads and saves a count for an interval", async () => {
    mockNitroHealth.readWheelchairPushes.mockResolvedValue({
      samples: [{ ...nativeRecordMetadata("pushes-1"), ...nativeInterval, count: 420 }],
    });

    const { samples } = await NitroHealth.readWheelchairPushes({ startDate, endDate });
    await NitroHealth.saveWheelchairPushes([{ startDate, endDate, count: 420 }]);

    expect(samples).toEqual([expect.objectContaining({ startDate, endDate, count: 420 })]);
    expect(mockNitroHealth.saveWheelchairPushes).toHaveBeenCalledWith([
      expect.objectContaining({ ...nativeInterval, count: 420 }),
    ]);
  });

  it.each([0, 1.5, 1_000_001])("rejects a count of %d", async (count) => {
    await expect(
      NitroHealth.saveWheelchairPushes([{ startDate, endDate, count }]),
    ).rejects.toMatchObject({ code: "invalid-argument" });
    expect(mockNitroHealth.saveWheelchairPushes).not.toHaveBeenCalled();
  });
});
