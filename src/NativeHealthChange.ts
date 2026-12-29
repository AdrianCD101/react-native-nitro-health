import type { NativeActiveEnergyBurnedSample } from "./NativeActiveEnergyBurnedSample";
import type { NativeBasalBodyTemperatureSample } from "./NativeBasalBodyTemperatureSample";
import type { NativeBloodGlucoseSample } from "./NativeBloodGlucoseSample";
import type { NativeBloodPressureSample } from "./NativeBloodPressureSample";
import type { NativeBodyFatSample } from "./NativeBodyFatSample";
import type { NativeBodyMassSample } from "./NativeBodyMassSample";
import type { NativeBodyTemperatureSample } from "./NativeBodyTemperatureSample";
import type { NativeCyclingCadenceSample } from "./NativeCyclingCadenceSample";
import type { NativeDistanceSample } from "./NativeDistanceSample";
import type { NativeFloorsClimbedSample } from "./NativeFloorsClimbedSample";
import type { NativeHeartRateSample } from "./NativeHeartRateSample";
import type { NativeHeartRateVariabilitySample } from "./NativeHeartRateVariabilitySample";
import type { NativeHeightSample } from "./NativeHeightSample";
import type { NativeHydrationSample } from "./NativeHydrationSample";
import type { NativeLeanBodyMassSample } from "./NativeLeanBodyMassSample";
import type { NativeMenstrualFlowSample } from "./NativeMenstrualFlowSample";
import type { NativeMindfulnessSample } from "./NativeMindfulnessSample";
import type { NativeNutritionSample } from "./NativeNutritionSample";
import type { NativeOxygenSaturationSample } from "./NativeOxygenSaturationSample";
import type { NativeRespiratoryRateSample } from "./NativeRespiratoryRateSample";
import type { NativeRestingHeartRateSample } from "./NativeRestingHeartRateSample";
import type { NativeSleepSample } from "./NativeSleepSample";
import type { NativeStepSample } from "./NativeStepSample";
import type { NativeVo2MaxSample } from "./NativeVo2MaxSample";
import type { NativeWheelchairPushesSample } from "./NativeWheelchairPushesSample";
import type { NativeWorkoutSample } from "./NativeWorkoutSample";

/** Native transport shape for one ordered record change. */
export interface NativeHealthChange {
  /** Native change kind; either `upsert` or `delete`. */
  type: string;
  /** Identifier of the native record affected by the change. */
  recordId: string;
  /** Step samples for a `steps` upsert. */
  stepSamples?: Array<NativeStepSample>;
  /** Heart-rate readings for a `heartRate` upsert. */
  heartRateSamples?: Array<NativeHeartRateSample>;
  /** Blood pressure samples for a `bloodPressure` upsert. */
  bloodPressureSamples?: Array<NativeBloodPressureSample>;
  /** Blood glucose samples for a `bloodGlucose` upsert. */
  bloodGlucoseSamples?: Array<NativeBloodGlucoseSample>;
  /** Body-temperature samples for a `bodyTemperature` upsert. */
  bodyTemperatureSamples?: Array<NativeBodyTemperatureSample>;
  /** Respiratory-rate samples for a `respiratoryRate` upsert. */
  respiratoryRateSamples?: Array<NativeRespiratoryRateSample>;
  /** Body-fat samples for a `bodyFat` upsert. */
  bodyFatSamples?: Array<NativeBodyFatSample>;
  /** Lean-body-mass samples for a `leanBodyMass` upsert. */
  leanBodyMassSamples?: Array<NativeLeanBodyMassSample>;
  /** Basal-body-temperature samples for a `basalBodyTemperature` upsert. */
  basalBodyTemperatureSamples?: Array<NativeBasalBodyTemperatureSample>;
  /** Resting heart-rate samples for a `restingHeartRate` upsert. */
  restingHeartRateSamples?: Array<NativeRestingHeartRateSample>;
  /** HRV samples for a `heartRateVariability` upsert. */
  heartRateVariabilitySamples?: Array<NativeHeartRateVariabilitySample>;
  /** Distance samples for a `distance` upsert. */
  distanceSamples?: Array<NativeDistanceSample>;
  /** Active-energy samples for an `activeEnergyBurned` upsert. */
  activeEnergyBurnedSamples?: Array<NativeActiveEnergyBurnedSample>;
  /** Hydration samples for a `hydration` upsert. */
  hydrationSamples?: Array<NativeHydrationSample>;
  /** Floors-climbed samples for a `floorsClimbed` upsert. */
  floorsClimbedSamples?: Array<NativeFloorsClimbedSample>;
  /** Oxygen-saturation samples for an `oxygenSaturation` upsert. */
  oxygenSaturationSamples?: Array<NativeOxygenSaturationSample>;
  /** Height samples for a `height` upsert. */
  heightSamples?: Array<NativeHeightSample>;
  /** VO2 max samples for a `vo2Max` upsert. */
  vo2MaxSamples?: Array<NativeVo2MaxSample>;
  /** Sleep intervals for a `sleep` upsert. */
  sleepSamples?: Array<NativeSleepSample>;
  /** Body-mass samples for a `bodyMass` upsert. */
  bodyMassSamples?: Array<NativeBodyMassSample>;
  /** Workout samples for a `workout` upsert. */
  workoutSamples?: Array<NativeWorkoutSample>;
  /** Nutrition entries for a `nutrition` upsert. */
  nutritionSamples?: Array<NativeNutritionSample>;
  /** Mindfulness sessions for a `mindfulness` upsert. */
  mindfulnessSamples?: Array<NativeMindfulnessSample>;
  /** Cycling cadence samples for a `cyclingCadence` upsert. */
  cyclingCadenceSamples?: Array<NativeCyclingCadenceSample>;
  /** Wheelchair pushes samples for a `wheelchairPushes` upsert. */
  wheelchairPushesSamples?: Array<NativeWheelchairPushesSample>;
  /** Menstrual flow samples for a `menstrualFlow` upsert. */
  menstrualFlowSamples?: Array<NativeMenstrualFlowSample>;
  /** Prevents generated C++ equality until Nitro issue #1376 is resolved. */
  dummyNonEquatable?: () => void;
}
