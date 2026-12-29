import type { ActiveEnergyBurnedSample } from "../ActiveEnergyBurnedSample";
import type { BasalBodyTemperatureSample } from "../BasalBodyTemperatureSample";
import type { BloodGlucoseSample } from "../BloodGlucoseSample";
import type {
  AndroidBloodPressureBodyPosition,
  AndroidBloodPressureMeasurementLocation,
} from "../BloodPressureMetadata";
import type { BloodPressureSample } from "../BloodPressureSample";
import type { BodyFatSample } from "../BodyFatSample";
import type { BodyMassSample } from "../BodyMassSample";
import type {
  AndroidBodyTemperatureMeasurementLocation,
  IOSBodyTemperatureSensorLocation,
} from "../BodyTemperatureMetadata";
import type { BodyTemperatureSample } from "../BodyTemperatureSample";
import type { CyclingCadenceSample } from "../CyclingCadenceSample";
import type { DistanceSample } from "../DistanceSample";
import type { DistanceWriteResult } from "../DistanceScope";
import type { FloorsClimbedSample } from "../FloorsClimbedSample";
import { HealthError } from "../HealthError";
import type { HealthMetricValue } from "../HealthMetricValue";
import type { HealthSamplePage } from "../HealthSamplePage";
import type { HealthWriteResult } from "../HealthWriteResult";
import type { HeartRateSample } from "../HeartRateSample";
import type { HeartRateVariabilitySample } from "../HeartRateVariabilitySample";
import type { HeightSample } from "../HeightSample";
import type { HydrationSample } from "../HydrationSample";
import type { LeanBodyMassSample } from "../LeanBodyMassSample";
import type { MenstrualFlowSample } from "../MenstrualFlowSample";
import type { AndroidMindfulnessMetadata } from "../MindfulnessMetadata";
import type { MindfulnessSample } from "../MindfulnessSample";
import type { NativeActiveEnergyBurnedSample } from "../NativeActiveEnergyBurnedSample";
import type { NativeBasalBodyTemperatureSample } from "../NativeBasalBodyTemperatureSample";
import type { NativeBloodGlucoseSample } from "../NativeBloodGlucoseSample";
import type { NativeBloodPressureSample } from "../NativeBloodPressureSample";
import type { NativeBodyFatSample } from "../NativeBodyFatSample";
import type { NativeBodyMassSample } from "../NativeBodyMassSample";
import type { NativeBodyTemperatureSample } from "../NativeBodyTemperatureSample";
import type { NativeCyclingCadenceSample } from "../NativeCyclingCadenceSample";
import type { NativeDistanceSample } from "../NativeDistanceSample";
import type { NativeDistanceWriteResult } from "../NativeDistanceWriteResult";
import type { NativeFloorsClimbedSample } from "../NativeFloorsClimbedSample";
import type { NativeHealthMetricValue } from "../NativeHealthMetricValue";
import type { NativeHealthWriteResult } from "../NativeHealthWriteResult";
import type { NativeHeartRateSample } from "../NativeHeartRateSample";
import type { NativeHeartRateVariabilitySample } from "../NativeHeartRateVariabilitySample";
import type { NativeHeightSample } from "../NativeHeightSample";
import type { NativeHydrationSample } from "../NativeHydrationSample";
import type { NativeLeanBodyMassSample } from "../NativeLeanBodyMassSample";
import type { NativeMenstrualFlowSample } from "../NativeMenstrualFlowSample";
import type { NativeMindfulnessSample } from "../NativeMindfulnessSample";
import type { NativeNutritionSample } from "../NativeNutritionSample";
import type { NativeOxygenSaturationSample } from "../NativeOxygenSaturationSample";
import type { NativeRespiratoryRateSample } from "../NativeRespiratoryRateSample";
import type { NativeRestingHeartRateSample } from "../NativeRestingHeartRateSample";
import type { NativeSleepSample } from "../NativeSleepSample";
import type { NativeStepSample } from "../NativeStepSample";
import type { NativeVo2MaxSample } from "../NativeVo2MaxSample";
import type { NativeWheelchairPushesSample } from "../NativeWheelchairPushesSample";
import type { NativeWorkoutActivity } from "../NativeWorkoutActivity";
import type { NativeWorkoutSample } from "../NativeWorkoutSample";
import type { NutritionSample } from "../NutritionSample";
import type { OxygenSaturationSample } from "../OxygenSaturationSample";
import type { RespiratoryRateSample } from "../RespiratoryRateSample";
import type { RestingHeartRateSample } from "../RestingHeartRateSample";
import type { SleepSample, SleepSessionEnvelope } from "../SleepSample";
import type { AndroidSleepSessionMetadata } from "../SleepSessionMetadata";
import type { SleepStage } from "../SleepStage";
import type { StepSample } from "../StepSample";
import type { Vo2MaxSample } from "../Vo2MaxSample";
import type { WheelchairPushesSample } from "../WheelchairPushesSample";
import type { WorkoutActivity } from "../WorkoutActivity";
import type { WorkoutActivityType } from "../WorkoutActivityType";
import type { WorkoutSample } from "../WorkoutSample";
import { toPublicName } from "./nativeNames";
import { NUTRIENT_FIELDS } from "./nutrientFields";
import { makeHealthRecordingMethod, makeHealthSampleMetadata } from "./sampleMetadataMapping";

