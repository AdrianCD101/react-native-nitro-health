import type { BackgroundChangesConfigurationResult } from "../BackgroundChangesResult";
import type { HealthAuthorizationResult } from "../HealthAuthorizationResult";
import type { HealthAvailability, HealthAvailabilityRecoveryResult } from "../HealthAvailability";
import type {
  BackgroundChangesCapability,
  HealthAdditionalAccessStatus,
  HealthAdditionalAccess,
  HealthAdditionalAccessResult,
  HealthCapabilities,
} from "../HealthCapabilities";
import type {
  HealthIdentityDeleteResult,
  HealthTimeRangeDeleteResult,
} from "../HealthDeleteResult";
import { HealthError } from "../HealthError";
import type {
  HealthPermissionManagementResult,
  HealthPermissionRevocationResult,
} from "../HealthPermissionManagementResult";
import type { HealthPermissionStatus } from "../HealthPermissionStatus";
import type { HealthPermissionStatusEntry } from "../HealthPermissionStatusEntry";
import type { IOSHealthPermission } from "../IOSHealthPermission";
import type { NativeBackgroundChangesResult } from "../NativeBackgroundChangesResult";
import type { NativeHealthAuthorizationResult } from "../NativeHealthAuthorizationResult";
import type {
  NativeHealthAvailability,
  NativeHealthAvailabilityRecoveryResult,
} from "../NativeHealthAvailability";
import type {
  NativeHealthAdditionalAccessStatus,
  NativeHealthCapabilities,
} from "../NativeHealthCapabilities";
import type { NativeHealthDeleteResult } from "../NativeHealthDeleteResult";
import type { NativeHealthPermission } from "../NativeHealthPermission";
import type { NativeHealthPermissionStatus } from "../NativeHealthPermissionStatus";
import type { NativeHealthPermissionStatusEntry } from "../NativeHealthPermissionStatusEntry";
import type { NativeHealthPermissionStatusResult } from "../NativeHealthPermissionStatusResult";
import type { NativePermissionWorkflowResult } from "../NativePermissionWorkflowResult";
import type { NutrientPermissionStatus } from "../NutrientPermissionStatus";
import { toNativeName } from "./nativeNames";

export function makeHealthAvailability(availability: NativeHealthAvailability): HealthAvailability {
  if (availability.status === "available") {
    if (availability.reason !== undefined || availability.recovery !== undefined) {
      throw new HealthError(
        "internal",
        "Available native health service contains unavailable-state fields",
      );
    }

    return { status: "available" };
  }

  if (availability.status !== "unavailable" || availability.reason === undefined) {
    throw new HealthError("internal", "Native health availability is incomplete");
  }

  if (availability.reason === "providerInstallOrUpdateRequired") {
    if (availability.recovery !== "installOrUpdateProvider") {
      throw new HealthError(
        "internal",
        "Recoverable native health availability is missing its recovery action",
      );
    }

    return {
      status: "unavailable",
      reason: "provider-install-or-update-required",
      recovery: { kind: "install-or-update-provider" },
    };
  }

  if (availability.recovery !== undefined) {
    throw new HealthError(
      "internal",
      "Unrecoverable native health availability contains a recovery action",
    );
  }

  if (availability.reason === "notSupported") {
    return { status: "unavailable", reason: "not-supported" };
  }

  if (availability.reason === "serviceUnavailable") {
    return { status: "unavailable", reason: "service-unavailable" };
  }

  throw new HealthError(
    "internal",
    `Unsupported native health availability reason: ${String(availability.reason)}`,
  );
}

export function makeAvailabilityRecoveryResult(
  result: NativeHealthAvailabilityRecoveryResult,
): HealthAvailabilityRecoveryResult {
  if (result === "opened") {
    return { status: "user-action-required", destination: "provider-store" };
  }

  if (result === "noRecoveryAction") {
    return { status: "unavailable", reason: "no-recovery-action" };
  }

  if (result === "destinationUnavailable") {
    return { status: "unavailable", reason: "destination-unavailable" };
  }

  throw new HealthError(
    "internal",
    `Unsupported native availability recovery result: ${String(result)}`,
  );
}

