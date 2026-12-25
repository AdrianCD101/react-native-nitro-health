import type { NativeHealthPermission } from "./NativeHealthPermission";
import type { NativeHealthPermissionStatus } from "./NativeHealthPermissionStatus";

/** Native status entry returned by the Nitro spec. */
export interface NativeHealthPermissionStatusEntry {
  /** Permission that was inspected. */
  permission: NativeHealthPermission;
  /** Current state the platform can report for the permission. */
  status: NativeHealthPermissionStatus;
}
