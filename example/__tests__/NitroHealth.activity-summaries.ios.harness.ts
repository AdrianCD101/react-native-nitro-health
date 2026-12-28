import { describe, expect, it } from "react-native-harness";
import { NitroHealthIOS } from "react-native-nitro-health";

describe("NitroHealthIOS activity summaries (native)", () => {
  // Apps can't write summaries, so only a range from before the Apple Watch has a known answer.
  it("runs the HealthKit query and returns no summaries for days without any", async () => {
    await expect(
      NitroHealthIOS.readActivitySummaries({
        startDate: new Date("2005-06-01T00:00:00.000Z"),
        endDate: new Date("2005-06-08T00:00:00.000Z"),
      }),
    ).resolves.toEqual([]);
  });
});
