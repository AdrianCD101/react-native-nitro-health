import type { DistanceScope } from "./DistanceScope";

/**
 * Statistics bucket whose metrics aren't known in advance, for code that handles several data types
 * or metrics. {@linkcode NitroHealth.readStatistics} returns the more exact
 * {@linkcode HealthStatisticsByDataType}, which can be passed wherever this type is expected.
 */
export interface HealthStatistics {
  /** Inclusive start of this bucket. */
  startDate: Date;
  /** Exclusive end of this bucket. */
  endDate: Date;
  /** Sum of matching values, present when `sum` was requested. */
  sum?: number;
  /** Average of matching values, present when `avg` was requested. */
  avg?: number;
  /** Minimum of matching values, present when `min` was requested. */
  min?: number;
  /** Maximum of matching values, present when `max` was requested. */
  max?: number;
  /** Total duration in seconds, present when `duration` was requested. */
  duration?: number;
  /**
   * Resolved IANA time zone the buckets were computed in — the query's
   * {@linkcode HealthStatisticsQuery.timeZone} when provided, otherwise the
   * device's time zone at query time.
   */
  timeZone: string;
}

/** Distance statistics with explicit native activity coverage. */
export interface DistanceStatistics extends HealthStatistics {
  /** Activity coverage represented by the statistics. */
  scope: DistanceScope;
}
