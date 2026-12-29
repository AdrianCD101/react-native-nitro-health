import React, { useEffect, useRef, useState } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { NitroHealth, NitroHealthIOS } from "react-native-nitro-health";
import type {
  ActivitySummary,
  BackgroundChangesConfigurationResult,
  HealthAdditionalAccess,
  HealthAuthorizationResult,
  HealthCapabilitiesResult,
  HealthDataOrigin,
  HealthMetricValue,
  HealthPermission,
  HealthPermissionDataType,
  HealthPermissionStatusEntry,
  HealthPermissionStatusResult,
  HealthSampleIdentity,
  ListenerSubscription,
  WorkoutActivity,
  WritableHealthDataType,
} from "react-native-nitro-health";
import { SafeAreaView } from "react-native-safe-area-context";

import { allHealthPermissions, writableDataTypes } from "./healthPermissions";

const writableDataTypeSet = new Set<HealthPermissionDataType>(writableDataTypes);

const readPermissions: Array<{ dataType: HealthPermissionDataType; label: string }> = [
  { dataType: "steps", label: "Steps" },
  { dataType: "distance", label: "Distance" },
  { dataType: "active-energy-burned", label: "Active Energy" },
  { dataType: "basal-energy-burned", label: "Basal Energy" },
  { dataType: "total-energy-burned", label: "Total Energy" },
  { dataType: "hydration", label: "Hydration" },
  { dataType: "floors-climbed", label: "Floors Climbed" },
  { dataType: "heart-rate", label: "Heart Rate" },
  { dataType: "sleep", label: "Sleep" },
  { dataType: "body-mass", label: "Body Mass" },
  { dataType: "workout", label: "Workouts" },
  { dataType: "nutrition", label: "Nutrition" },
  { dataType: "mindfulness", label: "Mindfulness" },
  { dataType: "menstrual-flow", label: "Menstrual Flow" },
];

function isWritableDataType(
  dataType: HealthPermissionDataType,
): dataType is WritableHealthDataType {
  return writableDataTypeSet.has(dataType);
}

function lastDays(days: number) {
  const endDate = new Date();

  return { startDate: new Date(endDate.getTime() - days * 24 * 60 * 60 * 1000), endDate };
}

function formatIdentity(identity: HealthSampleIdentity): string {
  if (identity.kind === "record") {
    return `record ${identity.id}`;
  }

  return `child ${identity.id} of record ${identity.record.id}`;
}

function formatOrigin(origin: HealthDataOrigin): string {
  return origin.displayName ? `${origin.displayName} (${origin.identifier})` : origin.identifier;
}

function formatSampleContext(identity: HealthSampleIdentity, origin: HealthDataOrigin): string {
  return `${formatIdentity(identity)} | source ${formatOrigin(origin)}`;
}

function formatMetric(metric: HealthMetricValue, unit: string): string {
  return metric.status === "available" ? `${Math.round(metric.value)} ${unit}` : metric.status;
}

function formatActivity(activity: WorkoutActivity): string {
  return activity.status === "known"
    ? `${activity.type} (${activity.portability}, ${activity.mapping})`
    : "unknown activity";
}

function formatProgress(value: number, goal: number | undefined, unit: string): string {
  return goal === undefined
    ? `${Math.round(value)} ${unit}`
    : `${Math.round(value)} of ${Math.round(goal)} ${unit}`;
}

function formatActivitySummary({ date, move, exercise, stand }: ActivitySummary): string {
  const moveProgress =
    move.mode === "active-energy"
      ? formatProgress(move.kilocalories, move.goalKilocalories, "kcal")
      : formatProgress(move.minutes, move.goalMinutes, "min");

  return [
    `${date}: move ${moveProgress}`,
    `exercise ${formatProgress(exercise.minutes, exercise.goalMinutes, "min")}`,
    `stand ${formatProgress(stand.hours, stand.goalHours, "h")}`,
  ].join(" | ");
}

function formatPermissionEntry({
  permission,
  status,
  nutrients = [],
}: HealthPermissionStatusEntry): string {
  const missing = nutrients
    .filter((entry) => entry.status !== "granted")
    .map((entry) => `${entry.nutrient}=${entry.status}`);
  const details = missing.length > 0 ? ` (${missing.join(", ")})` : "";

  return `${permission.accessType}:${permission.dataType}=${status}${details}`;
}

function formatPermissionStatuses(result: HealthPermissionStatusResult): string {
  const entries = result.statuses.map(formatPermissionEntry).join(", ");

  return result.status === "available"
    ? entries
    : `unavailable (${result.availability.reason}); ${entries}`;
}

