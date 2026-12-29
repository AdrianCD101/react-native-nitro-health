import type {
  HealthDataType,
  HealthSample,
  HealthSampleByDataType,
  WritableHealthDataType,
} from "react-native-nitro-health";

import type { NativeActiveEnergyBurnedSample } from "../../src/NativeActiveEnergyBurnedSample";
import type { NativeBasalBodyTemperatureSample } from "../../src/NativeBasalBodyTemperatureSample";
import type { NativeBloodGlucoseSample } from "../../src/NativeBloodGlucoseSample";
import type { NativeBloodPressureSample } from "../../src/NativeBloodPressureSample";
import type { NativeBodyFatSample } from "../../src/NativeBodyFatSample";
import type { NativeBodyMassSample } from "../../src/NativeBodyMassSample";
import type { NativeBodyTemperatureSample } from "../../src/NativeBodyTemperatureSample";
import type { NativeCyclingCadenceSample } from "../../src/NativeCyclingCadenceSample";
import type { NativeDistanceSample } from "../../src/NativeDistanceSample";
import type { NativeFloorsClimbedSample } from "../../src/NativeFloorsClimbedSample";
import type { NativeHealthChange } from "../../src/NativeHealthChange";
import type { NativeHealthWriteMetadata } from "../../src/NativeHealthWriteMetadata";
import type { NativeHealthWriteProvenance } from "../../src/NativeHealthWriteProvenance";
import type { NativeHeartRateSample } from "../../src/NativeHeartRateSample";
import type { NativeHeartRateVariabilitySample } from "../../src/NativeHeartRateVariabilitySample";
import type { NativeHeightSample } from "../../src/NativeHeightSample";
import type { NativeHydrationSample } from "../../src/NativeHydrationSample";
import type { NativeLeanBodyMassSample } from "../../src/NativeLeanBodyMassSample";
import type { NativeMenstrualFlowSample } from "../../src/NativeMenstrualFlowSample";
import type { NativeMindfulnessSample } from "../../src/NativeMindfulnessSample";
import type { NativeNutritionSample } from "../../src/NativeNutritionSample";
import type { NativeOxygenSaturationSample } from "../../src/NativeOxygenSaturationSample";
import type { NativeRespiratoryRateSample } from "../../src/NativeRespiratoryRateSample";
import type { NativeRestingHeartRateSample } from "../../src/NativeRestingHeartRateSample";
import type { NativeSleepSample } from "../../src/NativeSleepSample";
import type { NativeStepSample } from "../../src/NativeStepSample";
import type { NativeVo2MaxSample } from "../../src/NativeVo2MaxSample";
import type { NativeWheelchairPushesSample } from "../../src/NativeWheelchairPushesSample";
import type { NativeWorkoutSample } from "../../src/NativeWorkoutSample";
import { mockNitroHealth, nativeRecordMetadata } from "./support/mockNitroHealth";

jest.mock("react-native-nitro-modules", () => ({
  NitroModules: {
    createHybridObject: jest.fn(() => mockNitroHealth),
  },
}));

import { NitroHealth } from "react-native-nitro-health";

interface NativeSampleByDataType extends Record<HealthDataType, unknown> {
  steps: NativeStepSample;
  "heart-rate": NativeHeartRateSample;
  "blood-pressure": NativeBloodPressureSample;
  "blood-glucose": NativeBloodGlucoseSample;
  "body-temperature": NativeBodyTemperatureSample;
  "respiratory-rate": NativeRespiratoryRateSample;
  "body-fat": NativeBodyFatSample;
  "lean-body-mass": NativeLeanBodyMassSample;
  "basal-body-temperature": NativeBasalBodyTemperatureSample;
  "resting-heart-rate": NativeRestingHeartRateSample;
  "heart-rate-variability": NativeHeartRateVariabilitySample;
  distance: NativeDistanceSample;
  "active-energy-burned": NativeActiveEnergyBurnedSample;
  hydration: NativeHydrationSample;
  "floors-climbed": NativeFloorsClimbedSample;
  "oxygen-saturation": NativeOxygenSaturationSample;
  height: NativeHeightSample;
  "vo2-max": NativeVo2MaxSample;
  sleep: NativeSleepSample;
  "body-mass": NativeBodyMassSample;
  workout: NativeWorkoutSample;
  nutrition: NativeNutritionSample;
  mindfulness: NativeMindfulnessSample;
  "cycling-cadence": NativeCyclingCadenceSample;
  "wheelchair-pushes": NativeWheelchairPushesSample;
  "menstrual-flow": NativeMenstrualFlowSample;
}

