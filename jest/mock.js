const { HealthError } = require("../lib/commonjs/HealthError");
const { renamedMessage } = require("../lib/commonjs/internal/nativeNames");

function createMockFunction(implementation) {
  if (typeof jest !== "undefined" && typeof jest.fn === "function") {
    return jest.fn(implementation);
  }

  return implementation || (() => undefined);
}

const healthDataTypes = new Set([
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
]);

const statisticsOnlyDataTypes = new Set(["basal-energy-burned", "total-energy-burned"]);

function validateDataTypes(values, label) {
  for (const [index, value] of values.entries()) {
    if (!healthDataTypes.has(value)) {
      return (
        renamedDataTypeError(value, `${label}[${index}]: `) ??
        new HealthError(
          "unsupported",
          `${label}[${index}]: unsupported health data type '${value}'`,
        )
      );
    }
  }

  return undefined;
}

function validateChangeTrackedDataType(dataType) {
  if (!healthDataTypes.has(dataType)) {
    return (
      renamedDataTypeError(dataType) ??
      new HealthError("unsupported", `Change tracking is not supported for '${dataType}'`)
    );
  }

  return undefined;
}

function validatePermission(permission, index) {
  if (
    typeof permission !== "object" ||
    permission === null ||
    (permission.accessType !== "read" && permission.accessType !== "write") ||
    (!healthDataTypes.has(permission.dataType) && !statisticsOnlyDataTypes.has(permission.dataType))
  ) {
    return (
      renamedDataTypeError(permission?.dataType, `permissions[${index}]: `) ??
      new HealthError(
        "invalid-argument",
        `permissions[${index}]: a supported read or write permission is required`,
      )
    );
  }

  if (permission.accessType === "write" && permission.dataType === "heart-rate-variability") {
    return new HealthError(
      "unsupported",
      `permissions[${index}]: heart-rate-variability is read-only`,
    );
  }

  if (permission.accessType === "write" && statisticsOnlyDataTypes.has(permission.dataType)) {
    return new HealthError(
      "unsupported",
      `permissions[${index}]: ${permission.dataType} is a statistics-only read type`,
    );
  }

  return undefined;
}

function validateIOSPermission(permission, index) {
  if (permission?.dataType === "activity-summary" && permission.accessType === "read") {
    return undefined;
  }

  if (permission?.dataType === "activity-summary" && permission.accessType === "write") {
    return new HealthError("unsupported", `permissions[${index}]: activity-summary is read-only`);
  }

  if (permission?.dataType === "cycling-distance" && permission.accessType === "write") {
    return undefined;
  }

  if (permission?.dataType === "cycling-distance" && permission.accessType === "read") {
    return new HealthError("unsupported", `permissions[${index}]: cycling-distance is write-only`);
  }

  return validatePermission(permission, index);
}

function validatePermissions(permissions, validate = validatePermission) {
  if (!Array.isArray(permissions) || permissions.length === 0) {
    return new HealthError("invalid-argument", "At least one health permission is required");
  }

  for (const [index, permission] of permissions.entries()) {
    const validationError = validate(permission, index);

    if (validationError !== undefined) {
      return validationError;
    }
  }

  return undefined;
}

function validateNonEmpty(values, message) {
  return !Array.isArray(values) || values.length === 0
    ? new HealthError("invalid-argument", message)
    : undefined;
}

const iosDistanceActivities = new Set(["running", "walking", "hiking", "cycling"]);

const metricValue = (value) =>
  value === undefined ? { status: "not-reported" } : { status: "available", value };

const permissionKey = (permission) => `${permission.accessType}:${permission.dataType}`;

function requireValidPermissions(permissions) {
  const validationError = validatePermissions(permissions);

  if (validationError !== undefined) {
    throw validationError;
  }

  return permissions;
}

function throwObserverHasNoHealthConnect() {
  throw new Error(
    "The observer profile has no Health Connect permission state; use the polling profile",
  );
}

const nutrients = [
  "energyKilocalories",
  "proteinGrams",
  "totalCarbohydrateGrams",
  "totalFatGrams",
  "dietaryFiberGrams",
  "sugarGrams",
  "sodiumMilligrams",
  "saturatedFatGrams",
  "cholesterolMilligrams",
  "potassiumMilligrams",
  "caffeineMilligrams",
];

const healthKitPermissionState = {
  entryOf: (permission) => {
    if (permission.accessType === "read") {
      return { permission, status: "unverifiable" };
    }

    const status = "not-determined";

    return permission.dataType === "nutrition"
      ? { permission, status, nutrients: nutrients.map((nutrient) => ({ nutrient, status })) }
      : { permission, status };
  },
  answerPermissionSheet: () => undefined,
  handle: {
    getGranted: throwObserverHasNoHealthConnect,
    grant: throwObserverHasNoHealthConnect,
    revoke: throwObserverHasNoHealthConnect,
    closeApp: throwObserverHasNoHealthConnect,
  },
};

