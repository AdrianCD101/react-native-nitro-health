import type { ActiveEnergyBurnedSampleInput } from "../ActiveEnergyBurnedSampleInput";
import type { BasalBodyTemperatureSampleInput } from "../BasalBodyTemperatureSampleInput";
import type {
  AndroidBloodGlucoseMealType,
  AndroidBloodGlucoseRelationToMeal,
  AndroidBloodGlucoseSpecimenSource,
  IOSBloodGlucoseMealTime,
} from "../BloodGlucoseMetadata";
import type { BloodGlucoseSampleInput } from "../BloodGlucoseSampleInput";
import type {
  AndroidBloodPressureBodyPosition,
  AndroidBloodPressureMeasurementLocation,
} from "../BloodPressureMetadata";
import type { BloodPressureSampleInput } from "../BloodPressureSampleInput";
import type { BodyFatSampleInput } from "../BodyFatSampleInput";
import type { BodyMassSampleInput } from "../BodyMassSampleInput";
import type {
  AndroidBodyTemperatureMeasurementLocation,
  IOSBodyTemperatureSensorLocation,
} from "../BodyTemperatureMetadata";
import type { BodyTemperatureSampleInput } from "../BodyTemperatureSampleInput";
import type { CyclingCadenceSampleInput } from "../CyclingCadenceSampleInput";
import type { DistanceSampleInput } from "../DistanceSampleInput";
import type { FloorsClimbedSampleInput } from "../FloorsClimbedSampleInput";
import { HealthError } from "../HealthError";
import type { HeartRateSampleInput } from "../HeartRateSampleInput";
import type { HeightSampleInput } from "../HeightSampleInput";
import type { HydrationSampleInput } from "../HydrationSampleInput";
import type { LeanBodyMassSampleInput } from "../LeanBodyMassSampleInput";
import type { WritableMenstrualFlowLevel } from "../MenstrualFlowLevel";
import type { MenstrualFlowSampleInput } from "../MenstrualFlowSampleInput";
import type { AndroidMindfulnessSessionType } from "../MindfulnessMetadata";
import type { MindfulnessSampleInput } from "../MindfulnessSampleInput";
import type { NativeActiveEnergyBurnedSampleInput } from "../NativeActiveEnergyBurnedSampleInput";
import type { NativeBasalBodyTemperatureSampleInput } from "../NativeBasalBodyTemperatureSampleInput";
import type { NativeBloodGlucoseSampleInput } from "../NativeBloodGlucoseSampleInput";
import type { NativeBloodPressureSampleInput } from "../NativeBloodPressureSampleInput";
import type { NativeBodyFatSampleInput } from "../NativeBodyFatSampleInput";
import type { NativeBodyMassSampleInput } from "../NativeBodyMassSampleInput";
import type { NativeBodyTemperatureSampleInput } from "../NativeBodyTemperatureSampleInput";
import type { NativeCyclingCadenceSampleInput } from "../NativeCyclingCadenceSampleInput";
import type { NativeDistanceSampleInput } from "../NativeDistanceSampleInput";
import type { NativeFloorsClimbedSampleInput } from "../NativeFloorsClimbedSampleInput";
import type { NativeHeartRateSampleInput } from "../NativeHeartRateSampleInput";
import type { NativeHeightSampleInput } from "../NativeHeightSampleInput";
import type { NativeHydrationSampleInput } from "../NativeHydrationSampleInput";
import type { NativeLeanBodyMassSampleInput } from "../NativeLeanBodyMassSampleInput";
import type { NativeMenstrualFlowSampleInput } from "../NativeMenstrualFlowSampleInput";
import type { NativeMindfulnessSampleInput } from "../NativeMindfulnessSampleInput";
import type { NativeMindfulnessSessionType } from "../NativeMindfulnessSessionType";
import type { NativeNutritionSampleInput } from "../NativeNutritionSampleInput";
import type { NativeOxygenSaturationSampleInput } from "../NativeOxygenSaturationSampleInput";
import type { NativeRespiratoryRateSampleInput } from "../NativeRespiratoryRateSampleInput";
import type { NativeRestingHeartRateSampleInput } from "../NativeRestingHeartRateSampleInput";
import type { NativeSleepSessionInput } from "../NativeSleepSessionInput";
import type { NativeSleepSessionStageInput } from "../NativeSleepSessionStageInput";
import type { NativeStepSampleInput } from "../NativeStepSampleInput";
import type { NativeVo2MaxSampleInput } from "../NativeVo2MaxSampleInput";
import type { NativeWheelchairPushesSampleInput } from "../NativeWheelchairPushesSampleInput";
import type { NativeWorkoutSampleInput } from "../NativeWorkoutSampleInput";
import type { Nutrient } from "../Nutrient";
import type { NutritionMealType } from "../NutritionMealType";
import type { NutritionSampleInput } from "../NutritionSampleInput";
import type { OxygenSaturationSampleInput } from "../OxygenSaturationSampleInput";
import type { RespiratoryRateSampleInput } from "../RespiratoryRateSampleInput";
import type { RestingHeartRateSampleInput } from "../RestingHeartRateSampleInput";
import type { SleepSessionInput } from "../SleepSessionInput";
import type { WritableSleepStage } from "../SleepSessionStageInput";
import type { StepSampleInput } from "../StepSampleInput";
import type { AndroidVo2MaxMeasurementMethod, IOSVo2MaxTestType } from "../Vo2MaxMetadata";
import type { Vo2MaxSampleInput } from "../Vo2MaxSampleInput";
import type { WheelchairPushesSampleInput } from "../WheelchairPushesSampleInput";
import type { WorkoutSampleInput } from "../WorkoutSampleInput";
import type { WritableWorkoutActivityType } from "../WritableWorkoutActivityType";
import { renamedMessage, toNativeName } from "./nativeNames";
import { NUTRIENT_FIELDS } from "./nutrientFields";
import { makeNativeWriteMetadata } from "./sampleMetadataMapping";
import {
  assertSampleBetween,
  assertSampleGreaterThanZero,
  assertSampleInterval,
  assertSampleMaxValue,
  assertSampleNonNegativeNumber,
  assertSamplePositiveInteger,
  assertStartBeforeEnd,
  assertValidSampleDate,
  dateToTimeMs,
} from "./validation";

