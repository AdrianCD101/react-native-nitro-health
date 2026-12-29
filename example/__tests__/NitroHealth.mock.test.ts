import type { HealthPermission, HealthRecordChange } from "react-native-nitro-health";
import {
  HealthError,
  NitroHealth,
  NitroHealthIOS,
  createNitroHealthMock,
  resetNitroHealthMock,
} from "react-native-nitro-health/jest/mock";

import { HealthError as PackageHealthError } from "../../src/HealthError";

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
      },
      backgroundRead: "not-granted",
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
      { date: instant, kilograms: 75 },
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
        stages: [{ ...interval, stage: "asleep-deep" as const }],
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

  it("reads menstrual flow back as one instant, with its cycle start only on iOS", async () => {
    const flow = {
      date: instant,
      flow: "medium",
      metadata: { ios: { isCycleStart: true } },
    } as const;

    await NitroHealth.saveMenstrualFlow([flow]);
    const android = await NitroHealth.readMenstrualFlow(range);

    resetNitroHealthMock({ profile: "observer" });
    await NitroHealth.saveMenstrualFlow([flow]);
    const ios = await NitroHealth.readMenstrualFlow(range);

    expect(android.samples).toEqual([
      expect.objectContaining({ startDate: instant, endDate: instant, flow: "medium" }),
    ]);
    expect(android.samples[0]).not.toHaveProperty("metadata");
    expect(android.samples[0]).not.toHaveProperty("date");
    expect(ios.samples[0]?.metadata).toEqual(flow.metadata);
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
          activeDurationSeconds: { status: "not-reported" },
          activity: {
            status: "known",
            type: "running",
            portability: "portable",
            mapping: "exact",
          },
          displayName: "Mock run",
          totalDistanceMeters: { status: "not-reported" },
          totalActiveEnergyBurnedKilocalories: { status: "not-reported" },
        },
      ],
    });
  });

  it("reads a workout back with its distance and active energy", async () => {
    await NitroHealth.saveWorkout({
      ...interval,
      activityType: "cycling",
      totalDistanceMeters: 20_000,
      totalActiveEnergyBurnedKilocalories: 510,
    });

    const saved = (await NitroHealth.readWorkouts(range)).samples[0];
    expect(saved?.totalDistanceMeters).toEqual({ status: "available", value: 20_000 });
    expect(saved?.totalActiveEnergyBurnedKilocalories).toEqual({ status: "available", value: 510 });
  });

  it("rejects the distance of a swim only in the observer profile, as on iOS", async () => {
    const swim = { ...interval, activityType: "swimming" as const, totalDistanceMeters: 1500 };
    const observer = createNitroHealthMock({ profile: "observer" });

    await expect(observer.saveWorkout(swim)).rejects.toMatchObject({ code: "unsupported" });
    expect((await observer.readWorkouts(range)).samples).toEqual([]);
    await expect(NitroHealth.saveWorkout(swim)).resolves.toMatchObject({ status: "completed" });
  });

  it("reads a workout back with its name in the observer profile", async () => {
    const observer = createNitroHealthMock({ profile: "observer" });

    await observer.saveWorkout({
      ...interval,
      activityType: "running",
      displayName: "Observer run",
    });

    const saved = (await observer.readWorkouts(range)).samples[0];
    expect(saved?.displayName).toBe("Observer run");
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
      },
      backgroundRead: "included",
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
const heartRateRead: HealthPermission = { accessType: "read", dataType: "heart-rate" };

describe("NitroHealth Jest mock Health Connect permissions", () => {
  beforeEach(() => {
    resetNitroHealthMock();
  });

  it("starts with nothing granted and allows every permission by default", async () => {
    await expect(NitroHealth.getPermissionStatuses([stepsRead])).resolves.toEqual({
      status: "available",
      statuses: [{ permission: stepsRead, status: "not-granted" }],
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
        { permission: heartRateRead, status: "not-granted" },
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
        { permission: heartRateRead, status: "not-granted" },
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
        { permission: stepsRead, status: "not-granted" },
        { permission: stepsWrite, status: "not-granted" },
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

  it("lists each nutrient's write status in the observer profile, as on iOS", async () => {
    const permissions: Array<HealthPermission> = [
      { accessType: "write", dataType: "nutrition" },
      { accessType: "read", dataType: "nutrition" },
      { accessType: "write", dataType: "steps" },
    ];
    const observer = resetNitroHealthMock({ profile: "observer" });

    const { statuses } = await observer.getPermissionStatuses(permissions);

    expect(statuses[0]?.nutrients).toContainEqual({
      nutrient: "sugarGrams",
      status: "not-determined",
    });
    expect(statuses[0]?.nutrients).toHaveLength(11);
    expect(statuses.slice(1).map(({ nutrients }) => nutrients)).toEqual([undefined, undefined]);
    await expect(NitroHealthIOS.requestAuthorization(permissions)).resolves.toEqual({
      status: "completed",
      statuses,
    });
  });

  it("reports nutrition as one permission in the polling profile, as on Android", async () => {
    const { statuses } = await NitroHealth.requestAuthorization([
      { accessType: "write", dataType: "nutrition" },
    ]);

    expect(statuses[0]).not.toHaveProperty("nutrients");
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
        { permission: stepsWrite, status: "not-granted" },
      ],
    });
    await expect(health.getPermissionStatuses([stepsWrite, stepsRead])).resolves.toEqual({
      status: "available",
      statuses: [
        { permission: stepsWrite, status: "not-granted" },
        { permission: stepsRead, status: "granted" },
      ],
    });
  });
});

describe("NitroHealth Jest mock statistics", () => {
  const timeZone = "America/New_York";

  beforeEach(() => {
    resetNitroHealthMock();
  });

  it("follows daylight saving time and splits a sample across the buckets it spans", async () => {
    await NitroHealth.saveSteps([
      {
        startDate: new Date("2026-03-08T04:30:00.000Z"),
        endDate: new Date("2026-03-08T05:30:00.000Z"),
        count: 100,
      },
    ]);

    await expect(
      NitroHealth.readStatistics("steps", {
        startDate: new Date("2026-03-07T05:00:00.000Z"),
        endDate: new Date("2026-03-10T04:00:00.000Z"),
        bucket: "day",
        metrics: ["sum"],
        timeZone,
      }),
    ).resolves.toEqual([
      {
        startDate: new Date("2026-03-07T05:00:00.000Z"),
        endDate: new Date("2026-03-08T05:00:00.000Z"),
        sum: 50,
        timeZone,
      },
      {
        startDate: new Date("2026-03-08T05:00:00.000Z"),
        endDate: new Date("2026-03-09T04:00:00.000Z"),
        sum: 50,
        timeZone,
      },
    ]);
  });

  it("reports avg, min and max of point samples in hour buckets", async () => {
    await NitroHealth.saveHeartRate([
      { date: new Date("2026-01-01T10:10:00.000Z"), bpm: 60 },
      { date: new Date("2026-01-01T10:50:00.000Z"), bpm: 80 },
      { date: new Date("2026-01-01T12:00:00.000Z"), bpm: 90 },
    ]);

    await expect(
      NitroHealth.readStatistics("heart-rate", {
        startDate: new Date("2026-01-01T10:00:00.000Z"),
        endDate: new Date("2026-01-01T13:00:00.000Z"),
        bucket: "hour",
        metrics: ["avg", "min", "max"],
        timeZone,
      }),
    ).resolves.toEqual([
      {
        startDate: new Date("2026-01-01T10:00:00.000Z"),
        endDate: new Date("2026-01-01T11:00:00.000Z"),
        avg: 70,
        min: 60,
        max: 80,
        timeZone,
      },
      {
        startDate: new Date("2026-01-01T12:00:00.000Z"),
        endDate: new Date("2026-01-01T13:00:00.000Z"),
        avg: 90,
        min: 90,
        max: 90,
        timeZone,
      },
    ]);
  });

  it("steps month buckets by calendar month in the query time zone", async () => {
    await NitroHealth.saveBodyMass([
      { date: new Date("2026-02-01T12:00:00.000Z"), kilograms: 70 },
      { date: new Date("2026-02-20T12:00:00.000Z"), kilograms: 72 },
    ]);

    await expect(
      NitroHealth.readStatistics("body-mass", {
        startDate: new Date("2026-01-15T05:00:00.000Z"),
        endDate: new Date("2026-03-15T04:00:00.000Z"),
        bucket: "month",
        metrics: ["avg"],
        timeZone,
      }),
    ).resolves.toEqual([
      {
        startDate: new Date("2026-01-15T05:00:00.000Z"),
        endDate: new Date("2026-02-15T05:00:00.000Z"),
        avg: 70,
        timeZone,
      },
      {
        startDate: new Date("2026-02-15T05:00:00.000Z"),
        endDate: new Date("2026-03-15T04:00:00.000Z"),
        avg: 72,
        timeZone,
      },
    ]);
  });

  it("reports duration per bucket, counting overlapping sleep once and summing workouts", async () => {
    await NitroHealth.saveSleepSessions([
      {
        startDate: new Date("2026-01-01T06:00:00.000Z"),
        endDate: new Date("2026-01-01T10:00:00.000Z"),
      },
      {
        startDate: new Date("2026-01-01T09:00:00.000Z"),
        endDate: new Date("2026-01-01T11:00:00.000Z"),
      },
      {
        startDate: new Date("2026-01-02T06:00:00.000Z"),
        endDate: new Date("2026-01-02T07:00:00.000Z"),
      },
    ]);
    await NitroHealth.saveWorkout({
      startDate: new Date("2026-01-01T15:00:00.000Z"),
      endDate: new Date("2026-01-01T15:30:00.000Z"),
      activityType: "running",
    });
    await NitroHealth.saveWorkout({
      startDate: new Date("2026-01-01T15:15:00.000Z"),
      endDate: new Date("2026-01-01T15:45:00.000Z"),
      activityType: "cycling",
    });
    const query = {
      startDate: new Date("2026-01-01T05:00:00.000Z"),
      endDate: new Date("2026-01-03T05:00:00.000Z"),
      bucket: "day" as const,
      metrics: ["duration" as const],
      timeZone,
    };

    await expect(NitroHealth.readStatistics("sleep", query)).resolves.toEqual([
      {
        startDate: new Date("2026-01-01T05:00:00.000Z"),
        endDate: new Date("2026-01-02T05:00:00.000Z"),
        duration: 5 * 3600,
        timeZone,
      },
      {
        startDate: new Date("2026-01-02T05:00:00.000Z"),
        endDate: new Date("2026-01-03T05:00:00.000Z"),
        duration: 3600,
        timeZone,
      },
    ]);
    await expect(NitroHealth.readStatistics("workout", query)).resolves.toEqual([
      {
        startDate: new Date("2026-01-01T05:00:00.000Z"),
        endDate: new Date("2026-01-02T05:00:00.000Z"),
        duration: 3600,
        timeZone,
      },
    ]);
  });

  it("adds the profile's distance scope and sums nutrients from saved nutrition", async () => {
    const observer = createNitroHealthMock({ profile: "observer" });
    const walk = {
      startDate: new Date("2026-01-01T15:00:00.000Z"),
      endDate: new Date("2026-01-01T16:00:00.000Z"),
      scope: "walking-running" as const,
      distanceMeters: 1000,
    };
    await NitroHealth.saveDistance([walk]);
    await observer.saveDistance([walk]);
    await NitroHealth.saveNutrition([
      { ...interval, proteinGrams: 20, energyKilocalories: 300 },
      { ...interval, proteinGrams: 10 },
    ]);
    const query = {
      startDate: new Date("2026-01-01T05:00:00.000Z"),
      endDate: new Date("2026-01-02T05:00:00.000Z"),
      bucket: "day" as const,
      metrics: ["sum" as const],
      timeZone,
    };
    const day = { startDate: query.startDate, endDate: query.endDate, timeZone };

    await expect(NitroHealth.readStatistics("distance", query)).resolves.toEqual([
      { ...day, sum: 1000, scope: "activity-unspecified" },
    ]);
    await expect(observer.readStatistics("distance", query)).resolves.toEqual([
      { ...day, sum: 1000, scope: "walking-running" },
    ]);
    await expect(NitroHealth.readStatistics("nutrition-protein", query)).resolves.toEqual([
      { ...day, sum: 30 },
    ]);
    await expect(NitroHealth.readStatistics("basal-energy-burned", query)).resolves.toEqual([]);
  });

  it("rejects the queries the real API rejects", async () => {
    const query = {
      startDate: new Date("2026-01-01T05:00:00.000Z"),
      endDate: new Date("2026-01-02T05:00:00.000Z"),
      bucket: "day" as const,
      metrics: ["sum" as const],
      timeZone,
    };

    await expect(
      // @ts-expect-error This test exercises runtime validation for untyped JavaScript callers.
      NitroHealth.readStatistics("steps", { ...query, metrics: ["avg"] }),
    ).rejects.toThrow("Metric 'avg' is not supported for 'steps' (supported: sum)");
    // @ts-expect-error This test exercises runtime validation for untyped JavaScript callers.
    await expect(NitroHealth.readStatistics("blood-pressure", query)).rejects.toThrow(
      "readStatistics does not support the 'blood-pressure' data type",
    );
    await expect(NitroHealth.readStatistics("steps", { ...query, metrics: [] })).rejects.toThrow(
      "At least one metric is required",
    );
    await expect(
      NitroHealth.readStatistics("steps", { ...query, endDate: query.startDate }),
    ).rejects.toThrow("startDate must be before endDate");
    await expect(
      NitroHealth.readStatistics("steps", { ...query, timeZone: "Mars/Olympus_Mons" }),
    ).rejects.toThrow("readStatistics: timeZone is not a valid IANA time-zone identifier");
    await expect(
      createNitroHealthMock({ profile: "unavailable" }).readStatistics("steps", query),
    ).rejects.toThrow("Health data is not available");
  });

  it("resolves skipped and repeated local times like the native calendars", async () => {
    await NitroHealth.saveHeartRate([
      { date: new Date("2026-03-08T07:00:00.000Z"), bpm: 60 },
      { date: new Date("2026-10-25T01:00:00.000Z"), bpm: 70 },
    ]);

    await expect(
      NitroHealth.readStatistics("heart-rate", {
        startDate: new Date("2026-03-07T07:30:00.000Z"),
        endDate: new Date("2026-03-09T07:30:00.000Z"),
        bucket: "day",
        metrics: ["avg"],
        timeZone,
      }),
    ).resolves.toEqual([
      {
        startDate: new Date("2026-03-07T07:30:00.000Z"),
        endDate: new Date("2026-03-08T07:30:00.000Z"),
        avg: 60,
        timeZone,
      },
    ]);
    await expect(
      NitroHealth.readStatistics("heart-rate", {
        startDate: new Date("2026-10-24T00:30:00.000Z"),
        endDate: new Date("2026-10-26T01:30:00.000Z"),
        bucket: "day",
        metrics: ["avg"],
        timeZone: "Europe/Berlin",
      }),
    ).resolves.toEqual([
      {
        startDate: new Date("2026-10-25T00:30:00.000Z"),
        endDate: new Date("2026-10-26T01:30:00.000Z"),
        avg: 70,
        timeZone: "Europe/Berlin",
      },
    ]);
  });

  it("sums saved steps into day buckets anchored at the query start in the query time zone", async () => {
    await NitroHealth.saveSteps([
      {
        startDate: new Date("2026-01-01T15:00:00.000Z"),
        endDate: new Date("2026-01-01T16:00:00.000Z"),
        count: 100,
      },
      {
        startDate: new Date("2026-01-01T20:00:00.000Z"),
        endDate: new Date("2026-01-01T21:00:00.000Z"),
        count: 50,
      },
      {
        startDate: new Date("2026-01-03T15:00:00.000Z"),
        endDate: new Date("2026-01-03T16:00:00.000Z"),
        count: 7,
      },
    ]);

    await expect(
      NitroHealth.readStatistics("steps", {
        startDate: new Date("2026-01-01T05:00:00.000Z"),
        endDate: new Date("2026-01-03T17:00:00.000Z"),
        bucket: "day",
        metrics: ["sum"],
        timeZone,
      }),
    ).resolves.toEqual([
      {
        startDate: new Date("2026-01-01T05:00:00.000Z"),
        endDate: new Date("2026-01-02T05:00:00.000Z"),
        sum: 150,
        timeZone,
      },
      {
        startDate: new Date("2026-01-03T05:00:00.000Z"),
        endDate: new Date("2026-01-03T17:00:00.000Z"),
        sum: 7,
        timeZone,
      },
    ]);
  });
});

describe("NitroHealth Jest mock errors", () => {
  beforeEach(() => {
    resetNitroHealthMock();
  });

  it("exports the package's own HealthError class", () => {
    expect(HealthError).toBe(PackageHealthError);
  });

  it("rejects with the same codes as the package", async () => {
    await expect(NitroHealth.saveSteps([])).rejects.toMatchObject({
      name: "HealthError",
      code: "invalid-argument",
    });
    await expect(
      NitroHealth.requestAuthorization([
        // @ts-expect-error -- untyped callers can pass any data type; the mock must reject it
        { accessType: "write", dataType: "heart-rate-variability" },
      ]),
    ).rejects.toMatchObject({ name: "HealthError", code: "unsupported" });
    await expect(
      // @ts-expect-error This test exercises runtime validation for untyped JavaScript callers.
      NitroHealth.readStatistics("steps", { ...range, bucket: "day", metrics: ["avg"] }),
    ).rejects.toMatchObject({ name: "HealthError", code: "unsupported" });
  });

  it.each<{ call: string; run: () => Promise<unknown>; message: string }>([
    {
      call: "a permission",
      // @ts-expect-error This test exercises runtime validation for untyped JavaScript callers.
      run: () => NitroHealth.requestAuthorization([{ accessType: "read", dataType: "heartRate" }]),
      message: "permissions[0]: 'heartRate' is now 'heart-rate'",
    },
    {
      call: "a changes token",
      // @ts-expect-error This test exercises runtime validation for untyped JavaScript callers.
      run: () => NitroHealth.createChangesToken("bodyMass"),
      message: "'bodyMass' is now 'body-mass'",
    },
    {
      call: "background changes",
      // @ts-expect-error This test exercises runtime validation for untyped JavaScript callers.
      run: () => NitroHealth.disableBackgroundChanges(["steps", "vo2Max"]),
      message: "dataTypes[1]: 'vo2Max' is now 'vo2-max'",
    },
    {
      call: "statistics",
      run: () =>
        // @ts-expect-error This test exercises runtime validation for untyped JavaScript callers.
        NitroHealth.readStatistics("nutritionProtein", {
          ...range,
          bucket: "day",
          metrics: ["sum"],
        }),
      message: "'nutritionProtein' is now 'nutrition-protein'",
    },
  ])("names the new data type when $call uses one from before 0.7", async ({ run, message }) => {
    await expect(run()).rejects.toMatchObject({
      name: "HealthError",
      code: "unsupported",
      message,
    });
  });

  it("completes a delete by sync ID and rejects an empty list", async () => {
    await expect(NitroHealth.deleteRecordsBySyncIds("nutrition", ["meal-42"])).resolves.toEqual({
      status: "completed",
      requestedCount: 1,
      deletedCount: { status: "known", value: 1 },
    });
    await expect(NitroHealth.deleteRecordsBySyncIds("nutrition", [])).rejects.toMatchObject({
      name: "HealthError",
      code: "invalid-argument",
    });
  });

  it("rejects reads and writes with unavailable when health data is unavailable", async () => {
    const unavailable = createNitroHealthMock({ profile: "unavailable" });

    await expect(unavailable.readSteps(range)).rejects.toMatchObject({
      name: "HealthError",
      code: "unavailable",
    });
    await expect(unavailable.saveSteps([{ ...interval, count: 1 }])).rejects.toMatchObject({
      name: "HealthError",
      code: "unavailable",
    });
  });
});

const makeUpsert = (startDate: string, endDate: string): HealthRecordChange<"steps"> => ({
  type: "upsert",
  record: { kind: "record", id: startDate },
  samples: [
    {
      identity: { kind: "record", id: startDate },
      origin,
      recordingMethod: "unknown",
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      count: 1,
    },
  ],
});

describe("NitroHealth Jest mock changed days", () => {
  it("lists each local day once, across a clock change", async () => {
    await expect(
      NitroHealth.getChangedDays(
        [
          makeUpsert("2026-03-08T12:00:00.000Z", "2026-03-08T13:00:00.000Z"),
          makeUpsert("2026-03-08T03:00:00.000Z", "2026-03-08T06:00:00.000Z"),
        ],
        { timeZone: "America/New_York" },
      ),
    ).resolves.toEqual({
      days: [
        {
          date: "2026-03-07",
          startDate: new Date("2026-03-07T05:00:00.000Z"),
          endDate: new Date("2026-03-08T05:00:00.000Z"),
        },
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

  it("leaves out the day a sample ends at and flags deletions", async () => {
    const result = await NitroHealth.getChangedDays(
      [
        makeUpsert("2026-01-01T20:00:00.000Z", "2026-01-02T05:00:00.000Z"),
        { type: "delete", record: { kind: "record", id: "deleted" } },
      ],
      { timeZone: "America/New_York" },
    );

    expect(result.days.map((day) => day.date)).toEqual(["2026-01-01"]);
    expect(result.hasUndatedChanges).toBe(true);
  });

  it("rejects an unknown time zone", async () => {
    await expect(NitroHealth.getChangedDays([], { timeZone: "Not/A_Zone" })).rejects.toMatchObject({
      name: "HealthError",
      code: "invalid-argument",
      message: "getChangedDays: timeZone is not a valid IANA time-zone identifier: Not/A_Zone",
    });
  });
});

describe("NitroHealthIOS Jest mock", () => {
  const summary = {
    date: "2026-01-01",
    move: { mode: "active-energy" as const, kilocalories: 410, goalKilocalories: 500 },
    exercise: { minutes: 32, goalMinutes: 30 },
    stand: { hours: 9, goalHours: 12 },
  };

  it("authorizes and reads no summaries by default in the observer profile", async () => {
    resetNitroHealthMock({ profile: "observer" });
    const permissions = [
      { accessType: "read" as const, dataType: "steps" as const },
      { accessType: "read" as const, dataType: "activity-summary" as const },
    ];

    await expect(NitroHealthIOS.requestAuthorization(permissions)).resolves.toEqual({
      status: "completed",
      statuses: permissions.map((permission) => ({ permission, status: "unverifiable" })),
    });
    await expect(NitroHealthIOS.readActivitySummaries(range)).resolves.toEqual([]);
  });

  it("returns the summaries a test provides until the next reset", async () => {
    resetNitroHealthMock({ profile: "observer" });
    NitroHealthIOS.readActivitySummaries.mockResolvedValue([summary]);
    await expect(NitroHealthIOS.readActivitySummaries(range)).resolves.toEqual([summary]);

    resetNitroHealthMock({ profile: "observer" });
    await expect(NitroHealthIOS.readActivitySummaries(range)).resolves.toEqual([]);
  });

  it("rejects the inputs the package rejects", async () => {
    resetNitroHealthMock({ profile: "observer" });

    await expect(NitroHealthIOS.requestAuthorization([])).rejects.toMatchObject({
      code: "invalid-argument",
    });
    await expect(
      NitroHealthIOS.requestAuthorization([
        // @ts-expect-error This test exercises runtime validation for untyped JavaScript callers.
        { accessType: "write", dataType: "activity-summary" },
      ]),
    ).rejects.toMatchObject({ code: "unsupported" });
    await expect(
      NitroHealthIOS.requestAuthorization([
        // @ts-expect-error This test exercises runtime validation for untyped JavaScript callers.
        { accessType: "read", dataType: "cycling-distance" },
      ]),
    ).rejects.toMatchObject({ code: "unsupported" });
    await expect(
      NitroHealthIOS.readActivitySummaries({ startDate: range.endDate, endDate: range.startDate }),
    ).rejects.toMatchObject({ code: "invalid-argument" });
  });

  it("reports unavailable health data", async () => {
    resetNitroHealthMock({ profile: "observer" });
    const availability = { status: "unavailable" as const, reason: "not-supported" as const };
    NitroHealth.getAvailability.mockReturnValue(availability);
    const permission = { accessType: "read" as const, dataType: "activity-summary" as const };

    await expect(NitroHealthIOS.requestAuthorization([permission])).resolves.toEqual({
      status: "unavailable",
      availability,
      statuses: [{ permission, status: "unverifiable" }],
    });
    await expect(NitroHealthIOS.readActivitySummaries(range)).rejects.toMatchObject({
      code: "unavailable",
    });
  });

  it.each(["polling", "unavailable"] as const)(
    "rejects with unsupported in the %s profile, as on Android",
    async (profile) => {
      resetNitroHealthMock({ profile });

      await expect(NitroHealthIOS.readActivitySummaries(range)).rejects.toMatchObject({
        name: "HealthError",
        code: "unsupported",
      });
      await expect(
        NitroHealthIOS.requestAuthorization([{ accessType: "read", dataType: "steps" }]),
      ).rejects.toMatchObject({ name: "HealthError", code: "unsupported" });
    },
  );
});
