import type { HealthPermission } from "react-native-nitro-health";
import {
  NitroHealth,
  createNitroHealthMock,
  resetNitroHealthMock,
} from "react-native-nitro-health/jest/mock";

const range = {
  startDate: new Date("2026-01-01T00:00:00.000Z"),
  endDate: new Date("2026-01-02T00:00:00.000Z"),
};

const interval = {
  startDate: new Date("2026-01-01T10:00:00.000Z"),
  endDate: new Date("2026-01-01T11:00:00.000Z"),
};

const instant = new Date("2026-01-01T12:00:00.000Z");

const origin = {
  identifier: "react-native-nitro-health.mock",
  displayName: "Nitro Health Jest Mock",
};

describe("NitroHealth Jest mock", () => {
  beforeEach(() => {
    resetNitroHealthMock();
  });

  it("round-trips a caller-supplied timeZone and never fabricates zoneOffset", async () => {
    const startDate = new Date("2026-01-01T09:00:00.000Z");
    const endDate = new Date("2026-01-01T09:30:00.000Z");

    await NitroHealth.saveSteps([
      { startDate, endDate, count: 100, timeZone: "America/New_York" },
      { startDate, endDate, count: 200 },
    ]);
    const { samples } = await NitroHealth.readSteps({ startDate, endDate });

    expect(samples[0]?.timeZone).toBe("America/New_York");
    expect(samples[1]?.timeZone).toBeUndefined();
    // The mock has no zone database, so it never derives an offset — a documented limitation.
    expect(samples.every((sample) => sample.zoneOffset === undefined)).toBe(true);
  });

  it("uses polling availability and unknown recording method defaults", async () => {
    expect(NitroHealth.getAvailability()).toEqual({ status: "available" });
    await expect(NitroHealth.getCapabilities()).resolves.toEqual({
      status: "available",
      backgroundChanges: {
        mode: "polling",
        scheduling: "app-owned",
        backgroundRead: "not-granted",
      },
      historyRead: "not-granted",
    });

    await expect(NitroHealth.saveSteps([{ ...interval, count: 100 }])).resolves.toEqual({
      status: "completed",
      storedRecordingMethods: ["unknown"],
    });
    await expect(NitroHealth.readSteps(range)).resolves.toEqual({
      samples: [
        {
          identity: { kind: "record", id: "mock-steps-1" },
          origin,
          recordingMethod: "unknown",
          ...interval,
          count: 100,
        },
      ],
    });
  });

  it("retains all four Android recording methods in mixed batch order", async () => {
    const samples = [
      { ...interval, count: 1, recordingMethod: "automatically-recorded" as const },
      { ...interval, count: 2, recordingMethod: "manual" as const },
      { ...interval, count: 3, recordingMethod: "unknown" as const },
      { ...interval, count: 4, recordingMethod: "actively-recorded" as const },
    ];

    await expect(NitroHealth.saveSteps(samples)).resolves.toEqual({
      status: "completed",
      storedRecordingMethods: ["automatically-recorded", "manual", "unknown", "actively-recorded"],
    });
    const page = await NitroHealth.readSteps(range);
    expect(page.samples.map(({ count }) => count)).toEqual([1, 2, 3, 4]);
    expect(page.samples.map(({ recordingMethod }) => recordingMethod)).toEqual([
      "automatically-recorded",
      "manual",
      "unknown",
      "actively-recorded",
    ]);
    expect(page.samples.map(({ device }) => device)).toEqual([
      undefined,
      undefined,
      undefined,
      undefined,
    ]);
  });

  it("omits unknown-only Android devices and preserves useful unknown device details", async () => {
    await NitroHealth.saveSteps([
      { ...interval, count: 1, recordingMethod: "actively-recorded" },
      {
        ...interval,
        count: 2,
        recordingMethod: "automatically-recorded",
        device: { type: "unknown" },
      },
      { ...interval, count: 3, device: { manufacturer: "Example" } },
      { ...interval, count: 4, device: { model: "Sensor" } },
    ]);

    const page = await NitroHealth.readSteps(range);
    expect(page.samples.map(({ device }) => device)).toEqual([
      undefined,
      undefined,
      { type: "unknown", manufacturer: "Example" },
      { type: "unknown", model: "Sensor" },
    ]);
  });

  it("persists every regular writable sample type with public read fields", async () => {
    const saveResults = await Promise.all([
      NitroHealth.saveActiveEnergyBurned([{ ...interval, kilocalories: 120 }]),
      NitroHealth.saveHydration([{ ...interval, milliliters: 500 }]),
      NitroHealth.saveFloorsClimbed([{ ...interval, floors: 4 }]),
      NitroHealth.saveBodyMass([{ date: instant, kilograms: 75 }]),
      NitroHealth.saveHeartRate([{ date: instant, bpm: 70 }]),
      NitroHealth.saveBloodPressure([{ date: instant, systolicMmHg: 120, diastolicMmHg: 80 }]),
      NitroHealth.saveBloodGlucose([{ date: instant, millimolesPerLiter: 5.2 }]),
      NitroHealth.saveBodyTemperature([{ date: instant, celsius: 36.8 }]),
      NitroHealth.saveRespiratoryRate([{ date: instant, breathsPerMinute: 14 }]),
      NitroHealth.saveBodyFat([{ date: instant, percentage: 20 }]),
      NitroHealth.saveLeanBodyMass([{ date: instant, kilograms: 60 }]),
      NitroHealth.saveBasalBodyTemperature([{ date: instant, celsius: 36.5 }]),
      NitroHealth.saveRestingHeartRate([{ date: instant, bpm: 62 }]),
      NitroHealth.saveOxygenSaturation([{ date: instant, percentage: 98 }]),
      NitroHealth.saveHeight([{ date: instant, meters: 1.8 }]),
      NitroHealth.saveVo2Max([{ date: instant, millilitersPerKilogramPerMinute: 42 }]),
    ]);

    expect(saveResults).toEqual(
      Array.from({ length: saveResults.length }, () => ({
        status: "completed",
        storedRecordingMethods: ["unknown"],
      })),
    );

    const pages = await Promise.all([
      NitroHealth.readActiveEnergyBurned(range),
      NitroHealth.readHydration(range),
      NitroHealth.readFloorsClimbed(range),
      NitroHealth.readBodyMass(range),
      NitroHealth.readHeartRate(range),
      NitroHealth.readBloodPressure(range),
      NitroHealth.readBloodGlucose(range),
      NitroHealth.readBodyTemperature(range),
      NitroHealth.readRespiratoryRate(range),
      NitroHealth.readBodyFat(range),
      NitroHealth.readLeanBodyMass(range),
      NitroHealth.readBasalBodyTemperature(range),
      NitroHealth.readRestingHeartRate(range),
      NitroHealth.readOxygenSaturation(range),
      NitroHealth.readHeight(range),
      NitroHealth.readVo2Max(range),
    ]);

    const expectedValues = [
      { ...interval, kilocalories: 120 },
      { ...interval, milliliters: 500 },
      { ...interval, floors: 4 },
      { startDate: instant, endDate: instant, kilograms: 75 },
      { date: instant, bpm: 70 },
      { date: instant, systolicMmHg: 120, diastolicMmHg: 80 },
      { date: instant, millimolesPerLiter: 5.2 },
      { date: instant, celsius: 36.8 },
      { date: instant, breathsPerMinute: 14 },
      { date: instant, percentage: 20 },
      { date: instant, kilograms: 60 },
      { date: instant, celsius: 36.5 },
      { date: instant, bpm: 62 },
      { date: instant, percentage: 98 },
      { date: instant, meters: 1.8 },
      { date: instant, millilitersPerKilogramPerMinute: 42 },
    ];

    for (const [index, page] of pages.entries()) {
      const expectedValue = expectedValues[index];

      if (expectedValue === undefined) {
        throw new Error(`Missing expected value at index ${index}`);
      }
      expect(page.samples).toHaveLength(1);
      expect(page.samples[0]?.identity.kind).toBe(index === 4 ? "record-child" : "record");
      expect(page.samples[0]).toEqual(
        expect.objectContaining({
          origin,
          recordingMethod: "unknown",
          ...expectedValue,
        }),
      );
    }
  });

  it("degrades iOS active, automatic, unknown, and omitted methods while retaining manual", async () => {
    const observer = createNitroHealthMock({ profile: "observer" });

    const samples = [
      { date: instant, bpm: 61, recordingMethod: "manual" as const },
      { date: instant, bpm: 62, recordingMethod: "actively-recorded" as const },
      { date: instant, bpm: 63, recordingMethod: "automatically-recorded" as const },
      { date: instant, bpm: 64, recordingMethod: "unknown" as const },
      { date: instant, bpm: 65 },
    ];

    await expect(observer.saveRestingHeartRate(samples)).resolves.toEqual({
      status: "completed",
      storedRecordingMethods: ["manual", "unknown", "unknown", "unknown", "unknown"],
    });
    const page = await observer.readRestingHeartRate(range);
    expect(page.samples.every(({ device }) => device === undefined)).toBe(true);
    expect(page.samples.map(({ recordingMethod }) => recordingMethod)).toEqual([
      "manual",
      "unknown",
      "unknown",
      "unknown",
      "unknown",
    ]);
    expect(NitroHealth.readRestingHeartRate).not.toHaveBeenCalled();
  });

  it("returns profile-specific distance results and readback scopes", async () => {
    const observer = createNitroHealthMock({ profile: "observer" });

    const samples = [
      {
        ...interval,
        scope: "walking-running" as const,
        distanceMeters: 1000,
        recordingMethod: "actively-recorded" as const,
      },
    ];

    await expect(NitroHealth.saveDistance(samples)).resolves.toEqual({
      status: "completed",
      storedRecordingMethods: ["actively-recorded"],
      storedScope: "activity-unspecified",
    });
    await expect(observer.saveDistance(samples)).resolves.toEqual({
      status: "completed",
      storedRecordingMethods: ["unknown"],
      storedScope: "walking-running",
    });
    expect((await NitroHealth.readDistance(range)).samples[0]).toEqual(
      expect.objectContaining({
        recordingMethod: "actively-recorded",
        scope: "activity-unspecified",
        distanceMeters: 1000,
      }),
    );
    expect((await observer.readDistance(range)).samples[0]).toEqual(
      expect.objectContaining({
        recordingMethod: "unknown",
        scope: "walking-running",
        distanceMeters: 1000,
      }),
    );
  });

  it("round-trips caller-supplied device provenance using platform projection", async () => {
    await NitroHealth.saveDistance([
      {
        ...interval,
        scope: "walking-running",
        distanceMeters: 100,
        device: { manufacturer: "Caller" },
      },
    ]);
    const observer = createNitroHealthMock({ profile: "observer" });
    await observer.saveDistance([
      {
        ...interval,
        scope: "walking-running",
        distanceMeters: 100,
        device: { manufacturer: "Caller" },
      },
    ]);

    expect((await NitroHealth.readDistance(range)).samples[0]?.device).toEqual({
      manufacturer: "Caller",
      type: "unknown",
    });
    expect((await observer.readDistance(range)).samples[0]?.device).toEqual({
      manufacturer: "Caller",
    });
  });

  it("stores one public sleep envelope per session with aligned methods", async () => {
    const sessions = [
      {
        ...interval,
        recordingMethod: "manual" as const,
        stages: [{ ...interval, stage: "asleepDeep" as const }],
      },
      {
        startDate: new Date("2026-01-01T12:00:00.000Z"),
        endDate: new Date("2026-01-01T13:00:00.000Z"),
        recordingMethod: "automatically-recorded" as const,
      },
    ];

    await expect(NitroHealth.saveSleepSessions(sessions)).resolves.toEqual({
      status: "completed",
      storedRecordingMethods: ["manual", "automatically-recorded"],
    });
    const page = await NitroHealth.readSleepSamples(range);
    expect(page.samples).toHaveLength(2);
    expect(page.samples[0]).toEqual(
      expect.objectContaining({
        kind: "session-envelope",
        stageData: "reported",
        recordingMethod: "manual",
      }),
    );
    expect(page.samples[1]).toEqual(
      expect.objectContaining({
        kind: "session-envelope",
        stageData: "not-reported",
        recordingMethod: "automatically-recorded",
      }),
    );
  });

  it("returns a one-entry workout result and a valid public workout", async () => {
    const workout = {
      ...interval,
      activityType: "running" as const,
      displayName: "Mock run",
      recordingMethod: "manual" as const,
    };

    await expect(NitroHealth.saveWorkout(workout)).resolves.toEqual({
      status: "completed",
      storedRecordingMethods: ["manual"],
    });
    await expect(NitroHealth.readWorkouts(range)).resolves.toEqual({
      samples: [
        {
          identity: { kind: "record", id: "mock-workout-1" },
          origin,
          recordingMethod: "manual",
          ...interval,
          elapsedDurationSeconds: 3600,
          activeDuration: { status: "not-reported" },
          activity: {
            status: "known",
            type: "running",
            portability: "portable",
            mapping: "exact",
          },
          title: "Mock run",
          totalDistance: { status: "not-reported" },
          totalActiveEnergyBurned: { status: "not-reported" },
        },
      ],
    });
  });

  it("uses the iOS workout label field in the observer profile", async () => {
    const observer = createNitroHealthMock({ profile: "observer" });

    await observer.saveWorkout({
      ...interval,
      activityType: "running",
      displayName: "Observer run",
    });

    const saved = (await observer.readWorkouts(range)).samples[0];
    expect(saved?.title).toBeUndefined();
    expect(saved?.brandName).toBe("Observer run");
  });

  it("isolates created mocks and reset replaces the shared closure state", async () => {
    const first = createNitroHealthMock();
    const second = createNitroHealthMock();
    await first.saveSteps([{ ...interval, count: 5 }]);

    expect((await first.readSteps(range)).samples).toHaveLength(1);
    expect((await second.readSteps(range)).samples).toHaveLength(0);
    expect((await NitroHealth.readSteps(range)).samples).toHaveLength(0);

    await NitroHealth.saveSteps([{ ...interval, count: 6 }]);
    resetNitroHealthMock();
    expect((await NitroHealth.readSteps(range)).samples).toHaveLength(0);
    await expect(NitroHealth.saveSteps([{ ...interval, count: 7 }])).resolves.toEqual({
      status: "completed",
      storedRecordingMethods: ["unknown"],
    });
    expect((await NitroHealth.readSteps(range)).samples[0]?.identity).toEqual({
      kind: "record",
      id: "mock-steps-1",
    });
  });

  it("keeps page shape, pagination, ordering, and coarse range filtering", async () => {
    await NitroHealth.saveSteps([
      { ...interval, count: 1 },
      {
        startDate: new Date("2026-01-03T10:00:00.000Z"),
        endDate: new Date("2026-01-03T11:00:00.000Z"),
        count: 2,
      },
      { ...interval, count: 3 },
    ]);

    const firstPage = await NitroHealth.readSteps({ ...range, ascending: false, limit: 1 });
    expect(firstPage.samples.map(({ count }) => count)).toEqual([1]);
    expect(firstPage.nextCursor).toBe("mock:1");
    const cursor = firstPage.nextCursor;

    if (cursor === undefined) {
      throw new Error("Expected a pagination cursor");
    }
    await expect(
      NitroHealth.readSteps({ ...range, ascending: false, limit: 1, cursor }),
    ).resolves.toEqual({
      samples: [expect.objectContaining({ count: 3 })],
    });
  });

  it("preserves observer and unavailable profile availability behavior", async () => {
    const observer = createNitroHealthMock({ profile: "observer" });
    const unavailable = createNitroHealthMock({ profile: "unavailable" });

    await expect(observer.getCapabilities()).resolves.toEqual({
      status: "available",
      backgroundChanges: {
        mode: "observer",
        frequencies: ["immediate", "hourly", "daily", "weekly"],
        backgroundRead: "included",
      },
      historyRead: "included",
    });
    expect(unavailable.getAvailability()).toEqual({
      status: "unavailable",
      reason: "not-supported",
    });
    await expect(unavailable.saveSteps([{ ...interval, count: 1 }])).rejects.toThrow(
      "Health data is not available",
    );
  });

  it("rejects empty writes like the public facade", async () => {
    await expect(NitroHealth.saveSteps([])).rejects.toThrow("At least one sample is required");
    await expect(NitroHealth.saveSleepSessions([])).rejects.toThrow(
      "At least one sleep session is required",
    );
  });
});

