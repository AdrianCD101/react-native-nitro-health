import type { HealthStatisticsDataType } from "./HealthDataType";
import type { DistanceStatistics, HealthStatistics } from "./HealthStatistics";
import type { StatisticsMetric } from "./StatisticsMetric";
import type { StatisticsMetricFor } from "./StatisticsMetricFor";

// A list written in the call has a fixed length. One built at runtime doesn't, so its type can't
// tell which of its metrics were requested.
type RequestedMetrics<Metrics extends ReadonlyArray<StatisticsMetric>> =
  number extends Metrics["length"]
    ? Partial<Record<Metrics[number], number>>
    : Record<Metrics[number], number>;

/**
 * Statistics bucket returned by {@linkcode NitroHealth.readStatistics} for one data type.
 *
 * It has a value for each requested metric, and only those. If the metrics are chosen at runtime
 * rather than written in the call, their values are optional.
 */
export type HealthStatisticsByDataType<
  T extends HealthStatisticsDataType,
  Metrics extends ReadonlyArray<StatisticsMetric> = ReadonlyArray<StatisticsMetricFor<T>>,
> = Omit<T extends "distance" ? DistanceStatistics : HealthStatistics, StatisticsMetric> &
  RequestedMetrics<Metrics>;
