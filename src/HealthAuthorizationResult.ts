import type { HealthAvailability } from "./HealthAvailability";
import type { HealthPermission } from "./HealthPermission";
import type { HealthPermissionStatusEntry } from "./HealthPermissionStatusEntry";
import type { IOSHealthPermission } from "./IOSHealthPermission";

/**
 * Public authorization result returned by {@linkcode NitroHealth.requestAuthorization} and
 * {@linkcode NitroHealthIOS.requestAuthorization}.
 */
export type HealthAuthorizationResult<Permission extends IOSHealthPermission = HealthPermission> =
  | {
      /** The platform authorization workflow completed. */
      status: "completed";
      /** One post-request status for every requested permission. */
      statuses: Array<HealthPermissionStatusEntry<Permission>>;
    }
  | {
      /** Authorization could not run because the health service was unavailable. */
      status: "unavailable";
      /** Current unavailable health-service state. */
      availability: Exclude<HealthAvailability, { status: "available" }>;
      /** Requested permissions, each marked `unverifiable`. */
      statuses: Array<HealthPermissionStatusEntry<Permission> & { status: "unverifiable" }>;
    };
