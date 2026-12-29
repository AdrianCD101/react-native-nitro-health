import {
  mockNitroHealth,
  nativeRecordChildMetadata,
  nativeRecordMetadata,
} from "./support/mockNitroHealth";

jest.mock("react-native-nitro-modules", () => ({
  NitroModules: {
    createHybridObject: jest.fn(() => mockNitroHealth),
  },
}));

import { NitroHealth } from "react-native-nitro-health";
import type {
  HealthDataType,
  HealthErrorCode,
  SleepStage,
  WorkoutActivityType,
  WritableHealthDataType,
} from "react-native-nitro-health";

// Names of one word are the same on both sides, so these tables hold every name that isn't.
type Hyphenated<Name extends string> = Extract<Name, `${string}-${string}`>;

const nativeWritableDataTypes = {
  "heart-rate": "heartRate",
  "blood-pressure": "bloodPressure",
  "blood-glucose": "bloodGlucose",
  "body-temperature": "bodyTemperature",
  "respiratory-rate": "respiratoryRate",
  "body-fat": "bodyFat",
  "lean-body-mass": "leanBodyMass",
  "basal-body-temperature": "basalBodyTemperature",
  "resting-heart-rate": "restingHeartRate",
  "active-energy-burned": "activeEnergyBurned",
  "floors-climbed": "floorsClimbed",
  "oxygen-saturation": "oxygenSaturation",
  "vo2-max": "vo2Max",
  "body-mass": "bodyMass",
  "cycling-cadence": "cyclingCadence",
  "wheelchair-pushes": "wheelchairPushes",
  "menstrual-flow": "menstrualFlow",
} satisfies Record<Hyphenated<WritableHealthDataType>, string>;

const nativeDataTypes = {
  ...nativeWritableDataTypes,
  "heart-rate-variability": "heartRateVariability",
} satisfies Record<Hyphenated<HealthDataType>, string>;

const nativeSleepStages = {
  "awake-in-bed": "awakeInBed",
  "asleep-core": "asleepCore",
  "asleep-deep": "asleepDeep",
  "asleep-rem": "asleepREM",
  "out-of-bed": "outOfBed",
} satisfies Record<Hyphenated<SleepStage>, string>;

const nativeActivityTypes = {
  "american-football": "americanFootball",
  "australian-football": "australianFootball",
  "core-training": "coreTraining",
  "cross-training": "crossTraining",
  "disc-sports": "discSports",
  "equestrian-sports": "equestrianSports",
  "fitness-gaming": "fitnessGaming",
  "hand-cycling": "handCycling",
  "high-intensity-interval-training": "highIntensityIntervalTraining",
  "jump-rope": "jumpRope",
  "martial-arts": "martialArts",
  "mind-and-body": "mindAndBody",
  "mixed-cardio": "mixedCardio",
  "paddle-sports": "paddleSports",
  "snow-sports": "snowSports",
  "stair-climbing": "stairClimbing",
  "step-training": "stepTraining",
  "strength-training": "strengthTraining",
  "swim-bike-run": "swimBikeRun",
  "table-tennis": "tableTennis",
  "tai-chi": "taiChi",
  "track-and-field": "trackAndField",
  "underwater-diving": "underwaterDiving",
  "water-fitness": "waterFitness",
  "water-polo": "waterPolo",
  "water-sports": "waterSports",
} satisfies Record<Hyphenated<WorkoutActivityType>, string>;

function namePairs<Name extends string>(nativeNames: Record<Name, string>): Array<[Name, string]> {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- Object.entries widens keys to string; every key of nativeNames is a Name.
  return Object.entries(nativeNames) as Array<[Name, string]>;
}

const startDate = new Date("2026-01-01T09:00:00.000Z");
const endDate = new Date("2026-01-01T09:30:00.000Z");
const range = { startDate, endDate };
const nativeInterval = { startTimeMs: startDate.getTime(), endTimeMs: endDate.getTime() };

