import { describe, expect, it, waitUntil } from "react-native-harness";
import { NitroHealth } from "react-native-nitro-health";
import type { HealthRecordChange } from "react-native-nitro-health";

import { requireVerifiedPermissions } from "./support/harnessSupport";

const notificationInterval = {
  startDate: new Date("2005-06-01T09:00:00.000Z"),
  endDate: new Date("2005-06-01T09:30:00.000Z"),
};

const notificationRange = {
  startDate: new Date("2005-06-01T00:00:00.000Z"),
  endDate: new Date("2005-06-02T00:00:00.000Z"),
};

const nutritionNotificationInterval = {
  startDate: new Date("2005-06-02T09:00:00.000Z"),
  endDate: new Date("2005-06-02T09:30:00.000Z"),
};

const nutritionNotificationRange = {
  startDate: new Date("2005-06-02T00:00:00.000Z"),
  endDate: new Date("2005-06-03T00:00:00.000Z"),
};

const mindfulnessNotificationInterval = {
  startDate: new Date("2005-06-03T09:00:00.000Z"),
  endDate: new Date("2005-06-03T09:10:00.000Z"),
};

const mindfulnessNotificationRange = {
  startDate: new Date("2005-06-03T00:00:00.000Z"),
  endDate: new Date("2005-06-04T00:00:00.000Z"),
};

async function drainStepChanges(changesToken: string): Promise<Array<HealthRecordChange<"steps">>> {
  const changes: Array<HealthRecordChange<"steps">> = [];
  let currentToken = changesToken;

  for (let pageIndex = 0; pageIndex < 20; pageIndex += 1) {
    const result = await NitroHealth.getChanges("steps", currentToken);

    if (result.tokenExpired) {
      throw new Error("Fresh changes token expired unexpectedly");
    }

    changes.push(...result.changes);
    currentToken = result.nextChangesToken;

    if (!result.hasMore) {
      return changes;
    }
  }

  throw new Error("Step changes did not drain within 20 pages");
}

async function drainNutritionChanges(
  changesToken: string,
): Promise<Array<HealthRecordChange<"nutrition">>> {
  const changes: Array<HealthRecordChange<"nutrition">> = [];
  let currentToken = changesToken;

  for (let pageIndex = 0; pageIndex < 20; pageIndex += 1) {
    const result = await NitroHealth.getChanges("nutrition", currentToken);

    if (result.tokenExpired) {
      throw new Error("Fresh changes token expired unexpectedly");
    }

    changes.push(...result.changes);
    currentToken = result.nextChangesToken;

    if (!result.hasMore) {
      return changes;
    }
  }

  throw new Error("Nutrition changes did not drain within 20 pages");
}