function createHealthConnectPermissionState(permissionOptions = {}) {
  const { allows = () => true, revocation = "completed" } = permissionOptions;

  if (revocation !== "completed" && revocation !== "scheduled") {
    throw new Error("permissions.revocation must be 'completed' or 'scheduled'");
  }

  const granted = new Map();
  let isRevocationScheduled = false;

  const isGranted = (permission) => granted.has(permissionKey(permission));

  const grant = (permission) => {
    granted.set(permissionKey(permission), {
      accessType: permission.accessType,
      dataType: permission.dataType,
    });
  };

  return {
    entryOf: (permission) => ({
      permission,
      status: isGranted(permission) ? "granted" : "not-granted",
    }),
    answerPermissionSheet: (permissions) => {
      const allowed = permissions.filter(
        (permission) => !isGranted(permission) && allows(permission),
      );

      for (const permission of allowed) {
        grant(permission);
      }
    },
    revokeAll: () => {
      if (revocation === "completed") {
        granted.clear();
      }
      isRevocationScheduled = revocation === "scheduled";

      return revocation;
    },
    handle: {
      getGranted: () => Array.from(granted.values(), (permission) => ({ ...permission })),
      grant: (permissions) => {
        for (const permission of requireValidPermissions(permissions)) {
          grant(permission);
        }
      },
      revoke: (permissions) => {
        for (const permission of requireValidPermissions(permissions)) {
          granted.delete(permissionKey(permission));
        }
      },
      closeApp: () => {
        if (isRevocationScheduled) {
          granted.clear();
          isRevocationScheduled = false;
        }
      },
    },
  };
}

function createPermissionState(profileName, permissionOptions) {
  if (profileName !== "observer") {
    return createHealthConnectPermissionState(permissionOptions);
  }

  if (permissionOptions !== undefined) {
    throw new Error("permissions options apply to the polling and unavailable profiles");
  }

  return healthKitPermissionState;
}

const writableDataTypes = [
  "steps",
  "distance",
  "active-energy-burned",
  "hydration",
  "floors-climbed",
  "body-mass",
  "heart-rate",
  "blood-pressure",
  "blood-glucose",
  "body-temperature",
  "respiratory-rate",
  "body-fat",
  "lean-body-mass",
  "basal-body-temperature",
  "resting-heart-rate",
  "oxygen-saturation",
  "height",
  "vo2-max",
  "sleep",
  "workout",
  "nutrition",
  "mindfulness",
  "cycling-cadence",
  "wheelchair-pushes",
  "menstrual-flow",
];

const mockOrigin = {
  identifier: "react-native-nitro-health.mock",
  displayName: "Nitro Health Jest Mock",
};

function createProfile(profile) {
  if (profile === "observer") {
    return {
      availability: { status: "available" },
      capabilities: {
        backgroundChanges: {
          mode: "observer",
          frequencies: ["immediate", "hourly", "daily", "weekly"],
        },
        backgroundRead: "included",
        historyRead: "included",
      },
    };
  }

  if (profile === "unavailable") {
    return {
      availability: { status: "unavailable", reason: "not-supported" },
      capabilities: {
        backgroundChanges: {
          mode: "polling",
          scheduling: "app-owned",
        },
        backgroundRead: "unsupported",
        historyRead: "unsupported",
      },
    };
  }

  return {
    availability: { status: "available" },
    capabilities: {
      backgroundChanges: {
        mode: "polling",
        scheduling: "app-owned",
      },
      backgroundRead: "not-granted",
      historyRead: "not-granted",
    },
  };
}

const defaultStoredFields = (sample) => {
  const fields = { ...sample };
  delete fields.device;
  delete fields.recordingMethod;
  delete fields.sync;

  return fields;
};

const sampleBounds = (sample) => {
  // oxlint-disable-next-line @nkzw/no-instanceof -- Date is a built-in, not an Error; this checks that an untyped caller passed a Date before calling getTime()
  if (sample.date instanceof Date) {
    const time = sample.date.getTime();

    return { start: time, end: time, instant: true };
  }

  // oxlint-disable-next-line @nkzw/no-instanceof -- Date is a built-in, not an Error; this checks that an untyped caller passed a Date before calling getTime()
  const start = sample.startDate instanceof Date ? sample.startDate.getTime() : undefined;
  // oxlint-disable-next-line @nkzw/no-instanceof -- Date is a built-in, not an Error; this checks that an untyped caller passed a Date before calling getTime()
  const end = sample.endDate instanceof Date ? sample.endDate.getTime() : start;

  return { start, end, instant: start === end };
};

const statisticsMetricsByDataType = {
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
};

const statisticsMetrics = new Set(Object.values(statisticsMetricsByDataType).flat());
const statisticsBuckets = new Set(["hour", "day", "week", "month"]);

const dataTypeNames = new Set([...healthDataTypes, ...Object.keys(statisticsMetricsByDataType)]);

function renamedDataTypeError(dataType, prefix = "") {
  const message = renamedMessage(dataType, (name) => dataTypeNames.has(name));

  return message === undefined ? undefined : new HealthError("unsupported", `${prefix}${message}`);
}

function validTimeMs(value, message) {
  const timeMs = typeof value?.getTime === "function" ? value.getTime() : Number.NaN;

  if (!Number.isFinite(timeMs)) {
    throw new HealthError("invalid-argument", message);
  }

  return timeMs;
}

const queryTimeMs = (value, name) => validTimeMs(value, `A valid ${name} is required`);

function makeQueryRange(query) {
  const startMs = queryTimeMs(query.startDate, "startDate");
  const endMs = queryTimeMs(query.endDate, "endDate");

  if (startMs >= endMs) {
    throw new HealthError("invalid-argument", "startDate must be before endDate");
  }

  return { startMs, endMs };
}

function assertStatisticsBucket(bucket) {
  if (!statisticsBuckets.has(bucket)) {
    throw new HealthError("invalid-argument", "bucket must be one of: hour, day, week, month");
  }
}

