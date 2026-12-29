import type {
  StatisticsOnlyHealthDataType,
  ChangeTrackedHealthDataType,
  HealthDataType,
  NutritionStatisticsDataType,
  WritableHealthDataType,
} from "../HealthDataType";
import { HealthError } from "../HealthError";
import type { HealthPermission } from "../HealthPermission";
import type { HealthRecordIdentity } from "../HealthSampleIdentity";
import type { IOSHealthPermission } from "../IOSHealthPermission";
import { renamedMessage } from "./nativeNames";

const HEALTH_DATA_TYPES = new Set<string>([
  "steps",
  "heart-rate",
  "blood-pressure",
  "blood-glucose",
  "body-temperature",
  "respiratory-rate",
  "body-fat",
  "lean-body-mass",
  "basal-body-temperature",
  "resting-heart-rate",
  "heart-rate-variability",
  "distance",
  "active-energy-burned",
  "hydration",
  "floors-climbed",
  "oxygen-saturation",
  "height",
  "vo2-max",
  "sleep",
  "body-mass",
  "workout",
  "nutrition",
  "mindfulness",
  "cycling-cadence",
  "wheelchair-pushes",
  "menstrual-flow",
] satisfies Array<HealthDataType>);

const STATISTICS_ONLY_DATA_TYPES = new Set<string>([
  "basal-energy-burned",
  "total-energy-burned",
] satisfies Array<StatisticsOnlyHealthDataType>);

const NUTRITION_STATISTICS_DATA_TYPES = new Set<string>([
  "nutrition-energy-consumed",
  "nutrition-protein",
  "nutrition-total-carbohydrate",
  "nutrition-total-fat",
  "nutrition-dietary-fiber",
  "nutrition-sugar",
  "nutrition-sodium",
  "nutrition-saturated-fat",
  "nutrition-cholesterol",
  "nutrition-potassium",
  "nutrition-caffeine",
] satisfies Array<NutritionStatisticsDataType>);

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

/** Rejects a data type name from before 0.7 with its new spelling. */
export function assertNotRenamed(dataType: unknown, prefix = ""): void {
  const message = renamedMessage(
    dataType,
    (name) =>
      isHealthDataType(name) ||
      isStatisticsOnlyHealthDataType(name) ||
      NUTRITION_STATISTICS_DATA_TYPES.has(name),
  );

  if (message !== undefined) {
    throw new HealthError("unsupported", `${prefix}${message}`);
  }
}

function assertPermission(candidate: unknown, index: number): void {
  if (isHealthPermissionCandidate(candidate)) {
    assertNotRenamed(candidate.dataType, `permissions[${index}]: `);
  }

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

  if (candidate.accessType === "write" && candidate.dataType === "heart-rate-variability") {
    throw new HealthError(
      "unsupported",
      `permissions[${index}]: heart-rate-variability is read-only`,
    );
  }

  if (candidate.accessType === "write" && isStatisticsOnlyHealthDataType(candidate.dataType)) {
    throw new HealthError(
      "unsupported",
      `permissions[${index}]: ${candidate.dataType} is a statistics-only read type`,
    );
  }
}

function assertNonEmptyPermissions(permissions: ReadonlyArray<unknown>): void {
  if (permissions.length === 0) {
    throw new HealthError("invalid-argument", "At least one health permission is required");
  }
}

export function assertPermissions(permissions: Array<HealthPermission>): void {
  assertNonEmptyPermissions(permissions);

  for (const [index, permission] of permissions.entries()) {
    assertPermission(permission, index);
  }
}

function isIOSOnlyPermission(candidate: unknown, index: number): boolean {
  if (!isHealthPermissionCandidate(candidate)) {
    return false;
  }

  if (candidate.dataType === "activity-summary") {
    if (candidate.accessType === "write") {
      throw new HealthError("unsupported", `permissions[${index}]: activity-summary is read-only`);
    }

    return candidate.accessType === "read";
  }

  if (candidate.dataType === "cycling-distance") {
    if (candidate.accessType === "read") {
      throw new HealthError("unsupported", `permissions[${index}]: cycling-distance is write-only`);
    }

    return candidate.accessType === "write";
  }

  return false;
}

export function assertIOSPermissions(permissions: Array<IOSHealthPermission>): void {
  assertNonEmptyPermissions(permissions);

  for (const [index, permission] of permissions.entries()) {
    if (!isIOSOnlyPermission(permission, index)) {
      assertPermission(permission, index);
    }
  }
}

export function parseHealthDataTypes(
  values: ReadonlyArray<string>,
  label: string,
): Array<HealthDataType> {
  return values.map((value, index) => {
    assertNotRenamed(value, `${label}[${index}]: `);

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
  assertNotRenamed(candidate);

  if (!isHealthDataType(candidate) || candidate === "heart-rate-variability") {
    throw new HealthError(
      "unsupported",
      // oxlint-disable-next-line typescript/no-unnecessary-type-conversion -- untyped callers can pass a Symbol, which a template literal would throw on
      `'${String(dataType)}' is not a writable health data type`,
    );
  }
}

export function assertChangeTrackedHealthDataType(dataType: HealthDataType): void {
  assertNotRenamed(dataType);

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

export function assertSyncIds(syncIds: ReadonlyArray<string>): void {
  if (syncIds.length === 0) {
    throw new HealthError("invalid-argument", "At least one sync ID is required");
  }

  for (const [index, syncId] of syncIds.entries()) {
    if (typeof syncId !== "string" || syncId.trim() === "") {
      throw new HealthError(
        "invalid-argument",
        `syncIds[${index}]: a non-empty string is required`,
      );
    }

    if (syncIds.indexOf(syncId) !== index) {
      throw new HealthError("invalid-argument", `syncIds[${index}]: duplicate sync ID '${syncId}'`);
    }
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
