import type { HealthChangesResult } from "../HealthChangesResult";
import type { ChangeTrackedHealthDataType } from "../HealthDataType";
import { HealthError } from "../HealthError";
import type { HealthRecordChange } from "../HealthRecordChange";
import type { HealthSampleByDataType } from "../HealthSampleByDataType";
import type { HealthSampleIdentity } from "../HealthSampleIdentity";
import type { NativeHealthChange } from "../NativeHealthChange";
import type { NativeHealthChangesResult } from "../NativeHealthChangesResult";
import {
  makeActiveEnergyBurnedSample,
  makeBasalBodyTemperatureSample,
  makeBloodGlucoseSample,
  makeBloodPressureSample,
  makeBodyFatSample,
  makeBodyMassSample,
  makeBodyTemperatureSample,
  makeDistanceSample,
  makeFloorsClimbedSample,
  makeHeartRateSample,
  makeHeartRateVariabilitySample,
  makeHeightSample,
  makeHydrationSample,
  makeLeanBodyMassSample,
  makeNutritionSample,
  makeOxygenSaturationSample,
  makeRespiratoryRateSample,
  makeRestingHeartRateSample,
  makeSleepSample,
  makeStepSample,
  makeVo2MaxSample,
  makeWorkoutSample,
} from "./sampleOutputMapping";

const CHANGE_SAMPLE_FIELDS = [
  "stepSamples",
  "heartRateSamples",
  "bloodPressureSamples",
  "bloodGlucoseSamples",
  "bodyTemperatureSamples",
  "respiratoryRateSamples",
  "bodyFatSamples",
  "leanBodyMassSamples",
  "basalBodyTemperatureSamples",
  "restingHeartRateSamples",
  "heartRateVariabilitySamples",
  "distanceSamples",
  "activeEnergyBurnedSamples",
  "hydrationSamples",
  "floorsClimbedSamples",
  "oxygenSaturationSamples",
  "heightSamples",
  "vo2MaxSamples",
  "sleepSamples",
  "bodyMassSamples",
  "workoutSamples",
  "nutritionSamples",
] as const;

function assertNativeChangeIdentity(change: NativeHealthChange): void {
  if (typeof change.recordId !== "string" || change.recordId.trim() === "") {
    throw new HealthError("internal", "Native health change has an invalid recordId");
  }
}

function getRecordIdentity(identity: HealthSampleIdentity) {
  return identity.kind === "record" ? identity : identity.record;
}

