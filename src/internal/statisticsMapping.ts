import type { HealthStatisticsDataType } from "../HealthDataType";
import { HealthError } from "../HealthError";
import type { DistanceStatistics } from "../HealthStatistics";
import type { HealthStatisticsByDataType } from "../HealthStatisticsByDataType";
import type { HeartRateStatistics } from "../HeartRateStatistics";
import type { NativeHealthStatistics } from "../NativeHealthStatistics";
import type { NativeHeartRateStatistics } from "../NativeHeartRateStatistics";
import type { StatisticsMetric } from "../StatisticsMetric";
import { makeDistanceScope } from "./sampleOutputMapping";

export function makeHeartRateStatistics(
  statistics: NativeHeartRateStatistics,
): HeartRateStatistics {
  return {
    avg: statistics.average,
    min: statistics.min,
    max: statistics.max,
  };
}

function makeRequestedMetrics(
  metrics: ReadonlyArray<StatisticsMetric>,
  statistics: NativeHealthStatistics,
): Partial<Record<StatisticsMetric, number>> {
  const values: Partial<Record<StatisticsMetric, number>> = {};

  for (const metric of metrics) {
    const value = statistics[metric];

    if (value === undefined) {
      throw new HealthError("internal", `Native statistics are missing the '${metric}' metric`);
    }

    values[metric] = value;
  }

  return values;
}

function makeStatisticsScope(
  dataType: HealthStatisticsDataType,
  scope: NativeHealthStatistics["scope"],
): Pick<Partial<DistanceStatistics>, "scope"> {
  if (dataType === "distance") {
    if (scope === undefined) {
      throw new HealthError("internal", "Native distance statistics are missing scope");
    }

    return { scope: makeDistanceScope(scope) };
  }

  if (scope !== undefined) {
    throw new HealthError(
      "internal",
      `Native '${dataType}' statistics unexpectedly contain distance scope`,
    );
  }

  return {};
}

export function makeHealthStatistics<
  T extends HealthStatisticsDataType,
  Metrics extends ReadonlyArray<StatisticsMetric>,
>(
  dataType: T,
  metrics: Metrics,
  statistics: NativeHealthStatistics,
): HealthStatisticsByDataType<T, Metrics> {
  if (statistics.timeZone === undefined) {
    throw new HealthError("internal", "Native statistics are missing timeZone");
  }

  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the helpers throw unless every requested metric, and the scope for distance, is present
  return {
    startDate: new Date(statistics.startTimeMs),
    endDate: new Date(statistics.endTimeMs),
    ...makeRequestedMetrics(metrics, statistics),
    ...makeStatisticsScope(dataType, statistics.scope),
    timeZone: statistics.timeZone,
  } as HealthStatisticsByDataType<T, Metrics>;
}
