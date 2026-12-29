import type { StatisticsMetricsByDataType } from "./StatisticsMetricFor";

/**
 * Health data type supported by authorization, raw reads, and change tracking.
 *
 * @see {@linkcode NitroHealth.requestAuthorization}
 * @see {@linkcode NitroHealth.createChangesToken}
 * @see {@linkcode NitroHealth.configureBackgroundChanges}
 */
export type HealthDataType =
  | "steps"
  | "heart-rate"
  | "blood-pressure"
  | "blood-glucose"
  | "body-temperature"
  | "respiratory-rate"
  | "body-fat"
  | "lean-body-mass"
  | "basal-body-temperature"
  | "resting-heart-rate"
  | "heart-rate-variability"
  | "distance"
  | "active-energy-burned"
  | "hydration"
  | "floors-climbed"
  | "oxygen-saturation"
  | "height"
  | "vo2-max"
  | "sleep"
  | "body-mass"
  | "workout"
  | "nutrition"
  | "mindfulness"
  | "cycling-cadence"
  | "wheelchair-pushes"
  | "menstrual-flow";

/** Health data type that can be written portably. */
export type WritableHealthDataType = Exclude<HealthDataType, "heart-rate-variability">;

/**
 * Health data type supported by change tracking and background change delivery.
 *
 * Every raw-readable data type is change-tracked, including `nutrition`: anchored queries
 * and Health Connect changes tokens both operate on the record that owns the samples (the
 * food correlation on iOS, `NutritionRecord` on Android).
 */
export type ChangeTrackedHealthDataType = HealthDataType;

/**
 * Energy concept that exists only as statistics: HealthKit has no total-energy sample type and
 * Health Connect stores basal metabolic rate rather than basal-energy intervals, so neither type
 * supports portable raw reads or writes — only bucketed sums.
 */
export type StatisticsOnlyHealthDataType = "basal-energy-burned" | "total-energy-burned";

/**
 * Per-nutrient statistics-only types backed by the same records as `nutrition`: they support
 * sum-only {@linkcode NitroHealth.readStatistics} buckets, are covered by the `nutrition`
 * permission, and are never valid permission entries themselves. Raw reads and writes go
 * through `nutrition`.
 */
export type NutritionStatisticsDataType =
  | "nutrition-energy-consumed"
  | "nutrition-protein"
  | "nutrition-total-carbohydrate"
  | "nutrition-total-fat"
  | "nutrition-dietary-fiber"
  | "nutrition-sugar"
  | "nutrition-sodium"
  | "nutrition-saturated-fat"
  | "nutrition-cholesterol"
  | "nutrition-potassium"
  | "nutrition-caffeine";

/**
 * Data type accepted by {@linkcode NitroHealth.readStatistics}. Data types without statistics, such
 * as `blood-pressure`, are not part of it.
 *
 * @see {@linkcode StatisticsMetricFor}
 */
export type HealthStatisticsDataType = keyof StatisticsMetricsByDataType;

/** Data type accepted by read permissions, including statistics-only energy concepts. */
export type HealthPermissionDataType = HealthDataType | StatisticsOnlyHealthDataType;
