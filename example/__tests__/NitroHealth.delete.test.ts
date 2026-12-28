import { mockNitroHealth } from "./support/mockNitroHealth";

jest.mock("react-native-nitro-modules", () => ({
  NitroModules: {
    createHybridObject: jest.fn(() => mockNitroHealth),
  },
}));

import { NitroHealth } from "react-native-nitro-health";

describe("NitroHealth delete contract", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("deletes independently deletable records and reports a known count", async () => {
    const records = [
      { kind: "record" as const, id: "record-1" },
      { kind: "record" as const, id: "record-2" },
    ];

    mockNitroHealth.deleteRecordsByIds.mockResolvedValue({
      deletedCountStatus: "known",
      deletedCount: 2,
    });

    await expect(NitroHealth.deleteRecordsByIds("steps", records)).resolves.toEqual({
      status: "completed",
      requestedCount: 2,
      deletedCount: { status: "known", value: 2 },
    });
    expect(mockNitroHealth.deleteRecordsByIds).toHaveBeenCalledWith("steps", [
      "record-1",
      "record-2",
    ]);
  });

  it("preserves an unverifiable identity deletion count", async () => {
    mockNitroHealth.deleteRecordsByIds.mockResolvedValue({
      deletedCountStatus: "unverifiable",
    });

    await expect(
      NitroHealth.deleteRecordsByIds("heart-rate", [{ kind: "record", id: "heart-record" }]),
    ).resolves.toEqual({
      status: "completed",
      requestedCount: 1,
      deletedCount: { status: "unverifiable" },
    });
  });

  it("deletes the app's own records by time range with typed count visibility", async () => {
    const startDate = new Date("2026-01-01T09:00:00.000Z");
    const endDate = new Date("2026-01-01T09:30:00.000Z");
    mockNitroHealth.deleteRecordsByTimeRange.mockResolvedValue({
      deletedCountStatus: "known",
      deletedCount: 3,
    });

    await expect(
      NitroHealth.deleteRecordsByTimeRange("heart-rate", { startDate, endDate }),
    ).resolves.toEqual({
      status: "completed",
      deletedCount: { status: "known", value: 3 },
    });
    expect(mockNitroHealth.deleteRecordsByTimeRange).toHaveBeenCalledWith("heartRate", {
      startTimeMs: startDate.getTime(),
      endTimeMs: endDate.getTime(),
    });
  });

  it("deletes by sync ID and completes when nothing matches", async () => {
    mockNitroHealth.deleteRecordsBySyncIds
      .mockResolvedValueOnce({ deletedCountStatus: "known", deletedCount: 1 })
      .mockResolvedValueOnce({ deletedCountStatus: "known", deletedCount: 0 })
      .mockResolvedValueOnce({ deletedCountStatus: "unverifiable" });

    await expect(
      NitroHealth.deleteRecordsBySyncIds("nutrition", ["meal-42", "meal-43"]),
    ).resolves.toEqual({
      status: "completed",
      requestedCount: 2,
      deletedCount: { status: "known", value: 1 },
    });
    await expect(NitroHealth.deleteRecordsBySyncIds("nutrition", ["meal-42"])).resolves.toEqual({
      status: "completed",
      requestedCount: 1,
      deletedCount: { status: "known", value: 0 },
    });
    await expect(NitroHealth.deleteRecordsBySyncIds("nutrition", ["meal-42"])).resolves.toEqual({
      status: "completed",
      requestedCount: 1,
      deletedCount: { status: "unverifiable" },
    });
    expect(mockNitroHealth.deleteRecordsBySyncIds).toHaveBeenNthCalledWith(1, "nutrition", [
      "meal-42",
      "meal-43",
    ]);
  });

  it("rejects missing, blank, and duplicate sync IDs before crossing native", async () => {
    await expect(NitroHealth.deleteRecordsBySyncIds("steps", [])).rejects.toMatchObject({
      code: "invalid-argument",
      message: "At least one sync ID is required",
    });
    await expect(
      NitroHealth.deleteRecordsBySyncIds("steps", ["walk-1", "  "]),
    ).rejects.toMatchObject({
      code: "invalid-argument",
      message: "syncIds[1]: a non-empty string is required",
    });
    // @ts-expect-error This test exercises runtime validation for untyped JavaScript callers.
    await expect(NitroHealth.deleteRecordsBySyncIds("steps", [42])).rejects.toMatchObject({
      code: "invalid-argument",
      message: "syncIds[0]: a non-empty string is required",
    });
    await expect(
      NitroHealth.deleteRecordsBySyncIds("steps", ["walk-1", "walk-1"]),
    ).rejects.toMatchObject({
      code: "invalid-argument",
      message: "syncIds[1]: duplicate sync ID 'walk-1'",
    });
    await expect(
      // @ts-expect-error This test exercises runtime validation for untyped JavaScript callers.
      NitroHealth.deleteRecordsBySyncIds("heart-rate-variability", ["reading-1"]),
    ).rejects.toMatchObject({ code: "unsupported" });

    expect(mockNitroHealth.deleteRecordsBySyncIds).not.toHaveBeenCalled();
  });

  it("rejects child, invalid, and duplicate identities before crossing native", async () => {
    await expect(
      NitroHealth.deleteRecordsByIds("heart-rate", [
        {
          // @ts-expect-error This test exercises runtime validation for untyped JavaScript callers.
          kind: "record-child",
          id: "heart-record#0",
          record: { kind: "record", id: "heart-record" },
        },
      ]),
    ).rejects.toThrow("records[0]: an independently deletable record identity is required");
    await expect(
      NitroHealth.deleteRecordsByIds("steps", [{ kind: "record", id: "  " }]),
    ).rejects.toThrow("records[0]: an independently deletable record identity is required");
    // @ts-expect-error This test exercises runtime validation for untyped JavaScript callers.
    await expect(NitroHealth.deleteRecordsByIds("steps", [null])).rejects.toThrow(
      "records[0]: an independently deletable record identity is required",
    );
    await expect(
      NitroHealth.deleteRecordsByIds("steps", [
        { kind: "record", id: "record-1" },
        { kind: "record", id: "record-1" },
      ]),
    ).rejects.toThrow("records[1]: duplicate record identity 'record-1'");

    expect(mockNitroHealth.deleteRecordsByIds).not.toHaveBeenCalled();
  });

  it("rejects an empty identity list and invalid time ranges before crossing native", async () => {
    const endDate = new Date("2026-01-01T09:30:00.000Z");

    await expect(NitroHealth.deleteRecordsByIds("steps", [])).rejects.toThrow(
      "At least one record identity is required",
    );
    await expect(
      NitroHealth.deleteRecordsByTimeRange("steps", {
        startDate: new Date(Number.NaN),
        endDate,
      }),
    ).rejects.toThrow("A valid startDate is required");
    await expect(
      NitroHealth.deleteRecordsByTimeRange("steps", { startDate: endDate, endDate }),
    ).rejects.toThrow("startDate must be before endDate");

    expect(mockNitroHealth.deleteRecordsByIds).not.toHaveBeenCalled();
    expect(mockNitroHealth.deleteRecordsByTimeRange).not.toHaveBeenCalled();
  });

  it("rejects read-only and unknown data types before crossing native", async () => {
    const range = {
      startDate: new Date("2026-01-01T09:00:00.000Z"),
      endDate: new Date("2026-01-01T09:30:00.000Z"),
    };

    await expect(
      // @ts-expect-error This test exercises runtime validation for untyped JavaScript callers.
      NitroHealth.deleteRecordsByIds("heart-rate-variability", [
        { kind: "record", id: "record-1" },
      ]),
    ).rejects.toThrow(`'heart-rate-variability' is not a writable health data type`);
    await expect(
      // @ts-expect-error This test exercises runtime validation for untyped JavaScript callers.
      NitroHealth.deleteRecordsByTimeRange("heart-rate-variability", range),
    ).rejects.toThrow(`'heart-rate-variability' is not a writable health data type`);
    // @ts-expect-error This test exercises runtime validation for untyped JavaScript callers.
    await expect(NitroHealth.deleteRecordsByTimeRange("not-a-data-type", range)).rejects.toThrow(
      `'not-a-data-type' is not a writable health data type`,
    );

    expect(mockNitroHealth.deleteRecordsByIds).not.toHaveBeenCalled();
    expect(mockNitroHealth.deleteRecordsByTimeRange).not.toHaveBeenCalled();
  });

  it("rejects malformed native deletion results", async () => {
    mockNitroHealth.deleteRecordsByIds.mockResolvedValue({
      deletedCountStatus: "known",
      deletedCount: -1,
    });

    await expect(
      NitroHealth.deleteRecordsByIds("steps", [{ kind: "record", id: "record-1" }]),
    ).rejects.toThrow("Native deletion result has an invalid deleted count");

    mockNitroHealth.deleteRecordsByTimeRange.mockResolvedValue({
      deletedCountStatus: "unverifiable",
      deletedCount: 1,
    });
    await expect(
      NitroHealth.deleteRecordsByTimeRange("steps", {
        startDate: new Date("2026-01-01T00:00:00.000Z"),
        endDate: new Date("2026-01-02T00:00:00.000Z"),
      }),
    ).rejects.toThrow("Unverifiable native deletion result contains a deleted count");

    mockNitroHealth.deleteRecordsByIds.mockResolvedValue({
      deletedCountStatus: "known",
      deletedCount: 0,
    });
    await expect(
      NitroHealth.deleteRecordsByIds("steps", [{ kind: "record", id: "missing-record" }]),
    ).rejects.toThrow("No health records saved by this app matched the supplied identities");
  });

  it("propagates native delete rejections", async () => {
    mockNitroHealth.deleteRecordsByIds.mockRejectedValue(
      new Error("Missing permission to write steps"),
    );

    await expect(
      NitroHealth.deleteRecordsByIds("steps", [{ kind: "record", id: "record-1" }]),
    ).rejects.toThrow("Missing permission to write steps");
  });
});
