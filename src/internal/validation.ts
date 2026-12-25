import type {
  StatisticsOnlyHealthDataType,
  ChangeTrackedHealthDataType,
  HealthDataType,
  WritableHealthDataType,
} from "../HealthDataType";
import { HealthError } from "../HealthError";
import type { HealthPermission } from "../HealthPermission";
import type { HealthRecordIdentity } from "../HealthSampleIdentity";

const HEALTH_DATA_TYPES = new Set<string>([
  "steps",
  "heartRate",
  "bloodPressure",
  "bloodGlucose",
  "bodyTemperature",
  "respiratoryRate",
  "bodyFat",
  "leanBodyMass",
  "basalBodyTemperature",
  "restingHeartRate",
  "heartRateVariability",
  "distance",
  "activeEnergyBurned",
  "hydration",
  "floorsClimbed",
  "oxygenSaturation",
  "height",
  "vo2Max",
  "sleep",
  "bodyMass",
  "workout",
  "nutrition",
] satisfies Array<HealthDataType>);

const STATISTICS_ONLY_DATA_TYPES = new Set<string>([
  "basalEnergyBurned",
  "totalEnergyBurned",
] satisfies Array<StatisticsOnlyHealthDataType>);

interface HealthPermissionCandidate {
  accessType?: unknown;
  dataType?: unknown;
}

function isHealthPermissionCandidate(value: unknown): value is HealthPermissionCandidate {
  return typeof value === "object" && value !== null;
}

function isHealthDataType(value: string): value is HealthDataType {
  return HEALTH_DATA_TYPES.has(value);
}

function isStatisticsOnlyHealthDataType(value: string): value is StatisticsOnlyHealthDataType {
  return STATISTICS_ONLY_DATA_TYPES.has(value);
}

export function assertPermissions(permissions: Array<HealthPermission>): void {
  if (permissions.length === 0) {
    throw new HealthError("invalid-argument", "At least one health permission is required");
  }

  for (const [index, permission] of permissions.entries()) {
    const candidate: unknown = permission;

    if (
      !isHealthPermissionCandidate(candidate) ||
      (candidate.accessType !== "read" && candidate.accessType !== "write") ||
      typeof candidate.dataType !== "string" ||
      (!isHealthDataType(candidate.dataType) && !isStatisticsOnlyHealthDataType(candidate.dataType))
    ) {
      throw new HealthError(
        "invalid-argument",
        `permissions[${index}]: a supported read or write permission is required`,
      );
    }

    if (candidate.accessType === "write" && candidate.dataType === "heartRateVariability") {
      throw new HealthError(
        "unsupported",
        `permissions[${index}]: heartRateVariability is read-only`,
      );
    }

    if (candidate.accessType === "write" && isStatisticsOnlyHealthDataType(candidate.dataType)) {
      throw new HealthError(
        "unsupported",
        `permissions[${index}]: ${candidate.dataType} is a statistics-only read type`,
      );
    }
  }
}

export function parseHealthDataTypes(
  values: ReadonlyArray<string>,
  label: string,
): Array<HealthDataType> {
  return values.map((value, index) => {
    if (!isHealthDataType(value)) {
      throw new HealthError(
        "unsupported",
        `${label}[${index}]: unsupported health data type '${value}'`,
      );
    }

    return value;
  });
}

export function assertWritableHealthDataType(dataType: WritableHealthDataType): void {
  const candidate: string = dataType;

  if (!isHealthDataType(candidate) || candidate === "heartRateVariability") {
    throw new HealthError(
      "unsupported",
      // oxlint-disable-next-line typescript/no-unnecessary-type-conversion -- untyped callers can pass a Symbol, which a template literal would throw on
      `'${String(dataType)}' is not a writable health data type`,
    );
  }
}

export function assertChangeTrackedHealthDataType(dataType: HealthDataType): void {
  if (!isHealthDataType(dataType)) {
    throw new HealthError(
      "unsupported",
      `Change tracking is not supported for '${String(dataType)}'`,
    );
  }
}

export function parseChangeTrackedHealthDataTypes(
  values: ReadonlyArray<string>,
  label: string,
): Array<ChangeTrackedHealthDataType> {
  return parseHealthDataTypes(values, label);
}