// Upper bounds mirror Health Connect's record constraints (connect-client 1.1.0) so inputs
// behave identically on both platforms instead of passing on iOS and throwing a raw
// IllegalArgumentException on Android.
const MAX_STEP_COUNT = 1_000_000;

const MAX_PUSH_COUNT = 1_000_000;

const MAX_DISTANCE_METERS = 1_000_000;

const MAX_KILOCALORIES = 1_000_000;

const MAX_MILLILITERS = 100_000;

const MAX_FLOORS = 1_000_000;

const MIN_BPM = 1;

const MAX_BPM = 300;

const MIN_SYSTOLIC_MMHG = 20;

const MAX_SYSTOLIC_MMHG = 200;

const MIN_DIASTOLIC_MMHG = 10;

const MAX_DIASTOLIC_MMHG = 180;

const MIN_MILLIMOLES_PER_LITER = 0.5;

const MAX_MILLIMOLES_PER_LITER = 50;

const MIN_CELSIUS = 20;

const MAX_CELSIUS = 45;

const MIN_BREATHS_PER_MINUTE = 0;

const MAX_BREATHS_PER_MINUTE = 120;

const MIN_REVOLUTIONS_PER_MINUTE = 0;

const MAX_REVOLUTIONS_PER_MINUTE = 10_000;

const MAX_KILOGRAMS = 1000;

const MAX_HEIGHT_METERS = 3;

const MIN_VO2_MAX = 0;

const MAX_VO2_MAX = 100;

const MAX_NUTRIENT_VALUE = 100_000;

const NUTRITION_MEAL_TYPES = new Set<NutritionMealType>(["breakfast", "lunch", "dinner", "snack"]);

const BLOOD_PRESSURE_BODY_POSITIONS = {
  unknown: "unspecified",
  "standing-up": "standingUp",
  "sitting-down": "sittingDown",
  "lying-down": "lyingDown",
  reclining: "reclining",
} as const satisfies Record<
  AndroidBloodPressureBodyPosition,
  NativeBloodPressureSampleInput["androidBodyPosition"]
>;

const BLOOD_PRESSURE_MEASUREMENT_LOCATIONS = {
  unknown: "unspecified",
  "left-wrist": "leftWrist",
  "right-wrist": "rightWrist",
  "left-upper-arm": "leftUpperArm",
  "right-upper-arm": "rightUpperArm",
} as const satisfies Record<
  AndroidBloodPressureMeasurementLocation,
  NativeBloodPressureSampleInput["androidMeasurementLocation"]
>;

const BLOOD_GLUCOSE_SPECIMEN_SOURCES = {
  unknown: "unspecified",
  "interstitial-fluid": "interstitialFluid",
  "capillary-blood": "capillaryBlood",
  plasma: "plasma",
  serum: "serum",
  tears: "tears",
  "whole-blood": "wholeBlood",
} as const satisfies Record<
  AndroidBloodGlucoseSpecimenSource,
  NativeBloodGlucoseSampleInput["androidSpecimenSource"]
>;

const BLOOD_GLUCOSE_MEAL_TYPES = {
  unknown: "unspecified",
  breakfast: "breakfast",
  lunch: "lunch",
  dinner: "dinner",
  snack: "snack",
} as const satisfies Record<
  AndroidBloodGlucoseMealType,
  NativeBloodGlucoseSampleInput["androidMealType"]
>;

const BLOOD_GLUCOSE_MEAL_RELATIONS = {
  unknown: "unspecified",
  general: "general",
  fasting: "fasting",
  "before-meal": "beforeMeal",
  "after-meal": "afterMeal",
} as const satisfies Record<
  AndroidBloodGlucoseRelationToMeal,
  NativeBloodGlucoseSampleInput["androidRelationToMeal"]
>;

const BLOOD_GLUCOSE_MEAL_TIMES = {
  preprandial: "preprandial",
  postprandial: "postprandial",
} as const satisfies Record<IOSBloodGlucoseMealTime, NativeBloodGlucoseSampleInput["iosMealTime"]>;

const VO2_MAX_MEASUREMENT_METHODS = {
  other: "other",
  "metabolic-cart": "metabolicCart",
  "heart-rate-ratio": "heartRateRatio",
  "cooper-test": "cooperTest",
  "multistage-fitness-test": "multistageFitnessTest",
  "rockport-fitness-test": "rockportFitnessTest",
} as const satisfies Record<
  AndroidVo2MaxMeasurementMethod,
  NativeVo2MaxSampleInput["androidMeasurementMethod"]
>;

const VO2_MAX_TEST_TYPES = {
  "max-exercise": "maxExercise",
  "prediction-sub-max-exercise": "predictionSubMaxExercise",
  "prediction-non-exercise": "predictionNonExercise",
  "prediction-step-test": "predictionStepTest",
} as const satisfies Record<IOSVo2MaxTestType, NativeVo2MaxSampleInput["iosTestType"]>;

const BODY_TEMPERATURE_MEASUREMENT_LOCATIONS = {
  unknown: "unspecified",
  armpit: "armpit",
  finger: "finger",
  forehead: "forehead",
  mouth: "mouth",
  rectum: "rectum",
  toe: "toe",
  ear: "ear",
  wrist: "wrist",
  vagina: "vagina",
  "temporal-artery": "temporalArtery",
} as const satisfies Record<
  AndroidBodyTemperatureMeasurementLocation,
  NativeBodyTemperatureSampleInput["androidMeasurementLocation"]
>;

const BODY_TEMPERATURE_SENSOR_LOCATIONS = {
  other: "other",
  armpit: "armpit",
  body: "body",
  ear: "ear",
  finger: "finger",
  mouth: "mouth",
  rectum: "rectum",
  toe: "toe",
  forehead: "forehead",
  "gastro-intestinal": "gastroIntestinal",
  "ear-drum": "earDrum",
  "temporal-artery": "temporalArtery",
} as const satisfies Record<
  IOSBodyTemperatureSensorLocation,
  NativeBodyTemperatureSampleInput["iosSensorLocation"]
>;

const WRITABLE_SLEEP_STAGES = new Set<string>([
  "awake",
  "asleep",
  "asleep-core",
  "asleep-deep",
  "asleep-rem",
] satisfies Array<WritableSleepStage>);

