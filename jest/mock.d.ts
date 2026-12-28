import type {
  HealthPermission,
  NitroHealth as NitroHealthApi,
  NitroHealthIOS as NitroHealthIOSApi,
} from "../src";

export { HealthError } from "../src";
export type { HealthErrorCode } from "../src";

type MockFunction<T extends (...args: never) => unknown> = T & {
  mockClear(): void;
  mockReset(): void;
  mockImplementation(implementation: T): unknown;
  mockResolvedValue(value: Awaited<ReturnType<T>>): unknown;
  mockReturnValue(value: ReturnType<T>): unknown;
};

/**
 * Health Connect's permission state in a {@linkcode NitroHealthMock}, which a test changes to model
 * the user acting outside the app.
 *
 * @see {@linkcode NitroHealthMock.healthConnect}
 */
export interface NitroHealthMockHealthConnect {
  /** Returns the permissions Health Connect currently grants the app, in the order they were granted. */
  getGranted(): Array<HealthPermission>;
  /**
   * Grants permissions, as when the user turns them on in Health Connect's settings.
   *
   * @throws When `permissions` is empty or holds an unsupported permission.
   */
  grant(permissions: Array<HealthPermission>): void;
  /**
   * Removes permissions, as when the user turns them off in Health Connect's settings.
   *
   * @throws When `permissions` is empty or holds an unsupported permission.
   */
  revoke(permissions: Array<HealthPermission>): void;
  /**
   * Ends the app's process. If {@linkcode NitroHealthMock.revokeAllPermissions} returned
   * `scheduled`, every permission is removed now, including any granted after the revocation was
   * scheduled. Otherwise nothing changes.
   */
  closeApp(): void;
}

export type NitroHealthMock = {
  [K in keyof NitroHealthApi]: NitroHealthApi[K] extends (...args: never) => unknown
    ? MockFunction<NitroHealthApi[K]>
    : NitroHealthApi[K];
} & {
  /**
   * Health Connect's permission state in the `polling` and `unavailable` profiles. It starts with
   * nothing granted. In the `observer` profile, every method throws. A reset replaces it, so read
   * it again after each {@linkcode resetNitroHealthMock}.
   */
  readonly healthConnect: NitroHealthMockHealthConnect;
};

export type NitroHealthMockProfile = "observer" | "polling" | "unavailable";

export type NitroHealthMockOverrides = Partial<NitroHealthApi>;

/**
 * How the mock's Health Connect answers permission requests and revocation.
 *
 * @see {@linkcode NitroHealthMockOptions.permissions}
 */
export interface NitroHealthMockPermissionOptions {
  /**
   * The user's answer when {@linkcode NitroHealthMock.requestAuthorization} shows the permission
   * sheet. It is called for each requested permission that is not granted yet, and returning
   * `true` grants it.
   *
   * @default Every permission is allowed.
   */
  allows?: (permission: HealthPermission) => boolean;
  /**
   * The status {@linkcode NitroHealthMock.revokeAllPermissions} returns. `completed` (Android 9 to
   * 13) removes every permission at once. `scheduled` (Android 14 and later) keeps them granted
   * until {@linkcode NitroHealthMockHealthConnect.closeApp}.
   *
   * @default "completed"
   */
  revocation?: "completed" | "scheduled";
}

interface NitroHealthMockSharedOptions {
  /** Methods that replace the profile's defaults, applied after them. */
  overrides?: NitroHealthMockOverrides;
}

/**
 * Options for a mock with isolated in-memory sample storage and permission state.
 *
 * @see {@linkcode createNitroHealthMock}
 * @see {@linkcode resetNitroHealthMock}
 */
export type NitroHealthMockOptions =
  | (NitroHealthMockSharedOptions & {
      /**
       * Platform workflow to model: Health Connect, or Health Connect unavailable.
       *
       * @default "polling"
       */
      profile?: Exclude<NitroHealthMockProfile, "observer">;
      /** How Health Connect answers permission requests and revocation. */
      permissions?: NitroHealthMockPermissionOptions;
    })
  | (NitroHealthMockSharedOptions & {
      /** Platform workflow to model: HealthKit. */
      profile: Extract<NitroHealthMockProfile, "observer">;
      /** Not supported: the observer profile models HealthKit, which has no such state. */
      permissions?: never;
    });

export const NitroHealth: NitroHealthMock;

/** The type of the mocked {@linkcode NitroHealthIOS}, whose methods are all Jest mock functions. */
export type NitroHealthIOSMock = {
  [K in keyof NitroHealthIOSApi]: MockFunction<NitroHealthIOSApi[K]>;
};

/**
 * Mock of the iOS-only API. In the `observer` profile, `readActivitySummaries` returns no summaries
 * until a test provides some. In the other profiles every method rejects with `unsupported`, as on
 * Android. {@linkcode resetNitroHealthMock} resets it too.
 */
export const NitroHealthIOS: NitroHealthIOSMock;

/** Creates an independent mock with empty sample storage and nothing granted. */
export function createNitroHealthMock(options?: NitroHealthMockOptions): NitroHealthMock;
/**
 * Replaces the methods of the exported mocks, clears the sample storage, and revokes every
 * permission.
 */
export function resetNitroHealthMock(options?: NitroHealthMockOptions): NitroHealthMock;