export function dateToTimeMs(value: Date, message: string): number {
  // oxlint-disable-next-line @nkzw/no-instanceof -- untyped JavaScript callers can pass any value, and only a real Date is accepted
  if (!(value instanceof Date) || !Number.isFinite(value.getTime())) {
    throw new HealthError("invalid-argument", message);
  }

  return value.getTime();
}

export function assertStartBeforeEnd(startTimeMs: number, endTimeMs: number, prefix = ""): void {
  if (startTimeMs >= endTimeMs) {
    throw new HealthError("invalid-argument", `${prefix}startDate must be before endDate`);
  }
}

export function assertValidDate(value: Date, name: "startDate" | "endDate"): number {
  return dateToTimeMs(value, `A valid ${name} is required`);
}

export function assertValidSampleDate(value: Date, index: number, name: string): number {
  return dateToTimeMs(value, `samples[${index}]: a valid ${name} is required`);
}

export function assertSampleInterval(startTimeMs: number, endTimeMs: number, index: number): void {
  assertStartBeforeEnd(startTimeMs, endTimeMs, `samples[${index}]: `);
}

export function assertNonEmptySamples(samples: ReadonlyArray<unknown>): void {
  if (samples.length === 0) {
    throw new HealthError("invalid-argument", "At least one sample is required");
  }
}

export function assertNonEmptySessions(sessions: ReadonlyArray<unknown>): void {
  if (sessions.length === 0) {
    throw new HealthError("invalid-argument", "At least one sleep session is required");
  }
}

export function assertUniqueSampleSyncIds(samples: ReadonlyArray<{ sync?: { id: string } }>): void {
  const firstIndexById = new Map<string, number>();

  for (const [index, sample] of samples.entries()) {
    if (sample.sync === undefined) {
      continue;
    }

    const previousIndex = firstIndexById.get(sample.sync.id);

    if (previousIndex !== undefined) {
      throw new HealthError(
        "invalid-argument",
        `samples[${index}]: sync.id duplicates samples[${previousIndex}].sync.id within this save call`,
      );
    }

    firstIndexById.set(sample.sync.id, index);
  }
}

export function assertRecordIdentities(records: ReadonlyArray<HealthRecordIdentity>): void {
  if (records.length === 0) {
    throw new HealthError("invalid-argument", "At least one record identity is required");
  }

  const ids = new Set<string>();
  for (const [index, record] of records.entries()) {
    if (
      typeof record !== "object" ||
      record === null ||
      record.kind !== "record" ||
      typeof record.id !== "string" ||
      record.id.trim() === ""
    ) {
      throw new HealthError(
        "invalid-argument",
        `records[${index}]: an independently deletable record identity is required`,
      );
    }

    if (ids.has(record.id)) {
      throw new HealthError(
        "invalid-argument",
        `records[${index}]: duplicate record identity '${record.id}'`,
      );
    }

    ids.add(record.id);
  }
}

export function assertChangesToken(changesToken: string): void {
  if (typeof changesToken !== "string" || changesToken.trim() === "") {
    throw new HealthError("invalid-changes-token", "changesToken must be a non-empty string");
  }
}

export function assertSamplePositiveInteger(value: number, index: number, name: string): void {
  if (!Number.isInteger(value) || value <= 0) {
    throw new HealthError(
      "invalid-argument",
      `samples[${index}]: ${name} must be a positive integer`,
    );
  }
}

export function assertSampleNonNegativeNumber(value: number, index: number, name: string): void {
  if (!Number.isFinite(value) || value < 0) {
    throw new HealthError(
      "invalid-argument",
      `samples[${index}]: ${name} must be a non-negative number`,
    );
  }
}

export function assertSampleGreaterThanZero(value: number, index: number, name: string): void {
  if (!Number.isFinite(value) || value <= 0) {
    throw new HealthError("invalid-argument", `samples[${index}]: ${name} must be greater than 0`);
  }
}

export function assertSampleBetween(
  value: number,
  min: number,
  max: number,
  index: number,
  name: string,
): void {
  if (!Number.isFinite(value) || value < min || value > max) {
    throw new HealthError(
      "invalid-argument",
      `samples[${index}]: ${name} must be between ${min} and ${max}`,
    );
  }
}

export function assertSampleMaxValue(
  value: number,
  max: number,
  index: number,
  name: string,
): void {
  if (value > max) {
    throw new HealthError("invalid-argument", `samples[${index}]: ${name} must not exceed ${max}`);
  }
}