describe("NitroHealth iOS background observer (native)", () => {
  it("emits an observer notification that leads to a durable step change", async () => {
    const capabilities = await NitroHealth.getCapabilities();

    if (capabilities.status === "unavailable") {
      throw new Error("Harness prerequisite failed: health data is unavailable");
    }

    if (capabilities.backgroundChanges.mode !== "observer") {
      throw new Error("Harness prerequisite failed: observer background changes are unavailable");
    }

    await requireVerifiedPermissions([
      { accessType: "read", dataType: "steps" },
      { accessType: "write", dataType: "steps" },
    ]);

    await NitroHealth.deleteRecordsByTimeRange("steps", notificationRange);
    await NitroHealth.disableBackgroundChanges(["steps"]);
    let stepNotificationCount = 0;

    const subscriptionResult = NitroHealth.subscribeToBackgroundChanges(({ dataTypes }) => {
      if (dataTypes.includes("steps")) {
        stepNotificationCount += 1;
      }
    });

    if (subscriptionResult.mode !== "observer") {
      throw new Error("Observer capability returned a polling subscription");
    }

    let isDeliveryEnabled = false;

    try {
      const configured = await NitroHealth.configureBackgroundChanges({
        dataTypes: ["steps"],
        frequency: "immediate",
      });

      expect(configured).toEqual({ status: "completed", mode: "observer" });
      isDeliveryEnabled = true;
      const changesToken = await NitroHealth.createChangesToken("steps");
      const notificationsBeforeSave = stepNotificationCount;
      await NitroHealth.saveSteps([
        {
          ...notificationInterval,
          count: 810_001,
          sync: { id: "nitro-health-harness-background-notification", version: 1 },
        },
      ]);

      await waitUntil(() => stepNotificationCount > notificationsBeforeSave, { timeout: 10_000 });

      const changes = await drainStepChanges(changesToken);
      expect(
        changes.some(
          (change) =>
            change.type === "upsert" && change.samples.some((sample) => sample.count === 810_001),
        ),
      ).toBe(true);
    } finally {
      subscriptionResult.subscription.remove();

      if (isDeliveryEnabled) {
        await NitroHealth.disableBackgroundChanges(["steps"]);
      }
      await NitroHealth.deleteRecordsByTimeRange("steps", notificationRange);
    }
  });

  // Nutrition cannot be observed via its correlation type; the library fans out to the
  // member dietary quantity types and coalesces them into one dataType notification.
  it("emits an observer notification for a nutrition entry via member-type fan-in", async () => {
    const capabilities = await NitroHealth.getCapabilities();

    if (capabilities.status === "unavailable") {
      throw new Error("Harness prerequisite failed: health data is unavailable");
    }

    if (capabilities.backgroundChanges.mode !== "observer") {
      throw new Error("Harness prerequisite failed: observer background changes are unavailable");
    }

    await requireVerifiedPermissions([
      { accessType: "read", dataType: "nutrition" },
      { accessType: "write", dataType: "nutrition" },
    ]);

    await NitroHealth.deleteRecordsByTimeRange("nutrition", nutritionNotificationRange);
    await NitroHealth.disableBackgroundChanges(["nutrition"]);
    let nutritionNotificationCount = 0;

    const subscriptionResult = NitroHealth.subscribeToBackgroundChanges(({ dataTypes }) => {
      if (dataTypes.includes("nutrition")) {
        nutritionNotificationCount += 1;
      }
    });

    if (subscriptionResult.mode !== "observer") {
      throw new Error("Observer capability returned a polling subscription");
    }

    let isDeliveryEnabled = false;

    try {
      const configured = await NitroHealth.configureBackgroundChanges({
        dataTypes: ["nutrition"],
        frequency: "immediate",
      });

      expect(configured).toEqual({ status: "completed", mode: "observer" });
      isDeliveryEnabled = true;
      const changesToken = await NitroHealth.createChangesToken("nutrition");
      const notificationsBeforeSave = nutritionNotificationCount;
      await NitroHealth.saveNutrition([
        {
          ...nutritionNotificationInterval,
          foodName: "Nitro Harness Observer Meal",
          energyKilocalories: 810,
          proteinGrams: 33,
          sync: { id: "nitro-health-harness-nutrition-notification", version: 1 },
        },
      ]);

      await waitUntil(() => nutritionNotificationCount > notificationsBeforeSave, {
        timeout: 10_000,
      });

      const changes = await drainNutritionChanges(changesToken);
      expect(
        changes.some(
          (change) =>
            change.type === "upsert" &&
            change.samples.some((sample) => sample.foodName === "Nitro Harness Observer Meal"),
        ),
      ).toBe(true);
    } finally {
      subscriptionResult.subscription.remove();

      if (isDeliveryEnabled) {
        await NitroHealth.disableBackgroundChanges(["nutrition"]);
      }
      await NitroHealth.deleteRecordsByTimeRange("nutrition", nutritionNotificationRange);
    }
  });

  it("emits an observer notification for a mindfulness session", async () => {
    await requireVerifiedPermissions([
      { accessType: "read", dataType: "mindfulness" },
      { accessType: "write", dataType: "mindfulness" },
    ]);

    await NitroHealth.deleteRecordsByTimeRange("mindfulness", mindfulnessNotificationRange);
    await NitroHealth.disableBackgroundChanges(["mindfulness"]);
    let notificationCount = 0;

    const subscriptionResult = NitroHealth.subscribeToBackgroundChanges(({ dataTypes }) => {
      if (dataTypes.includes("mindfulness")) {
        notificationCount += 1;
      }
    });

    if (subscriptionResult.mode !== "observer") {
      throw new Error("Harness prerequisite failed: observer background changes are unavailable");
    }

    try {
      const configured = await NitroHealth.configureBackgroundChanges({
        dataTypes: ["mindfulness"],
        frequency: "immediate",
      });

      expect(configured).toEqual({ status: "completed", mode: "observer" });
      const changesToken = await NitroHealth.createChangesToken("mindfulness");
      const notificationsBeforeSave = notificationCount;
      await NitroHealth.saveMindfulness([mindfulnessNotificationInterval]);

      await waitUntil(() => notificationCount > notificationsBeforeSave, { timeout: 10_000 });

      const result = await NitroHealth.getChanges("mindfulness", changesToken);

      if (result.tokenExpired) {
        throw new Error("Fresh changes token expired unexpectedly");
      }
      expect(result.changes.filter((change) => change.type === "upsert")).toHaveLength(1);
    } finally {
      subscriptionResult.subscription.remove();
      await NitroHealth.disableBackgroundChanges(["mindfulness"]);
      await NitroHealth.deleteRecordsByTimeRange("mindfulness", mindfulnessNotificationRange);
    }
  });
});
