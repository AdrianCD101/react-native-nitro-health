import { mockNitroHealth } from "./support/mockNitroHealth";

jest.mock("react-native-nitro-modules", () => ({
  NitroModules: {
    createHybridObject: jest.fn(() => mockNitroHealth),
  },
}));

import { HealthError, NitroHealth } from "react-native-nitro-health";
import type { HealthErrorCode } from "react-native-nitro-health";

const range = {
  startDate: new Date("2026-01-01T00:00:00.000Z"),
  endDate: new Date("2026-01-02T00:00:00.000Z"),
};

async function failureOf(run: () => unknown): Promise<unknown> {
  try {
    await run();
  } catch (error) {
    return error;
  }

  throw new Error("Expected the call to fail");
}

function isMethod(value: unknown): value is () => unknown {
  return typeof value === "function";
}

describe("HealthError", () => {
  it("is an Error with a code, a message and an optional cause", () => {
    const cause = new Error("locked");
    const error = new HealthError("unavailable", "Health data is not available", { cause });

    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe("HealthError");
    expect(error.code).toBe("unavailable");
    expect(error.message).toBe("Health data is not available");
    expect(error.cause).toBe(cause);
    expect(new HealthError("internal", "Bug").cause).toBeUndefined();
  });
});

describe("NitroHealth native errors", () => {
  it.each<{ from: string; native: string; code: HealthErrorCode; message: string }>([
    {
      from: "a Swift error",
      native: "[NitroHealth:permission-required] Missing permission to read steps",
      code: "permission-required",
      message: "Missing permission to read steps",
    },
    {
      from: "a Swift error bridged to NSError",
      native:
        'Error Domain=NitroHealth Code=1 "[NitroHealth:invalid-cursor] Invalid cursor for steps read" UserInfo={NSLocalizedDescription=[NitroHealth:invalid-cursor] Invalid cursor for steps read}',
      code: "invalid-cursor",
      message: "Invalid cursor for steps read",
    },
    {
      from: "a Kotlin exception with its stack trace",
      native: [
        "com.nitrohealth.NitroHealthException: [NitroHealth:permission-required] Missing permission to read steps",
        "\tat com.nitrohealth.HybridNitroHealth.requireReadPermission(HybridNitroHealth.kt:1263)",
        "\tat kotlinx.coroutines.DispatchedTask.run(DispatchedTask.kt:100)",
        "Caused by: java.lang.SecurityException: Caller doesn't have READ_STEPS",
        "\t... 8 more",
      ].join("\n"),
      code: "permission-required",
      message: "Missing permission to read steps",
    },
    {
      from: "a Kotlin exception whose class name R8 shortened",
      native:
        "a1.b: [NitroHealth:unavailable] Health Connect is not available\n\tat a1.c.d(Unknown)",
      code: "unavailable",
      message: "Health Connect is not available",
    },
    {
      from: "a native method that threw before returning a promise",
      native: "NitroHealth.readSteps(...): [NitroHealth:unavailable] Health data is not available",
      code: "unavailable",
      message: "Health data is not available",
    },
  ])("reads the code and message of $from", async ({ native, code, message }) => {
    const nativeError = new Error(native);
    mockNitroHealth.readSteps.mockRejectedValueOnce(nativeError);

    const error = await failureOf(() => NitroHealth.readSteps(range));

    expect(error).toBeInstanceOf(HealthError);
    expect(error).toMatchObject({ code, message, cause: nativeError });
  });

  it.each<{ from: string; native: string; message: string }>([
    {
      from: "HealthKit",
      native:
        'Error Domain=com.apple.healthkit Code=100 "Transaction failed" UserInfo={NSLocalizedDescription=Transaction failed}',
      message: "Transaction failed",
    },
    {
      from: "HealthKit without a description",
      native: 'Error Domain=com.apple.healthkit Code=3 "(null)"',
      message: 'Error Domain=com.apple.healthkit Code=3 "(null)"',
    },
    {
      from: "Health Connect",
      native:
        "android.os.RemoteException: Service disconnected\n\tat android.os.Parcel.readException(Parcel.java:3000)",
      message: "Service disconnected",
    },
    {
      from: "a code this version doesn't know",
      native: "[NitroHealth:not-a-code] Something else",
      message: "[NitroHealth:not-a-code] Something else",
    },
  ])("reports an error from $from as a platform error", async ({ native, message }) => {
    const nativeError = new Error(native);
    mockNitroHealth.readSteps.mockRejectedValueOnce(nativeError);

    const error = await failureOf(() => NitroHealth.readSteps(range));

    expect(error).toBeInstanceOf(HealthError);
    expect(error).toMatchObject({ code: "platform-error", message, cause: nativeError });
  });
});

