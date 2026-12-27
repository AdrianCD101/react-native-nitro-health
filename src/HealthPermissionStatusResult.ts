import type { HealthAvailability } from "./HealthAvailability";
import type { HealthPermission } from "./HealthPermission";
import type { HealthPermissionStatusEntry } from "./HealthPermissionStatusEntry";
import type { IOSHealthPermission } from "./IOSHealthPermission";

/** Result returned by {@linkcode NitroHealth.getPermissionStatuses}. */
export type HealthPermissionStatusResult<
  Permission extends IOSHealthPermission = HealthPermission,
> =
  | {
      /** The health service was available for permission inspection. */
      status: "available";
      /** One status for each requested permission, preserving input order. */
      statuses: Array<HealthPermissionStatusEntry<Permission>>;
    }
  | {
      /** The health service was unavailable. */
      status: "unavailable";
      /** Current unavailable health-service state. */
      availability: Exclude<HealthAvailability, { status: "available" }>;
      /** Requested permissions, each marked `unverifiable`. */
      statuses: Array<HealthPermissionStatusEntry<Permission> & { status: "unverifiable" }>;
    };
