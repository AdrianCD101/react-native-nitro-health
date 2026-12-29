import type { HealthPermission } from "./HealthPermission";
import type { HealthPermissionAccessType } from "./HealthPermissionAccessType";

/**
 * Permission requested through {@linkcode NitroHealthIOS.requestAuthorization}: any
 * {@linkcode HealthPermission}, or one for data that only iOS has.
 */
export type IOSHealthPermission =
  | HealthPermission
  | {
      /** Requests read access. Apps can't write activity summaries. */
      accessType: Extract<HealthPermissionAccessType, "read">;
      /** The Activity rings read by {@linkcode NitroHealthIOS.readActivitySummaries}. */
      dataType: "activity-summary";
    }
  | {
      /** Requests write access. Reading workouts already includes their distance. */
      accessType: Extract<HealthPermissionAccessType, "write">;
      /** The {@linkcode WorkoutSampleInput.totalDistanceMeters} of a `cycling` workout. */
      dataType: "cycling-distance";
    };