const WRITABLE_WORKOUT_ACTIVITY_TYPES = new Set<string>([
  "american-football",
  "australian-football",
  "badminton",
  "baseball",
  "basketball",
  "boxing",
  "climbing",
  "cricket",
  "cross-training",
  "cycling",
  "dance",
  "disc-sports",
  "elliptical",
  "fencing",
  "flexibility",
  "golf",
  "gymnastics",
  "handball",
  "high-intensity-interval-training",
  "hiking",
  "hockey",
  "martial-arts",
  "mind-and-body",
  "other",
  "paddle-sports",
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
  "strength-training",
  "surfing",
  "swimming",
  "table-tennis",
  "tennis",
  "volleyball",
  "walking",
  "water-polo",
  "wheelchair",
  "yoga",
] satisfies Array<WritableWorkoutActivityType>);

function isWritableSleepStage(value: string): boolean {
  return WRITABLE_SLEEP_STAGES.has(value);
}

function isWritableWorkoutActivityType(value: string): boolean {
  return WRITABLE_WORKOUT_ACTIVITY_TYPES.has(value);
}

function makeSampleInterval(sample: { startDate: Date; endDate: Date }, index: number) {
  const startTimeMs = assertValidSampleDate(sample.startDate, index, "startDate");
  const endTimeMs = assertValidSampleDate(sample.endDate, index, "endDate");

  assertSampleInterval(startTimeMs, endTimeMs, index);

  return { startTimeMs, endTimeMs };
}

function makeSampleInstant(sample: { date: Date }, index: number): number {
  return assertValidSampleDate(sample.date, index, "date");
}

function makeNativeMetadataValue<Name extends string, Native>(
  nativeValues: Record<Name, Native>,
  value: Name | undefined,
  label: string,
): Native | undefined {
  if (value === undefined) {
    return undefined;
  }

  const names = Object.keys(nativeValues);

  if (!names.includes(value)) {
    const renamed = renamedMessage(value, (name) => names.includes(name));

    throw new HealthError(
      "invalid-argument",
      renamed === undefined ? `${label} is unsupported` : `${label}: ${renamed}`,
    );
  }

  return nativeValues[value];
}

function makeNativeBloodPressureMetadata(
  metadata: BloodPressureSampleInput["metadata"],
  index: number,
): Pick<NativeBloodPressureSampleInput, "androidBodyPosition" | "androidMeasurementLocation"> {
  if (metadata === undefined) {
    return {};
  }

  if (typeof metadata !== "object" || metadata === null || Array.isArray(metadata)) {
    throw new HealthError("invalid-argument", `samples[${index}]: metadata must be an object`);
  }

  const unsupportedPlatform = Object.keys(metadata).find((key) => key !== "android");

  if (unsupportedPlatform !== undefined) {
    throw new HealthError(
      "invalid-argument",
      `samples[${index}]: metadata.${unsupportedPlatform} is unsupported`,
    );
  }

  const android = metadata.android;

  if (android === undefined) {
    return {};
  }

  if (typeof android !== "object" || android === null || Array.isArray(android)) {
    throw new HealthError(
      "invalid-argument",
      `samples[${index}]: metadata.android must be an object`,
    );
  }

  const supportedKeys = new Set(["bodyPosition", "measurementLocation"]);
  const unsupportedKey = Object.keys(android).find((key) => !supportedKeys.has(key));

  if (unsupportedKey !== undefined) {
    throw new HealthError(
      "invalid-argument",
      `samples[${index}]: metadata.android.${unsupportedKey} is unsupported`,
    );
  }

  const androidBodyPosition = makeNativeMetadataValue(
    BLOOD_PRESSURE_BODY_POSITIONS,
    android.bodyPosition,
    `samples[${index}]: metadata.android.bodyPosition`,
  );

  const androidMeasurementLocation = makeNativeMetadataValue(
    BLOOD_PRESSURE_MEASUREMENT_LOCATIONS,
    android.measurementLocation,
    `samples[${index}]: metadata.android.measurementLocation`,
  );

  const result: Pick<
    NativeBloodPressureSampleInput,
    "androidBodyPosition" | "androidMeasurementLocation"
  > = {};

  if (androidBodyPosition !== undefined) {
    result.androidBodyPosition = androidBodyPosition;
  }

  if (androidMeasurementLocation !== undefined) {
    result.androidMeasurementLocation = androidMeasurementLocation;
  }

  return result;
}

function makeNativeBloodGlucoseMetadata(
  metadata: BloodGlucoseSampleInput["metadata"],
  index: number,
): Partial<NativeBloodGlucoseSampleInput> {
  if (metadata === undefined) {
    return {};
  }

  if (typeof metadata !== "object" || metadata === null || Array.isArray(metadata)) {
    throw new HealthError("invalid-argument", `samples[${index}]: metadata must be an object`);
  }

  const supportedPlatforms = new Set(["android", "ios"]);
  const unsupportedPlatform = Object.keys(metadata).find((key) => !supportedPlatforms.has(key));

  if (unsupportedPlatform !== undefined) {
    throw new HealthError(
      "invalid-argument",
      `samples[${index}]: metadata.${unsupportedPlatform} is unsupported`,
    );
  }

  const result: Partial<NativeBloodGlucoseSampleInput> = {};
  const android = metadata.android;

  if (android !== undefined) {
    if (typeof android !== "object" || android === null || Array.isArray(android)) {
      throw new HealthError(
        "invalid-argument",
        `samples[${index}]: metadata.android must be an object`,
      );
    }

    const supportedKeys = new Set(["specimenSource", "mealType", "relationToMeal"]);
    const unsupportedKey = Object.keys(android).find((key) => !supportedKeys.has(key));

    if (unsupportedKey !== undefined) {
      throw new HealthError(
        "invalid-argument",
        `samples[${index}]: metadata.android.${unsupportedKey} is unsupported`,
      );
    }

    const androidSpecimenSource = makeNativeMetadataValue(
      BLOOD_GLUCOSE_SPECIMEN_SOURCES,
      android.specimenSource,
      `samples[${index}]: metadata.android.specimenSource`,
    );

    const androidMealType = makeNativeMetadataValue(
      BLOOD_GLUCOSE_MEAL_TYPES,
      android.mealType,
      `samples[${index}]: metadata.android.mealType`,
    );

    const androidRelationToMeal = makeNativeMetadataValue(
      BLOOD_GLUCOSE_MEAL_RELATIONS,
      android.relationToMeal,
      `samples[${index}]: metadata.android.relationToMeal`,
    );

    if (androidSpecimenSource !== undefined) {
      result.androidSpecimenSource = androidSpecimenSource;
    }

    if (androidMealType !== undefined) {
      result.androidMealType = androidMealType;
    }

    if (androidRelationToMeal !== undefined) {
      result.androidRelationToMeal = androidRelationToMeal;
    }
  }

  const ios = metadata.ios;

  if (ios !== undefined) {
    if (typeof ios !== "object" || ios === null || Array.isArray(ios)) {
      throw new HealthError(
        "invalid-argument",
        `samples[${index}]: metadata.ios must be an object`,
      );
    }

    const unsupportedKey = Object.keys(ios).find((key) => key !== "mealTime");

    if (unsupportedKey !== undefined) {
      throw new HealthError(
        "invalid-argument",
        `samples[${index}]: metadata.ios.${unsupportedKey} is unsupported`,
      );
    }

    const iosMealTime = makeNativeMetadataValue(
      BLOOD_GLUCOSE_MEAL_TIMES,
      ios.mealTime,
      `samples[${index}]: metadata.ios.mealTime`,
    );

    if (iosMealTime !== undefined) {
      result.iosMealTime = iosMealTime;
    }
  }

  return result;
}