const SLEEP_STAGES = new Set<string>([
  "awake",
  "awake-in-bed",
  "asleep",
  "asleep-core",
  "asleep-deep",
  "asleep-rem",
  "out-of-bed",
  "unknown",
] satisfies Array<SleepStage>);

const WORKOUT_ACTIVITY_TYPES = new Set<string>([
  "american-football",
  "archery",
  "australian-football",
  "badminton",
  "barre",
  "baseball",
  "basketball",
  "bowling",
  "boxing",
  "calisthenics",
  "climbing",
  "core-training",
  "cricket",
  "cross-training",
  "curling",
  "cycling",
  "dance",
  "disc-sports",
  "elliptical",
  "equestrian-sports",
  "fencing",
  "fishing",
  "fitness-gaming",
  "flexibility",
  "golf",
  "gymnastics",
  "handball",
  "hand-cycling",
  "high-intensity-interval-training",
  "hiking",
  "hockey",
  "hunting",
  "jump-rope",
  "kickboxing",
  "lacrosse",
  "martial-arts",
  "mind-and-body",
  "mixed-cardio",
  "other",
  "paddle-sports",
  "paragliding",
  "pickleball",
  "pilates",
  "racquetball",
  "rowing",
  "rugby",
  "running",
  "sailing",
  "skating",
  "skiing",
  "snowboarding",
  "snow-sports",
  "soccer",
  "softball",
  "squash",
  "stair-climbing",
  "step-training",
  "strength-training",
  "surfing",
  "swim-bike-run",
  "swimming",
  "table-tennis",
  "tai-chi",
  "tennis",
  "track-and-field",
  "underwater-diving",
  "volleyball",
  "walking",
  "water-fitness",
  "water-polo",
  "water-sports",
  "wheelchair",
  "wrestling",
  "yoga",
] satisfies Array<WorkoutActivityType>);

function isSleepStage(value: string): value is SleepStage {
  return SLEEP_STAGES.has(value);
}

function isWorkoutActivityType(value: string): value is WorkoutActivityType {
  return WORKOUT_ACTIVITY_TYPES.has(value);
}

function makeBloodPressureBodyPosition(
  value: NonNullable<NativeBloodPressureSample["androidBodyPosition"]>,
): AndroidBloodPressureBodyPosition {
  switch (value) {
    case "unspecified":
      return "unknown";
    case "standingUp":
      return "standing-up";
    case "sittingDown":
      return "sitting-down";
    case "lyingDown":
      return "lying-down";
    case "reclining":
      return "reclining";
    default:
      throw new HealthError(
        "internal",
        `Unsupported native blood pressure body position: ${String(value)}`,
      );
  }
}

function makeBloodPressureMeasurementLocation(
  value: NonNullable<NativeBloodPressureSample["androidMeasurementLocation"]>,
): AndroidBloodPressureMeasurementLocation {
  switch (value) {
    case "unspecified":
      return "unknown";
    case "leftWrist":
      return "left-wrist";
    case "rightWrist":
      return "right-wrist";
    case "leftUpperArm":
      return "left-upper-arm";
    case "rightUpperArm":
      return "right-upper-arm";
    default:
      throw new HealthError(
        "internal",
        `Unsupported native blood pressure measurement location: ${String(value)}`,
      );
  }
}

