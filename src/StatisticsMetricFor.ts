/** Metrics each statistics data type supports. */
export interface StatisticsMetricsByDataType {
  steps: "sum";
  distance: "sum";
  "active-energy-burned": "sum";
  "basal-energy-burned": "sum";
  "total-energy-burned": "sum";
  hydration: "sum";
  "floors-climbed": "sum";
  "heart-rate": "avg" | "min" | "max";
  "resting-heart-rate": "avg" | "min" | "max";
  height: "avg" | "min" | "max";
  "body-mass": "avg" | "min" | "max";
  sleep: "duration";
  workout: "duration";
  mindfulness: "duration";
  "cycling-cadence": "avg" | "min" | "max";
  "wheelchair-pushes": "sum";
  "nutrition-energy-consumed": "sum";
  "nutrition-protein": "sum";
  "nutrition-total-carbohydrate": "sum";
  "nutrition-total-fat": "sum";
  "nutrition-dietary-fiber": "sum";
  "nutrition-sugar": "sum";
  "nutrition-sodium": "sum";
  "nutrition-saturated-fat": "sum";
  "nutrition-cholesterol": "sum";
  "nutrition-potassium": "sum";
  "nutrition-caffeine": "sum";
}

/**
 * Metrics that {@linkcode NitroHealth.readStatistics} accepts for one data type.
 *
 * @example
 * ```ts
 * const metrics: Array<StatisticsMetricFor<"heart-rate">> = showRange ? ["min", "max"] : ["avg"];
 * ```
 */
export type StatisticsMetricFor<T extends keyof StatisticsMetricsByDataType> =
  StatisticsMetricsByDataType[T];