function makeNativeVo2MaxMetadata(
  metadata: Vo2MaxSampleInput["metadata"],
  index: number,
): Pick<NativeVo2MaxSampleInput, "androidMeasurementMethod" | "iosTestType"> {
  if (metadata === undefined) {
    return {};
  }

  if (typeof metadata !== "object" || metadata === null || Array.isArray(metadata)) {
    throw new HealthError("invalid-argument", `samples[${index}]: metadata must be an object`);
  }

  const supportedPlatforms = new Set(["android", "ios"]);
  const unsupportedPlatform = Object.keys(metadata).find((key) => !supportedPlatforms.has(key));

  if (unsupportedPlatform !== undefined) {
    throw new HealthError(
      "invalid-argument",
      `samples[${index}]: metadata.${unsupportedPlatform} is unsupported`,
    );
  }

  const result: Pick<NativeVo2MaxSampleInput, "androidMeasurementMethod" | "iosTestType"> = {};
  const android = metadata.android;

  if (android !== undefined) {
    if (typeof android !== "object" || android === null || Array.isArray(android)) {
      throw new HealthError(
        "invalid-argument",
        `samples[${index}]: metadata.android must be an object`,
      );
    }

    const unsupportedKey = Object.keys(android).find((key) => key !== "measurementMethod");

    if (unsupportedKey !== undefined) {
      throw new HealthError(
        "invalid-argument",
        `samples[${index}]: metadata.android.${unsupportedKey} is unsupported`,
      );
    }

    const androidMeasurementMethod = makeNativeMetadataValue(
      VO2_MAX_MEASUREMENT_METHODS,
      android.measurementMethod,
      `samples[${index}]: metadata.android.measurementMethod`,
    );

    if (androidMeasurementMethod !== undefined) {
      result.androidMeasurementMethod = androidMeasurementMethod;
    }
  }

  const ios = metadata.ios;

  if (ios !== undefined) {
    if (typeof ios !== "object" || ios === null || Array.isArray(ios)) {
      throw new HealthError(
        "invalid-argument",
        `samples[${index}]: metadata.ios must be an object`,
      );
    }

    const unsupportedKey = Object.keys(ios).find((key) => key !== "testType");

    if (unsupportedKey !== undefined) {
      throw new HealthError(
        "invalid-argument",
        `samples[${index}]: metadata.ios.${unsupportedKey} is unsupported`,
      );
    }

    const iosTestType = makeNativeMetadataValue(
      VO2_MAX_TEST_TYPES,
      ios.testType,
      `samples[${index}]: metadata.ios.testType`,
    );

    if (iosTestType !== undefined) {
      result.iosTestType = iosTestType;
    }
  }

  return result;
}

function makeNativeBodyTemperatureMetadata(
  metadata: BodyTemperatureSampleInput["metadata"],
  index: number,
): Pick<NativeBodyTemperatureSampleInput, "androidMeasurementLocation" | "iosSensorLocation"> {
  if (metadata === undefined) {
    return {};
  }

  if (typeof metadata !== "object" || metadata === null || Array.isArray(metadata)) {
    throw new HealthError("invalid-argument", `samples[${index}]: metadata must be an object`);
  }

  const supportedPlatforms = new Set(["android", "ios"]);
  const unsupportedPlatform = Object.keys(metadata).find((key) => !supportedPlatforms.has(key));

  if (unsupportedPlatform !== undefined) {
    throw new HealthError(
      "invalid-argument",
      `samples[${index}]: metadata.${unsupportedPlatform} is unsupported`,
    );
  }

  const result: Pick<
    NativeBodyTemperatureSampleInput,
    "androidMeasurementLocation" | "iosSensorLocation"
  > = {};

  const android = metadata.android;

  if (android !== undefined) {
    if (typeof android !== "object" || android === null || Array.isArray(android)) {
      throw new HealthError(
        "invalid-argument",
        `samples[${index}]: metadata.android must be an object`,
      );
    }

    const unsupportedKey = Object.keys(android).find((key) => key !== "measurementLocation");

    if (unsupportedKey !== undefined) {
      throw new HealthError(
        "invalid-argument",
        `samples[${index}]: metadata.android.${unsupportedKey} is unsupported`,
      );
    }

    const androidMeasurementLocation = makeNativeMetadataValue(
      BODY_TEMPERATURE_MEASUREMENT_LOCATIONS,
      android.measurementLocation,
      `samples[${index}]: metadata.android.measurementLocation`,
    );

    if (androidMeasurementLocation !== undefined) {
      result.androidMeasurementLocation = androidMeasurementLocation;
    }
  }

  const ios = metadata.ios;

  if (ios !== undefined) {
    if (typeof ios !== "object" || ios === null || Array.isArray(ios)) {
      throw new HealthError(
        "invalid-argument",
        `samples[${index}]: metadata.ios must be an object`,
      );
    }

    const unsupportedKey = Object.keys(ios).find((key) => key !== "sensorLocation");

    if (unsupportedKey !== undefined) {
      throw new HealthError(
        "invalid-argument",
        `samples[${index}]: metadata.ios.${unsupportedKey} is unsupported`,
      );
    }

    const iosSensorLocation = makeNativeMetadataValue(
      BODY_TEMPERATURE_SENSOR_LOCATIONS,
      ios.sensorLocation,
      `samples[${index}]: metadata.ios.sensorLocation`,
    );

    if (iosSensorLocation !== undefined) {
      result.iosSensorLocation = iosSensorLocation;
    }
  }

  return result;
}