function makeAndroidBodyTemperatureMeasurementLocation(
  value: NonNullable<NativeBodyTemperatureSample["androidMeasurementLocation"]>,
): AndroidBodyTemperatureMeasurementLocation {
  switch (value) {
    case "unspecified":
      return "unknown";
    case "armpit":
    case "finger":
    case "forehead":
    case "mouth":
    case "rectum":
    case "toe":
    case "ear":
    case "wrist":
    case "vagina":
      return value;
    case "temporalArtery":
      return "temporal-artery";
    default:
      throw new HealthError(
        "internal",
        `Unsupported native body temperature measurement location: ${String(value)}`,
      );
  }
}

function makeIOSBodyTemperatureSensorLocation(
  value: NonNullable<NativeBodyTemperatureSample["iosSensorLocation"]>,
): IOSBodyTemperatureSensorLocation {
  switch (value) {
    case "other":
    case "armpit":
    case "body":
    case "ear":
    case "finger":
    case "mouth":
    case "rectum":
    case "toe":
    case "forehead":
      return value;
    case "gastroIntestinal":
      return "gastro-intestinal";
    case "earDrum":
      return "ear-drum";
    case "temporalArtery":
      return "temporal-artery";
    default:
      throw new HealthError(
        "internal",
        `Unsupported native body temperature sensor location: ${String(value)}`,
      );
  }
}

function makeBodyTemperatureMetadata(
  sample: Pick<NativeBodyTemperatureSample, "androidMeasurementLocation" | "iosSensorLocation">,
): BodyTemperatureSample["metadata"] {
  let metadata: BodyTemperatureSample["metadata"];

  if (sample.androidMeasurementLocation !== undefined) {
    metadata = {
      android: {
        measurementLocation: makeAndroidBodyTemperatureMeasurementLocation(
          sample.androidMeasurementLocation,
        ),
      },
    };
  }

  if (sample.iosSensorLocation !== undefined) {
    metadata = {
      ...metadata,
      ios: { sensorLocation: makeIOSBodyTemperatureSensorLocation(sample.iosSensorLocation) },
    };
  }

  return metadata;
}

export function makeSamplePage<TNative, TSample>(
  page: { samples: Array<TNative>; nextCursor?: string },
  map: (sample: TNative) => TSample,
): HealthSamplePage<TSample> {
  const result: HealthSamplePage<TSample> = {
    samples: page.samples.map(map),
  };

  if (page.nextCursor !== undefined) {
    result.nextCursor = page.nextCursor;
  }

  return result;
}

export function makeDistanceScope(scope: NativeDistanceSample["scope"]): DistanceSample["scope"] {
  if (scope === "walkingRunning") {
    return "walking-running";
  }

  if (scope === "activityUnspecified") {
    return "activity-unspecified";
  }
  throw new HealthError("internal", `Unsupported native distance scope: ${String(scope)}`);
}

function makeHealthMetricValue(metric: NativeHealthMetricValue): HealthMetricValue {
  if (metric.status === "available") {
    if (typeof metric.value !== "number" || !Number.isFinite(metric.value)) {
      throw new HealthError("internal", "Available native health metric is missing a finite value");
    }

    return { status: "available", value: metric.value };
  }

  if (metric.value !== undefined) {
    throw new HealthError("internal", "Unavailable native health metric contains a value");
  }

  if (metric.status === "notReported") {
    return { status: "not-reported" };
  }

  if (metric.status === "unsupported") {
    return { status: "unsupported" };
  }

  if (metric.status === "permissionRequired") {
    return { status: "permission-required" };
  }
  throw new HealthError(
    "internal",
    `Unsupported native health metric status: ${String(metric.status)}`,
  );
}

