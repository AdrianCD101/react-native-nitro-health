/** Metrics each statistics data type supports. */
export interface StatisticsMetricsByDataType {
  steps: "sum";
  distance: "sum";
  activeEnergyBurned: "sum";
  basalEnergyBurned: "sum";
  totalEnergyBurned: "sum";
  hydration: "sum";
  floorsClimbed: "sum";
  heartRate: "avg" | "min" | "max";
  restingHeartRate: "avg" | "min" | "max";
  height: "avg" | "min" | "max";
  bodyMass: "avg" | "min" | "max";
  sleep: "duration";
  workout: "duration";
  nutritionEnergyConsumed: "sum";
  nutritionProtein: "sum";
  nutritionTotalCarbohydrate: "sum";
  nutritionTotalFat: "sum";
  nutritionDietaryFiber: "sum";
  nutritionSugar: "sum";
  nutritionSodium: "sum";
}

/**
 * Metrics that {@linkcode NitroHealth.readStatistics} accepts for one data type.
 *
 * @example
 * ```ts
 * const metrics: Array<StatisticsMetricFor<"heartRate">> = showRange ? ["min", "max"] : ["avg"];
 * ```
 */
export type StatisticsMetricFor<T extends keyof StatisticsMetricsByDataType> =
  StatisticsMetricsByDataType[T];