export function makeNativeStepSampleInput(
  sample: StepSampleInput,
  index: number,
): NativeStepSampleInput {
  const { startTimeMs, endTimeMs } = makeSampleInterval(sample, index);

  assertSamplePositiveInteger(sample.count, index, "count");
  assertSampleMaxValue(sample.count, MAX_STEP_COUNT, index, "count");

  return {
    startTimeMs,
    endTimeMs,
    count: sample.count,
    writeMetadata: makeNativeWriteMetadata(sample, index),
  };
}

export function makeNativeWheelchairPushesSampleInput(
  sample: WheelchairPushesSampleInput,
  index: number,
): NativeWheelchairPushesSampleInput {
  const { startTimeMs, endTimeMs } = makeSampleInterval(sample, index);

  assertSamplePositiveInteger(sample.count, index, "count");
  assertSampleMaxValue(sample.count, MAX_PUSH_COUNT, index, "count");

  return {
    startTimeMs,
    endTimeMs,
    count: sample.count,
    writeMetadata: makeNativeWriteMetadata(sample, index),
  };
}

export function makeNativeDistanceSampleInput(
  sample: DistanceSampleInput,
  index: number,
): NativeDistanceSampleInput {
  if (sample.scope !== "walking-running") {
    throw new HealthError("invalid-argument", `samples[${index}]: scope must be walking-running`);
  }

  const { startTimeMs, endTimeMs } = makeSampleInterval(sample, index);

  assertSampleNonNegativeNumber(sample.distanceMeters, index, "distanceMeters");
  assertSampleMaxValue(sample.distanceMeters, MAX_DISTANCE_METERS, index, "distanceMeters");

  return {
    startTimeMs,
    endTimeMs,
    distanceMeters: sample.distanceMeters,
    scope: "walkingRunning",
    writeMetadata: makeNativeWriteMetadata(sample, index),
  };
}

export function makeNativeActiveEnergyBurnedSampleInput(
  sample: ActiveEnergyBurnedSampleInput,
  index: number,
): NativeActiveEnergyBurnedSampleInput {
  const { startTimeMs, endTimeMs } = makeSampleInterval(sample, index);

  assertSampleNonNegativeNumber(sample.kilocalories, index, "kilocalories");
  assertSampleMaxValue(sample.kilocalories, MAX_KILOCALORIES, index, "kilocalories");

  return {
    startTimeMs,
    endTimeMs,
    kilocalories: sample.kilocalories,
    writeMetadata: makeNativeWriteMetadata(sample, index),
  };
}

export function makeNativeHydrationSampleInput(
  sample: HydrationSampleInput,
  index: number,
): NativeHydrationSampleInput {
  const { startTimeMs, endTimeMs } = makeSampleInterval(sample, index);

  assertSampleNonNegativeNumber(sample.milliliters, index, "milliliters");
  assertSampleMaxValue(sample.milliliters, MAX_MILLILITERS, index, "milliliters");

  return {
    startTimeMs,
    endTimeMs,
    milliliters: sample.milliliters,
    writeMetadata: makeNativeWriteMetadata(sample, index),
  };
}

function makeNativeNutritionNutrient(
  value: number | undefined,
  index: number,
  name: Nutrient,
): number | undefined {
  if (value === undefined) {
    return undefined;
  }
  assertSampleNonNegativeNumber(value, index, name);
  assertSampleMaxValue(value, MAX_NUTRIENT_VALUE, index, name);

  return value;
}

export function makeNativeNutritionSampleInput(
  sample: NutritionSampleInput,
  index: number,
): NativeNutritionSampleInput {
  const { startTimeMs, endTimeMs } = makeSampleInterval(sample, index);

  if (NUTRIENT_FIELDS.every((field) => sample[field] === undefined)) {
    throw new HealthError(
      "invalid-argument",
      `samples[${index}]: at least one nutrient value is required`,
    );
  }

  if (sample.mealType !== undefined && !NUTRITION_MEAL_TYPES.has(sample.mealType)) {
    throw new HealthError(
      "invalid-argument",
      `samples[${index}]: mealType must be breakfast, lunch, dinner, or snack`,
    );
  }

  if (sample.foodName !== undefined) {
    if (typeof sample.foodName !== "string" || sample.foodName.trim() === "") {
      throw new HealthError(
        "invalid-argument",
        `samples[${index}]: foodName must be a non-empty string`,
      );
    }
  }

  const native: NativeNutritionSampleInput = {
    startTimeMs,
    endTimeMs,
    writeMetadata: makeNativeWriteMetadata(sample, index),
  };

  if (sample.foodName !== undefined) {
    native.foodName = sample.foodName;
  }

  if (sample.mealType !== undefined) {
    native.mealType = sample.mealType;
  }

  for (const field of NUTRIENT_FIELDS) {
    const value = makeNativeNutritionNutrient(sample[field], index, field);

    if (value !== undefined) {
      native[field] = value;
    }
  }

  return native;
}

export function makeNativeFloorsClimbedSampleInput(
  sample: FloorsClimbedSampleInput,
  index: number,
): NativeFloorsClimbedSampleInput {
  const { startTimeMs, endTimeMs } = makeSampleInterval(sample, index);

  assertSampleNonNegativeNumber(sample.floors, index, "floors");
  assertSampleMaxValue(sample.floors, MAX_FLOORS, index, "floors");

  return {
    startTimeMs,
    endTimeMs,
    floors: sample.floors,
    writeMetadata: makeNativeWriteMetadata(sample, index),
  };
}