function makeWorkoutActivity(activity: NativeWorkoutActivity): WorkoutActivity {
  if (activity.status === "unknown") {
    if (
      activity.type !== undefined ||
      activity.portability !== undefined ||
      activity.mapping !== undefined
    ) {
      throw new HealthError(
        "internal",
        "Unknown native workout activity contains known activity fields",
      );
    }

    return { status: "unknown" };
  }

  if (
    activity.status !== "known" ||
    activity.type === undefined ||
    activity.portability === undefined ||
    activity.mapping === undefined
  ) {
    throw new HealthError("internal", "Known native workout activity is incomplete");
  }

  const type = toPublicName(activity.type);

  if (!isWorkoutActivityType(type)) {
    throw new HealthError(
      "internal",
      `Unsupported normalized native workout activity: ${activity.type}`,
    );
  }

  if (activity.portability !== "portable" && activity.portability !== "readOnly") {
    throw new HealthError(
      "internal",
      `Unsupported native workout portability: ${String(activity.portability)}`,
    );
  }

  if (activity.mapping !== "exact" && activity.mapping !== "broadened") {
    throw new HealthError(
      "internal",
      `Unsupported native workout mapping fidelity: ${String(activity.mapping)}`,
    );
  }

  return {
    status: "known",
    type,
    portability: activity.portability === "readOnly" ? "read-only" : "portable",
    mapping: activity.mapping,
  };
}

export function makeStepSample(sample: NativeStepSample): StepSample {
  return {
    ...makeHealthSampleMetadata(sample.sampleMetadata),
    startDate: new Date(sample.startTimeMs),
    endDate: new Date(sample.endTimeMs),
    count: sample.count,
  };
}

export function makeDistanceSample(sample: NativeDistanceSample): DistanceSample {
  return {
    ...makeHealthSampleMetadata(sample.sampleMetadata),
    startDate: new Date(sample.startTimeMs),
    endDate: new Date(sample.endTimeMs),
    distanceMeters: sample.distanceMeters,
    scope: makeDistanceScope(sample.scope),
  };
}

export function makeActiveEnergyBurnedSample(
  sample: NativeActiveEnergyBurnedSample,
): ActiveEnergyBurnedSample {
  return {
    ...makeHealthSampleMetadata(sample.sampleMetadata),
    startDate: new Date(sample.startTimeMs),
    endDate: new Date(sample.endTimeMs),
    kilocalories: sample.kilocalories,
  };
}

export function makeHydrationSample(sample: NativeHydrationSample): HydrationSample {
  return {
    ...makeHealthSampleMetadata(sample.sampleMetadata),
    startDate: new Date(sample.startTimeMs),
    endDate: new Date(sample.endTimeMs),
    milliliters: sample.milliliters,
  };
}

export function makeNutritionSample(sample: NativeNutritionSample): NutritionSample {
  const nutrition: NutritionSample = {
    ...makeHealthSampleMetadata(sample.sampleMetadata),
    startDate: new Date(sample.startTimeMs),
    endDate: new Date(sample.endTimeMs),
  };

  if (sample.foodName !== undefined) {
    nutrition.foodName = sample.foodName;
  }

  if (sample.mealType !== undefined) {
    nutrition.mealType = sample.mealType;
  }

  for (const field of NUTRIENT_FIELDS) {
    const value = sample[field];

    if (value !== undefined) {
      nutrition[field] = value;
    }
  }

  return nutrition;
}

export function makeMindfulnessSample(sample: NativeMindfulnessSample): MindfulnessSample {
  const mindfulness: MindfulnessSample = {
    ...makeHealthSampleMetadata(sample.sampleMetadata),
    startDate: new Date(sample.startTimeMs),
    endDate: new Date(sample.endTimeMs),
  };

  const android: AndroidMindfulnessMetadata = {};

  if (sample.androidTitle !== undefined) {
    android.title = sample.androidTitle;
  }

  if (sample.androidNotes !== undefined) {
    android.notes = sample.androidNotes;
  }

  if (sample.androidSessionType !== undefined) {
    android.sessionType =
      sample.androidSessionType === "unspecified" ? "unknown" : sample.androidSessionType;
  }

  if (Object.keys(android).length > 0) {
    mindfulness.metadata = { android };
  }

  return mindfulness;
}

export function makeMenstrualFlowSample(sample: NativeMenstrualFlowSample): MenstrualFlowSample {
  const menstrualFlow: MenstrualFlowSample = {
    ...makeHealthSampleMetadata(sample.sampleMetadata),
    startDate: new Date(sample.startTimeMs),
    endDate: new Date(sample.endTimeMs),
    flow: sample.flow,
  };

  if (sample.iosIsCycleStart !== undefined) {
    menstrualFlow.metadata = { ios: { isCycleStart: sample.iosIsCycleStart } };
  }

  return menstrualFlow;
}

