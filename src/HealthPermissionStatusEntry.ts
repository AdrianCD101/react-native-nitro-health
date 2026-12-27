import type { HealthPermission } from "./HealthPermission";
import type { HealthPermissionStatus } from "./HealthPermissionStatus";
import type { IOSHealthPermission } from "./IOSHealthPermission";

/** Current platform-reported state for one health permission. */
export interface HealthPermissionStatusEntry<
  Permission extends IOSHealthPermission = HealthPermission,
> {
  /** Permission that was inspected. */
  permission: Permission;
  /** Current state the platform can report for the permission. */
  status: HealthPermissionStatus;
}
