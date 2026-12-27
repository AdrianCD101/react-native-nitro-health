/**
 * Why a {@linkcode NitroHealth} method failed. Every code means the same on iOS and Android.
 *
 * - `invalid-argument`: a value passed to the method is invalid. The message names it.
 * - `unsupported`: the data type, metric, option or method can't be used here, for example a metric
 *   the data type doesn't have, a value that needs a newer OS version, or a
 *   {@linkcode NitroHealthIOS} method on Android.
 * - `permission-required`: the app lacks a permission the call needs. Call
 *   {@linkcode NitroHealth.requestAuthorization}, or {@linkcode NitroHealth.managePermissions} if
 *   the user already declined. Permissions that only iOS has go through
 *   {@linkcode NitroHealthIOS.requestAuthorization}. On iOS a declined read isn't an error: it
 *   returns no samples.
 * - `unavailable`: health data can't be used right now. Check
 *   {@linkcode NitroHealth.getAvailability}. If it reports `available` on iOS, the device is
 *   locked, so try again once it is unlocked.
 * - `not-in-foreground`: Android can't show the permission prompt because the app has no visible
 *   Activity. Call again when the app is in the foreground.
 * - `invalid-cursor`: the cursor doesn't belong to this read. Read again from the first page.
 * - `invalid-changes-token`: the changes token is malformed, or was created for another data type or
 *   platform. Create a new one with {@linkcode NitroHealth.createChangesToken}.
 * - `not-found`: none of the record identities to delete exist, or none belong to this app.
 * - `platform-error`: HealthKit or Health Connect failed for a reason without a code of its own.
 *   {@linkcode HealthError.cause} holds the original error. Any method can fail with it.
 * - `internal`: a bug in this library. Please report it. Any method can fail with it.
 *
 * New codes can be added in a minor release, so give a `switch` over them a `default` case.
 *
 * @see {@linkcode HealthError.code}
 */
export type HealthErrorCode =
  | "invalid-argument"
  | "unsupported"
  | "permission-required"
  | "unavailable"
  | "not-in-foreground"
  | "invalid-cursor"
  | "invalid-changes-token"
  | "not-found"
  | "platform-error"
  | "internal";

/**
 * The error every {@linkcode NitroHealth} method throws or rejects with. Branch on
 * {@linkcode HealthError.code}: the message is for people, and its wording can change in any release.
 *
 * @example
 * ```ts
 * try {
 *   await NitroHealth.saveSteps(samples);
 * } catch (error) {
 *   if (error instanceof HealthError && error.code === "permission-required") {
 *     await NitroHealth.requestAuthorization([{ accessType: "write", dataType: "steps" }]);
 *   }
 * }
 * ```
 */
export class HealthError extends Error {
  /** Why the call failed. */
  readonly code: HealthErrorCode;

  /**
   * Creates an error like the ones {@linkcode NitroHealth} rejects with, for example to fake a
   * failure in a test.
   */
  constructor(code: HealthErrorCode, message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = "HealthError";
    this.code = code;
  }
}