type NativeChangeSampleField = {
  [K in keyof NativeHealthChange]-?: NonNullable<NativeHealthChange[K]> extends Array<unknown>
    ? K
    : never;
}[keyof NativeHealthChange];

type ReadCase<K extends HealthDataType> = {
  read: () => Promise<HealthSampleByDataType[K]>;
  change: NativeHealthChange;
};

type ReadMatrix = {
  [K in HealthDataType]: ReadCase<K>;
};

type WriteCase = {
  save: () => Promise<unknown>;
  nativeMetadata: () => NativeHealthWriteMetadata | undefined;
};

type WriteMatrix = {
  [K in WritableHealthDataType]: WriteCase;
};

const recordId = "metadata-record";

const startDate = new Date("2026-01-01T09:00:00.000Z");

const endDate = new Date("2026-01-01T09:30:00.000Z");

const startTimeMs = startDate.getTime();

const endTimeMs = endDate.getTime();

const query = { startDate, endDate };

const sampleMetadata = nativeRecordMetadata(
  recordId,
  "com.example.metadata",
  "Metadata Source",
  "automaticallyRecorded",
  { type: "smartDisplay", manufacturer: "Example", model: "Metadata Sensor" },
  { zoneOffset: "-05:00", timeZone: "America/New_York" },
);

const nativeSamples = {
  steps: { ...sampleMetadata, startTimeMs, endTimeMs, count: 1 },
  "heart-rate": { ...sampleMetadata, timeMs: startTimeMs, bpm: 60 },
  "blood-pressure": {
    ...sampleMetadata,
    timeMs: startTimeMs,
    systolicMmHg: 120,
    diastolicMmHg: 80,
  },
  "blood-glucose": { ...sampleMetadata, timeMs: startTimeMs, millimolesPerLiter: 5 },
  "body-temperature": { ...sampleMetadata, timeMs: startTimeMs, celsius: 36.5 },
  "respiratory-rate": { ...sampleMetadata, timeMs: startTimeMs, breathsPerMinute: 16 },
  "body-fat": { ...sampleMetadata, timeMs: startTimeMs, percentage: 20 },
  "lean-body-mass": { ...sampleMetadata, timeMs: startTimeMs, kilograms: 55 },
  "basal-body-temperature": { ...sampleMetadata, timeMs: startTimeMs, celsius: 36.4 },
  "resting-heart-rate": { ...sampleMetadata, timeMs: startTimeMs, bpm: 55 },
  "heart-rate-variability": {
    ...sampleMetadata,
    timeMs: startTimeMs,
    milliseconds: 40,
    method: "sdnn",
  },
  distance: {
    ...sampleMetadata,
    startTimeMs,
    endTimeMs,
    distanceMeters: 100,
    scope: "walkingRunning",
  },
  "active-energy-burned": { ...sampleMetadata, startTimeMs, endTimeMs, kilocalories: 10 },
  hydration: { ...sampleMetadata, startTimeMs, endTimeMs, milliliters: 250 },
  "floors-climbed": { ...sampleMetadata, startTimeMs, endTimeMs, floors: 2 },
  "oxygen-saturation": { ...sampleMetadata, timeMs: startTimeMs, percentage: 98 },
  height: { ...sampleMetadata, timeMs: startTimeMs, meters: 1.75 },
  "vo2-max": {
    ...sampleMetadata,
    timeMs: startTimeMs,
    millilitersPerKilogramPerMinute: 42,
  },
  sleep: {
    ...sampleMetadata,
    kind: "sessionEnvelope",
    startTimeMs,
    endTimeMs,
    stageData: "notReported",
  },
  "body-mass": { ...sampleMetadata, startTimeMs, endTimeMs, kilograms: 70 },
  nutrition: {
    ...sampleMetadata,
    startTimeMs,
    endTimeMs,
    foodName: "Chicken salad",
    mealType: "lunch",
    energyKilocalories: 640,
    proteinGrams: 42,
  },
  mindfulness: { ...sampleMetadata, startTimeMs, endTimeMs, androidSessionType: "breathing" },
  "cycling-cadence": { ...sampleMetadata, timeMs: startTimeMs, revolutionsPerMinute: 85.5 },
  "wheelchair-pushes": { ...sampleMetadata, startTimeMs, endTimeMs, count: 420 },
  "menstrual-flow": { ...sampleMetadata, startTimeMs, endTimeMs, flow: "medium" },
  workout: {
    ...sampleMetadata,
    startTimeMs,
    endTimeMs,
    elapsedDurationSeconds: 1800,
    activeDuration: { status: "notReported" },
    activity: { status: "unknown" },
    totalDistance: { status: "notReported" },
    totalActiveEnergyBurned: { status: "notReported" },
  },
} satisfies NativeSampleByDataType;