export function makeFloorsClimbedSample(sample: NativeFloorsClimbedSample): FloorsClimbedSample {
  return {
    ...makeHealthSampleMetadata(sample.sampleMetadata),
    startDate: new Date(sample.startTimeMs),
    endDate: new Date(sample.endTimeMs),
    floors: sample.floors,
  };
}

export function makeBodyMassSample(sample: NativeBodyMassSample): BodyMassSample {
  return {
    ...makeHealthSampleMetadata(sample.sampleMetadata),
    date: new Date(sample.startTimeMs),
    kilograms: sample.kilograms,
  };
}

export function makeHeartRateSample(sample: NativeHeartRateSample): HeartRateSample {
  return {
    ...makeHealthSampleMetadata(sample.sampleMetadata),
    date: new Date(sample.timeMs),
    bpm: sample.bpm,
  };
}

export function makeRestingHeartRateSample(
  sample: NativeRestingHeartRateSample,
): RestingHeartRateSample {
  return {
    ...makeHealthSampleMetadata(sample.sampleMetadata),
    date: new Date(sample.timeMs),
    bpm: sample.bpm,
  };
}

export function makeHeartRateVariabilitySample(
  sample: NativeHeartRateVariabilitySample,
): HeartRateVariabilitySample {
  if (sample.method !== "sdnn" && sample.method !== "rmssd") {
    throw new HealthError(
      "internal",
      `Unsupported native heart rate variability method: ${sample.method}`,
    );
  }

  return {
    ...makeHealthSampleMetadata(sample.sampleMetadata),
    date: new Date(sample.timeMs),
    milliseconds: sample.milliseconds,
    method: sample.method,
  };
}

export function makeBloodPressureSample(sample: NativeBloodPressureSample): BloodPressureSample {
  const hasBodyPosition = sample.androidBodyPosition !== undefined;
  const hasMeasurementLocation = sample.androidMeasurementLocation !== undefined;

  if (hasBodyPosition !== hasMeasurementLocation) {
    throw new HealthError("internal", "Native blood pressure metadata is incomplete");
  }

  let metadata: BloodPressureSample["metadata"];

  if (sample.androidBodyPosition !== undefined && sample.androidMeasurementLocation !== undefined) {
    metadata = {
      android: {
        bodyPosition: makeBloodPressureBodyPosition(sample.androidBodyPosition),
        measurementLocation: makeBloodPressureMeasurementLocation(
          sample.androidMeasurementLocation,
        ),
      },
    };
  }

  const result: BloodPressureSample = {
    ...makeHealthSampleMetadata(sample.sampleMetadata),
    date: new Date(sample.timeMs),
    systolicMmHg: sample.systolicMmHg,
    diastolicMmHg: sample.diastolicMmHg,
  };

  if (metadata !== undefined) {
    result.metadata = metadata;
  }

  return result;
}

export function makeBloodGlucoseSample(sample: NativeBloodGlucoseSample): BloodGlucoseSample {
  const androidFields = [
    sample.androidSpecimenSource,
    sample.androidMealType,
    sample.androidRelationToMeal,
  ];

  const androidFieldCount = androidFields.filter((field) => field !== undefined).length;

  if (androidFieldCount !== 0 && androidFieldCount !== androidFields.length) {
    throw new HealthError("internal", "Native blood glucose Android metadata is incomplete");
  }

  let metadata: BloodGlucoseSample["metadata"];

  if (
    sample.androidSpecimenSource !== undefined &&
    sample.androidMealType !== undefined &&
    sample.androidRelationToMeal !== undefined
  ) {
    const specimenSource = {
      unspecified: "unknown",
      interstitialFluid: "interstitial-fluid",
      capillaryBlood: "capillary-blood",
      plasma: "plasma",
      serum: "serum",
      tears: "tears",
      wholeBlood: "whole-blood",
    } as const;

    const mealType = {
      unspecified: "unknown",
      breakfast: "breakfast",
      lunch: "lunch",
      dinner: "dinner",
      snack: "snack",
    } as const;

    const relationToMeal = {
      unspecified: "unknown",
      general: "general",
      fasting: "fasting",
      beforeMeal: "before-meal",
      afterMeal: "after-meal",
    } as const;

    metadata = {
      android: {
        specimenSource: specimenSource[sample.androidSpecimenSource],
        mealType: mealType[sample.androidMealType],
        relationToMeal: relationToMeal[sample.androidRelationToMeal],
      },
    };
  }

  if (sample.iosMealTime !== undefined) {
    metadata = { ...metadata, ios: { mealTime: sample.iosMealTime } };
  }

  const result: BloodGlucoseSample = {
    ...makeHealthSampleMetadata(sample.sampleMetadata),
    date: new Date(sample.timeMs),
    millimolesPerLiter: sample.millimolesPerLiter,
  };

  if (metadata !== undefined) {
    result.metadata = metadata;
  }

  return result;
}