function makeUpsertSamples(
  dataType: ChangeTrackedHealthDataType,
  change: NativeHealthChange,
): HealthRecordChange<ChangeTrackedHealthDataType> & { type: "upsert" } {
  const populatedFields = CHANGE_SAMPLE_FIELDS.filter((field) => change[field] !== undefined);

  if (populatedFields.length !== 1) {
    throw new HealthError(
      "internal",
      `Native '${dataType}' upsert must contain exactly one sample payload`,
    );
  }

  let samples: Array<HealthSampleByDataType[ChangeTrackedHealthDataType]>;

  switch (dataType) {
    case "steps":
      if (change.stepSamples === undefined) {
        throw new HealthError("internal", "Native 'steps' upsert is missing samples");
      }
      samples = change.stepSamples.map(makeStepSample);
      break;
    case "heartRate":
      if (change.heartRateSamples === undefined) {
        throw new HealthError("internal", "Native 'heartRate' upsert is missing samples");
      }
      samples = change.heartRateSamples.map(makeHeartRateSample);
      break;
    case "bloodPressure":
      if (change.bloodPressureSamples === undefined) {
        throw new HealthError("internal", "Native 'bloodPressure' upsert is missing samples");
      }
      samples = change.bloodPressureSamples.map(makeBloodPressureSample);
      break;
    case "bloodGlucose":
      if (change.bloodGlucoseSamples === undefined) {
        throw new HealthError("internal", "Native 'bloodGlucose' upsert is missing samples");
      }
      samples = change.bloodGlucoseSamples.map(makeBloodGlucoseSample);
      break;
    case "bodyTemperature":
      if (change.bodyTemperatureSamples === undefined) {
        throw new HealthError("internal", "Native 'bodyTemperature' upsert is missing samples");
      }
      samples = change.bodyTemperatureSamples.map(makeBodyTemperatureSample);
      break;
    case "respiratoryRate":
      if (change.respiratoryRateSamples === undefined) {
        throw new HealthError("internal", "Native 'respiratoryRate' upsert is missing samples");
      }
      samples = change.respiratoryRateSamples.map(makeRespiratoryRateSample);
      break;
    case "bodyFat":
      if (change.bodyFatSamples === undefined) {
        throw new HealthError("internal", "Native 'bodyFat' upsert is missing samples");
      }
      samples = change.bodyFatSamples.map(makeBodyFatSample);
      break;
    case "leanBodyMass":
      if (change.leanBodyMassSamples === undefined) {
        throw new HealthError("internal", "Native 'leanBodyMass' upsert is missing samples");
      }
      samples = change.leanBodyMassSamples.map(makeLeanBodyMassSample);
      break;
    case "basalBodyTemperature":
      if (change.basalBodyTemperatureSamples === undefined) {
        throw new HealthError(
          "internal",
          "Native 'basalBodyTemperature' upsert is missing samples",
        );
      }
      samples = change.basalBodyTemperatureSamples.map(makeBasalBodyTemperatureSample);
      break;
    case "restingHeartRate":
      if (change.restingHeartRateSamples === undefined) {
        throw new HealthError("internal", "Native 'restingHeartRate' upsert is missing samples");
      }
      samples = change.restingHeartRateSamples.map(makeRestingHeartRateSample);
      break;
    case "heartRateVariability":
      if (change.heartRateVariabilitySamples === undefined) {
        throw new HealthError(
          "internal",
          "Native 'heartRateVariability' upsert is missing samples",
        );
      }
      samples = change.heartRateVariabilitySamples.map(makeHeartRateVariabilitySample);
      break;
    case "distance":
      if (change.distanceSamples === undefined) {
        throw new HealthError("internal", "Native 'distance' upsert is missing samples");
      }
      samples = change.distanceSamples.map(makeDistanceSample);
      break;
    case "activeEnergyBurned":
      if (change.activeEnergyBurnedSamples === undefined) {
        throw new HealthError("internal", "Native 'activeEnergyBurned' upsert is missing samples");
      }
      samples = change.activeEnergyBurnedSamples.map(makeActiveEnergyBurnedSample);
      break;
    case "hydration":
      if (change.hydrationSamples === undefined) {
        throw new HealthError("internal", "Native 'hydration' upsert is missing samples");
      }
      samples = change.hydrationSamples.map(makeHydrationSample);
      break;
    case "floorsClimbed":
      if (change.floorsClimbedSamples === undefined) {
        throw new HealthError("internal", "Native 'floorsClimbed' upsert is missing samples");
      }
      samples = change.floorsClimbedSamples.map(makeFloorsClimbedSample);
      break;
    case "oxygenSaturation":
      if (change.oxygenSaturationSamples === undefined) {
        throw new HealthError("internal", "Native 'oxygenSaturation' upsert is missing samples");
      }
      samples = change.oxygenSaturationSamples.map(makeOxygenSaturationSample);
      break;
    case "height":
      if (change.heightSamples === undefined) {
        throw new HealthError("internal", "Native 'height' upsert is missing samples");
      }
      samples = change.heightSamples.map(makeHeightSample);
      break;
    case "vo2Max":
      if (change.vo2MaxSamples === undefined) {
        throw new HealthError("internal", "Native 'vo2Max' upsert is missing samples");
      }
      samples = change.vo2MaxSamples.map(makeVo2MaxSample);
      break;
    case "sleep":
      if (change.sleepSamples === undefined) {
        throw new HealthError("internal", "Native 'sleep' upsert is missing samples");
      }
      samples = change.sleepSamples.map(makeSleepSample);
      break;
    case "bodyMass":
      if (change.bodyMassSamples === undefined) {
        throw new HealthError("internal", "Native 'bodyMass' upsert is missing samples");
      }
      samples = change.bodyMassSamples.map(makeBodyMassSample);
      break;
    case "workout":
      if (change.workoutSamples === undefined) {
        throw new HealthError("internal", "Native 'workout' upsert is missing samples");
      }
      samples = change.workoutSamples.map(makeWorkoutSample);
      break;
    case "nutrition":
      if (change.nutritionSamples === undefined) {
        throw new HealthError("internal", "Native 'nutrition' upsert is missing samples");
      }
      samples = change.nutritionSamples.map(makeNutritionSample);
      break;
  }

  if (samples.some((sample) => getRecordIdentity(sample.identity).id !== change.recordId)) {
    throw new HealthError("internal", `Native '${dataType}' upsert samples do not match recordId`);
  }

  return {
    type: "upsert",
    record: { kind: "record", id: change.recordId },
    samples,
  };
}

function makeHealthRecordChange<T extends ChangeTrackedHealthDataType>(
  dataType: T,
  change: NativeHealthChange,
): HealthRecordChange<T> {
  assertNativeChangeIdentity(change);

  if (change.type === "delete") {
    if (CHANGE_SAMPLE_FIELDS.some((field) => change[field] !== undefined)) {
      throw new HealthError("internal", "Native delete change must not contain samples");
    }

    return {
      type: "delete",
      record: { kind: "record", id: change.recordId },
    };
  }

  if (change.type !== "upsert") {
    throw new HealthError("internal", `Unsupported native health change type: ${change.type}`);
  }

  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- makeUpsertSamples dispatches on the same dataType generic used by HealthRecordChange.
  return makeUpsertSamples(dataType, change) as HealthRecordChange<T>;
}

export function makeHealthChangesResult<T extends ChangeTrackedHealthDataType>(
  dataType: T,
  result: NativeHealthChangesResult,
): HealthChangesResult<T> {
  if (result.tokenExpired) {
    if (result.changes.length !== 0 || result.hasMore || result.nextChangesToken !== undefined) {
      throw new HealthError(
        "internal",
        "Expired native changes result contains usable change data",
      );
    }

    return { tokenExpired: true };
  }

  if (typeof result.nextChangesToken !== "string" || result.nextChangesToken.trim() === "") {
    throw new HealthError("internal", "Native changes result is missing nextChangesToken");
  }

  return {
    tokenExpired: false,
    changes: result.changes.map((change) => makeHealthRecordChange(dataType, change)),
    nextChangesToken: result.nextChangesToken,
    hasMore: result.hasMore,
  };
}