const stepsRead: HealthPermission = { accessType: "read", dataType: "steps" };
const stepsWrite: HealthPermission = { accessType: "write", dataType: "steps" };
const heartRateRead: HealthPermission = { accessType: "read", dataType: "heartRate" };

describe("NitroHealth Jest mock Health Connect permissions", () => {
  beforeEach(() => {
    resetNitroHealthMock();
  });

  it("starts with nothing granted and allows every permission by default", async () => {
    await expect(NitroHealth.getPermissionStatuses([stepsRead])).resolves.toEqual({
      status: "available",
      statuses: [{ permission: stepsRead, status: "notGranted" }],
    });
    await expect(NitroHealth.requestAuthorization([stepsRead, stepsWrite])).resolves.toEqual({
      status: "completed",
      statuses: [
        { permission: stepsRead, status: "granted" },
        { permission: stepsWrite, status: "granted" },
      ],
    });
  });

  it("keeps permissions granted earlier and asks only about the rest", async () => {
    let isAllowing = true;
    const allows = jest.fn<boolean, [HealthPermission]>(() => isAllowing);
    const health = createNitroHealthMock({ permissions: { allows } });

    await health.requestAuthorization([stepsRead]);
    isAllowing = false;

    await expect(health.requestAuthorization([stepsRead, heartRateRead])).resolves.toEqual({
      status: "completed",
      statuses: [
        { permission: stepsRead, status: "granted" },
        { permission: heartRateRead, status: "notGranted" },
      ],
    });
    expect(allows.mock.calls).toEqual([[stepsRead], [heartRateRead]]);
  });

  it("models the user changing access in Health Connect's settings", async () => {
    const { healthConnect } = NitroHealth;

    healthConnect.grant([stepsRead, heartRateRead, stepsWrite]);
    healthConnect.revoke([heartRateRead]);

    expect(healthConnect.getGranted()).toEqual([stepsRead, stepsWrite]);
    await expect(
      NitroHealth.getPermissionStatuses([stepsRead, heartRateRead, stepsWrite]),
    ).resolves.toEqual({
      status: "available",
      statuses: [
        { permission: stepsRead, status: "granted" },
        { permission: heartRateRead, status: "notGranted" },
        { permission: stepsWrite, status: "granted" },
      ],
    });

    healthConnect.revoke(healthConnect.getGranted());
    expect(healthConnect.getGranted()).toEqual([]);
  });

  it("revokes every permission at once by default, as on Android 9 to 13", async () => {
    await NitroHealth.requestAuthorization([stepsRead, stepsWrite]);

    await expect(NitroHealth.revokeAllPermissions()).resolves.toEqual({ status: "completed" });
    await expect(NitroHealth.getPermissionStatuses([stepsRead, stepsWrite])).resolves.toEqual({
      status: "available",
      statuses: [
        { permission: stepsRead, status: "notGranted" },
        { permission: stepsWrite, status: "notGranted" },
      ],
    });
  });

  it("keeps access after a scheduled revocation until the app closes, as on Android 14+", async () => {
    const allows = jest.fn<boolean, [HealthPermission]>(() => true);
    const health = createNitroHealthMock({ permissions: { allows, revocation: "scheduled" } });
    await health.requestAuthorization([stepsRead]);

    await expect(health.revokeAllPermissions()).resolves.toEqual({ status: "scheduled" });
    await expect(health.requestAuthorization([stepsRead, heartRateRead])).resolves.toEqual({
      status: "completed",
      statuses: [
        { permission: stepsRead, status: "granted" },
        { permission: heartRateRead, status: "granted" },
      ],
    });
    expect(allows.mock.calls).toEqual([[stepsRead], [heartRateRead]]);

    health.healthConnect.closeApp();
    expect(health.healthConnect.getGranted()).toEqual([]);

    await health.requestAuthorization([stepsRead]);
    health.healthConnect.closeApp();
    expect(health.healthConnect.getGranted()).toEqual([stepsRead]);
  });

  it("reports every permission as unverifiable while Health Connect is unavailable", async () => {
    const unavailable = createNitroHealthMock({ profile: "unavailable" });
    unavailable.healthConnect.grant([stepsRead]);

    await expect(unavailable.requestAuthorization([stepsRead, heartRateRead])).resolves.toEqual({
      status: "unavailable",
      availability: { status: "unavailable", reason: "not-supported" },
      statuses: [
        { permission: stepsRead, status: "unverifiable" },
        { permission: heartRateRead, status: "unverifiable" },
      ],
    });
    expect(unavailable.healthConnect.getGranted()).toEqual([stepsRead]);
  });

  it("revokes every permission on reset and keeps created mocks isolated", () => {
    NitroHealth.healthConnect.grant([stepsRead]);
    const other = createNitroHealthMock();

    resetNitroHealthMock();

    expect(NitroHealth.healthConnect.getGranted()).toEqual([]);
    expect(other.healthConnect.getGranted()).toEqual([]);
  });

  it("has no Health Connect permission state in the observer profile", () => {
    const observer = resetNitroHealthMock({ profile: "observer" });

    expect(() => observer.healthConnect.grant([stepsRead])).toThrow(
      "The observer profile has no Health Connect permission state",
    );
    expect(() =>
      // @ts-expect-error -- the observer profile models HealthKit, which takes no permission options
      createNitroHealthMock({ profile: "observer", permissions: {} }),
    ).toThrow("permissions options apply to the polling and unavailable profiles");
  });

  it("rejects an unknown revocation behaviour", () => {
    expect(() =>
      // @ts-expect-error -- untyped callers can pass any string; the mock must reject it
      createNitroHealthMock({ permissions: { revocation: "later" } }),
    ).toThrow("permissions.revocation must be 'completed' or 'scheduled'");
  });

  it("grants only what the user allows when the permission sheet asks", async () => {
    const health = createNitroHealthMock({
      permissions: { allows: (permission) => permission.accessType === "read" },
    });

    await expect(health.requestAuthorization([stepsRead, stepsWrite])).resolves.toEqual({
      status: "completed",
      statuses: [
        { permission: stepsRead, status: "granted" },
        { permission: stepsWrite, status: "notGranted" },
      ],
    });
    await expect(health.getPermissionStatuses([stepsWrite, stepsRead])).resolves.toEqual({
      status: "available",
      statuses: [
        { permission: stepsWrite, status: "notGranted" },
        { permission: stepsRead, status: "granted" },
      ],
    });
  });
});
