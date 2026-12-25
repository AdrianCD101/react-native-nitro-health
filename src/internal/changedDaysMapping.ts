import type { HealthChangedDays, HealthChangedDaysOptions } from "../HealthChangedDays";
import type { ChangeTrackedHealthDataType } from "../HealthDataType";
import { HealthError } from "../HealthError";
import type { HealthRecordChange } from "../HealthRecordChange";
import type { HealthSampleByDataType } from "../HealthSampleByDataType";
import type { NativeHealthDaysResult } from "../NativeHealthDaysResult";
import type { NativeHealthTimeRangeQuery } from "../NativeHealthTimeRangeQuery";
import { dateToTimeMs } from "./validation";

type ChangedSample = HealthSampleByDataType[ChangeTrackedHealthDataType];

function makeSampleRange(sample: ChangedSample, label: string): NativeHealthTimeRangeQuery {
  // Changes can come back from storage, where a Date may have become a string.
  if ("date" in sample) {
    const timeMs = dateToTimeMs(sample.date, `${label}: a valid date is required`);

    return { startTimeMs: timeMs, endTimeMs: timeMs };
  }

  return {
    startTimeMs: dateToTimeMs(sample.startDate, `${label}: a valid startDate is required`),
    endTimeMs: dateToTimeMs(sample.endDate, `${label}: a valid endDate is required`),
  };
}

export function assertChangedDaysTimeZone(options: HealthChangedDaysOptions | undefined): void {
  const timeZone = options?.timeZone;

  if (timeZone !== undefined && (typeof timeZone !== "string" || timeZone.trim() === "")) {
    throw new HealthError(
      "invalid-argument",
      "timeZone must be a non-empty IANA time-zone identifier",
    );
  }
}

export function makeChangedRanges(
  changes: ReadonlyArray<HealthRecordChange<ChangeTrackedHealthDataType>>,
): Array<NativeHealthTimeRangeQuery> {
  return changes.flatMap((change, changeIndex) =>
    change.type === "delete"
      ? []
      : change.samples.map((sample, sampleIndex) =>
          makeSampleRange(sample, `changes[${changeIndex}].samples[${sampleIndex}]`),
        ),
  );
}

export function hasUndatedChange(
  changes: ReadonlyArray<HealthRecordChange<ChangeTrackedHealthDataType>>,
): boolean {
  return changes.some((change) => change.type === "delete" || change.samples.length === 0);
}

export function makeHealthChangedDays(
  result: NativeHealthDaysResult,
  hasUndatedChanges: boolean,
): HealthChangedDays {
  return {
    days: result.days.map((day) => ({
      date: day.date,
      startDate: new Date(day.startTimeMs),
      endDate: new Date(day.endTimeMs),
    })),
    hasUndatedChanges,
    timeZone: result.timeZone,
  };
}