export function makeNativeHeartRateSampleInput(
  sample: HeartRateSampleInput,
  index: number,
): NativeHeartRateSampleInput {
  const timeMs = makeSampleInstant(sample, index);

  assertSampleBetween(sample.bpm, MIN_BPM, MAX_BPM, index, "bpm");

  return {
    timeMs,
    bpm: sample.bpm,
    writeMetadata: makeNativeWriteMetadata(sample, index),
  };
}

export function makeNativeBodyMassSampleInput(
  sample: BodyMassSampleInput,
  index: number,
): NativeBodyMassSampleInput {
  const timeMs = makeSampleInstant(sample, index);

  assertSampleGreaterThanZero(sample.kilograms, index, "kilograms");
  assertSampleMaxValue(sample.kilograms, MAX_KILOGRAMS, index, "kilograms");

  return {
    timeMs,
    kilograms: sample.kilograms,
    writeMetadata: makeNativeWriteMetadata(sample, index),
  };
}

export function makeNativeRestingHeartRateSampleInput(
  sample: RestingHeartRateSampleInput,
  index: number,
): NativeRestingHeartRateSampleInput {
  const timeMs = makeSampleInstant(sample, index);

  assertSampleBetween(sample.bpm, MIN_BPM, MAX_BPM, index, "bpm");

  return {
    timeMs,
    bpm: sample.bpm,
    writeMetadata: makeNativeWriteMetadata(sample, index),
  };
}

export function makeNativeBloodPressureSampleInput(
  sample: BloodPressureSampleInput,
  index: number,
): NativeBloodPressureSampleInput {
  const timeMs = makeSampleInstant(sample, index);

  assertSampleBetween(
    sample.systolicMmHg,
    MIN_SYSTOLIC_MMHG,
    MAX_SYSTOLIC_MMHG,
    index,
    "systolicMmHg",
  );
  assertSampleBetween(
    sample.diastolicMmHg,
    MIN_DIASTOLIC_MMHG,
    MAX_DIASTOLIC_MMHG,
    index,
    "diastolicMmHg",
  );

  const metadata = makeNativeBloodPressureMetadata(sample.metadata, index);

  return {
    timeMs,
    systolicMmHg: sample.systolicMmHg,
    diastolicMmHg: sample.diastolicMmHg,
    writeMetadata: makeNativeWriteMetadata(sample, index),
    ...metadata,
  };
}

export function makeNativeBloodGlucoseSampleInput(
  sample: BloodGlucoseSampleInput,
  index: number,
): NativeBloodGlucoseSampleInput {
  const timeMs = makeSampleInstant(sample, index);

  assertSampleBetween(
    sample.millimolesPerLiter,
    MIN_MILLIMOLES_PER_LITER,
    MAX_MILLIMOLES_PER_LITER,
    index,
    "millimolesPerLiter",
  );

  const metadata = makeNativeBloodGlucoseMetadata(sample.metadata, index);

  return {
    timeMs,
    millimolesPerLiter: sample.millimolesPerLiter,
    writeMetadata: makeNativeWriteMetadata(sample, index),
    ...metadata,
  };
}

export function makeNativeBodyTemperatureSampleInput(
  sample: BodyTemperatureSampleInput,
  index: number,
): NativeBodyTemperatureSampleInput {
  const timeMs = makeSampleInstant(sample, index);

  assertSampleBetween(sample.celsius, MIN_CELSIUS, MAX_CELSIUS, index, "celsius");

  const metadata = makeNativeBodyTemperatureMetadata(sample.metadata, index);

  return {
    timeMs,
    celsius: sample.celsius,
    writeMetadata: makeNativeWriteMetadata(sample, index),
    ...metadata,
  };
}

export function makeNativeRespiratoryRateSampleInput(
  sample: RespiratoryRateSampleInput,
  index: number,
): NativeRespiratoryRateSampleInput {
  const timeMs = makeSampleInstant(sample, index);

  assertSampleBetween(
    sample.breathsPerMinute,
    MIN_BREATHS_PER_MINUTE,
    MAX_BREATHS_PER_MINUTE,
    index,
    "breathsPerMinute",
  );

  return {
    timeMs,
    breathsPerMinute: sample.breathsPerMinute,
    writeMetadata: makeNativeWriteMetadata(sample, index),
  };
}

export function makeNativeCyclingCadenceSampleInput(
  sample: CyclingCadenceSampleInput,
  index: number,
): NativeCyclingCadenceSampleInput {
  const timeMs = makeSampleInstant(sample, index);

  assertSampleBetween(
    sample.revolutionsPerMinute,
    MIN_REVOLUTIONS_PER_MINUTE,
    MAX_REVOLUTIONS_PER_MINUTE,
    index,
    "revolutionsPerMinute",
  );

  return {
    timeMs,
    revolutionsPerMinute: sample.revolutionsPerMinute,
    writeMetadata: makeNativeWriteMetadata(sample, index),
  };
}

export function makeNativeBodyFatSampleInput(
  sample: BodyFatSampleInput,
  index: number,
): NativeBodyFatSampleInput {
  const timeMs = makeSampleInstant(sample, index);

  assertSampleBetween(sample.percentage, 0, 100, index, "percentage");

  return {
    timeMs,
    percentage: sample.percentage,
    writeMetadata: makeNativeWriteMetadata(sample, index),
  };
}

export function makeNativeLeanBodyMassSampleInput(
  sample: LeanBodyMassSampleInput,
  index: number,
): NativeLeanBodyMassSampleInput {
  const timeMs = makeSampleInstant(sample, index);

  assertSampleGreaterThanZero(sample.kilograms, index, "kilograms");
  assertSampleMaxValue(sample.kilograms, MAX_KILOGRAMS, index, "kilograms");

  return {
    timeMs,
    kilograms: sample.kilograms,
    writeMetadata: makeNativeWriteMetadata(sample, index),
  };
}