describe("NitroHealth native names", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockNitroHealth.getAvailability.mockReturnValue({ status: "available" });
  });

  it.each(namePairs(nativeDataTypes))("sends %s to native as %s", async (dataType, nativeName) => {
    const nativePermission = { accessType: "read", dataType: nativeName };
    const backgroundResult = {
      status: "completed",
      mode: "observer",
      backgroundRead: "included",
    } as const;
    mockNitroHealth.createChangesToken.mockResolvedValue("changes-token");
    mockNitroHealth.getChanges.mockResolvedValue({
      changes: [],
      nextChangesToken: "next-token",
      hasMore: false,
      tokenExpired: false,
    });
    mockNitroHealth.configureBackgroundChanges.mockResolvedValue(backgroundResult);
    mockNitroHealth.disableBackgroundChanges.mockResolvedValue(backgroundResult);
    mockNitroHealth.getPermissionStatuses.mockResolvedValue({
      availability: { status: "available" },
      statuses: [{ permission: nativePermission, status: "unverifiable" }],
    });

    await NitroHealth.createChangesToken(dataType);
    await NitroHealth.getChanges(dataType, "changes-token");
    await NitroHealth.configureBackgroundChanges({ dataTypes: [dataType], frequency: "hourly" });
    await NitroHealth.disableBackgroundChanges([dataType]);
    const result = await NitroHealth.getPermissionStatuses([{ accessType: "read", dataType }]);

    expect(mockNitroHealth.createChangesToken).toHaveBeenCalledWith(nativeName);
    expect(mockNitroHealth.getChanges).toHaveBeenCalledWith(nativeName, "changes-token");
    expect(mockNitroHealth.configureBackgroundChanges).toHaveBeenCalledWith([nativeName], "hourly");
    expect(mockNitroHealth.disableBackgroundChanges).toHaveBeenCalledWith([nativeName]);
    expect(mockNitroHealth.getPermissionStatuses).toHaveBeenCalledWith([nativePermission]);
    expect(result.statuses[0]?.permission.dataType).toBe(dataType);
  });

  it.each(namePairs(nativeWritableDataTypes))(
    "deletes %s records from native as %s",
    async (dataType, nativeName) => {
      const nativeResult = { deletedCountStatus: "known", deletedCount: 1 } as const;
      mockNitroHealth.deleteRecordsByIds.mockResolvedValue(nativeResult);
      mockNitroHealth.deleteRecordsBySyncIds.mockResolvedValue(nativeResult);
      mockNitroHealth.deleteRecordsByTimeRange.mockResolvedValue(nativeResult);

      await NitroHealth.deleteRecordsByIds(dataType, [{ kind: "record", id: "record-1" }]);
      await NitroHealth.deleteRecordsBySyncIds(dataType, ["sync-1"]);
      await NitroHealth.deleteRecordsByTimeRange(dataType, range);

      expect(mockNitroHealth.deleteRecordsByIds).toHaveBeenCalledWith(nativeName, ["record-1"]);
      expect(mockNitroHealth.deleteRecordsBySyncIds).toHaveBeenCalledWith(nativeName, ["sync-1"]);
      expect(mockNitroHealth.deleteRecordsByTimeRange).toHaveBeenCalledWith(
        nativeName,
        nativeInterval,
      );
    },
  );

  it("reports background changes with public data types", () => {
    mockNitroHealth.getBackgroundChangesMode.mockReturnValue("observer");
    mockNitroHealth.setOnBackgroundChangeListener.mockReturnValue(true);
    mockNitroHealth.acknowledgeBackgroundChange.mockReturnValue(true);
    const listener = jest.fn();
    const result = NitroHealth.subscribeToBackgroundChanges(listener);

    if (result.mode !== "observer") {
      throw new Error("Expected an observer subscription");
    }
    const nativeListener = mockNitroHealth.setOnBackgroundChangeListener.mock.calls[0]?.[0];
    nativeListener?.(Object.values(nativeDataTypes), "delivery-1");
    result.subscription.remove();

    expect(listener).toHaveBeenCalledWith({ dataTypes: Object.keys(nativeDataTypes) });
  });

  it.each(namePairs(nativeSleepStages))(
    "reads the sleep stage %s from native's %s",
    async (stage, nativeStage) => {
      mockNitroHealth.readSleepSamples.mockResolvedValue({
        samples: [
          {
            ...nativeRecordChildMetadata("sleep-record#stage-0", "sleep-record"),
            ...nativeInterval,
            kind: "stage",
            stage: nativeStage,
          },
        ],
      });

      const { samples } = await NitroHealth.readSleepSamples(range);

      expect(samples[0]).toMatchObject({ kind: "stage", stage });
    },
  );

  it("saves REM sleep under its native name", async () => {
    await NitroHealth.saveSleepSessions([
      { ...range, stages: [{ ...range, stage: "asleep-rem" }] },
    ]);

    expect(mockNitroHealth.saveSleepSessions.mock.calls[0]?.[0][0]?.stages).toEqual([
      { ...nativeInterval, stage: "asleepREM" },
    ]);
  });

  it.each(namePairs(nativeActivityTypes))(
    "reads the workout activity %s from native's %s",
    async (type, nativeType) => {
      mockNitroHealth.readWorkouts.mockResolvedValue({
        samples: [
          {
            ...nativeRecordMetadata("workout-record"),
            ...nativeInterval,
            elapsedDurationSeconds: 1800,
            activeDuration: { status: "notReported" },
            activity: {
              status: "known",
              type: nativeType,
              portability: "portable",
              mapping: "exact",
            },
            totalDistance: { status: "notReported" },
            totalActiveEnergyBurned: { status: "notReported" },
          },
        ],
      });

      const { samples } = await NitroHealth.readWorkouts(range);

      expect(samples[0]?.activity).toMatchObject({ status: "known", type });
    },
  );

  it("saves a workout activity under its native name", async () => {
    await NitroHealth.saveWorkout({ ...range, activityType: "high-intensity-interval-training" });

    expect(mockNitroHealth.saveWorkout.mock.calls[0]?.[0].activityType).toBe(
      "highIntensityIntervalTraining",
    );
  });
});

