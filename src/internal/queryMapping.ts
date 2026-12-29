import type { HealthStatisticsDataType } from "../HealthDataType";
import type { HealthDateRangeQuery } from "../HealthDateRangeQuery";
import { HealthError } from "../HealthError";
import type { HealthStatisticsQuery } from "../HealthStatisticsQuery";
import type { HealthTimeRangeQuery } from "../HealthTimeRangeQuery";
import type { NativeHealthDateRangeQuery } from "../NativeHealthDateRangeQuery";
import type { NativeHealthStatisticsQuery } from "../NativeHealthStatisticsQuery";
import type { NativeHealthTimeRangeQuery } from "../NativeHealthTimeRangeQuery";
import type { StatisticsBucketSize } from "../StatisticsBucketSize";
import type { StatisticsMetric } from "../StatisticsMetric";
import type { StatisticsMetricFor } from "../StatisticsMetricFor";
import { assertNotRenamed, assertStartBeforeEnd, assertValidDate } from "./validation";

export function makeTimeRange(query: { startDate: Date; endDate: Date }) {
  const startTimeMs = assertValidDate(query.startDate, "startDate");
  const endTimeMs = assertValidDate(query.endDate, "endDate");

  assertStartBeforeEnd(startTimeMs, endTimeMs);

  return {
    startTimeMs,
    endTimeMs,
  };
}

// Both platforms narrow the limit to a native integer: Swift's Int(Double)
// traps beyond Int64 range and Kotlin's Double.toInt() saturates at Int32
// max, so the boundary must reject anything a 32-bit page size can't hold.
const MAX_QUERY_LIMIT = 2_147_483_647;

// Canonical form for an origin identifier list: validated, deduped, and sorted so that
// semantically identical filters serialize identically (pagination cursors bind the
// canonical list and compare it byte-for-byte). An empty list is rejected here because
// Health Connect treats an empty dataOriginFilter set as "no filter" — an empty include
// list must never silently widen a scoped read.
function canonicalizeOriginIdentifiers(identifiers: ReadonlyArray<string>): Array<string> {
  if (identifiers.length === 0) {
    throw new HealthError("invalid-argument", "origins must contain at least one identifier");
  }

  for (const identifier of identifiers) {
    if (typeof identifier !== "string" || identifier.trim() === "") {
      throw new HealthError("invalid-argument", "origins identifiers must be non-empty strings");
    }
  }

  return Array.from(new Set(identifiers)).sort();
}

export function makeNativeSampleQuery(query: HealthDateRangeQuery): NativeHealthDateRangeQuery {
  const { startTimeMs, endTimeMs } = makeTimeRange(query);
  const limit = query.limit ?? 1000;

  if (!Number.isInteger(limit) || limit <= 0 || limit > MAX_QUERY_LIMIT) {
    throw new HealthError(
      "invalid-argument",
      `limit must be a positive integer no greater than ${MAX_QUERY_LIMIT}`,
    );
  }

  if (query.cursor !== undefined && (typeof query.cursor !== "string" || query.cursor === "")) {
    throw new HealthError("invalid-cursor", "cursor must be a non-empty string");
  }

  const nativeQuery: NativeHealthDateRangeQuery = {
    startTimeMs,
    endTimeMs,
    limit,
    ascending: query.ascending ?? true,
    originIdentifiers: [],
  };

  if (query.origins !== undefined) {
    if (query.origins === "own-app") {
      nativeQuery.ownAppOnly = true;
    } else if (Array.isArray(query.origins)) {
      nativeQuery.originIdentifiers = canonicalizeOriginIdentifiers(query.origins);
    } else {
      throw new HealthError(
        "invalid-argument",
        "origins must be 'own-app' or an array of origin identifiers",
      );
    }
  }

  if (query.cursor !== undefined) {
    nativeQuery.cursor = query.cursor;
  }

  return nativeQuery;
}

export function makeNativeTimeRangeQuery(query: HealthTimeRangeQuery): NativeHealthTimeRangeQuery {
  const { startTimeMs, endTimeMs } = makeTimeRange(query);

  return {
    startTimeMs,
    endTimeMs,
  };
}