function makeStatisticsMetrics(dataType, metrics) {
  if (!Array.isArray(metrics) || metrics.length === 0) {
    throw new HealthError("invalid-argument", "At least one metric is required");
  }

  const unknownMetric = metrics.find((metric) => !statisticsMetrics.has(metric));

  if (unknownMetric !== undefined) {
    throw new HealthError("unsupported", `Unsupported statistics metric: ${unknownMetric}`);
  }

  const supportedMetrics = statisticsMetricsByDataType[dataType] || [];

  if (supportedMetrics.length === 0) {
    throw (
      renamedDataTypeError(dataType) ??
      new HealthError("unsupported", `readStatistics does not support the '${dataType}' data type`)
    );
  }

  const unsupportedMetric = metrics.find((metric) => !supportedMetrics.includes(metric));

  if (unsupportedMetric !== undefined) {
    throw new HealthError(
      "unsupported",
      `Metric '${unsupportedMetric}' is not supported for '${dataType}' (supported: ${supportedMetrics.join(", ")})`,
    );
  }

  return [...new Set(metrics)];
}

function resolveTimeZone(timeZone, methodName) {
  if (timeZone === undefined) {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
  }

  if (typeof timeZone !== "string" || timeZone.trim() === "") {
    throw new HealthError(
      "invalid-argument",
      "timeZone must be a non-empty IANA time-zone identifier",
    );
  }

  try {
    Intl.DateTimeFormat("en-US", { timeZone }).resolvedOptions();
  } catch {
    throw new HealthError(
      "invalid-argument",
      `${methodName}: timeZone is not a valid IANA time-zone identifier: ${timeZone}`,
    );
  }

  return timeZone;
}

const statisticsValueFields = {
  steps: "count",
  distance: "distanceMeters",
  "active-energy-burned": "kilocalories",
  hydration: "milliliters",
  "floors-climbed": "floors",
  "heart-rate": "bpm",
  "resting-heart-rate": "bpm",
  height: "meters",
  "body-mass": "kilograms",
  "cycling-cadence": "revolutionsPerMinute",
  "wheelchair-pushes": "count",
  "nutrition-energy-consumed": "energyKilocalories",
  "nutrition-protein": "proteinGrams",
  "nutrition-total-carbohydrate": "totalCarbohydrateGrams",
  "nutrition-total-fat": "totalFatGrams",
  "nutrition-dietary-fiber": "dietaryFiberGrams",
  "nutrition-sugar": "sugarGrams",
  "nutrition-sodium": "sodiumMilligrams",
  "nutrition-saturated-fat": "saturatedFatGrams",
  "nutrition-cholesterol": "cholesterolMilligrams",
  "nutrition-potassium": "potassiumMilligrams",
  "nutrition-caffeine": "caffeineMilligrams",
};

function zonedWallClock(timeMs, timeZone) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
  }).formatToParts(new Date(timeMs));
  const part = (type) => Number(parts.find((candidate) => candidate.type === type).value);

  return {
    year: part("year"),
    month: part("month") - 1,
    day: part("day"),
    hour: part("hour"),
    minute: part("minute"),
    second: part("second"),
    millisecond: new Date(timeMs).getUTCMilliseconds(),
  };
}

const wallClockAsUtcMs = (wallClock) =>
  Date.UTC(
    wallClock.year,
    wallClock.month,
    wallClock.day,
    wallClock.hour,
    wallClock.minute,
    wallClock.second,
    wallClock.millisecond,
  );

const zoneOffsetMs = (timeMs, timeZone) =>
  wallClockAsUtcMs(zonedWallClock(timeMs, timeZone)) - timeMs;

// A local time that a DST change skips moves forward by the gap, and a repeated one resolves to
// its first occurrence, as Foundation and java.time do.
function zonedTimeMs(wallClock, timeZone) {
  const asUtcMs = wallClockAsUtcMs(wallClock);
  const offsetBeforeMs = zoneOffsetMs(asUtcMs - 86_400_000, timeZone);
  const offsetAfterMs = zoneOffsetMs(asUtcMs + 86_400_000, timeZone);
  const matches = [asUtcMs - offsetBeforeMs, asUtcMs - offsetAfterMs].filter(
    (timeMs) => wallClockAsUtcMs(zonedWallClock(timeMs, timeZone)) === asUtcMs,
  );

  return matches.length === 0 ? asUtcMs - offsetBeforeMs : Math.min(...matches);
}

function nextBucketStartMs(startMs, bucket, timeZone) {
  if (bucket === "hour") {
    return startMs + 3_600_000;
  }

  const wallClock = zonedWallClock(startMs, timeZone);

  if (bucket === "month") {
    const lastDayOfNextMonth = new Date(
      Date.UTC(wallClock.year, wallClock.month + 2, 0),
    ).getUTCDate();

    return zonedTimeMs(
      {
        ...wallClock,
        month: wallClock.month + 1,
        day: Math.min(wallClock.day, lastDayOfNextMonth),
      },
      timeZone,
    );
  }

  return zonedTimeMs({ ...wallClock, day: wallClock.day + (bucket === "week" ? 7 : 1) }, timeZone);
}

// Mirrors the native collection queries: buckets anchor at the query start and the last one
// is cut at the query end.
function enumerateStatisticsBuckets(startMs, endMs, bucket, timeZone) {
  const buckets = [];
  let bucketStartMs = startMs;

  while (bucketStartMs < endMs) {
    const nextStartMs = nextBucketStartMs(bucketStartMs, bucket, timeZone);
    buckets.push({ startMs: bucketStartMs, endMs: Math.min(nextStartMs, endMs) });
    bucketStartMs = nextStartMs;
  }

  return buckets;
}

// Like HealthKit's collection queries, an interval sample counts toward each bucket in
// proportion to the time it overlaps.
function shareInBucket(sample, bucket) {
  const { start, end, instant } = sampleBounds(sample);

  if (instant) {
    return start >= bucket.startMs && start < bucket.endMs ? 1 : 0;
  }

  const overlapMs = Math.min(end, bucket.endMs) - Math.max(start, bucket.startMs);

  return overlapMs > 0 ? overlapMs / (end - start) : 0;
}

