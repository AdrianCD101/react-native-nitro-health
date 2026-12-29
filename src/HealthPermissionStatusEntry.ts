import type { HealthPermission } from "./HealthPermission";
import type { HealthPermissionStatus } from "./HealthPermissionStatus";
import type { IOSHealthPermission } from "./IOSHealthPermission";
import type { NutrientPermissionStatus } from "./NutrientPermissionStatus";

/** Current platform-reported state for one health permission. */
export interface HealthPermissionStatusEntry<
  Permission extends IOSHealthPermission = HealthPermission,
> {
  /** Permission that was inspected. */
  permission: Permission;
  /** Current state the platform can report for the permission. */
  status: HealthPermissionStatus;
  /**
   * Status of every nutrient, on the `nutrition` write entry on iOS. {@linkcode status} is
   * `granted` only if all of them are, but {@linkcode NitroHealth.saveNutrition} needs only the ones
   * in the entries it saves.
   *
   * Absent for every other permission, on Android, where one permission covers all nutrients, and
   * while health data is unavailable.
   */
  nutrients?: Array<NutrientPermissionStatus>;
}
