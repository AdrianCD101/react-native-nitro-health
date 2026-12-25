import type { StatisticsBucketSize } from "./StatisticsBucketSize";
import type { StatisticsMetric } from "./StatisticsMetric";

/** Bucketed aggregate query used by {@linkcode NitroHealth.readStatistics}. */
export interface HealthStatisticsQuery<
  Metrics extends ReadonlyArray<StatisticsMetric> = ReadonlyArray<StatisticsMetric>,
> {
  /** Inclusive start of the query range. Also anchors the first bucket boundary. */
  startDate: Date;
  /** Exclusive end of the query range. Must be after {@linkcode startDate}. */
  endDate: Date;
  /** Size of each result bucket. */
  bucket: StatisticsBucketSize;
  /**
   * Metrics to compute per bucket. {@linkcode StatisticsMetricFor} lists the ones each data type
   * supports.
   */
  metrics: Metrics;
  /**
   * IANA time-zone identifier that day, week, and month buckets are computed in.
   * Defaults to the device's current time zone at query time. The resolved zone is
   * echoed on every returned bucket as {@linkcode HealthStatistics.timeZone}.
   *
   * It sets where buckets start and end. A sample recorded in another zone can still land in a
   * different bucket per platform: iOS uses its time in this zone, and Android uses the date and
   * time on the clock where it was recorded. Hour buckets always use the exact instant.
   */
  timeZone?: string;
}
