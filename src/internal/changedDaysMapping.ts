import type { HealthChangedDays, HealthChangedDaysOptions } from "../HealthChangedDays";
import type { ChangeTrackedHealthDataType } from "../HealthDataType";
import { HealthError } from "../HealthError";
import type { HealthRecordChange } from "../HealthRecordChange";
import type { HealthSampleByDataType } from "../HealthSampleByDataType";
import type { NativeHealthChangedRange } from "../NativeHealthChangedRange";
import type { NativeHealthDaysResult } from "../NativeHealthDaysResult";
import { dateToTimeMs } from "./validation";

type ChangedSample = HealthSampleByDataType[ChangeTrackedHealthDataType];

function makeSampleRange(sample: ChangedSample, label: string): NativeHealthChangedRange {
  // Changes can come back from storage, where a Date may have become a string.
  const [startName, endName, startDate, endDate] =
    "date" in sample
      ? ["date", "date", sample.date, sample.date]
      : ["startDate", "endDate", sample.startDate, sample.endDate];
  const range: NativeHealthChangedRange = {
    startTimeMs: dateToTimeMs(startDate, `${label}: a valid ${startName} is required`),
    endTimeMs: dateToTimeMs(endDate, `${label}: a valid ${endName} is required`),
  };

  if (sample.zoneOffset !== undefined) {
    range.zoneOffset = sample.zoneOffset;
  }

  return range;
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
): Array<NativeHealthChangedRange> {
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
