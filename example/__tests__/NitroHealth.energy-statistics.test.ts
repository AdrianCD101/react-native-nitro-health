import type { NativeHealthPermission } from "../../src/NativeHealthPermission";
import { mockNitroHealth } from "./support/mockNitroHealth";

jest.mock("react-native-nitro-modules", () => ({
  NitroModules: {
    createHybridObject: jest.fn(() => mockNitroHealth),
  },
}));

import { NitroHealth } from "react-native-nitro-health";
import type { HealthPermission } from "react-native-nitro-health";

describe("NitroHealth statistics-only energy statistics contract", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("forwards basal-energy-burned statistics queries to the Nitro hybrid object", async () => {
    const startDate = new Date("2026-01-01T00:00:00.000Z");
    const endDate = new Date("2026-01-08T00:00:00.000Z");
    mockNitroHealth.readStatistics.mockResolvedValue([]);

    await expect(
      NitroHealth.readStatistics("basal-energy-burned", {
        startDate,
        endDate,
        bucket: "day",
        metrics: ["sum"],
      }),
    ).resolves.toEqual([]);

    expect(mockNitroHealth.readStatistics).toHaveBeenCalledWith("basalEnergyBurned", {
      startTimeMs: startDate.getTime(),
      endTimeMs: endDate.getTime(),
      bucket: "day",
      metrics: ["sum"],
    });
  });

  it("maps total-energy-burned buckets to kilocalorie sums with Date instances", async () => {
    const startDate = new Date("2026-01-01T00:00:00.000Z");
    const endDate = new Date("2026-01-03T00:00:00.000Z");
    const bucketStartMs = startDate.getTime();
    const bucketEndMs = new Date("2026-01-02T00:00:00.000Z").getTime();
    mockNitroHealth.readStatistics.mockResolvedValue([
      { startTimeMs: bucketStartMs, endTimeMs: bucketEndMs, sum: 2450.5, timeZone: "UTC" },
    ]);

    const result = await NitroHealth.readStatistics("total-energy-burned", {
      startDate,
      endDate,
      bucket: "day",
      metrics: ["sum"],
    });

    expect(result).toHaveLength(1);
    expect(result[0].startDate).toBeInstanceOf(Date);
    expect(result[0].startDate.getTime()).toBe(bucketStartMs);
    expect(result[0].endDate.getTime()).toBe(bucketEndMs);
    expect(result[0].sum).toBe(2450.5);
    expect(result[0]).not.toHaveProperty("scope");
  });

  it("rejects 'avg' for basal-energy-burned before crossing the native boundary", async () => {
    await expect(
      NitroHealth.readStatistics("basal-energy-burned", {
        startDate: new Date("2026-01-01T00:00:00.000Z"),
        endDate: new Date("2026-01-08T00:00:00.000Z"),
        bucket: "day",
        // @ts-expect-error This test exercises runtime validation for untyped JavaScript callers.
        metrics: ["avg"],
      }),
    ).rejects.toThrow(`Metric 'avg' is not supported for 'basal-energy-burned' (supported: sum)`);

    expect(mockNitroHealth.readStatistics).not.toHaveBeenCalled();
  });

  it("rejects 'max' for total-energy-burned before crossing the native boundary", async () => {
    await expect(
      NitroHealth.readStatistics("total-energy-burned", {
        startDate: new Date("2026-01-01T00:00:00.000Z"),
        endDate: new Date("2026-01-08T00:00:00.000Z"),
        bucket: "day",
        // @ts-expect-error This test exercises runtime validation for untyped JavaScript callers.
        metrics: ["max"],
      }),
    ).rejects.toThrow(`Metric 'max' is not supported for 'total-energy-burned' (supported: sum)`);

    expect(mockNitroHealth.readStatistics).not.toHaveBeenCalled();
  });

  it("accepts read permissions for both statistics-only energy types", async () => {
    const permissions: Array<HealthPermission> = [
      { accessType: "read", dataType: "basal-energy-burned" },
      { accessType: "read", dataType: "total-energy-burned" },
    ];
    const nativePermissions: Array<NativeHealthPermission> = [
      { accessType: "read", dataType: "basalEnergyBurned" },
      { accessType: "read", dataType: "totalEnergyBurned" },
    ];

    mockNitroHealth.requestAuthorization.mockResolvedValue({
      status: "completed",
      availability: { status: "available" },
      statuses: nativePermissions.map((permission) => ({
        permission,
        status: "unverifiable" as const,
      })),
    });

    await expect(NitroHealth.requestAuthorization(permissions)).resolves.toEqual({
      status: "completed",
      statuses: permissions.map((permission) => ({ permission, status: "unverifiable" })),
    });
    expect(mockNitroHealth.requestAuthorization).toHaveBeenCalledWith(nativePermissions);
  });

  it("rejects write permissions for statistics-only energy types before crossing the bridge", async () => {
    const permissions = [{ accessType: "write", dataType: "total-energy-burned" }] as const;

    // @ts-expect-error This test exercises runtime validation for untyped JavaScript callers.
    await expect(NitroHealth.requestAuthorization(permissions)).rejects.toThrow(
      "permissions[0]: total-energy-burned is a statistics-only read type",
    );

    expect(mockNitroHealth.requestAuthorization).not.toHaveBeenCalled();
  });
});