function makeAdditionalAccessStatus(
  status: NativeHealthAdditionalAccessStatus,
): HealthAdditionalAccessStatus {
  const nativeStatus: string = status;

  switch (nativeStatus) {
    case "included":
      return "included";
    case "unsupported":
      return "unsupported";
    case "notDeclared":
      return "not-declared";
    case "notGranted":
      return "not-granted";
    case "granted":
      return "granted";
  }

  throw new HealthError("internal", `Unsupported native additional access status: ${nativeStatus}`);
}

function makeBackgroundChangesCapability(
  mode: NativeHealthCapabilities["backgroundChangesMode"],
): BackgroundChangesCapability {
  if (mode === "observer") {
    return { mode: "observer", frequencies: ["immediate", "hourly", "daily", "weekly"] };
  }

  if (mode !== "polling") {
    throw new HealthError(
      "internal",
      `Unsupported native background changes mode: ${String(mode)}`,
    );
  }

  return { mode: "polling", scheduling: "app-owned" };
}

export function makeHealthCapabilities(capabilities: NativeHealthCapabilities): HealthCapabilities {
  return {
    backgroundChanges: makeBackgroundChangesCapability(capabilities.backgroundChangesMode),
    backgroundRead: makeAdditionalAccessStatus(capabilities.backgroundRead),
    historyRead: makeAdditionalAccessStatus(capabilities.historyRead),
  };
}

export function makeAdditionalAccessResult(
  access: HealthAdditionalAccess,
  status: NativeHealthAdditionalAccessStatus,
): HealthAdditionalAccessResult {
  return { access, status: makeAdditionalAccessStatus(status) };
}

export function makeBackgroundChangesResult(
  result: NativeBackgroundChangesResult,
): BackgroundChangesConfigurationResult {
  if (result.status === "unavailable") {
    return { status: "unavailable" };
  }

  if (result.mode === "observer") {
    if (result.status !== "completed" || result.backgroundRead !== "included") {
      throw new HealthError("internal", "Native observer background result is inconsistent");
    }

    return { status: "completed", mode: "observer" };
  }

  if (result.status !== "userActionRequired") {
    throw new HealthError(
      "internal",
      "Native polling background result must require app-owned scheduling",
    );
  }

  return {
    status: "user-action-required",
    mode: "polling",
    scheduling: "app-owned",
    backgroundRead: makeAdditionalAccessStatus(result.backgroundRead),
  };
}

export function makePermissionManagementResult(
  result: NativePermissionWorkflowResult,
): HealthPermissionManagementResult {
  if (result.status === "unavailable") {
    if (result.availability === undefined) {
      throw new HealthError(
        "internal",
        "Unavailable permission workflow is missing health availability",
      );
    }

    const availability = makeHealthAvailability(result.availability);

    if (availability.status === "available") {
      throw new HealthError(
        "internal",
        "Unavailable permission workflow contains available health status",
      );
    }

    return { status: "unavailable", availability };
  }

  if (result.status !== "userActionRequired") {
    throw new HealthError(
      "internal",
      "Permission management cannot complete permission changes directly",
    );
  }

  if (result.actionKind === "opened" && result.destination === "healthConnectSettings") {
    return {
      status: "user-action-required",
      action: { kind: "opened", destination: "health-connect-settings" },
    };
  }

  if (result.actionKind === "manual" && result.destination === "healthAppPermissions") {
    return {
      status: "user-action-required",
      action: { kind: "manual", destination: "health-app-permissions" },
    };
  }

  throw new HealthError("internal", "Native permission-management action is incomplete");
}

