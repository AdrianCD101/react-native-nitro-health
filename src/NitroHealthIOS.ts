import { Platform } from "react-native";

import type { ActivitySummary } from "./ActivitySummary";
import type { HealthAuthorizationResult } from "./HealthAuthorizationResult";
import { HealthError } from "./HealthError";
import type { HealthTimeRangeQuery } from "./HealthTimeRangeQuery";
import { makeActivitySummary } from "./internal/activitySummaryMapping";
import { withHealthErrors } from "./internal/healthErrorBoundary";
import { NitroHealthNative } from "./internal/nitroHealthNative";
import { makeNativeTimeRangeQuery } from "./internal/queryMapping";
import { assertIOSPermissions } from "./internal/validation";
import {
  makeHealthAuthorizationResult,
  makeNativeHealthPermission,
} from "./internal/workflowMapping";
import type { IOSHealthPermission } from "./IOSHealthPermission";

function assertIOS(): void {
  if (Platform.OS !== "ios") {
    throw new HealthError("unsupported", "NitroHealthIOS is only available on iOS");
  }
}

/**
 * Health features that only iOS has. On Android every method rejects with `unsupported`.
 *
 * Every failure is a {@linkcode HealthError}, as in {@linkcode NitroHealth}.
 */
export interface NitroHealthIOS {
  /**
   * Runs authorization like {@linkcode NitroHealth.requestAuthorization}, and also accepts the
   * permissions that only iOS has. Request everything in one call, so the user sees one sheet.
   *
   * @throws {@linkcode HealthError} `invalid-argument`, or `unsupported` on Android and for a write
   * permission on read-only data.
   */
  requestAuthorization(
    permissions: Array<IOSHealthPermission>,
  ): Promise<HealthAuthorizationResult<IOSHealthPermission>>;
  /**
   * Reads the user's Activity rings and goals for each day the range touches, earliest first. Days
   * follow the device's time zone.
   *
   * A day without a summary is left out. HealthKit doesn't say when the user declined access, so an
   * empty list can mean that too.
   *
   * @throws {@linkcode HealthError} `invalid-argument`, `unavailable`, `unsupported` on Android, or
   * `permission-required` if `activity-summary` was never requested through
   * {@linkcode requestAuthorization}.
   */
  readActivitySummaries(query: HealthTimeRangeQuery): Promise<Array<ActivitySummary>>;
}

export const NitroHealthIOS: NitroHealthIOS = withHealthErrors<NitroHealthIOS>({
  async requestAuthorization(permissions) {
    assertIOS();
    assertIOSPermissions(permissions);

    return makeHealthAuthorizationResult(
      await NitroHealthNative.requestAuthorization(permissions.map(makeNativeHealthPermission)),
      permissions,
    );
  },
  async readActivitySummaries(query) {
    assertIOS();
    const summaries = await NitroHealthNative.readActivitySummaries(
      makeNativeTimeRangeQuery(query),
    );

    return summaries.map(makeActivitySummary);
  },
});