function nativeUpsert<K extends NativeChangeSampleField>(
  field: K,
  samples: NonNullable<NativeHealthChange[K]>,
): NativeHealthChange {
  return { type: "upsert", recordId, [field]: samples };
}

const readMatrix = {
  steps: {
    async read() {
      mockNitroHealth.readSteps.mockResolvedValue({ samples: [nativeSamples.steps] });

      return (await NitroHealth.readSteps(query)).samples[0];
    },
    change: nativeUpsert("stepSamples", [nativeSamples.steps]),
  },
  "heart-rate": {
    async read() {
      mockNitroHealth.readHeartRate.mockResolvedValue({ samples: [nativeSamples["heart-rate"]] });

      return (await NitroHealth.readHeartRate(query)).samples[0];
    },
    change: nativeUpsert("heartRateSamples", [nativeSamples["heart-rate"]]),
  },
  "blood-pressure": {
    async read() {
      mockNitroHealth.readBloodPressure.mockResolvedValue({
        samples: [nativeSamples["blood-pressure"]],
      });

      return (await NitroHealth.readBloodPressure(query)).samples[0];
    },
    change: nativeUpsert("bloodPressureSamples", [nativeSamples["blood-pressure"]]),
  },
  "blood-glucose": {
    async read() {
      mockNitroHealth.readBloodGlucose.mockResolvedValue({
        samples: [nativeSamples["blood-glucose"]],
      });

      return (await NitroHealth.readBloodGlucose(query)).samples[0];
    },
    change: nativeUpsert("bloodGlucoseSamples", [nativeSamples["blood-glucose"]]),
  },
  "body-temperature": {
    async read() {
      mockNitroHealth.readBodyTemperature.mockResolvedValue({
        samples: [nativeSamples["body-temperature"]],
      });

      return (await NitroHealth.readBodyTemperature(query)).samples[0];
    },
    change: nativeUpsert("bodyTemperatureSamples", [nativeSamples["body-temperature"]]),
  },
  "respiratory-rate": {
    async read() {
      mockNitroHealth.readRespiratoryRate.mockResolvedValue({
        samples: [nativeSamples["respiratory-rate"]],
      });

      return (await NitroHealth.readRespiratoryRate(query)).samples[0];
    },
    change: nativeUpsert("respiratoryRateSamples", [nativeSamples["respiratory-rate"]]),
  },
  "body-fat": {
    async read() {
      mockNitroHealth.readBodyFat.mockResolvedValue({ samples: [nativeSamples["body-fat"]] });

      return (await NitroHealth.readBodyFat(query)).samples[0];
    },
    change: nativeUpsert("bodyFatSamples", [nativeSamples["body-fat"]]),
  },
  "lean-body-mass": {
    async read() {
      mockNitroHealth.readLeanBodyMass.mockResolvedValue({
        samples: [nativeSamples["lean-body-mass"]],
      });

      return (await NitroHealth.readLeanBodyMass(query)).samples[0];
    },
    change: nativeUpsert("leanBodyMassSamples", [nativeSamples["lean-body-mass"]]),
  },
  "basal-body-temperature": {
    async read() {
      mockNitroHealth.readBasalBodyTemperature.mockResolvedValue({
        samples: [nativeSamples["basal-body-temperature"]],
      });

      return (await NitroHealth.readBasalBodyTemperature(query)).samples[0];
    },
    change: nativeUpsert("basalBodyTemperatureSamples", [nativeSamples["basal-body-temperature"]]),
  },
  "resting-heart-rate": {
    async read() {
      mockNitroHealth.readRestingHeartRate.mockResolvedValue({
        samples: [nativeSamples["resting-heart-rate"]],
      });

      return (await NitroHealth.readRestingHeartRate(query)).samples[0];
    },
    change: nativeUpsert("restingHeartRateSamples", [nativeSamples["resting-heart-rate"]]),
  },
  "heart-rate-variability": {
    async read() {
      mockNitroHealth.readHeartRateVariability.mockResolvedValue({
        samples: [nativeSamples["heart-rate-variability"]],
      });

      return (await NitroHealth.readHeartRateVariability(query)).samples[0];
    },
    change: nativeUpsert("heartRateVariabilitySamples", [nativeSamples["heart-rate-variability"]]),
  },
  distance: {
    async read() {
      mockNitroHealth.readDistance.mockResolvedValue({ samples: [nativeSamples.distance] });

      return (await NitroHealth.readDistance(query)).samples[0];
    },
    change: nativeUpsert("distanceSamples", [nativeSamples.distance]),
  },
  "active-energy-burned": {
    async read() {
      mockNitroHealth.readActiveEnergyBurned.mockResolvedValue({
        samples: [nativeSamples["active-energy-burned"]],
      });

      return (await NitroHealth.readActiveEnergyBurned(query)).samples[0];
    },
    change: nativeUpsert("activeEnergyBurnedSamples", [nativeSamples["active-energy-burned"]]),
  },
  hydration: {
    async read() {
      mockNitroHealth.readHydration.mockResolvedValue({ samples: [nativeSamples.hydration] });

      return (await NitroHealth.readHydration(query)).samples[0];
    },
    change: nativeUpsert("hydrationSamples", [nativeSamples.hydration]),
  },
  "floors-climbed": {
    async read() {
      mockNitroHealth.readFloorsClimbed.mockResolvedValue({
        samples: [nativeSamples["floors-climbed"]],
      });

      return (await NitroHealth.readFloorsClimbed(query)).samples[0];
    },
    change: nativeUpsert("floorsClimbedSamples", [nativeSamples["floors-climbed"]]),
  },
  "oxygen-saturation": {
    async read() {
      mockNitroHealth.readOxygenSaturation.mockResolvedValue({
        samples: [nativeSamples["oxygen-saturation"]],
      });

      return (await NitroHealth.readOxygenSaturation(query)).samples[0];
    },
    change: nativeUpsert("oxygenSaturationSamples", [nativeSamples["oxygen-saturation"]]),
  },
  height: {
    async read() {
      mockNitroHealth.readHeight.mockResolvedValue({ samples: [nativeSamples.height] });

      return (await NitroHealth.readHeight(query)).samples[0];
    },
    change: nativeUpsert("heightSamples", [nativeSamples.height]),
  },
  "vo2-max": {
    async read() {
      mockNitroHealth.readVo2Max.mockResolvedValue({ samples: [nativeSamples["vo2-max"]] });

      return (await NitroHealth.readVo2Max(query)).samples[0];
    },
    change: nativeUpsert("vo2MaxSamples", [nativeSamples["vo2-max"]]),
  },
  sleep: {
    async read() {
      mockNitroHealth.readSleepSamples.mockResolvedValue({ samples: [nativeSamples.sleep] });

      return (await NitroHealth.readSleepSamples(query)).samples[0];
    },
    change: nativeUpsert("sleepSamples", [nativeSamples.sleep]),
  },
  "body-mass": {
    async read() {
      mockNitroHealth.readBodyMass.mockResolvedValue({ samples: [nativeSamples["body-mass"]] });

      return (await NitroHealth.readBodyMass(query)).samples[0];
    },
    change: nativeUpsert("bodyMassSamples", [nativeSamples["body-mass"]]),
  },
  workout: {
    async read() {
      mockNitroHealth.readWorkouts.mockResolvedValue({ samples: [nativeSamples.workout] });

      return (await NitroHealth.readWorkouts(query)).samples[0];
    },
    change: nativeUpsert("workoutSamples", [nativeSamples.workout]),
  },
  nutrition: {
    async read() {
      mockNitroHealth.readNutrition.mockResolvedValue({ samples: [nativeSamples.nutrition] });

      return (await NitroHealth.readNutrition(query)).samples[0];
    },
    change: nativeUpsert("nutritionSamples", [nativeSamples.nutrition]),
  },
  mindfulness: {
    async read() {
      mockNitroHealth.readMindfulness.mockResolvedValue({ samples: [nativeSamples.mindfulness] });

      return (await NitroHealth.readMindfulness(query)).samples[0];
    },
    change: nativeUpsert("mindfulnessSamples", [nativeSamples.mindfulness]),
  },
  "cycling-cadence": {
    async read() {
      mockNitroHealth.readCyclingCadence.mockResolvedValue({
        samples: [nativeSamples["cycling-cadence"]],
      });

      return (await NitroHealth.readCyclingCadence(query)).samples[0];
    },
    change: nativeUpsert("cyclingCadenceSamples", [nativeSamples["cycling-cadence"]]),
  },
  "wheelchair-pushes": {
    async read() {
      mockNitroHealth.readWheelchairPushes.mockResolvedValue({
        samples: [nativeSamples["wheelchair-pushes"]],
      });

      return (await NitroHealth.readWheelchairPushes(query)).samples[0];
    },
    change: nativeUpsert("wheelchairPushesSamples", [nativeSamples["wheelchair-pushes"]]),
  },
  "menstrual-flow": {
    async read() {
      mockNitroHealth.readMenstrualFlow.mockResolvedValue({
        samples: [nativeSamples["menstrual-flow"]],
      });

      return (await NitroHealth.readMenstrualFlow(query)).samples[0];
    },
    change: nativeUpsert("menstrualFlowSamples", [nativeSamples["menstrual-flow"]]),
  },
} satisfies ReadMatrix;

