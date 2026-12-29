/**
 * Current state reported for one permission by {@linkcode NitroHealth.getPermissionStatuses}.
 *
 * `unsupported` means this device can't store the data type, so the user can't be asked. That is
 * `mindfulness` on some Android versions, and `cycling-cadence` before iOS 17.
 */
export type HealthPermissionStatus =
  | "granted"
  | "not-granted"
  | "not-determined"
  | "unverifiable"
  | "unsupported";