function sumInBucket(samples, valueOf, bucket) {
  let sum;

  for (const sample of samples) {
    const share = shareInBucket(sample, bucket);
    const value = valueOf(sample);

    if (share > 0 && typeof value === "number") {
      sum = (sum ?? 0) + value * share;
    }
  }

  return sum;
}

const valuesInBucket = (samples, valueField, bucket) =>
  samples.filter((sample) => shareInBucket(sample, bucket) > 0).map((sample) => sample[valueField]);

// Overlapping sleep and mindfulness sessions merge first, so time recorded twice counts once.
function mergedDurationSecondsInBucket(samples, bucket) {
  const intervals = samples
    .map((sample) => sampleBounds(sample))
    .map(({ start, end }) => [Math.max(start, bucket.startMs), Math.min(end, bucket.endMs)])
    .filter(([start, end]) => end > start)
    .sort(([left], [right]) => left - right);
  let totalMs = 0;
  let mergedEndMs = -Infinity;

  for (const [start, end] of intervals) {
    totalMs += Math.max(0, end - Math.max(start, mergedEndMs));
    mergedEndMs = Math.max(mergedEndMs, end);
  }

  return totalMs === 0 ? undefined : totalMs / 1000;
}

const sampleDurationSeconds = (sample) => {
  const { start, end } = sampleBounds(sample);

  return (end - start) / 1000;
};

const ifAny = (values, aggregate) => (values.length === 0 ? undefined : aggregate(values));

// HealthKit sums workouts as they are, without merging overlaps.
const statisticsMetricCalculators = {
  sum: (samples, dataType, bucket) =>
    sumInBucket(samples, (sample) => sample[statisticsValueFields[dataType]], bucket),
  avg: (samples, dataType, bucket) =>
    ifAny(
      valuesInBucket(samples, statisticsValueFields[dataType], bucket),
      (values) => values.reduce((total, value) => total + value, 0) / values.length,
    ),
  min: (samples, dataType, bucket) =>
    ifAny(valuesInBucket(samples, statisticsValueFields[dataType], bucket), (values) =>
      Math.min(...values),
    ),
  max: (samples, dataType, bucket) =>
    ifAny(valuesInBucket(samples, statisticsValueFields[dataType], bucket), (values) =>
      Math.max(...values),
    ),
  duration: (samples, dataType, bucket) =>
    dataType === "sleep" || dataType === "mindfulness"
      ? mergedDurationSecondsInBucket(samples, bucket)
      : sumInBucket(samples, sampleDurationSeconds, bucket),
};

function statisticsInBucket(samples, dataType, metrics, bucket) {
  const statistics = {};

  for (const metric of metrics) {
    const value = statisticsMetricCalculators[metric](samples, dataType, bucket);

    if (value !== undefined) {
      statistics[metric] = value;
    }
  }

  return statistics;
}

function makeStatisticsBuckets({ storedSamples, distanceScope }, dataType, query) {
  const { startMs, endMs } = makeQueryRange(query);
  assertStatisticsBucket(query.bucket);
  const metrics = makeStatisticsMetrics(dataType, query.metrics);
  const timeZone = resolveTimeZone(query.timeZone, "readStatistics");
  const samples = dataType.startsWith("nutrition")
    ? storedSamples.nutrition
    : (storedSamples[dataType] ?? []);
  const scope = dataType === "distance" ? { scope: distanceScope } : {};

  return enumerateStatisticsBuckets(startMs, endMs, query.bucket, timeZone).flatMap((bucket) => {
    const statistics = statisticsInBucket(samples, dataType, metrics, bucket);

    if (Object.keys(statistics).length === 0) {
      return [];
    }

    return [
      {
        startDate: new Date(bucket.startMs),
        endDate: new Date(bucket.endMs),
        ...statistics,
        ...scope,
        timeZone,
      },
    ];
  });
}

function zonedDay(timeMs, timeZone) {
  const { year, month, day } = zonedWallClock(timeMs, timeZone);
  const midnightMs = (dayOfMonth) =>
    zonedTimeMs(
      { year, month, day: dayOfMonth, hour: 0, minute: 0, second: 0, millisecond: 0 },
      timeZone,
    );

  return {
    date: [year, month + 1, day].map((part) => String(part).padStart(2, "0")).join("-"),
    startMs: midnightMs(day),
    endMs: midnightMs(day + 1),
  };
}

function changedSampleRange(sample, label) {
  const [startName, endName] = "date" in sample ? ["date", "date"] : ["startDate", "endDate"];

  return {
    startMs: validTimeMs(sample[startName], `${label}: a valid ${startName} is required`),
    endMs: validTimeMs(sample[endName], `${label}: a valid ${endName} is required`),
  };
}

// A range excludes its end, so one that ends at midnight doesn't touch the next day.
function daysInRange({ startMs, endMs }, timeZone) {
  const days = [zonedDay(startMs, timeZone)];

  while (days.at(-1).endMs < endMs) {
    days.push(zonedDay(days.at(-1).endMs, timeZone));
  }

  return days;
}

function makeChangedDays(changes, { timeZone: requestedTimeZone } = {}) {
  const timeZone = resolveTimeZone(requestedTimeZone, "getChangedDays");
  const days = changes
    .flatMap((change, changeIndex) =>
      (change.samples ?? []).map((sample, sampleIndex) =>
        changedSampleRange(sample, `changes[${changeIndex}].samples[${sampleIndex}]`),
      ),
    )
    .flatMap((range) => daysInRange(range, timeZone));
  const uniqueDays = [...new Map(days.map((day) => [day.date, day])).values()];

  return {
    days: uniqueDays
      .sort((left, right) => left.startMs - right.startMs)
      .map(({ date, startMs, endMs }) => ({
        date,
        startDate: new Date(startMs),
        endDate: new Date(endMs),
      })),
    hasUndatedChanges: changes.some(
      (change) => change.type === "delete" || change.samples.length === 0,
    ),
    timeZone,
  };
}