export function makeBodyTemperatureSample(
  sample: NativeBodyTemperatureSample,
): BodyTemperatureSample {
  const metadata = makeBodyTemperatureMetadata(sample);

  const result: BodyTemperatureSample = {
    ...makeHealthSampleMetadata(sample.sampleMetadata),
    date: new Date(sample.timeMs),
    celsius: sample.celsius,
  };

  if (metadata !== undefined) {
    result.metadata = metadata;
  }

  return result;
}

export function makeRespiratoryRateSample(
  sample: NativeRespiratoryRateSample,
): RespiratoryRateSample {
  return {
    ...makeHealthSampleMetadata(sample.sampleMetadata),
    date: new Date(sample.timeMs),
    breathsPerMinute: sample.breathsPerMinute,
  };
}

export function makeWheelchairPushesSample(
  sample: NativeWheelchairPushesSample,
): WheelchairPushesSample {
  return {
    ...makeHealthSampleMetadata(sample.sampleMetadata),
    startDate: new Date(sample.startTimeMs),
    endDate: new Date(sample.endTimeMs),
    count: sample.count,
  };
}

export function makeCyclingCadenceSample(sample: NativeCyclingCadenceSample): CyclingCadenceSample {
  return {
    ...makeHealthSampleMetadata(sample.sampleMetadata),
    date: new Date(sample.timeMs),
    revolutionsPerMinute: sample.revolutionsPerMinute,
  };
}

export function makeBodyFatSample(sample: NativeBodyFatSample): BodyFatSample {
  return {
    ...makeHealthSampleMetadata(sample.sampleMetadata),
    date: new Date(sample.timeMs),
    percentage: sample.percentage,
  };
}

export function makeLeanBodyMassSample(sample: NativeLeanBodyMassSample): LeanBodyMassSample {
  return {
    ...makeHealthSampleMetadata(sample.sampleMetadata),
    date: new Date(sample.timeMs),
    kilograms: sample.kilograms,
  };
}

export function makeBasalBodyTemperatureSample(
  sample: NativeBasalBodyTemperatureSample,
): BasalBodyTemperatureSample {
  const metadata = makeBodyTemperatureMetadata(sample);

  const result: BasalBodyTemperatureSample = {
    ...makeHealthSampleMetadata(sample.sampleMetadata),
    date: new Date(sample.timeMs),
    celsius: sample.celsius,
  };

  if (metadata !== undefined) {
    result.metadata = metadata;
  }

  return result;
}

export function makeOxygenSaturationSample(
  sample: NativeOxygenSaturationSample,
): OxygenSaturationSample {
  return {
    ...makeHealthSampleMetadata(sample.sampleMetadata),
    date: new Date(sample.timeMs),
    percentage: sample.percentage,
  };
}

export function makeHeightSample(sample: NativeHeightSample): HeightSample {
  return {
    ...makeHealthSampleMetadata(sample.sampleMetadata),
    date: new Date(sample.timeMs),
    meters: sample.meters,
  };
}

