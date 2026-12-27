import { describe, expect, it } from "react-native-harness";
import { NitroHealthIOS } from "react-native-nitro-health";

import { stepsReadPermission } from "./support/harnessSupport";

describe("NitroHealthIOS on Android (native)", () => {
  it("rejects every method with unsupported", async () => {
    await expect(
      NitroHealthIOS.readActivitySummaries({
        startDate: new Date("2026-01-01T00:00:00.000Z"),
        endDate: new Date("2026-01-08T00:00:00.000Z"),
      }),
    ).rejects.toMatchObject({ code: "unsupported" });
    await expect(NitroHealthIOS.requestAuthorization(stepsReadPermission)).rejects.toMatchObject({
      code: "unsupported",
    });
  });
});