export function makeNativeBasalBodyTemperatureSampleInput(
  sample: BasalBodyTemperatureSampleInput,
  index: number,
): NativeBasalBodyTemperatureSampleInput {
  const timeMs = makeSampleInstant(sample, index);

  assertSampleBetween(sample.celsius, MIN_CELSIUS, MAX_CELSIUS, index, "celsius");

  const metadata = makeNativeBodyTemperatureMetadata(sample.metadata, index);

  return {
    timeMs,
    celsius: sample.celsius,
    writeMetadata: makeNativeWriteMetadata(sample, index),
    ...metadata,
  };
}

export function makeNativeOxygenSaturationSampleInput(
  sample: OxygenSaturationSampleInput,
  index: number,
): NativeOxygenSaturationSampleInput {
  const timeMs = makeSampleInstant(sample, index);

  assertSampleBetween(sample.percentage, 0, 100, index, "percentage");

  return {
    timeMs,
    percentage: sample.percentage,
    writeMetadata: makeNativeWriteMetadata(sample, index),
  };
}

export function makeNativeHeightSampleInput(
  sample: HeightSampleInput,
  index: number,
): NativeHeightSampleInput {
  const timeMs = makeSampleInstant(sample, index);

  assertSampleGreaterThanZero(sample.meters, index, "meters");
  assertSampleMaxValue(sample.meters, MAX_HEIGHT_METERS, index, "meters");

  return {
    timeMs,
    meters: sample.meters,
    writeMetadata: makeNativeWriteMetadata(sample, index),
  };
}

export function makeNativeVo2MaxSampleInput(
  sample: Vo2MaxSampleInput,
  index: number,
): NativeVo2MaxSampleInput {
  const timeMs = makeSampleInstant(sample, index);

  assertSampleBetween(
    sample.millilitersPerKilogramPerMinute,
    MIN_VO2_MAX,
    MAX_VO2_MAX,
    index,
    "millilitersPerKilogramPerMinute",
  );

  const metadata = makeNativeVo2MaxMetadata(sample.metadata, index);

  return {
    timeMs,
    millilitersPerKilogramPerMinute: sample.millilitersPerKilogramPerMinute,
    writeMetadata: makeNativeWriteMetadata(sample, index),
    ...metadata,
  };
}

function assertMetadataBlock(
  block: unknown,
  supportedKeys: ReadonlyArray<string>,
  label: string,
): void {
  if (typeof block !== "object" || block === null || Array.isArray(block)) {
    throw new HealthError("invalid-argument", `${label} must be an object`);
  }

  const unsupportedKey = Object.keys(block).find((key) => !supportedKeys.includes(key));

  if (unsupportedKey !== undefined) {
    throw new HealthError("invalid-argument", `${label}.${unsupportedKey} is unsupported`);
  }
}

function assertMetadataText(value: unknown, label: string): void {
  if (typeof value !== "string" || value.trim() === "") {
    throw new HealthError("invalid-argument", `${label} must be a non-empty string when provided`);
  }
}

function makeNativeSessionText(
  android: { title?: string; notes?: string },
  label: string,
): { androidTitle?: string; androidNotes?: string } {
  const result: { androidTitle?: string; androidNotes?: string } = {};

  if (android.title !== undefined) {
    assertMetadataText(android.title, `${label}.title`);
    result.androidTitle = android.title;
  }

  if (android.notes !== undefined) {
    assertMetadataText(android.notes, `${label}.notes`);
    result.androidNotes = android.notes;
  }

  return result;
}

function makeNativeSleepSessionMetadata(
  metadata: SleepSessionInput["metadata"],
  sessionIndex: number,
): Pick<NativeSleepSessionInput, "androidTitle" | "androidNotes"> {
  if (metadata === undefined) {
    return {};
  }
  const label = `sessions[${sessionIndex}]: metadata`;
  assertMetadataBlock(metadata, ["android"], label);

  if (metadata.android === undefined) {
    return {};
  }
  assertMetadataBlock(metadata.android, ["title", "notes"], `${label}.android`);

  return makeNativeSessionText(metadata.android, `${label}.android`);
}

const MINDFULNESS_SESSION_TYPES: Record<
  AndroidMindfulnessSessionType,
  NativeMindfulnessSessionType
> = {
  unknown: "unspecified",
  meditation: "meditation",
  breathing: "breathing",
  music: "music",
  movement: "movement",
  unguided: "unguided",
};

function makeNativeMindfulnessMetadata(
  metadata: MindfulnessSampleInput["metadata"],
  index: number,
): Pick<NativeMindfulnessSampleInput, "androidTitle" | "androidNotes" | "androidSessionType"> {
  if (metadata === undefined) {
    return {};
  }
  const label = `samples[${index}]: metadata`;
  assertMetadataBlock(metadata, ["android"], label);
  const { android } = metadata;

  if (android === undefined) {
    return {};
  }
  assertMetadataBlock(android, ["title", "notes", "sessionType"], `${label}.android`);

  const text = makeNativeSessionText(android, `${label}.android`);
  const androidSessionType = makeNativeMetadataValue(
    MINDFULNESS_SESSION_TYPES,
    android.sessionType,
    `${label}.android.sessionType`,
  );

  return androidSessionType === undefined ? text : { ...text, androidSessionType };
}

export function makeNativeMindfulnessSampleInput(
  sample: MindfulnessSampleInput,
  index: number,
): NativeMindfulnessSampleInput {
  return {
    ...makeSampleInterval(sample, index),
    ...makeNativeMindfulnessMetadata(sample.metadata, index),
    writeMetadata: makeNativeWriteMetadata(sample, index),
  };
}

const WRITABLE_MENSTRUAL_FLOW_LEVELS = new Set<string>([
  "unspecified",
  "light",
  "medium",
  "heavy",
] satisfies Array<WritableMenstrualFlowLevel>);

function parseCycleStart(metadata: MenstrualFlowSampleInput["metadata"], index: number): boolean {
  const label = `samples[${index}]: metadata`;
  assertMetadataBlock(metadata, ["ios"], label);
  assertMetadataBlock(metadata.ios, ["isCycleStart"], `${label}.ios`);
  const { isCycleStart } = metadata.ios;

  if (typeof isCycleStart !== "boolean") {
    throw new HealthError("invalid-argument", `${label}.ios.isCycleStart must be true or false`);
  }

  return isCycleStart;
}

