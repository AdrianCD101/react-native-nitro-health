import { mockNitroHealth, nativeRecordMetadata } from "./support/mockNitroHealth";

jest.mock("react-native-nitro-modules", () => ({
  NitroModules: {
    createHybridObject: jest.fn(() => mockNitroHealth),
  },
}));

import { NitroHealth } from "react-native-nitro-health";

const startDate = new Date("2026-01-01T07:00:00.000Z");
const endDate = new Date("2026-01-01T07:10:00.000Z");
const nativeInterval = { startTimeMs: startDate.getTime(), endTimeMs: endDate.getTime() };

describe("NitroHealth mindfulness contract", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("reads sessions with the Android fields under metadata.android, and none on iOS", async () => {
    mockNitroHealth.readMindfulness.mockResolvedValue({
      samples: [
        {
          ...nativeRecordMetadata("mindfulness-1"),
          ...nativeInterval,
          androidTitle: "Morning",
          androidNotes: "Felt calm",
          androidSessionType: "breathing",
        },
        { ...nativeRecordMetadata("mindfulness-2"), ...nativeInterval },
      ],
      nextCursor: "mindfulness-cursor",
    });

    const page = await NitroHealth.readMindfulness({ startDate, endDate });

    const sample = {
      origin: { identifier: "com.example.health" },
      recordingMethod: "unknown",
      startDate,
      endDate,
    };
    expect(page).toEqual({
      samples: [
        {
          ...sample,
          identity: { kind: "record", id: "mindfulness-1" },
          metadata: {
            android: { title: "Morning", notes: "Felt calm", sessionType: "breathing" },
          },
        },
        { ...sample, identity: { kind: "record", id: "mindfulness-2" } },
      ],
      nextCursor: "mindfulness-cursor",
    });
    expect(page.samples[1]).not.toHaveProperty("metadata");
  });

  it("saves a session with and without metadata", async () => {
    mockNitroHealth.saveMindfulness.mockResolvedValueOnce({
      storedRecordingMethods: ["unknown", "unknown"],
    });

    await NitroHealth.saveMindfulness([
      {
        startDate,
        endDate,
        metadata: { android: { title: "Morning", sessionType: "meditation" } },
        sync: { id: "morning-2026-01-01", version: 1 },
      },
      { startDate, endDate },
    ]);

    expect(mockNitroHealth.saveMindfulness).toHaveBeenCalledWith([
      {
        ...nativeInterval,
        androidTitle: "Morning",
        androidSessionType: "meditation",
        writeMetadata: { provenance: {}, sync: { id: "morning-2026-01-01", version: 1 } },
      },
      { ...nativeInterval, writeMetadata: { provenance: {} } },
    ]);
  });

  it("maps an unknown session type in both directions", async () => {
    mockNitroHealth.readMindfulness.mockResolvedValue({
      samples: [
        {
          ...nativeRecordMetadata("mindfulness-3"),
          ...nativeInterval,
          androidSessionType: "unspecified",
        },
      ],
    });

    const { samples } = await NitroHealth.readMindfulness({ startDate, endDate });
    const metadata = samples[0]?.metadata;
    expect(metadata).toEqual({ android: { sessionType: "unknown" } });

    if (metadata === undefined) {
      throw new Error("Expected metadata");
    }
    await NitroHealth.saveMindfulness([{ startDate, endDate, metadata }]);
    expect(mockNitroHealth.saveMindfulness.mock.calls[0]?.[0][0]).toMatchObject({
      androidSessionType: "unspecified",
    });
  });

  it("rejects invalid sessions before they reach native code", async () => {
    await expect(NitroHealth.saveMindfulness([])).rejects.toMatchObject({
      code: "invalid-argument",
    });
    await expect(
      NitroHealth.saveMindfulness([{ startDate: endDate, endDate: startDate }]),
    ).rejects.toMatchObject({ code: "invalid-argument" });
    await expect(
      NitroHealth.saveMindfulness([
        // @ts-expect-error deliberately unsupported session type
        { startDate, endDate, metadata: { android: { sessionType: "yoga" } } },
      ]),
    ).rejects.toThrow("samples[0]: metadata.android.sessionType is unsupported");
    await expect(
      NitroHealth.saveMindfulness([{ startDate, endDate, metadata: { android: { title: " " } } }]),
    ).rejects.toThrow(
      "samples[0]: metadata.android.title must be a non-empty string when provided",
    );
    await expect(
      NitroHealth.saveMindfulness([
        // @ts-expect-error deliberately unsupported metadata block
        { startDate, endDate, metadata: { ios: {} } },
      ]),
    ).rejects.toThrow("samples[0]: metadata.ios is unsupported");
    expect(mockNitroHealth.saveMindfulness).not.toHaveBeenCalled();
  });

  it("reports a permission for data this device can't store as unsupported", async () => {
    const permission = { accessType: "write", dataType: "mindfulness" } as const;
    mockNitroHealth.requestAuthorization.mockResolvedValue({
      status: "completed",
      availability: { status: "available" },
      statuses: [{ permission, status: "unsupported" }],
    });

    await expect(NitroHealth.requestAuthorization([permission])).resolves.toEqual({
      status: "completed",
      statuses: [{ permission, status: "unsupported" }],
    });
  });
});