const sync = { id: "metadata-sync-id", version: 4 } as const;

const device = {
  type: "smart-display",
  manufacturer: "Example",
  model: "Metadata Sensor",
} as const;

const publicWriteMetadata = {
  device,
  recordingMethod: "automatically-recorded",
  sync,
  timeZone: "America/New_York",
} as const;

const expectedNativeProvenance = {
  deviceType: "smartDisplay",
  deviceManufacturer: "Example",
  deviceModel: "Metadata Sensor",
  recordingMethod: "automaticallyRecorded",
} satisfies NativeHealthWriteProvenance;

const expectedNativeWriteMetadata = {
  provenance: expectedNativeProvenance,
  sync,
  timeZone: "America/New_York",
} satisfies NativeHealthWriteMetadata;

const expectedSampleMetadata = {
  identity: { kind: "record", id: recordId },
  origin: { identifier: "com.example.metadata", displayName: "Metadata Source" },
  device: {
    type: "smart-display",
    manufacturer: "Example",
    model: "Metadata Sensor",
  },
  recordingMethod: "automatically-recorded",
  zoneOffset: "-05:00",
  timeZone: "America/New_York",
} satisfies HealthSample;

const writeMatrix = {
  steps: {
    save: () => NitroHealth.saveSteps([{ ...publicWriteMetadata, startDate, endDate, count: 1 }]),
    nativeMetadata: () => mockNitroHealth.saveSteps.mock.calls[0]?.[0][0]?.writeMetadata,
  },
  "heart-rate": {
    save: () => NitroHealth.saveHeartRate([{ ...publicWriteMetadata, date: startDate, bpm: 60 }]),
    nativeMetadata: () => mockNitroHealth.saveHeartRate.mock.calls[0]?.[0][0]?.writeMetadata,
  },
  "blood-pressure": {
    save: () =>
      NitroHealth.saveBloodPressure([
        { ...publicWriteMetadata, date: startDate, systolicMmHg: 120, diastolicMmHg: 80 },
      ]),
    nativeMetadata: () => mockNitroHealth.saveBloodPressure.mock.calls[0]?.[0][0]?.writeMetadata,
  },
  "blood-glucose": {
    save: () =>
      NitroHealth.saveBloodGlucose([
        { ...publicWriteMetadata, date: startDate, millimolesPerLiter: 5 },
      ]),
    nativeMetadata: () => mockNitroHealth.saveBloodGlucose.mock.calls[0]?.[0][0]?.writeMetadata,
  },
  "body-temperature": {
    save: () =>
      NitroHealth.saveBodyTemperature([{ ...publicWriteMetadata, date: startDate, celsius: 36.5 }]),
    nativeMetadata: () => mockNitroHealth.saveBodyTemperature.mock.calls[0]?.[0][0]?.writeMetadata,
  },
  "respiratory-rate": {
    save: () =>
      NitroHealth.saveRespiratoryRate([
        { ...publicWriteMetadata, date: startDate, breathsPerMinute: 16 },
      ]),
    nativeMetadata: () => mockNitroHealth.saveRespiratoryRate.mock.calls[0]?.[0][0]?.writeMetadata,
  },
  "body-fat": {
    save: () =>
      NitroHealth.saveBodyFat([{ ...publicWriteMetadata, date: startDate, percentage: 20 }]),
    nativeMetadata: () => mockNitroHealth.saveBodyFat.mock.calls[0]?.[0][0]?.writeMetadata,
  },
  "lean-body-mass": {
    save: () =>
      NitroHealth.saveLeanBodyMass([{ ...publicWriteMetadata, date: startDate, kilograms: 55 }]),
    nativeMetadata: () => mockNitroHealth.saveLeanBodyMass.mock.calls[0]?.[0][0]?.writeMetadata,
  },
  "basal-body-temperature": {
    save: () =>
      NitroHealth.saveBasalBodyTemperature([
        { ...publicWriteMetadata, date: startDate, celsius: 36.4 },
      ]),
    nativeMetadata: () =>
      mockNitroHealth.saveBasalBodyTemperature.mock.calls[0]?.[0][0]?.writeMetadata,
  },
  "resting-heart-rate": {
    save: () =>
      NitroHealth.saveRestingHeartRate([{ ...publicWriteMetadata, date: startDate, bpm: 55 }]),
    nativeMetadata: () => mockNitroHealth.saveRestingHeartRate.mock.calls[0]?.[0][0]?.writeMetadata,
  },
  distance: {
    save: () =>
      NitroHealth.saveDistance([
        {
          ...publicWriteMetadata,
          scope: "walking-running",
          startDate,
          endDate,
          distanceMeters: 100,
        },
      ]),
    nativeMetadata: () => mockNitroHealth.saveDistance.mock.calls[0]?.[0][0]?.writeMetadata,
  },
  "active-energy-burned": {
    save: () =>
      NitroHealth.saveActiveEnergyBurned([
        { ...publicWriteMetadata, startDate, endDate, kilocalories: 10 },
      ]),
    nativeMetadata: () =>
      mockNitroHealth.saveActiveEnergyBurned.mock.calls[0]?.[0][0]?.writeMetadata,
  },
  hydration: {
    save: () =>
      NitroHealth.saveHydration([{ ...publicWriteMetadata, startDate, endDate, milliliters: 250 }]),
    nativeMetadata: () => mockNitroHealth.saveHydration.mock.calls[0]?.[0][0]?.writeMetadata,
  },
  "floors-climbed": {
    save: () =>
      NitroHealth.saveFloorsClimbed([{ ...publicWriteMetadata, startDate, endDate, floors: 2 }]),
    nativeMetadata: () => mockNitroHealth.saveFloorsClimbed.mock.calls[0]?.[0][0]?.writeMetadata,
  },
  "oxygen-saturation": {
    save: () =>
      NitroHealth.saveOxygenSaturation([
        { ...publicWriteMetadata, date: startDate, percentage: 98 },
      ]),
    nativeMetadata: () => mockNitroHealth.saveOxygenSaturation.mock.calls[0]?.[0][0]?.writeMetadata,
  },
  height: {
    save: () => NitroHealth.saveHeight([{ ...publicWriteMetadata, date: startDate, meters: 1.75 }]),
    nativeMetadata: () => mockNitroHealth.saveHeight.mock.calls[0]?.[0][0]?.writeMetadata,
  },
  "vo2-max": {
    save: () =>
      NitroHealth.saveVo2Max([
        { ...publicWriteMetadata, date: startDate, millilitersPerKilogramPerMinute: 42 },
      ]),
    nativeMetadata: () => mockNitroHealth.saveVo2Max.mock.calls[0]?.[0][0]?.writeMetadata,
  },
  sleep: {
    save: () => NitroHealth.saveSleepSessions([{ ...publicWriteMetadata, startDate, endDate }]),
    nativeMetadata: () => mockNitroHealth.saveSleepSessions.mock.calls[0]?.[0][0]?.writeMetadata,
  },
  "body-mass": {
    save: () =>
      NitroHealth.saveBodyMass([{ ...publicWriteMetadata, date: startDate, kilograms: 70 }]),
    nativeMetadata: () => mockNitroHealth.saveBodyMass.mock.calls[0]?.[0][0]?.writeMetadata,
  },
  workout: {
    save: () =>
      NitroHealth.saveWorkout({
        ...publicWriteMetadata,
        startDate,
        endDate,
        activityType: "walking",
      }),
    nativeMetadata: () => mockNitroHealth.saveWorkout.mock.calls[0]?.[0].writeMetadata,
  },
  nutrition: {
    save: () =>
      NitroHealth.saveNutrition([{ ...publicWriteMetadata, startDate, endDate, proteinGrams: 42 }]),
    nativeMetadata: () => mockNitroHealth.saveNutrition.mock.calls[0]?.[0][0]?.writeMetadata,
  },
  mindfulness: {
    save: () => NitroHealth.saveMindfulness([{ ...publicWriteMetadata, startDate, endDate }]),
    nativeMetadata: () => mockNitroHealth.saveMindfulness.mock.calls[0]?.[0][0]?.writeMetadata,
  },
  "cycling-cadence": {
    save: () =>
      NitroHealth.saveCyclingCadence([
        { ...publicWriteMetadata, date: startDate, revolutionsPerMinute: 85.5 },
      ]),
    nativeMetadata: () => mockNitroHealth.saveCyclingCadence.mock.calls[0]?.[0][0]?.writeMetadata,
  },
  "wheelchair-pushes": {
    save: () =>
      NitroHealth.saveWheelchairPushes([
        { ...publicWriteMetadata, startDate, endDate, count: 420 },
      ]),
    nativeMetadata: () => mockNitroHealth.saveWheelchairPushes.mock.calls[0]?.[0][0]?.writeMetadata,
  },
  "menstrual-flow": {
    save: () =>
      NitroHealth.saveMenstrualFlow([
        {
          ...publicWriteMetadata,
          date: startDate,
          flow: "medium",
          metadata: { ios: { isCycleStart: true } },
        },
      ]),
    nativeMetadata: () => mockNitroHealth.saveMenstrualFlow.mock.calls[0]?.[0][0]?.writeMetadata,
  },
} satisfies WriteMatrix;