function formatAuthorization(result: HealthAuthorizationResult): string {
  const entries = result.statuses.map(formatPermissionEntry).join(", ");

  return result.status === "completed"
    ? entries
    : `unavailable (${result.availability.reason}); ${entries}`;
}

function formatBackgroundResult(result: BackgroundChangesConfigurationResult): string {
  if (result.status === "completed") {
    return "Observer delivery configured";
  }

  if (result.status === "user-action-required") {
    return `Polling requires ${result.scheduling} scheduling; background read: ${result.backgroundRead}`;
  }

  return "Background changes unavailable";
}

function writePermissions(dataType: WritableHealthDataType): Array<HealthPermission> {
  const dataTypes: Array<WritableHealthDataType> =
    dataType === "workout" ? ["workout", "distance", "active-energy-burned"] : [dataType];

  return dataTypes.map((writtenType) => ({ accessType: "write", dataType: writtenType }));
}

function authorizationAllowsOperation(result: HealthAuthorizationResult): boolean {
  return (
    result.status === "completed" &&
    result.statuses.every(({ permission, status }) =>
      permission.accessType === "write"
        ? status === "granted"
        : status === "granted" || status === "unverifiable",
    )
  );
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

interface ReadQueryOptions {
  origins?: "own-app";
}

interface ReadCard {
  buttonLabel: string;
  execute: (options: ReadQueryOptions) => Promise<Array<string>>;
}

type ReadCards = Partial<Record<HealthPermissionDataType, ReadCard>>;

const readCards = {
  steps: {
    buttonLabel: "Read daily step totals",
    execute: async () => {
      const buckets = await NitroHealth.readStatistics("steps", {
        ...lastDays(7),
        bucket: "day",
        metrics: ["sum"],
      });

      return [
        `Daily step buckets: ${buckets.length}`,
        ...buckets
          .slice(-7)
          .reverse()
          .map((bucket) => `${bucket.startDate.toLocaleDateString()}: ${bucket.sum ?? 0} steps`),
      ];
    },
  },
  distance: {
    buttonLabel: "Read distance samples",
    execute: async (options) => {
      const page = await NitroHealth.readDistance({
        ...lastDays(7),
        ...options,
        limit: 20,
        ascending: false,
      });

      return [
        `Distance samples: ${page.samples.length}${page.nextCursor ? " (more available)" : ""}`,
        ...page.samples.map(
          (sample) =>
            `${sample.startDate.toLocaleString()}: ${Math.round(sample.distanceMeters)} m | scope ${sample.scope} | ${formatSampleContext(sample.identity, sample.origin)}`,
        ),
      ];
    },
  },
  "active-energy-burned": {
    buttonLabel: "Read daily active energy totals",
    execute: async () => {
      const buckets = await NitroHealth.readStatistics("active-energy-burned", {
        ...lastDays(7),
        bucket: "day",
        metrics: ["sum"],
      });

      return [
        `Daily active-energy buckets: ${buckets.length}`,
        ...buckets
          .slice(-7)
          .reverse()
          .map(
            (bucket) =>
              `${bucket.startDate.toLocaleDateString()}: ${Math.round(bucket.sum ?? 0)} kcal`,
          ),
      ];
    },
  },
  "basal-energy-burned": {
    buttonLabel: "Read daily basal energy totals",
    execute: async () => {
      const buckets = await NitroHealth.readStatistics("basal-energy-burned", {
        ...lastDays(7),
        bucket: "day",
        metrics: ["sum"],
      });

      return [
        `Daily basal-energy buckets: ${buckets.length}`,
        ...buckets
          .slice(-7)
          .reverse()
          .map(
            (bucket) =>
              `${bucket.startDate.toLocaleDateString()}: ${Math.round(bucket.sum ?? 0)} kcal`,
          ),
      ];
    },
  },
  "total-energy-burned": {
    buttonLabel: "Read daily total energy totals",
    execute: async () => {
      const buckets = await NitroHealth.readStatistics("total-energy-burned", {
        ...lastDays(7),
        bucket: "day",
        metrics: ["sum"],
      });

      return [
        `Daily total-energy buckets: ${buckets.length}`,
        ...buckets
          .slice(-7)
          .reverse()
          .map(
            (bucket) =>
              `${bucket.startDate.toLocaleDateString()}: ${Math.round(bucket.sum ?? 0)} kcal`,
          ),
      ];
    },
  },
  hydration: {
    buttonLabel: "Read daily hydration totals",
    execute: async () => {
      const buckets = await NitroHealth.readStatistics("hydration", {
        ...lastDays(7),
        bucket: "day",
        metrics: ["sum"],
      });

      return [
        `Daily hydration buckets: ${buckets.length}`,
        ...buckets
          .slice(-7)
          .reverse()
          .map(
            (bucket) =>
              `${bucket.startDate.toLocaleDateString()}: ${Math.round(bucket.sum ?? 0)} mL`,
          ),
      ];
    },
  },
  "floors-climbed": {
    buttonLabel: "Read daily floors climbed",
    execute: async () => {
      const buckets = await NitroHealth.readStatistics("floors-climbed", {
        ...lastDays(7),
        bucket: "day",
        metrics: ["sum"],
      });

      return [
        `Daily floors-climbed buckets: ${buckets.length}`,
        ...buckets
          .slice(-7)
          .reverse()
          .map((bucket) => `${bucket.startDate.toLocaleDateString()}: ${bucket.sum ?? 0}`),
      ];
    },
  },
  "heart-rate": {
    buttonLabel: "Read Heart Rate stats",
    execute: async () => {
      const statistics = await NitroHealth.readHeartRateStatistics(lastDays(1));

      return [
        `Average bpm: ${statistics.avg ?? "n/a"}`,
        `Min bpm: ${statistics.min ?? "n/a"}`,
        `Max bpm: ${statistics.max ?? "n/a"}`,
      ];
    },
  },
  sleep: {
    buttonLabel: "Read sleep samples",
    execute: async (options) => {
      const page = await NitroHealth.readSleepSamples({
        ...lastDays(7),
        ...options,
        limit: 50,
        ascending: false,
      });

      return [
        `Sleep samples: ${page.samples.length}${page.nextCursor ? " (more available)" : ""}`,
        ...page.samples.map((sample) => {
          const sleepDetail =
            sample.kind === "session-envelope"
              ? `session envelope; stage data ${sample.stageData}`
              : `stage ${sample.stage}${sample.identity.kind === "record-child" ? `; parent ${sample.identity.record.id}` : ""}`;

          return `${sample.startDate.toLocaleString()}: ${sleepDetail} | ${formatSampleContext(sample.identity, sample.origin)}`;
        }),
      ];
    },
  },
  "body-mass": {
    buttonLabel: "Read body mass",
    execute: async (options) => {
      const page = await NitroHealth.readBodyMass({
        ...lastDays(7),
        ...options,
        limit: 20,
        ascending: false,
      });

      return [
        `Body mass samples: ${page.samples.length}${page.nextCursor ? " (more available)" : ""}`,
        ...page.samples.map(
          (sample) =>
            `${sample.date.toLocaleString()}: ${sample.kilograms.toFixed(1)} kg | ${formatSampleContext(sample.identity, sample.origin)}`,
        ),
      ];
    },
  },
  workout: {
    buttonLabel: "Read workouts",
    execute: async (options) => {
      const page = await NitroHealth.readWorkouts({
        ...lastDays(7),
        ...options,
        limit: 20,
        ascending: false,
      });

      return [
        `Workouts: ${page.samples.length}${page.nextCursor ? " (more available)" : ""}`,
        ...page.samples.map(
          (workout) =>
            `${workout.startDate.toLocaleString()}: ${formatActivity(workout.activity)} | elapsed ${Math.round(workout.elapsedDurationSeconds / 60)} min | active ${formatMetric(workout.activeDurationSeconds, "sec")} | name ${workout.displayName ?? "n/a"} | distance ${formatMetric(workout.totalDistanceMeters, "m")} | energy ${formatMetric(workout.totalActiveEnergyBurnedKilocalories, "kcal")} | ${formatSampleContext(workout.identity, workout.origin)}`,
        ),
      ];
    },
  },
  nutrition: {
    buttonLabel: "Read nutrition",
    execute: async (options) => {
      const page = await NitroHealth.readNutrition({
        ...lastDays(7),
        ...options,
        limit: 20,
        ascending: false,
      });

      return [
        `Nutrition entries: ${page.samples.length}${page.nextCursor ? " (more available)" : ""}`,
        ...page.samples.map(
          (entry) =>
            `${entry.startDate.toLocaleString()}: ${entry.foodName ?? "unnamed"} | meal ${entry.mealType ?? "n/a"} | ${entry.energyKilocalories?.toFixed(0) ?? "n/a"} kcal | protein ${entry.proteinGrams?.toFixed(1) ?? "n/a"} g | ${formatSampleContext(entry.identity, entry.origin)}`,
        ),
      ];
    },
  },
  mindfulness: {
    buttonLabel: "Read mindfulness sessions",
    execute: async (options) => {
      const page = await NitroHealth.readMindfulness({
        ...lastDays(7),
        ...options,
        limit: 20,
        ascending: false,
      });

      return [
        `Mindfulness sessions: ${page.samples.length}${page.nextCursor ? " (more available)" : ""}`,
        ...page.samples.map(
          (session) =>
            `${session.startDate.toLocaleString()} to ${session.endDate.toLocaleTimeString()} | ${session.metadata?.android?.sessionType ?? "n/a"} | ${formatSampleContext(session.identity, session.origin)}`,
        ),
      ];
    },
  },
  "menstrual-flow": {
    buttonLabel: "Read menstrual flow",
    execute: async (options) => {
      const page = await NitroHealth.readMenstrualFlow({
        ...lastDays(60),
        ...options,
        limit: 20,
        ascending: false,
      });

      return [
        `Menstrual flow: ${page.samples.length}${page.nextCursor ? " (more available)" : ""}`,
        ...page.samples.map(
          (sample) =>
            `${sample.startDate.toLocaleString()} to ${sample.endDate.toLocaleString()} | ${sample.flow} | cycle start ${sample.metadata?.ios.isCycleStart ?? "n/a"} | ${formatSampleContext(sample.identity, sample.origin)}`,
        ),
      ];
    },
  },
} satisfies ReadCards;

function getReadCard(dataType: HealthPermissionDataType): ReadCard | undefined {
  for (const [readDataType, readCard] of Object.entries(readCards)) {
    if (readDataType === dataType) {
      return readCard;
    }
  }

  return undefined;
}

type CardActivity = "checking" | "requesting" | "requestingWrite" | "reading" | "saving";

interface CardState {
  activity?: CardActivity;
  statusResult?: HealthPermissionStatusResult;
  readResult?: HealthAuthorizationResult;
  writeResult?: HealthAuthorizationResult;
  feedback?: { kind: "error" | "saved"; message: string };
}

function App(): React.JSX.Element {
  const availability = NitroHealth.getAvailability();
  const isAvailable = availability.status === "available";
  const [capabilities, setCapabilities] = useState<HealthCapabilitiesResult>();
  const [cards, setCards] = useState<Partial<Record<HealthPermissionDataType, CardState>>>({});

  const [readResults, setReadResults] = useState<
    Partial<Record<HealthPermissionDataType, Array<string>>>
  >({});

  const [readOwnAppOnly, setReadOwnAppOnly] = useState(false);
  const [workflowActivity, setWorkflowActivity] = useState<string>();
  const [workflowMessage, setWorkflowMessage] = useState<string>();
  const [workflowError, setWorkflowError] = useState<string>();
  const backgroundSubscription = useRef<ListenerSubscription | undefined>(undefined);

  useEffect(() => {
    let isActive = true;
    NitroHealth.getCapabilities()
      .then((result) => {
        if (isActive) {
          setCapabilities(result);
        }
      })
      .catch((error: unknown) => {
        if (isActive) {
          setWorkflowError(getErrorMessage(error));
        }
      });

    return () => {
      isActive = false;
      backgroundSubscription.current?.remove();
    };
  }, []);

  function updateCard(dataType: HealthPermissionDataType, patch: Partial<CardState>): void {
    setCards((current) => ({ ...current, [dataType]: { ...current[dataType], ...patch } }));
  }

  async function runWorkflow(name: string, operation: () => Promise<void>): Promise<void> {
    setWorkflowActivity(name);
    setWorkflowError(undefined);

    try {
      await operation();
    } catch (error) {
      setWorkflowError(getErrorMessage(error));
    } finally {
      setWorkflowActivity(undefined);
    }
  }

  async function refreshCapabilities(): Promise<void> {
    await runWorkflow("capabilities", async () => {
      const result = await NitroHealth.getCapabilities();
      setCapabilities(result);

      if (result.status === "unavailable") {
        setWorkflowMessage(`Capabilities unavailable: ${result.availability.reason}`);

        return;
      }

      const background = result.backgroundChanges;
      setWorkflowMessage(
        background.mode === "observer"
          ? `Observer background changes: ${background.frequencies.join(", ")}; history read: ${result.historyRead}`
          : `Polling background changes: ${background.scheduling}; background read: ${result.backgroundRead}; history read: ${result.historyRead}`,
      );
    });
  }

  async function recoverAvailability(): Promise<void> {
    if (
      availability.status === "available" ||
      availability.reason !== "provider-install-or-update-required"
    ) {
      return;
    }

    await runWorkflow("recovery", async () => {
      const result = await NitroHealth.performAvailabilityRecovery(availability.recovery);
      setWorkflowMessage(
        result.status === "user-action-required"
          ? `Continue in ${result.destination}`
          : `Recovery unavailable: ${result.reason}`,
      );
    });
  }

  async function requestAdditionalAccess(access: HealthAdditionalAccess): Promise<void> {
    await runWorkflow(access, async () => {
      const result = await NitroHealth.requestAdditionalAccess(access);
      setWorkflowMessage(`${result.access}: ${result.status}`);
      setCapabilities(await NitroHealth.getCapabilities());
    });
  }

  async function managePermissions(): Promise<void> {
    await runWorkflow("manage", async () => {
      const result = await NitroHealth.managePermissions();
      setWorkflowMessage(
        result.status === "unavailable"
          ? `Permission management unavailable: ${result.availability.reason}`
          : `${result.action.kind}: ${result.action.destination}`,
      );
    });
  }

  async function requestAllPermissions(): Promise<void> {
    await runWorkflow("requestAllPermissions", async () => {
      const result = await NitroHealth.requestAuthorization(allHealthPermissions);
      setWorkflowMessage(`All health access: ${formatAuthorization(result)}`);
      setCapabilities(await NitroHealth.getCapabilities());
    });
  }

  async function revokePermissions(): Promise<void> {
    await runWorkflow("revoke", async () => {
      const result = await NitroHealth.revokeAllPermissions();

      if (result.status === "completed") {
        setWorkflowMessage("All health permissions revoked");
      } else if (result.status === "scheduled") {
        setWorkflowMessage("Health permissions are revoked once the app's process ends");
      } else if (result.status === "user-action-required") {
        setWorkflowMessage(`Revoke manually in ${result.action.destination}`);
      } else {
        setWorkflowMessage(`Revocation unavailable: ${result.availability.reason}`);
      }
    });
  }

  async function startBackgroundChanges(): Promise<void> {
    await runWorkflow("background", async () => {
      const configuration = await NitroHealth.configureBackgroundChanges({
        dataTypes: ["steps", "sleep", "workout"],
        frequency: "immediate",
      });

      backgroundSubscription.current?.remove();

      const subscription = NitroHealth.subscribeToBackgroundChanges(({ dataTypes }) => {
        setWorkflowMessage(`Background change: ${dataTypes.join(", ")}`);
      });

      if (subscription.mode === "observer") {
        backgroundSubscription.current = subscription.subscription;
        setWorkflowMessage(`${formatBackgroundResult(configuration)}; observer subscribed`);
      } else if (subscription.mode === "polling") {
        backgroundSubscription.current = undefined;
        setWorkflowMessage(
          `${formatBackgroundResult(configuration)}; ${subscription.scheduling} polling required`,
        );
      } else {
        backgroundSubscription.current = undefined;
        setWorkflowMessage(`Background changes unavailable: ${subscription.availability.reason}`);
      }
    });
  }

  async function stopBackgroundChanges(): Promise<void> {
    await runWorkflow("stopBackground", async () => {
      backgroundSubscription.current?.remove();
      backgroundSubscription.current = undefined;
      const result = await NitroHealth.disableBackgroundChanges(["steps", "sleep", "workout"]);
      setWorkflowMessage(formatBackgroundResult(result));
    });
  }

  async function checkPermission(dataType: HealthPermissionDataType): Promise<void> {
    const permission: Array<HealthPermission> = [{ accessType: "read", dataType }];
    updateCard(dataType, { activity: "checking", feedback: undefined });

    try {
      const statusResult = await NitroHealth.getPermissionStatuses(permission);
      updateCard(dataType, { activity: undefined, statusResult });
    } catch (error) {
      updateCard(dataType, {
        activity: undefined,
        feedback: { kind: "error", message: getErrorMessage(error) },
      });
    }
  }

  async function requestPermission(
    dataType: HealthPermissionDataType,
    accessType: "read" | "write",
  ): Promise<void> {
    updateCard(dataType, {
      activity: accessType === "read" ? "requesting" : "requestingWrite",
      feedback: undefined,
    });

    try {
      let permission: HealthPermission = { accessType: "read", dataType };

      if (accessType === "write") {
        if (!isWritableDataType(dataType)) {
          throw new Error(`${dataType} is read-only`);
        }
        permission = { accessType: "write", dataType };
      }

      const result = await NitroHealth.requestAuthorization([permission]);
      updateCard(
        dataType,
        accessType === "read"
          ? { activity: undefined, readResult: result }
          : { activity: undefined, writeResult: result },
      );
    } catch (error) {
      updateCard(dataType, {
        activity: undefined,
        feedback: { kind: "error", message: getErrorMessage(error) },
      });
    }
  }

  async function runReadCard(dataType: HealthPermissionDataType): Promise<void> {
    const readCard = getReadCard(dataType);

    if (!readCard) {
      return;
    }

    updateCard(dataType, { activity: "reading", feedback: undefined });

    try {
      const readResult = await NitroHealth.requestAuthorization([{ accessType: "read", dataType }]);

      if (!authorizationAllowsOperation(readResult)) {
        updateCard(dataType, {
          activity: undefined,
          readResult,
          feedback: { kind: "error", message: "Read access is unavailable or not granted." },
        });

        return;
      }

      const lines = await readCard.execute(readOwnAppOnly ? { origins: "own-app" } : {});
      setReadResults((current) => ({ ...current, [dataType]: lines }));
      updateCard(dataType, { activity: undefined, readResult });
    } catch (error) {
      updateCard(dataType, {
        activity: undefined,
        feedback: { kind: "error", message: getErrorMessage(error) },
      });
    }
  }

  async function saveSample(dataType: WritableHealthDataType): Promise<void> {
    const endDate = new Date();
    const startDate = new Date(endDate.getTime() - 60 * 1000);
    updateCard(dataType, { activity: "saving", feedback: undefined });

    try {
      const writeResult = await NitroHealth.requestAuthorization(writePermissions(dataType));

      if (!authorizationAllowsOperation(writeResult)) {
        updateCard(dataType, {
          activity: undefined,
          writeResult,
          feedback: { kind: "error", message: "Write access is unavailable or not granted." },
        });

        return;
      }

      let message: string;

      switch (dataType) {
        case "steps":
          await NitroHealth.saveSteps([{ startDate, endDate, count: 250 }]);
          message = "Saved 250 steps";
          break;
        case "distance": {
          const result = await NitroHealth.saveDistance([
            { scope: "walking-running", startDate, endDate, distanceMeters: 400 },
          ]);

          message = `Saved 400 m with storage scope ${result.storedScope}`;
          break;
        }

        case "active-energy-burned":
          await NitroHealth.saveActiveEnergyBurned([{ startDate, endDate, kilocalories: 45 }]);
          message = "Saved 45 kcal";
          break;
        case "hydration":
          await NitroHealth.saveHydration([{ startDate, endDate, milliliters: 250 }]);
          message = "Saved 250 mL hydration";
          break;
        case "floors-climbed":
          await NitroHealth.saveFloorsClimbed([{ startDate, endDate, floors: 3 }]);
          message = "Saved 3 floors climbed";
          break;
        case "heart-rate":
          await NitroHealth.saveHeartRate([{ date: endDate, bpm: 76 }]);
          message = "Saved a 76 bpm reading";
          break;
        case "body-mass":
          await NitroHealth.saveBodyMass([{ date: endDate, kilograms: 72.5 }]);
          message = "Saved a 72.5 kg measurement";
          break;
        case "sleep":
          await NitroHealth.saveSleepSessions([
            { startDate, endDate, stages: [{ startDate, endDate, stage: "asleep" }] },
          ]);
          message = "Saved a one-minute asleep session";
          break;
        case "workout":
          await NitroHealth.saveWorkout({
            startDate,
            endDate,
            activityType: "running",
            displayName: "Example run",
            totalDistanceMeters: 200,
            totalActiveEnergyBurnedKilocalories: 15,
          });
          message = "Saved a one-minute, 200 m running workout";
          break;
        case "nutrition":
          await NitroHealth.saveNutrition([
            {
              startDate,
              endDate,
              foodName: "Example lunch",
              mealType: "lunch",
              energyKilocalories: 640,
              proteinGrams: 42,
            },
          ]);
          message = "Saved a 640 kcal example lunch";
          break;
        case "mindfulness":
          await NitroHealth.saveMindfulness([
            { startDate, endDate, metadata: { android: { sessionType: "breathing" } } },
          ]);
          message = "Saved a one-minute breathing session";
          break;
        case "menstrual-flow":
          await NitroHealth.saveMenstrualFlow([
            { date: endDate, flow: "light", metadata: { ios: { isCycleStart: false } } },
          ]);
          message = "Saved light flow";
          break;
        default:
          updateCard(dataType, { activity: undefined });

          return;
      }

      updateCard(dataType, {
        activity: undefined,
        writeResult,
        feedback: { kind: "saved", message },
      });
    } catch (error) {
      updateCard(dataType, {
        activity: undefined,
        feedback: { kind: "error", message: getErrorMessage(error) },
      });
    }
  }

  const availabilityDetail =
    availability.status === "available"
      ? "Health service ready"
      : `Unavailable: ${availability.reason}`;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Nitro Health</Text>
        <Text style={[styles.status, isAvailable ? styles.available : styles.unavailable]}>
          {availabilityDetail}
        </Text>
        <Text style={styles.detail}>
          Own origin: {NitroHealth.ownOrigin.identifier}
          {NitroHealth.ownOrigin.displayName ? ` (${NitroHealth.ownOrigin.displayName})` : ""}
        </Text>
        <View style={styles.toggleRow}>
          <Text style={styles.detail}>Read only this app&apos;s data</Text>
          <Switch value={readOwnAppOnly} onValueChange={setReadOwnAppOnly} />
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Workflows</Text>
          <Text style={styles.detail}>
            Background:{" "}
            {capabilities?.status === "available"
              ? `${capabilities.backgroundChanges.mode}; history ${capabilities.historyRead}`
              : capabilities
                ? `unavailable (${capabilities.availability.reason})`
                : "loading"}
          </Text>
          {capabilities?.status === "available" &&
          capabilities.backgroundChanges.mode === "polling" ? (
            <Text style={styles.detail}>
              Background read: {capabilities.backgroundRead}; scheduling:{" "}
              {capabilities.backgroundChanges.scheduling}
            </Text>
          ) : capabilities?.status === "available" &&
            capabilities.backgroundChanges.mode === "observer" ? (
            <Text style={styles.detail}>
              Observer frequencies: {capabilities.backgroundChanges.frequencies.join(", ")}
            </Text>
          ) : null}
          {workflowMessage ? <Text style={styles.saved}>{workflowMessage}</Text> : null}
          {workflowError ? <Text style={styles.error}>{workflowError}</Text> : null}
          <View style={styles.buttonRow}>
            {availability.status === "unavailable" &&
            availability.reason === "provider-install-or-update-required" ? (
              <ActionButton
                disabled={workflowActivity !== undefined}
                label={
                  workflowActivity === "recovery" ? "Opening..." : "Install or update provider"
                }
                onPress={recoverAvailability}
              />
            ) : null}
            <ActionButton
              disabled={workflowActivity !== undefined}
              label={workflowActivity === "capabilities" ? "Refreshing..." : "Refresh capabilities"}
              onPress={refreshCapabilities}
            />
            <ActionButton
              disabled={!isAvailable || workflowActivity !== undefined}
              label="Request background read"
              onPress={() => requestAdditionalAccess("background-read")}
            />
            <ActionButton
              disabled={!isAvailable || workflowActivity !== undefined}
              label="Request history read"
              onPress={() => requestAdditionalAccess("history-read")}
            />
            <ActionButton
              disabled={!isAvailable || workflowActivity !== undefined}
              label="Configure background changes"
              onPress={startBackgroundChanges}
            />
            <ActionButton
              disabled={!isAvailable || workflowActivity !== undefined}
              label="Disable background changes"
              onPress={stopBackgroundChanges}
            />
            <ActionButton
              disabled={workflowActivity !== undefined}
              label="Manage permissions"
              onPress={managePermissions}
            />
            <ActionButton
              disabled={!isAvailable || workflowActivity !== undefined}
              label={
                workflowActivity === "requestAllPermissions"
                  ? "Requesting all access..."
                  : "Request all health access"
              }
              onPress={requestAllPermissions}
            />
            <ActionButton
              danger
              disabled={workflowActivity !== undefined}
              label="Revoke all permissions"
              onPress={revokePermissions}
            />
          </View>
        </View>

        <ActivityRingsCard />

        {readPermissions.map(({ dataType, label }) => {
          const card = cards[dataType] ?? {};
          const isBusy = card.activity !== undefined;
          const readCard = getReadCard(dataType);
          const readLines = readResults[dataType];

          return (
            <View key={dataType} style={styles.card}>
              <Text style={styles.cardTitle}>{label}</Text>
              {card.statusResult ? (
                <Text style={styles.detail}>
                  Current: {formatPermissionStatuses(card.statusResult)}
                </Text>
              ) : null}
              {card.readResult ? (
                <Text style={styles.detail}>Read: {formatAuthorization(card.readResult)}</Text>
              ) : null}
              {card.writeResult ? (
                <Text style={styles.detail}>Write: {formatAuthorization(card.writeResult)}</Text>
              ) : null}
              {card.feedback ? (
                <Text style={card.feedback.kind === "saved" ? styles.saved : styles.error}>
                  {card.feedback.message}
                </Text>
              ) : null}
              {readLines ? (
                <View style={styles.readResult}>
                  {readLines.map((line, index) => (
                    // oxlint-disable-next-line react/no-array-index-key -- read lines are plain display strings with no id of their own, replaced whole on each read, and the rows hold no state, so a line's position is its identity
                    <Text key={`${dataType}-${index}`} style={styles.detail}>
                      {line}
                    </Text>
                  ))}
                </View>
              ) : null}
              <View style={styles.buttonRow}>
                <ActionButton
                  disabled={!isAvailable || isBusy}
                  label={card.activity === "checking" ? "Checking..." : "Check read status"}
                  onPress={() => checkPermission(dataType)}
                />
                <ActionButton
                  disabled={!isAvailable || isBusy}
                  label={card.activity === "requesting" ? "Requesting..." : "Request read access"}
                  onPress={() => requestPermission(dataType, "read")}
                />
                {readCard ? (
                  <ActionButton
                    disabled={!isAvailable || isBusy}
                    label={card.activity === "reading" ? "Reading..." : readCard.buttonLabel}
                    onPress={() => runReadCard(dataType)}
                    tone="read"
                  />
                ) : null}
                {isWritableDataType(dataType) ? (
                  <ActionButton
                    disabled={!isAvailable || isBusy}
                    label={
                      card.activity === "requestingWrite" ? "Requesting..." : "Request write access"
                    }
                    onPress={() => requestPermission(dataType, "write")}
                  />
                ) : null}
                {isWritableDataType(dataType) ? (
                  <ActionButton
                    disabled={!isAvailable || isBusy}
                    label={card.activity === "saving" ? "Saving..." : "Save sample"}
                    onPress={() => saveSample(dataType)}
                    tone="write"
                  />
                ) : null}
              </View>
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

function ActivityRingsCard(): React.JSX.Element | null {
  const [isReading, setIsReading] = useState(false);
  const [lines, setLines] = useState<Array<string>>([]);
  const [error, setError] = useState<string>();

  async function readRings(): Promise<void> {
    setIsReading(true);
    setError(undefined);

    try {
      await NitroHealthIOS.requestAuthorization([
        { accessType: "read", dataType: "activity-summary" },
      ]);
      const summaries = await NitroHealthIOS.readActivitySummaries(lastDays(7));
      setLines(
        summaries.length === 0
          ? ["No activity summaries, or read access was declined"]
          : summaries.map(formatActivitySummary),
      );
    } catch (readError) {
      setError(getErrorMessage(readError));
    } finally {
      setIsReading(false);
    }
  }

  if (Platform.OS !== "ios") {
    return null;
  }

  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Activity Rings</Text>
      {lines.map((line) => (
        <Text key={line} style={styles.detail}>
          {line}
        </Text>
      ))}
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <View style={styles.buttonRow}>
        <ActionButton
          disabled={isReading}
          label={isReading ? "Reading..." : "Read activity rings"}
          onPress={readRings}
          tone="read"
        />
      </View>
    </View>
  );
}

function ActionButton({
  danger = false,
  disabled,
  label,
  onPress,
  tone,
}: {
  danger?: boolean;
  disabled: boolean;
  label: string;
  onPress: () => void;
  tone?: "read" | "write";
}): React.JSX.Element {
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        tone === "read" ? styles.readButton : null,
        tone === "write" ? styles.writeButton : null,
        danger ? styles.dangerButton : null,
        pressed ? styles.buttonPressed : null,
        disabled ? styles.buttonDisabled : null,
      ]}
    >
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#f8fafc" },
  container: { padding: 20, paddingBottom: 48, backgroundColor: "#f8fafc" },
  title: { fontSize: 32, fontWeight: "800", color: "#0f172a" },
  status: { marginTop: 8, fontSize: 16, fontWeight: "700" },
  available: { color: "#15803d" },
  unavailable: { color: "#b91c1c" },
  card: {
    marginTop: 20,
    padding: 16,
    borderRadius: 16,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  cardTitle: { fontSize: 18, fontWeight: "700", color: "#0f172a" },
  detail: { marginTop: 8, fontSize: 14, lineHeight: 20, color: "#64748b" },
  error: { marginTop: 10, fontSize: 14, color: "#b91c1c" },
  saved: { marginTop: 10, fontSize: 14, color: "#15803d" },
  buttonRow: { marginTop: 14, gap: 10 },
  toggleRow: {
    marginTop: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  readResult: { marginTop: 4 },
  button: {
    minHeight: 44,
    paddingVertical: 11,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: "#334155",
    justifyContent: "center",
    alignItems: "center",
  },
  readButton: { backgroundColor: "#15803d" },
  writeButton: { backgroundColor: "#1d4ed8" },
  dangerButton: { backgroundColor: "#b91c1c" },
  buttonPressed: { opacity: 0.8 },
  buttonDisabled: { backgroundColor: "#94a3b8" },
  buttonText: { color: "#ffffff", fontSize: 15, fontWeight: "600", textAlign: "center" },
});

export default App;