describe("NitroHealth error codes", () => {
  const sample = { ...range, count: 1 };

  it.each<{ call: string; run: () => unknown; code: HealthErrorCode }>([
    {
      call: "an empty save",
      run: () => NitroHealth.saveSteps([]),
      code: "invalid-argument",
    },
    {
      call: "a save with an invalid value",
      run: () => NitroHealth.saveSteps([{ ...sample, count: -1 }]),
      code: "invalid-argument",
    },
    {
      call: "a write permission for a read-only data type",
      run: () =>
        NitroHealth.getPermissionStatuses([
          // @ts-expect-error This test exercises runtime validation for untyped JavaScript callers.
          { accessType: "write", dataType: "heartRateVariability" },
        ]),
      code: "unsupported",
    },
    {
      call: "a statistics metric the data type doesn't have",
      // @ts-expect-error This test exercises runtime validation for untyped JavaScript callers.
      run: () => NitroHealth.readStatistics("steps", { ...range, bucket: "day", metrics: ["avg"] }),
      code: "unsupported",
    },
    {
      call: "an empty cursor",
      run: () => NitroHealth.readSteps({ ...range, cursor: "" }),
      code: "invalid-cursor",
    },
    {
      call: "an empty changes token",
      run: () => NitroHealth.getChanges("steps", ""),
      code: "invalid-changes-token",
    },
  ])("rejects $call with $code", async ({ run, code }) => {
    const error = await failureOf(run);

    expect(error).toBeInstanceOf(HealthError);
    expect(error).toMatchObject({ code });
  });

  it("rejects a delete that matched no record with not-found", async () => {
    mockNitroHealth.deleteRecordsByIds.mockResolvedValueOnce({
      status: "completed",
      deletedCountStatus: "known",
      deletedCount: 0,
    });

    await expect(
      NitroHealth.deleteRecordsByIds("steps", [{ kind: "record", id: "missing" }]),
    ).rejects.toMatchObject({ name: "HealthError", code: "not-found" });
  });

  it("throws internal when native refuses the background change listener", async () => {
    mockNitroHealth.getAvailability.mockReturnValueOnce({ status: "available" });
    mockNitroHealth.getBackgroundChangesMode.mockReturnValueOnce("observer");
    mockNitroHealth.setOnBackgroundChangeListener.mockReturnValueOnce(false);

    const error = await failureOf(() => NitroHealth.subscribeToBackgroundChanges(jest.fn()));

    expect(error).toBeInstanceOf(HealthError);
    expect(error).toMatchObject({ code: "internal" });
  });

  it("throws internal when the native origin is invalid", async () => {
    const origin = jest.replaceProperty(mockNitroHealth, "ownOrigin", {
      identifier: "",
      displayName: "",
    });

    const error = await failureOf(() => NitroHealth.ownOrigin);
    origin.restore();

    expect(error).toBeInstanceOf(HealthError);
    expect(error).toMatchObject({ code: "internal" });
  });
});

describe("every NitroHealth method", () => {
  const methods = Object.entries(Object.getOwnPropertyDescriptors(NitroHealth)).flatMap(
    ([name, descriptor]) => {
      const method: unknown = descriptor.value;

      return isMethod(method) ? [{ name, method }] : [];
    },
  );

  beforeEach(() => {
    for (const method of Object.values(mockNitroHealth)) {
      if (jest.isMockFunction(method)) {
        method.mockImplementation(() => {
          throw new Error("Native failure");
        });
      }
    }
  });

  it.each(methods)("$name fails with a HealthError only", async ({ method }) => {
    await expect(failureOf(method)).resolves.toBeInstanceOf(HealthError);
  });
});