export function makeNativeMenstrualFlowSampleInput(
  sample: MenstrualFlowSampleInput,
  index: number,
): NativeMenstrualFlowSampleInput {
  const timeMs = makeSampleInstant(sample, index);

  if (!WRITABLE_MENSTRUAL_FLOW_LEVELS.has(sample.flow)) {
    throw new HealthError(
      "invalid-argument",
      `samples[${index}]: flow must be one of: ${[...WRITABLE_MENSTRUAL_FLOW_LEVELS].join(", ")}`,
    );
  }

  return {
    timeMs,
    flow: sample.flow,
    iosIsCycleStart: parseCycleStart(sample.metadata, index),
    writeMetadata: makeNativeWriteMetadata(sample, index),
  };
}

export function makeNativeSleepSessionInput(
  session: SleepSessionInput,
  sessionIndex: number,
): NativeSleepSessionInput {
  const prefix = `sessions[${sessionIndex}]: `;
  const startTimeMs = dateToTimeMs(session.startDate, `${prefix}a valid startDate is required`);
  const endTimeMs = dateToTimeMs(session.endDate, `${prefix}a valid endDate is required`);
  assertStartBeforeEnd(startTimeMs, endTimeMs, prefix);

  if (session.stages !== undefined && !Array.isArray(session.stages)) {
    throw new HealthError("invalid-argument", `${prefix}stages must be an array when provided`);
  }

  const indexedStages = (session.stages ?? []).map((stage, stageIndex) => {
    const stagePrefix = `sessions[${sessionIndex}].stages[${stageIndex}]: `;

    const stageStartTimeMs = dateToTimeMs(
      stage.startDate,
      `${stagePrefix}a valid startDate is required`,
    );

    const stageEndTimeMs = dateToTimeMs(stage.endDate, `${stagePrefix}a valid endDate is required`);
    assertStartBeforeEnd(stageStartTimeMs, stageEndTimeMs, stagePrefix);

    if (stageStartTimeMs < startTimeMs || stageEndTimeMs > endTimeMs) {
      throw new HealthError(
        "invalid-argument",
        `${stagePrefix}interval must be contained within its sleep session`,
      );
    }

    const renamedStage = renamedMessage(stage.stage, isWritableSleepStage);

    if (renamedStage !== undefined) {
      throw new HealthError("invalid-argument", `${stagePrefix}${renamedStage}`);
    }

    if (typeof stage.stage !== "string" || !isWritableSleepStage(stage.stage)) {
      throw new HealthError(
        "invalid-argument",
        `${stagePrefix}stage must be awake, asleep, asleep-core, asleep-deep, or asleep-rem`,
      );
    }

    const nativeStage: NativeSleepSessionStageInput = {
      startTimeMs: stageStartTimeMs,
      endTimeMs: stageEndTimeMs,
      stage: toNativeName(stage.stage),
    };

    return { nativeStage, originalIndex: stageIndex };
  });

  indexedStages.sort((left, right) => {
    return (
      left.nativeStage.startTimeMs - right.nativeStage.startTimeMs ||
      left.nativeStage.endTimeMs - right.nativeStage.endTimeMs ||
      left.originalIndex - right.originalIndex
    );
  });

  for (let index = 1; index < indexedStages.length; index += 1) {
    const previous = indexedStages[index - 1];
    const current = indexedStages[index];

    if (previous === undefined || current === undefined) {
      continue;
    }

    if (current.nativeStage.startTimeMs < previous.nativeStage.endTimeMs) {
      throw new HealthError(
        "invalid-argument",
        `sessions[${sessionIndex}].stages[${current.originalIndex}]: interval overlaps ` +
          `sessions[${sessionIndex}].stages[${previous.originalIndex}]`,
      );
    }
  }

  return {
    startTimeMs,
    endTimeMs,
    stages: indexedStages.map(({ nativeStage }) => nativeStage),
    writeMetadata: makeNativeWriteMetadata(session, `sessions[${sessionIndex}]`),
    ...makeNativeSleepSessionMetadata(session.metadata, sessionIndex),
  };
}

function assertWorkoutTotal(value: number | undefined, max: number, name: string): void {
  if (value !== undefined && (!Number.isFinite(value) || value < 0 || value > max)) {
    throw new HealthError("invalid-argument", `workout: ${name} must be between 0 and ${max}`);
  }
}

export function makeNativeWorkoutSampleInput(
  workout: WorkoutSampleInput,
): NativeWorkoutSampleInput {
  const prefix = "workout: ";
  const startTimeMs = dateToTimeMs(workout.startDate, `${prefix}a valid startDate is required`);
  const endTimeMs = dateToTimeMs(workout.endDate, `${prefix}a valid endDate is required`);
  assertStartBeforeEnd(startTimeMs, endTimeMs, prefix);

  const renamedActivity = renamedMessage(workout.activityType, isWritableWorkoutActivityType);

  if (renamedActivity !== undefined) {
    throw new HealthError("invalid-argument", `${prefix}${renamedActivity}`);
  }

  if (
    typeof workout.activityType !== "string" ||
    !isWritableWorkoutActivityType(workout.activityType)
  ) {
    throw new HealthError(
      "invalid-argument",
      "workout: activityType is not supported for cross-platform writes",
    );
  }

  if (workout.displayName !== undefined) {
    if (typeof workout.displayName !== "string" || workout.displayName.trim() === "") {
      throw new HealthError(
        "invalid-argument",
        "workout: displayName must be a non-empty string when provided",
      );
    }
  }

  assertWorkoutTotal(workout.totalDistanceMeters, MAX_DISTANCE_METERS, "totalDistanceMeters");
  assertWorkoutTotal(
    workout.totalActiveEnergyBurnedKilocalories,
    MAX_KILOCALORIES,
    "totalActiveEnergyBurnedKilocalories",
  );

  return {
    startTimeMs,
    endTimeMs,
    activityType: toNativeName(workout.activityType),
    displayName: workout.displayName,
    totalDistanceMeters: workout.totalDistanceMeters,
    totalActiveEnergyBurnedKilocalories: workout.totalActiveEnergyBurnedKilocalories,
    writeMetadata: makeNativeWriteMetadata(workout, "workout"),
  };
}