describe("NitroHealth names from before 0.7", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it.each<{ call: string; run: () => Promise<unknown>; code: HealthErrorCode; message: string }>([
    {
      call: "a permission status",
      run: () =>
        // @ts-expect-error This test exercises runtime validation for untyped JavaScript callers.
        NitroHealth.getPermissionStatuses([{ accessType: "read", dataType: "heartRate" }]),
      code: "unsupported",
      message: "permissions[0]: 'heartRate' is now 'heart-rate'",
    },
    {
      call: "an authorization request",
      run: () =>
        // @ts-expect-error This test exercises runtime validation for untyped JavaScript callers.
        NitroHealth.requestAuthorization([{ accessType: "read", dataType: "totalEnergyBurned" }]),
      code: "unsupported",
      message: "permissions[0]: 'totalEnergyBurned' is now 'total-energy-burned'",
    },
    {
      call: "a changes token",
      // @ts-expect-error This test exercises runtime validation for untyped JavaScript callers.
      run: () => NitroHealth.createChangesToken("bodyMass"),
      code: "unsupported",
      message: "'bodyMass' is now 'body-mass'",
    },
    {
      call: "a changes read",
      // @ts-expect-error This test exercises runtime validation for untyped JavaScript callers.
      run: () => NitroHealth.getChanges("bodyMass", "changes-token"),
      code: "unsupported",
      message: "'bodyMass' is now 'body-mass'",
    },
    {
      call: "a background configuration",
      run: () =>
        NitroHealth.configureBackgroundChanges({
          // @ts-expect-error This test exercises runtime validation for untyped JavaScript callers.
          dataTypes: ["steps", "bloodGlucose"],
          frequency: "hourly",
        }),
      code: "unsupported",
      message: "configuration.dataTypes[1]: 'bloodGlucose' is now 'blood-glucose'",
    },
    {
      call: "a delete",
      // @ts-expect-error This test exercises runtime validation for untyped JavaScript callers.
      run: () => NitroHealth.deleteRecordsByTimeRange("vo2Max", range),
      code: "unsupported",
      message: "'vo2Max' is now 'vo2-max'",
    },
    {
      call: "a statistics read",
      run: () =>
        // @ts-expect-error This test exercises runtime validation for untyped JavaScript callers.
        NitroHealth.readStatistics("nutritionProtein", {
          ...range,
          bucket: "day",
          metrics: ["sum"],
        }),
      code: "unsupported",
      message: "'nutritionProtein' is now 'nutrition-protein'",
    },
    {
      call: "a sleep stage",
      run: () =>
        NitroHealth.saveSleepSessions([
          // @ts-expect-error This test exercises runtime validation for untyped JavaScript callers.
          { ...range, stages: [{ ...range, stage: "asleepREM" }] },
        ]),
      code: "invalid-argument",
      message: "sessions[0].stages[0]: 'asleepREM' is now 'asleep-rem'",
    },
    {
      call: "a workout activity",
      // @ts-expect-error This test exercises runtime validation for untyped JavaScript callers.
      run: () => NitroHealth.saveWorkout({ ...range, activityType: "strengthTraining" }),
      code: "invalid-argument",
      message: "workout: 'strengthTraining' is now 'strength-training'",
    },
    {
      call: "blood-pressure metadata",
      run: () =>
        NitroHealth.saveBloodPressure([
          {
            date: startDate,
            systolicMmHg: 120,
            diastolicMmHg: 80,
            // @ts-expect-error This test exercises runtime validation for untyped JavaScript callers.
            metadata: { android: { bodyPosition: "sitting_down" } },
          },
        ]),
      code: "invalid-argument",
      message: "samples[0]: metadata.android.bodyPosition: 'sitting_down' is now 'sitting-down'",
    },
  ])("names the new spelling when $call uses an old one", async ({ run, code, message }) => {
    await expect(run()).rejects.toMatchObject({ name: "HealthError", code, message });
  });
});