function createNitroHealthMock(options = {}) {
  const profileName = options.profile || "polling";
  const profile = createProfile(profileName);
  const storedSamples = Object.fromEntries(writableDataTypes.map((dataType) => [dataType, []]));
  const identityCounters = Object.fromEntries(writableDataTypes.map((dataType) => [dataType, 0]));
  const permissionState = createPermissionState(profileName, options.permissions);
  const distanceScope = profileName === "observer" ? "walking-running" : "activity-unspecified";
  const currentAvailability = () => mock.getAvailability();

  const unavailableAvailability = () => {
    const availability = currentAvailability();

    return availability.status === "unavailable" ? availability : undefined;
  };

  const rejectWhenUnavailable = (value) => {
    if (unavailableAvailability() !== undefined) {
      return Promise.reject(new HealthError("unavailable", "Health data is not available"));
    }

    return Promise.resolve(value);
  };

  const getPermissionStatusResult = (permissions) => {
    const validationError = validatePermissions(permissions);

    if (validationError !== undefined) {
      return Promise.reject(validationError);
    }
    const availability = unavailableAvailability();

    const statuses = permissions.map((permission) =>
      availability === undefined
        ? permissionState.entryOf(permission)
        : { permission, status: "unverifiable" },
    );

    if (availability !== undefined) {
      return Promise.resolve({ status: "unavailable", availability, statuses });
    }

    return Promise.resolve({ status: "available", statuses });
  };

  const storedRecordingMethod = (recordingMethod) => {
    if (profileName === "observer") {
      return recordingMethod === "manual" ? "manual" : "unknown";
    }

    return recordingMethod || "unknown";
  };

  const storedDeviceForInput = (device) => {
    if (device === undefined || Object.keys(device).length === 0) {
      return undefined;
    }

    if (profileName !== "observer") {
      const projected = { ...device, type: device.type || "unknown" };

      return projected.type === "unknown" &&
        projected.manufacturer === undefined &&
        projected.model === undefined
        ? undefined
        : projected;
    }

    const projected = {};

    if (device.manufacturer !== undefined) {
      projected.manufacturer = device.manufacturer;
    }

    if (device.model !== undefined) {
      projected.model = device.model;
    }

    return Object.keys(projected).length === 0 ? undefined : projected;
  };

  const nextIdentity = (dataType) => {
    identityCounters[dataType] += 1;
    const recordId = `mock-${dataType}-${identityCounters[dataType]}`;

    if (
      profileName === "polling" &&
      (dataType === "heart-rate" || dataType === "cycling-cadence")
    ) {
      return {
        kind: "record-child",
        id: `${recordId}#0`,
        record: { kind: "record", id: recordId },
      };
    }

    return { kind: "record", id: recordId };
  };

  const makeStoredSample = (dataType, recordingMethod, device, fields) => {
    const storedSample = {
      identity: nextIdentity(dataType),
      origin: { ...mockOrigin },
      recordingMethod,
      ...fields,
    };

    if (device !== undefined) {
      storedSample.device = device;
    }

    return storedSample;
  };

  const saveSamples = (dataType, samples, makeFields = defaultStoredFields, extraResult = {}) => {
    const validationError = validateNonEmpty(samples, "At least one sample is required");

    if (validationError !== undefined) {
      return Promise.reject(validationError);
    }

    if (unavailableAvailability() !== undefined) {
      return Promise.reject(new HealthError("unavailable", "Health data is not available"));
    }

    const storedRecordingMethods = samples.map((sample) =>
      storedRecordingMethod(sample.recordingMethod),
    );

    const publicSamples = samples.map((sample, index) =>
      makeStoredSample(
        dataType,
        storedRecordingMethods[index],
        storedDeviceForInput(sample.device),
        makeFields(sample, storedRecordingMethods[index]),
      ),
    );

    storedSamples[dataType].push(...publicSamples);

    return Promise.resolve({ status: "completed", storedRecordingMethods, ...extraResult });
  };

  // Mirrors the real wrapper's origins contract: 'own-app' matches the mock's own
  // origin (every stored sample is an own-app write), an identifier list matches by
  // exact origin identifier, an empty list throws, and unknown identifiers yield
  // empty results rather than an error.
  const matchesOrigins = (sample, origins) => {
    if (origins === undefined) {
      return true;
    }

    if (origins === "own-app") {
      return sample.origin.identifier === mockOrigin.identifier;
    }

    if (Array.isArray(origins)) {
      if (origins.length === 0) {
        throw new HealthError("invalid-argument", "origins must contain at least one identifier");
      }

      return origins.includes(sample.origin.identifier);
    }

    throw new HealthError(
      "invalid-argument",
      "origins must be 'own-app' or an array of origin identifiers",
    );
  };

  const makeSamplePage = (dataType, query = {}) => {
    // oxlint-disable-next-line @nkzw/no-instanceof -- Date is a built-in, not an Error; this checks that an untyped caller passed a Date before calling getTime()
    const queryStart = query.startDate instanceof Date ? query.startDate.getTime() : -Infinity;
    // oxlint-disable-next-line @nkzw/no-instanceof -- Date is a built-in, not an Error; this checks that an untyped caller passed a Date before calling getTime()
    const queryEnd = query.endDate instanceof Date ? query.endDate.getTime() : Infinity;
    const ascending = query.ascending !== false;

    const filtered = storedSamples[dataType]
      .filter((sample) => matchesOrigins(sample, query.origins))
      .filter((sample) => {
        const { start, end, instant } = sampleBounds(sample);

        if (start === undefined || end === undefined) {
          return true;
        }

        return instant
          ? start >= queryStart && start < queryEnd
          : end > queryStart && start < queryEnd;
      })
      .sort((left, right) => {
        const leftStart = sampleBounds(left).start || 0;
        const rightStart = sampleBounds(right).start || 0;

        return ascending ? leftStart - rightStart : rightStart - leftStart;
      });

    const cursorMatch =
      typeof query.cursor === "string" ? /^mock:(\d+)$/.exec(query.cursor) : undefined;

    const offset = cursorMatch === null || cursorMatch === undefined ? 0 : Number(cursorMatch[1]);
    const limit = Number.isInteger(query.limit) && query.limit > 0 ? query.limit : filtered.length;
    const samples = filtered.slice(offset, offset + limit);
    const nextOffset = offset + samples.length;

    return nextOffset < filtered.length
      ? { samples, nextCursor: `mock:${nextOffset}` }
      : { samples };
  };

  const readSamples = (dataType, query) => rejectWhenUnavailable(makeSamplePage(dataType, query));

  const mock = {
    ownOrigin: { ...mockOrigin },
    healthConnect: permissionState.handle,
    getAvailability: createMockFunction(() => profile.availability),
    performAvailabilityRecovery: createMockFunction(() =>
      Promise.resolve({ status: "unavailable", reason: "no-recovery-action" }),
    ),
    getCapabilities: createMockFunction(() => {
      const availability = unavailableAvailability();

      return Promise.resolve(
        availability === undefined
          ? { status: "available", ...profile.capabilities }
          : { status: "unavailable", availability },
      );
    }),
    requestAdditionalAccess: createMockFunction((access) => {
      if (access !== "background-read" && access !== "history-read") {
        return Promise.reject(
          new HealthError("invalid-argument", "access must be background-read or history-read"),
        );
      }

      const availability = unavailableAvailability();

      if (availability !== undefined) {
        return Promise.resolve({ access, status: "unavailable", availability });
      }

      const status =
        access === "background-read"
          ? profile.capabilities.backgroundRead
          : profile.capabilities.historyRead;

      return Promise.resolve({ access, status });
    }),
    managePermissions: createMockFunction(() => {
      const availability = unavailableAvailability();

      if (availability !== undefined) {
        return Promise.resolve({ status: "unavailable", availability });
      }

      if (profileName === "observer") {
        return Promise.resolve({
          status: "user-action-required",
          action: { kind: "manual", destination: "health-app-permissions" },
        });
      }

      return Promise.resolve({
        status: "user-action-required",
        action: { kind: "opened", destination: "health-connect-settings" },
      });
    }),
    revokeAllPermissions: createMockFunction(() => {
      const availability = unavailableAvailability();

      if (availability !== undefined) {
        return Promise.resolve({ status: "unavailable", availability });
      }

      if (profileName === "observer") {
        return Promise.resolve({
          status: "user-action-required",
          action: { kind: "manual", destination: "health-app-permissions" },
        });
      }

      return Promise.resolve({ status: permissionState.revokeAll() });
    }),
    configureBackgroundChanges: createMockFunction((configuration) => {
      if (!Array.isArray(configuration?.dataTypes) || configuration.dataTypes.length === 0) {
        return Promise.reject(
          new HealthError(
            "invalid-argument",
            "At least one background change data type is required",
          ),
        );
      }

      const validationError = validateDataTypes(configuration.dataTypes, "configuration.dataTypes");

      if (validationError !== undefined) {
        return Promise.reject(validationError);
      }

      if (unavailableAvailability() !== undefined) {
        return Promise.resolve({ status: "unavailable" });
      }

      if (profileName === "observer") {
        return Promise.resolve({ status: "completed", mode: "observer" });
      }

      return Promise.resolve({
        status: "user-action-required",
        mode: "polling",
        scheduling: "app-owned",
        backgroundRead: profile.capabilities.backgroundRead,
      });
    }),
    disableBackgroundChanges: createMockFunction((dataTypes) => {
      if (dataTypes !== "all" && (!Array.isArray(dataTypes) || dataTypes.length === 0)) {
        return Promise.reject(
          new HealthError(
            "invalid-argument",
            'dataTypes must be "all" or a list with at least one health data type',
          ),
        );
      }

      const validationError =
        dataTypes === "all" ? undefined : validateDataTypes(dataTypes, "dataTypes");

      if (validationError !== undefined) {
        return Promise.reject(validationError);
      }

      if (unavailableAvailability() !== undefined) {
        return Promise.resolve({ status: "unavailable" });
      }

      if (profileName === "observer") {
        return Promise.resolve({ status: "completed", mode: "observer" });
      }

      return Promise.resolve({
        status: "user-action-required",
        mode: "polling",
        scheduling: "app-owned",
        backgroundRead: profile.capabilities.backgroundRead,
      });
    }),
    subscribeToBackgroundChanges: createMockFunction((listener) => {
      if (typeof listener !== "function") {
        throw new HealthError(
          "invalid-argument",
          "A background change listener function is required",
        );
      }

      const availability = unavailableAvailability();

      if (availability !== undefined) {
        return { mode: "unavailable", availability };
      }

      if (profileName !== "observer") {
        return { mode: "polling", scheduling: "app-owned" };
      }

      return {
        mode: "observer",
        subscription: { remove: createMockFunction(() => undefined) },
      };
    }),
    createChangesToken: createMockFunction((dataType) => {
      const validationError = validateChangeTrackedDataType(dataType);

      if (validationError !== undefined) {
        return Promise.reject(validationError);
      }

      return rejectWhenUnavailable("mock-changes-token");
    }),
    getChanges: createMockFunction((dataType) => {
      const validationError = validateChangeTrackedDataType(dataType);

      if (validationError !== undefined) {
        return Promise.reject(validationError);
      }

      return rejectWhenUnavailable({
        tokenExpired: false,
        changes: [],
        nextChangesToken: "mock-changes-token",
        hasMore: false,
      });
    }),
    getChangedDays: createMockFunction((changes, changedDaysOptions) =>
      Promise.resolve().then(() => makeChangedDays(changes, changedDaysOptions)),
    ),
    readActiveEnergyBurned: createMockFunction((query) =>
      readSamples("active-energy-burned", query),
    ),
    readHydration: createMockFunction((query) => readSamples("hydration", query)),
    readFloorsClimbed: createMockFunction((query) => readSamples("floors-climbed", query)),
    readSteps: createMockFunction((query) => readSamples("steps", query)),
    readDistance: createMockFunction((query) => readSamples("distance", query)),
    readBodyMass: createMockFunction((query) => readSamples("body-mass", query)),
    readHeartRate: createMockFunction((query) => readSamples("heart-rate", query)),
    readBloodPressure: createMockFunction((query) => readSamples("blood-pressure", query)),
    readBloodGlucose: createMockFunction((query) => readSamples("blood-glucose", query)),
    readBodyTemperature: createMockFunction((query) => readSamples("body-temperature", query)),
    readRespiratoryRate: createMockFunction((query) => readSamples("respiratory-rate", query)),
    readBodyFat: createMockFunction((query) => readSamples("body-fat", query)),
    readLeanBodyMass: createMockFunction((query) => readSamples("lean-body-mass", query)),
    readBasalBodyTemperature: createMockFunction((query) =>
      readSamples("basal-body-temperature", query),
    ),
    readHeartRateStatistics: createMockFunction(() => rejectWhenUnavailable({})),
    readRestingHeartRate: createMockFunction((query) => readSamples("resting-heart-rate", query)),
    readHeartRateVariability: createMockFunction(() => rejectWhenUnavailable({ samples: [] })),
    readOxygenSaturation: createMockFunction((query) => readSamples("oxygen-saturation", query)),
    readHeight: createMockFunction((query) => readSamples("height", query)),
    readVo2Max: createMockFunction((query) => readSamples("vo2-max", query)),
    readStatistics: createMockFunction((dataType, query) =>
      Promise.resolve()
        .then(() => makeStatisticsBuckets({ storedSamples, distanceScope }, dataType, query))
        .then(rejectWhenUnavailable),
    ),
    readSleepSamples: createMockFunction((query) => readSamples("sleep", query)),
    readWorkouts: createMockFunction((query) => readSamples("workout", query)),
    readNutrition: createMockFunction((query) => readSamples("nutrition", query)),
    readMindfulness: createMockFunction((query) => readSamples("mindfulness", query)),
    readCyclingCadence: createMockFunction((query) => readSamples("cycling-cadence", query)),
    readWheelchairPushes: createMockFunction((query) => readSamples("wheelchair-pushes", query)),
    readMenstrualFlow: createMockFunction((query) => readSamples("menstrual-flow", query)),
    saveSteps: createMockFunction((samples) => saveSamples("steps", samples)),
    saveDistance: createMockFunction((samples) =>
      saveSamples(
        "distance",
        samples,
        (sample) => {
          const fields = { ...sample };
          delete fields.device;
          delete fields.recordingMethod;
          delete fields.sync;
          delete fields.scope;

          return { ...fields, scope: distanceScope };
        },
        { storedScope: distanceScope },
      ),
    ),
    saveActiveEnergyBurned: createMockFunction((samples) =>
      saveSamples("active-energy-burned", samples),
    ),
    saveHydration: createMockFunction((samples) => saveSamples("hydration", samples)),
    saveFloorsClimbed: createMockFunction((samples) => saveSamples("floors-climbed", samples)),
    saveHeartRate: createMockFunction((samples) => saveSamples("heart-rate", samples)),
    saveBloodPressure: createMockFunction((samples) => saveSamples("blood-pressure", samples)),
    saveBloodGlucose: createMockFunction((samples) => saveSamples("blood-glucose", samples)),
    saveBodyTemperature: createMockFunction((samples) => saveSamples("body-temperature", samples)),
    saveRespiratoryRate: createMockFunction((samples) => saveSamples("respiratory-rate", samples)),
    saveBodyFat: createMockFunction((samples) => saveSamples("body-fat", samples)),
    saveLeanBodyMass: createMockFunction((samples) => saveSamples("lean-body-mass", samples)),
    saveBasalBodyTemperature: createMockFunction((samples) =>
      saveSamples("basal-body-temperature", samples),
    ),
    saveBodyMass: createMockFunction((samples) => saveSamples("body-mass", samples)),
    saveRestingHeartRate: createMockFunction((samples) =>
      saveSamples("resting-heart-rate", samples),
    ),
    saveOxygenSaturation: createMockFunction((samples) =>
      saveSamples("oxygen-saturation", samples),
    ),
    saveHeight: createMockFunction((samples) => saveSamples("height", samples)),
    saveVo2Max: createMockFunction((samples) => saveSamples("vo2-max", samples)),
    saveSleepSessions: createMockFunction((sessions) => {
      const validationError = validateNonEmpty(sessions, "At least one sleep session is required");

      if (validationError !== undefined) {
        return Promise.reject(validationError);
      }

      return saveSamples("sleep", sessions, (session) => {
        const envelope = {
          kind: "session-envelope",
          startDate: session.startDate,
          endDate: session.endDate,
          stageData:
            Array.isArray(session.stages) && session.stages.length > 0
              ? "reported"
              : "not-reported",
        };

        if (session.metadata !== undefined) {
          envelope.metadata = session.metadata;
        }

        return envelope;
      });
    }),
    saveWorkout: createMockFunction((workout) => {
      if (
        profileName === "observer" &&
        workout.totalDistanceMeters !== undefined &&
        !iosDistanceActivities.has(workout.activityType)
      ) {
        return Promise.reject(
          new HealthError(
            "unsupported",
            "workout: on iOS only running, walking, hiking and cycling can have totalDistanceMeters",
          ),
        );
      }

      return saveSamples("workout", [workout], (sample) => {
        const storedWorkout = {
          startDate: sample.startDate,
          endDate: sample.endDate,
          elapsedDurationSeconds: (sample.endDate.getTime() - sample.startDate.getTime()) / 1000,
          activeDurationSeconds: { status: "not-reported" },
          activity: {
            status: "known",
            type: sample.activityType,
            portability: "portable",
            mapping: "exact",
          },
          totalDistanceMeters: metricValue(sample.totalDistanceMeters),
          totalActiveEnergyBurnedKilocalories: metricValue(
            sample.totalActiveEnergyBurnedKilocalories,
          ),
        };

        if (sample.displayName !== undefined) {
          storedWorkout.displayName = sample.displayName;
        }

        return storedWorkout;
      });
    }),
    saveNutrition: createMockFunction((samples) => saveSamples("nutrition", samples)),
    saveMindfulness: createMockFunction((samples) => saveSamples("mindfulness", samples)),
    saveCyclingCadence: createMockFunction((samples) => saveSamples("cycling-cadence", samples)),
    saveWheelchairPushes: createMockFunction((samples) =>
      saveSamples("wheelchair-pushes", samples),
    ),
    saveMenstrualFlow: createMockFunction((samples) =>
      saveSamples("menstrual-flow", samples, (sample) => {
        const { date, ...fields } = defaultStoredFields(sample);

        if (profileName !== "observer") {
          delete fields.metadata;
        }

        return { ...fields, startDate: date, endDate: date };
      }),
    ),
    deleteRecordsByIds: createMockFunction((_dataType, records) => {
      if (records.length === 0) {
        return Promise.reject(
          new HealthError("invalid-argument", "At least one record identity is required"),
        );
      }

      return rejectWhenUnavailable({
        status: "completed",
        requestedCount: records.length,
        deletedCount: { status: "known", value: records.length },
      });
    }),
    deleteRecordsBySyncIds: createMockFunction((_dataType, syncIds) => {
      if (syncIds.length === 0) {
        return Promise.reject(
          new HealthError("invalid-argument", "At least one sync ID is required"),
        );
      }

      return rejectWhenUnavailable({
        status: "completed",
        requestedCount: syncIds.length,
        deletedCount: { status: "known", value: syncIds.length },
      });
    }),
    deleteRecordsByTimeRange: createMockFunction(() =>
      rejectWhenUnavailable({ status: "completed", deletedCount: { status: "unverifiable" } }),
    ),
    getPermissionStatuses: createMockFunction(getPermissionStatusResult),
    requestAuthorization: createMockFunction(async (permissions) => {
      const current = await getPermissionStatusResult(permissions);

      if (current.status === "unavailable") {
        return current;
      }

      permissionState.answerPermissionSheet(permissions);
      const { statuses } = await getPermissionStatusResult(permissions);

      return { status: "completed", statuses };
    }),
  };

  return Object.assign(mock, options.overrides || {});
}