export function makePermissionRevocationResult(
  result: NativePermissionWorkflowResult,
): HealthPermissionRevocationResult {
  if (result.status === "completed") {
    return { status: "completed" };
  }

  if (result.status === "scheduled") {
    return { status: "scheduled" };
  }

  if (result.status === "unavailable") {
    if (result.availability === undefined) {
      throw new HealthError(
        "internal",
        "Unavailable revocation workflow is missing health availability",
      );
    }

    const availability = makeHealthAvailability(result.availability);

    if (availability.status === "available") {
      throw new HealthError(
        "internal",
        "Unavailable revocation workflow contains available health status",
      );
    }

    return { status: "unavailable", availability };
  }

  if (result.actionKind !== "manual" || result.destination !== "healthAppPermissions") {
    throw new HealthError("internal", "Native permission-revocation action is incomplete");
  }

  return {
    status: "user-action-required",
    action: { kind: "manual", destination: "health-app-permissions" },
  };
}

type PermissionStatusResult<Permission extends IOSHealthPermission> =
  | { status: "available"; statuses: Array<HealthPermissionStatusEntry<Permission>> }
  | Extract<HealthAuthorizationResult<Permission>, { status: "unavailable" }>;

type UnverifiablePermissionStatusEntry<Permission extends IOSHealthPermission> =
  HealthPermissionStatusEntry<Permission> & {
    status: "unverifiable";
  };

function isUnverifiablePermissionStatusEntry<Permission extends IOSHealthPermission>(
  entry: HealthPermissionStatusEntry<Permission>,
): entry is UnverifiablePermissionStatusEntry<Permission> {
  return entry.status === "unverifiable";
}

function makePermissionStatus(
  status: NativeHealthPermissionStatus,
  index: number,
): HealthPermissionStatus {
  switch (status) {
    case "granted":
    case "unverifiable":
    case "unsupported":
      return status;
    case "notGranted":
      return "not-granted";
    case "notDetermined":
      return "not-determined";
    default:
      throw new HealthError(
        "internal",
        `Unsupported native permission status at permissions[${index}]`,
      );
  }
}

function makeNutrientStatuses(
  entry: NativeHealthPermissionStatusEntry,
  index: number,
): Array<NutrientPermissionStatus> | undefined {
  const nutrients: Array<NutrientPermissionStatus> = [];

  for (const { nutrient, status: nativeStatus } of entry.nutrients ?? []) {
    const status = makePermissionStatus(nativeStatus, index);

    if (status === "unverifiable" || status === "unsupported") {
      return undefined;
    }

    nutrients.push({ nutrient, status });
  }

  return nutrients.length === 0 ? undefined : nutrients;
}

export function makeNativeHealthPermission(
  permission: IOSHealthPermission,
): NativeHealthPermission {
  return { accessType: permission.accessType, dataType: toNativeName(permission.dataType) };
}

export function makeHealthPermissionStatusResult<Permission extends IOSHealthPermission>(
  result: NativeHealthPermissionStatusResult,
  requestedPermissions: Array<Permission>,
): PermissionStatusResult<Permission> {
  const availability = makeHealthAvailability(result.availability);

  if (result.statuses.length !== requestedPermissions.length) {
    throw new HealthError(
      "internal",
      "Native permission result does not match the requested permission count",
    );
  }

  const statuses = result.statuses.map((entry, index): HealthPermissionStatusEntry<Permission> => {
    const requested = requestedPermissions[index];

    if (
      requested === undefined ||
      entry.permission.accessType !== requested.accessType ||
      entry.permission.dataType !== toNativeName(requested.dataType)
    ) {
      throw new HealthError(
        "internal",
        `Native permission result does not match permissions[${index}]`,
      );
    }

    const status = makePermissionStatus(entry.status, index);
    const nutrients = makeNutrientStatuses(entry, index);

    return nutrients === undefined
      ? { permission: requested, status }
      : { permission: requested, status, nutrients };
  });

  if (availability.status === "available") {
    return { status: "available", statuses };
  }

  if (!statuses.every(isUnverifiablePermissionStatusEntry)) {
    throw new HealthError(
      "internal",
      "Unavailable permission result contains a verifiable permission status",
    );
  }

  return {
    status: "unavailable",
    availability,
    statuses,
  };
}