export function makeVo2MaxSample(sample: NativeVo2MaxSample): Vo2MaxSample {
  const androidMeasurementMethod = {
    other: "other",
    metabolicCart: "metabolic-cart",
    heartRateRatio: "heart-rate-ratio",
    cooperTest: "cooper-test",
    multistageFitnessTest: "multistage-fitness-test",
    rockportFitnessTest: "rockport-fitness-test",
  } as const;

  const iosTestType = {
    maxExercise: "max-exercise",
    predictionSubMaxExercise: "prediction-sub-max-exercise",
    predictionNonExercise: "prediction-non-exercise",
    predictionStepTest: "prediction-step-test",
  } as const;

  let metadata: Vo2MaxSample["metadata"];

  if (sample.androidMeasurementMethod !== undefined) {
    metadata = {
      android: {
        measurementMethod: androidMeasurementMethod[sample.androidMeasurementMethod],
      },
    };
  }

  if (sample.iosTestType !== undefined) {
    metadata = { ...metadata, ios: { testType: iosTestType[sample.iosTestType] } };
  }

  const result: Vo2MaxSample = {
    ...makeHealthSampleMetadata(sample.sampleMetadata),
    date: new Date(sample.timeMs),
    millilitersPerKilogramPerMinute: sample.millilitersPerKilogramPerMinute,
  };

  if (metadata !== undefined) {
    result.metadata = metadata;
  }

  return result;
}

export function makeSleepSample(sample: NativeSleepSample): SleepSample {
  const base = {
    ...makeHealthSampleMetadata(sample.sampleMetadata),
    startDate: new Date(sample.startTimeMs),
    endDate: new Date(sample.endTimeMs),
  };

  if (sample.kind === "sessionEnvelope") {
    if (sample.stage !== undefined || sample.stageData === undefined) {
      throw new HealthError("internal", "Native sleep session envelope has invalid stage fields");
    }

    let android: AndroidSleepSessionMetadata | undefined;

    if (sample.androidTitle !== undefined) {
      android = { title: sample.androidTitle };
    }

    if (sample.androidNotes !== undefined) {
      android = { ...android, notes: sample.androidNotes };
    }

    const envelope: SleepSessionEnvelope = {
      ...base,
      kind: "session-envelope",
      stageData: sample.stageData === "notReported" ? "not-reported" : sample.stageData,
    };

    if (android !== undefined) {
      envelope.metadata = { android };
    }

    return envelope;
  }

  if (sample.kind === "stage") {
    if (sample.stage === undefined || sample.stageData !== undefined) {
      throw new HealthError("internal", "Native sleep stage has invalid stage fields");
    }

    const stage = toPublicName(sample.stage);

    if (!isSleepStage(stage)) {
      throw new HealthError("internal", `Unsupported native sleep stage: ${sample.stage}`);
    }

    return { ...base, kind: "stage", stage };
  }

  throw new HealthError("internal", `Unsupported native sleep sample kind: ${String(sample.kind)}`);
}

export function makeWorkoutSample(sample: NativeWorkoutSample): WorkoutSample {
  return {
    ...makeHealthSampleMetadata(sample.sampleMetadata),
    startDate: new Date(sample.startTimeMs),
    endDate: new Date(sample.endTimeMs),
    elapsedDurationSeconds: sample.elapsedDurationSeconds,
    activeDurationSeconds: makeHealthMetricValue(sample.activeDuration),
    activity: makeWorkoutActivity(sample.activity),
    displayName: sample.title ?? sample.brandName,
    totalDistanceMeters: makeHealthMetricValue(sample.totalDistance),
    totalActiveEnergyBurnedKilocalories: makeHealthMetricValue(sample.totalActiveEnergyBurned),
  };
}

export function makeHealthWriteResult(
  result: NativeHealthWriteResult,
  expectedCount: number,
): HealthWriteResult {
  if (result.storedRecordingMethods.length !== expectedCount) {
    throw new HealthError(
      "internal",
      `Native write returned ${result.storedRecordingMethods.length} recording methods for ${expectedCount} inputs`,
    );
  }

  return {
    status: "completed",
    storedRecordingMethods: result.storedRecordingMethods.map(makeHealthRecordingMethod),
  };
}

export function makeDistanceWriteResult(
  result: NativeDistanceWriteResult,
  expectedCount: number,
): DistanceWriteResult {
  return {
    ...makeHealthWriteResult(result, expectedCount),
    storedScope: makeDistanceScope(result.storedScope),
  };
}