const NitroHealth = createNitroHealthMock();

function createNitroHealthIOSMock(profileName) {
  const assertIOS = () => {
    if (profileName !== "observer") {
      throw new HealthError("unsupported", "NitroHealthIOS is only available on iOS");
    }
  };

  const requestAuthorization = (permissions) => {
    assertIOS();
    const validationError = validatePermissions(permissions, validateIOSPermission);

    if (validationError !== undefined) {
      throw validationError;
    }

    const availability = NitroHealth.getAvailability();

    if (availability.status === "unavailable") {
      return {
        status: "unavailable",
        availability,
        statuses: permissions.map((permission) => ({ permission, status: "unverifiable" })),
      };
    }

    return {
      status: "completed",
      statuses: permissions.map(healthKitPermissionState.entryOf),
    };
  };

  const readActivitySummaries = (query) => {
    assertIOS();
    makeQueryRange(query);

    if (NitroHealth.getAvailability().status === "unavailable") {
      throw new HealthError("unavailable", "Health data is not available");
    }

    return [];
  };

  return {
    requestAuthorization: createMockFunction((permissions) =>
      Promise.resolve().then(() => requestAuthorization(permissions)),
    ),
    readActivitySummaries: createMockFunction((query) =>
      Promise.resolve().then(() => readActivitySummaries(query)),
    ),
  };
}

const NitroHealthIOS = createNitroHealthIOSMock("polling");

function resetNitroHealthMock(options = {}) {
  Object.assign(NitroHealthIOS, createNitroHealthIOSMock(options.profile || "polling"));

  return Object.assign(NitroHealth, createNitroHealthMock(options));
}

module.exports = {
  HealthError,
  NitroHealth,
  NitroHealthIOS,
  createNitroHealthMock,
  resetNitroHealthMock,
};