const STATISTICS_BUCKETS: ReadonlySet<StatisticsBucketSize> = new Set<StatisticsBucketSize>([
  "hour",
  "day",
  "week",
  "month",
]);

const STATISTICS_METRICS_BY_DATA_TYPE = {
  steps: ["sum"],
  distance: ["sum"],
  "active-energy-burned": ["sum"],
  "basal-energy-burned": ["sum"],
  "total-energy-burned": ["sum"],
  hydration: ["sum"],
  "floors-climbed": ["sum"],
  "heart-rate": ["avg", "min", "max"],
  "resting-heart-rate": ["avg", "min", "max"],
  height: ["avg", "min", "max"],
  "body-mass": ["avg", "min", "max"],
  sleep: ["duration"],
  workout: ["duration"],
  mindfulness: ["duration"],
  "cycling-cadence": ["avg", "min", "max"],
  "wheelchair-pushes": ["sum"],
  "nutrition-energy-consumed": ["sum"],
  "nutrition-protein": ["sum"],
  "nutrition-total-carbohydrate": ["sum"],
  "nutrition-total-fat": ["sum"],
  "nutrition-dietary-fiber": ["sum"],
  "nutrition-sugar": ["sum"],
  "nutrition-sodium": ["sum"],
  "nutrition-saturated-fat": ["sum"],
  "nutrition-cholesterol": ["sum"],
  "nutrition-potassium": ["sum"],
  "nutrition-caffeine": ["sum"],
} satisfies { [T in HealthStatisticsDataType]: ReadonlyArray<StatisticsMetricFor<T>> };

// Keyed by string, because untyped callers can pass a data type that has no statistics.
const SUPPORTED_STATISTICS_METRICS: ReadonlyMap<string, ReadonlyArray<StatisticsMetric>> = new Map<
  string,
  ReadonlyArray<StatisticsMetric>
>(Object.entries(STATISTICS_METRICS_BY_DATA_TYPE));

const STATISTICS_METRICS: ReadonlySet<StatisticsMetric> = new Set<StatisticsMetric>(
  Object.values(STATISTICS_METRICS_BY_DATA_TYPE).flat(),
);

export function makeNativeStatisticsQuery(
  dataType: HealthStatisticsDataType,
  query: HealthStatisticsQuery,
): NativeHealthStatisticsQuery {
  const { startTimeMs, endTimeMs } = makeTimeRange(query);

  if (!STATISTICS_BUCKETS.has(query.bucket)) {
    throw new HealthError("invalid-argument", "bucket must be one of: hour, day, week, month");
  }

  if (query.metrics.length === 0) {
    throw new HealthError("invalid-argument", "At least one metric is required");
  }

  const metrics = Array.from(new Set(query.metrics));

  for (const metric of metrics) {
    if (!STATISTICS_METRICS.has(metric)) {
      throw new HealthError("unsupported", `Unsupported statistics metric: ${metric}`);
    }
  }

  assertNotRenamed(dataType);
  const supportedMetrics = SUPPORTED_STATISTICS_METRICS.get(dataType);

  if (supportedMetrics === undefined) {
    throw new HealthError(
      "unsupported",
      `readStatistics does not support the '${dataType}' data type`,
    );
  }

  for (const metric of metrics) {
    if (!supportedMetrics.includes(metric)) {
      throw new HealthError(
        "unsupported",
        `Metric '${metric}' is not supported for '${dataType}' (supported: ${supportedMetrics.join(", ")})`,
      );
    }
  }

  const nativeQuery: NativeHealthStatisticsQuery = {
    startTimeMs,
    endTimeMs,
    bucket: query.bucket,
    metrics,
  };

  if (query.timeZone !== undefined) {
    if (typeof query.timeZone !== "string" || query.timeZone.trim() === "") {
      throw new HealthError(
        "invalid-argument",
        "timeZone must be a non-empty IANA time-zone identifier",
      );
    }

    nativeQuery.timeZone = query.timeZone;
  }

  return nativeQuery;
}
