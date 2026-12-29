import { mockNitroHealth } from "./support/mockNitroHealth";

jest.mock("react-native-nitro-modules", () => ({
  NitroModules: {
    createHybridObject: jest.fn(() => mockNitroHealth),
  },
}));

import { Platform } from "react-native";
import { HealthError, NitroHealth, NitroHealthIOS } from "react-native-nitro-health";
import type { IOSHealthPermission } from "react-native-nitro-health";

const week = {
  startDate: new Date("2026-12-21T00:00:00.000Z"),
  endDate: new Date("2026-12-28T00:00:00.000Z"),
};

describe("NitroHealthIOS.readActivitySummaries", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("returns each day's rings with the goals the user has set", async () => {
    mockNitroHealth.readActivitySummaries.mockResolvedValue([
      {
        date: "2026-12-26",
        moveMode: "activeEnergy",
        moveValue: 412.5,
        moveGoal: 500,
        exerciseMinutes: 32,
        exerciseGoalMinutes: 30,
        standHours: 9,
        standGoalHours: 12,
      },
      {
        date: "2026-12-27",
        moveMode: "moveTime",
        moveValue: 45,
        moveGoal: 60,
        exerciseMinutes: 10,
        standHours: 4,
      },
    ]);

    await expect(NitroHealthIOS.readActivitySummaries(week)).resolves.toStrictEqual([
      {
        date: "2026-12-26",
        move: { mode: "active-energy", kilocalories: 412.5, goalKilocalories: 500 },
        exercise: { minutes: 32, goalMinutes: 30 },
        stand: { hours: 9, goalHours: 12 },
      },
      {
        date: "2026-12-27",
        move: { mode: "move-time", minutes: 45, goalMinutes: 60 },
        exercise: { minutes: 10 },
        stand: { hours: 4 },
      },
    ]);
    expect(mockNitroHealth.readActivitySummaries).toHaveBeenCalledWith({
      startTimeMs: week.startDate.getTime(),
      endTimeMs: week.endDate.getTime(),
    });
  });

  it("rejects a range that ends before it starts", async () => {
    await expect(
      NitroHealthIOS.readActivitySummaries({ startDate: week.endDate, endDate: week.startDate }),
    ).rejects.toMatchObject({ code: "invalid-argument" });
    expect(mockNitroHealth.readActivitySummaries).not.toHaveBeenCalled();
  });

  it("reports a native failure as a HealthError", async () => {
    mockNitroHealth.readActivitySummaries.mockRejectedValue(
      new Error("[NitroHealth:permission-required] Request authorization first."),
    );

    const failure = NitroHealthIOS.readActivitySummaries(week);

    await expect(failure).rejects.toBeInstanceOf(HealthError);
    await expect(failure).rejects.toMatchObject({ code: "permission-required" });
  });
});

describe("NitroHealthIOS.requestAuthorization", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("asks for activity summaries and other permissions in one request", async () => {
    const permissions: Array<IOSHealthPermission> = [
      { accessType: "write", dataType: "body-mass" },
      { accessType: "read", dataType: "activity-summary" },
    ];
    mockNitroHealth.requestAuthorization.mockResolvedValue({
      status: "completed",
      availability: { status: "available" },
      statuses: [
        { permission: { accessType: "write", dataType: "bodyMass" }, status: "granted" },
        { permission: { accessType: "read", dataType: "activitySummary" }, status: "unverifiable" },
      ],
    });

    await expect(NitroHealthIOS.requestAuthorization(permissions)).resolves.toEqual({
      status: "completed",
      statuses: [
        { permission: permissions[0], status: "granted" },
        { permission: permissions[1], status: "unverifiable" },
      ],
    });
    expect(mockNitroHealth.requestAuthorization).toHaveBeenCalledTimes(1);
    expect(mockNitroHealth.requestAuthorization).toHaveBeenCalledWith([
      { accessType: "write", dataType: "bodyMass" },
      { accessType: "read", dataType: "activitySummary" },
    ]);
  });

  it("rejects an empty request", async () => {
    await expect(NitroHealthIOS.requestAuthorization([])).rejects.toMatchObject({
      code: "invalid-argument",
    });
    expect(mockNitroHealth.requestAuthorization).not.toHaveBeenCalled();
  });

  it("rejects write access to activity summaries", async () => {
    await expect(
      NitroHealthIOS.requestAuthorization([
        // @ts-expect-error This test exercises runtime validation for untyped JavaScript callers.
        { accessType: "write", dataType: "activity-summary" },
      ]),
    ).rejects.toMatchObject({
      code: "unsupported",
      message: "permissions[0]: activity-summary is read-only",
    });
    expect(mockNitroHealth.requestAuthorization).not.toHaveBeenCalled();
  });

  it("names the position of an invalid permission", async () => {
    await expect(
      NitroHealthIOS.requestAuthorization([
        { accessType: "read", dataType: "activity-summary" },
        // @ts-expect-error This test exercises runtime validation for untyped JavaScript callers.
        { accessType: "read", dataType: "rings" },
      ]),
    ).rejects.toMatchObject({
      code: "invalid-argument",
      message: "permissions[1]: a supported read or write permission is required",
    });
    expect(mockNitroHealth.requestAuthorization).not.toHaveBeenCalled();
  });

  it("asks for write access to the distance of rides", async () => {
    const permission: IOSHealthPermission = { accessType: "write", dataType: "cycling-distance" };
    mockNitroHealth.requestAuthorization.mockResolvedValue({
      status: "completed",
      availability: { status: "available" },
      statuses: [
        { permission: { accessType: "write", dataType: "cyclingDistance" }, status: "granted" },
      ],
    });

    await expect(NitroHealthIOS.requestAuthorization([permission])).resolves.toEqual({
      status: "completed",
      statuses: [{ permission, status: "granted" }],
    });
    expect(mockNitroHealth.requestAuthorization).toHaveBeenCalledWith([
      { accessType: "write", dataType: "cyclingDistance" },
    ]);
  });

  it("rejects read access to the distance of rides", async () => {
    await expect(
      NitroHealthIOS.requestAuthorization([
        // @ts-expect-error This test exercises runtime validation for untyped JavaScript callers.
        { accessType: "read", dataType: "cycling-distance" },
      ]),
    ).rejects.toMatchObject({
      code: "unsupported",
      message: "permissions[0]: cycling-distance is write-only",
    });
    expect(mockNitroHealth.requestAuthorization).not.toHaveBeenCalled();
  });

  it("is the only way to ask for activity summaries", async () => {
    await expect(
      NitroHealth.requestAuthorization([
        // @ts-expect-error This test exercises runtime validation for untyped JavaScript callers.
        { accessType: "read", dataType: "activity-summary" },
      ]),
    ).rejects.toMatchObject({ code: "invalid-argument" });
    expect(mockNitroHealth.requestAuthorization).not.toHaveBeenCalled();
  });
});

describe("NitroHealthIOS on Android", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.replaceProperty(Platform, "OS", "android");
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("rejects reads with unsupported without calling native code", async () => {
    await expect(NitroHealthIOS.readActivitySummaries(week)).rejects.toMatchObject({
      name: "HealthError",
      code: "unsupported",
    });
    expect(mockNitroHealth.readActivitySummaries).not.toHaveBeenCalled();
  });

  it("rejects authorization with unsupported, even for permissions Android has", async () => {
    await expect(
      NitroHealthIOS.requestAuthorization([{ accessType: "read", dataType: "steps" }]),
    ).rejects.toMatchObject({ name: "HealthError", code: "unsupported" });
    expect(mockNitroHealth.requestAuthorization).not.toHaveBeenCalled();
  });
});
