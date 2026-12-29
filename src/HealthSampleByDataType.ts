import type { ActiveEnergyBurnedSample } from "./ActiveEnergyBurnedSample";
import type { BasalBodyTemperatureSample } from "./BasalBodyTemperatureSample";
import type { BloodGlucoseSample } from "./BloodGlucoseSample";
import type { BloodPressureSample } from "./BloodPressureSample";
import type { BodyFatSample } from "./BodyFatSample";
import type { BodyMassSample } from "./BodyMassSample";
import type { BodyTemperatureSample } from "./BodyTemperatureSample";
import type { CyclingCadenceSample } from "./CyclingCadenceSample";
import type { DistanceSample } from "./DistanceSample";
import type { FloorsClimbedSample } from "./FloorsClimbedSample";
import type { HeartRateSample } from "./HeartRateSample";
import type { HeartRateVariabilitySample } from "./HeartRateVariabilitySample";
import type { HeightSample } from "./HeightSample";
import type { HydrationSample } from "./HydrationSample";
import type { LeanBodyMassSample } from "./LeanBodyMassSample";
import type { MenstrualFlowSample } from "./MenstrualFlowSample";
import type { MindfulnessSample } from "./MindfulnessSample";
import type { NutritionSample } from "./NutritionSample";
import type { OxygenSaturationSample } from "./OxygenSaturationSample";
import type { RespiratoryRateSample } from "./RespiratoryRateSample";
import type { RestingHeartRateSample } from "./RestingHeartRateSample";
import type { SleepSample } from "./SleepSample";
import type { StepSample } from "./StepSample";
import type { Vo2MaxSample } from "./Vo2MaxSample";
import type { WheelchairPushesSample } from "./WheelchairPushesSample";
import type { WorkoutSample } from "./WorkoutSample";

/** Maps each health data type to the sample returned by reads and change tracking. */
export interface HealthSampleByDataType {
  /** Step count intervals. */
  steps: StepSample;
  /** Individual heart-rate readings. */
  "heart-rate": HeartRateSample;
  /** Blood pressure readings. */
  "blood-pressure": BloodPressureSample;
  /** Blood glucose readings. */
  "blood-glucose": BloodGlucoseSample;
  /** Body-temperature readings. */
  "body-temperature": BodyTemperatureSample;
  /** Respiratory-rate readings. */
  "respiratory-rate": RespiratoryRateSample;
  /** Body-fat percentage readings. */
  "body-fat": BodyFatSample;
  /** Lean-body-mass measurements. */
  "lean-body-mass": LeanBodyMassSample;
  /** Basal-body-temperature readings. */
  "basal-body-temperature": BasalBodyTemperatureSample;
  /** Resting heart-rate readings. */
  "resting-heart-rate": RestingHeartRateSample;
  /** Platform-specific heart-rate variability readings. */
  "heart-rate-variability": HeartRateVariabilitySample;
  /** Distance intervals. */
  distance: DistanceSample;
  /** Active-energy intervals. */
  "active-energy-burned": ActiveEnergyBurnedSample;
  /** Hydration intervals. */
  hydration: HydrationSample;
  /** Floors climbed intervals. */
  "floors-climbed": FloorsClimbedSample;
  /** Oxygen-saturation readings. */
  "oxygen-saturation": OxygenSaturationSample;
  /** Height measurements. */
  height: HeightSample;
  /** VO2 max readings. */
  "vo2-max": Vo2MaxSample;
  /** Tagged sleep session envelopes and stage intervals. */
  sleep: SleepSample;
  /** Body-mass measurements. */
  "body-mass": BodyMassSample;
  /** Workout sessions. */
  workout: WorkoutSample;
  /** Nutrition entries. */
  nutrition: NutritionSample;
  /** Mindfulness sessions. */
  mindfulness: MindfulnessSample;
  /** Cycling cadence readings. */
  "cycling-cadence": CyclingCadenceSample;
  /** Wheelchair pushes intervals. */
  "wheelchair-pushes": WheelchairPushesSample;
  /** Menstrual flow. */
  "menstrual-flow": MenstrualFlowSample;
}
