/**
 * Current state reported for one permission by {@linkcode NitroHealth.getPermissionStatuses}.
 *
 * `unsupported` means this device can't store the data type, so the user can't be asked. Only Android
 * reports it, for `mindfulness` on versions whose Health Connect doesn't have it.
 */
export type HealthPermissionStatus =
  | "granted"
  | "not-granted"
  | "not-determined"
  | "unverifiable"
  | "unsupported";