export function makeHealthAuthorizationResult<Permission extends IOSHealthPermission>(
  result: NativeHealthAuthorizationResult,
  requestedPermissions: Array<Permission>,
): HealthAuthorizationResult<Permission> {
  const permissions = makeHealthPermissionStatusResult(
    {
      availability: result.availability,
      statuses: result.statuses,
    },
    requestedPermissions,
  );

  if (result.status === "completed") {
    if (permissions.status !== "available") {
      throw new HealthError(
        "internal",
        "Completed authorization result contains unavailable health status",
      );
    }

    return { status: "completed", statuses: permissions.statuses };
  }

  if (result.status !== "unavailable") {
    throw new HealthError(
      "internal",
      `Unsupported native authorization status: ${String(result.status)}`,
    );
  }

  if (permissions.status !== "unavailable") {
    throw new HealthError(
      "internal",
      "Unavailable authorization result contains available health status",
    );
  }

  return {
    status: "unavailable",
    availability: permissions.availability,
    statuses: permissions.statuses,
  };
}

function makeKnownDeletedCount(result: NativeHealthDeleteResult): number {
  if (result.deletedCountStatus !== "known") {
    throw new HealthError("internal", "Identity deletion did not return an exact count");
  }

  if (
    result.deletedCount === undefined ||
    !Number.isSafeInteger(result.deletedCount) ||
    result.deletedCount < 0
  ) {
    throw new HealthError("internal", "Native deletion result has an invalid deleted count");
  }

  return result.deletedCount;
}

export function makeIdentityDeleteResult(
  result: NativeHealthDeleteResult,
  requestedCount: number,
): HealthIdentityDeleteResult {
  if (result.deletedCountStatus === "unverifiable") {
    if (result.deletedCount !== undefined) {
      throw new HealthError(
        "internal",
        "Unverifiable native deletion result contains a deleted count",
      );
    }

    return {
      status: "completed",
      requestedCount,
      deletedCount: { status: "unverifiable" },
    };
  }

  const deletedCount = makeKnownDeletedCount(result);

  if (deletedCount === 0) {
    throw new HealthError(
      "not-found",
      "No health records saved by this app matched the supplied identities",
    );
  }

  if (deletedCount > requestedCount) {
    throw new HealthError("internal", "Native deletion count exceeds the requested record count");
  }

  return {
    status: "completed",
    requestedCount,
    deletedCount: { status: "known", value: deletedCount },
  };
}

export function makeTimeRangeDeleteResult(
  result: NativeHealthDeleteResult,
): HealthTimeRangeDeleteResult {
  if (result.deletedCountStatus === "known") {
    if (
      result.deletedCount === undefined ||
      !Number.isSafeInteger(result.deletedCount) ||
      result.deletedCount < 0
    ) {
      throw new HealthError("internal", "Native deletion result has an invalid deleted count");
    }

    return {
      status: "completed",
      deletedCount: { status: "known", value: result.deletedCount },
    };
  }

  if (result.deletedCountStatus !== "unverifiable") {
    throw new HealthError(
      "internal",
      `Unsupported native deleted-count status: ${String(result.deletedCountStatus)}`,
    );
  }

  if (result.deletedCount !== undefined) {
    throw new HealthError(
      "internal",
      "Unverifiable native deletion result contains a deleted count",
    );
  }

  return {
    status: "completed",
    deletedCount: { status: "unverifiable" },
  };
}

export function makeSyncIdDeleteResult(
  result: NativeHealthDeleteResult,
  requestedCount: number,
): HealthIdentityDeleteResult {
  return { ...makeTimeRangeDeleteResult(result), requestedCount };
}