// oxlint-disable-next-line typescript/no-unsafe-type-assertion -- Object.entries widens keys to string; readMatrix satisfies ReadMatrix, so each key is a HealthDataType paired with its own case.
const readCases = Object.entries(readMatrix) as Array<
  { [K in HealthDataType]: [K, (typeof readMatrix)[K]] }[HealthDataType]
>;

const writeCases = Object.entries(writeMatrix);

describe("NitroHealth scalar metadata matrices", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it.each(readCases)(
    "%s maps common metadata identically for reads and changes",
    async (dataType, descriptor) => {
      const readSample = await descriptor.read();

      expect(readSample).toMatchObject(expectedSampleMetadata);

      mockNitroHealth.getChanges.mockResolvedValue({
        changes: [descriptor.change],
        nextChangesToken: "next-token",
        hasMore: false,
        tokenExpired: false,
      });

      const changesResult = await NitroHealth.getChanges(dataType, "current-token");
      expect(changesResult.tokenExpired).toBe(false);

      if (changesResult.tokenExpired) {
        throw new Error("Expected a usable changes result");
      }

      const change = changesResult.changes[0];
      expect(change?.type).toBe("upsert");

      if (change?.type !== "upsert") {
        throw new Error("Expected an upsert change");
      }
      expect(change.samples).toEqual([readSample]);
    },
  );

  it.each(writeCases)(
    "%s writes scalar provenance with sync metadata",
    async (_dataType, descriptor) => {
      await descriptor.save();

      expect(descriptor.nativeMetadata()).toEqual(expectedNativeWriteMetadata);
    },
  );
});
