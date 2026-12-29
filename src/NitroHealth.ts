import type { ActiveEnergyBurnedSample } from "./ActiveEnergyBurnedSample";
import type { ActiveEnergyBurnedSampleInput } from "./ActiveEnergyBurnedSampleInput";
import type {
  BackgroundChangesConfiguration,
  BackgroundChangesConfigurationResult,
  BackgroundChangesSubscriptionResult,
} from "./BackgroundChangesResult";
import type { BasalBodyTemperatureSample } from "./BasalBodyTemperatureSample";
import type { BasalBodyTemperatureSampleInput } from "./BasalBodyTemperatureSampleInput";
import type { BloodGlucoseSample } from "./BloodGlucoseSample";
import type { BloodGlucoseSampleInput } from "./BloodGlucoseSampleInput";
import type { BloodPressureSample } from "./BloodPressureSample";
import type { BloodPressureSampleInput } from "./BloodPressureSampleInput";
import type { BodyFatSample } from "./BodyFatSample";
import type { BodyFatSampleInput } from "./BodyFatSampleInput";
import type { BodyMassSample } from "./BodyMassSample";
import type { BodyMassSampleInput } from "./BodyMassSampleInput";
import type { BodyTemperatureSample } from "./BodyTemperatureSample";
import type { BodyTemperatureSampleInput } from "./BodyTemperatureSampleInput";
import type { CyclingCadenceSample } from "./CyclingCadenceSample";
import type { CyclingCadenceSampleInput } from "./CyclingCadenceSampleInput";
import type { DistanceSample } from "./DistanceSample";
import type { DistanceSampleInput } from "./DistanceSampleInput";
import type { DistanceWriteResult } from "./DistanceScope";
import type { FloorsClimbedSample } from "./FloorsClimbedSample";
import type { FloorsClimbedSampleInput } from "./FloorsClimbedSampleInput";
import type { HealthAuthorizationResult } from "./HealthAuthorizationResult";
import type {
  HealthAvailability,
  HealthAvailabilityRecovery,
  HealthAvailabilityRecoveryResult,
} from "./HealthAvailability";
import type {
  HealthAdditionalAccess,
  HealthCapabilitiesResult,
  RequestHealthAdditionalAccessResult,
} from "./HealthCapabilities";
import type { HealthChangedDays, HealthChangedDaysOptions } from "./HealthChangedDays";
import type { HealthChangeNotification } from "./HealthChangeNotification";
import type { HealthChangesResult } from "./HealthChangesResult";
import type { HealthDataOrigin } from "./HealthDataOrigin";
import type {
  ChangeTrackedHealthDataType,
  HealthStatisticsDataType,
  WritableHealthDataType,
} from "./HealthDataType";
import type { HealthDateRangeQuery } from "./HealthDateRangeQuery";
import type { HealthIdentityDeleteResult, HealthTimeRangeDeleteResult } from "./HealthDeleteResult";
import { HealthError } from "./HealthError";
import type { HealthPermission } from "./HealthPermission";
import type {
  HealthPermissionManagementResult,
  HealthPermissionRevocationResult,
} from "./HealthPermissionManagementResult";
import type { HealthPermissionStatusResult } from "./HealthPermissionStatusResult";
import type { HealthRecordChange } from "./HealthRecordChange";
import type { HealthRecordIdentity } from "./HealthSampleIdentity";
import type { HealthSamplePage } from "./HealthSamplePage";
import type { HealthStatisticsByDataType } from "./HealthStatisticsByDataType";
import type { HealthStatisticsQuery } from "./HealthStatisticsQuery";
import type { HealthTimeRangeQuery } from "./HealthTimeRangeQuery";
import type { HealthWriteResult } from "./HealthWriteResult";
import type { HeartRateSample } from "./HeartRateSample";
import type { HeartRateSampleInput } from "./HeartRateSampleInput";
import type { HeartRateStatistics } from "./HeartRateStatistics";
import type { HeartRateVariabilitySample } from "./HeartRateVariabilitySample";
import type { HeightSample } from "./HeightSample";
import type { HeightSampleInput } from "./HeightSampleInput";
import type { HydrationSample } from "./HydrationSample";
import type { HydrationSampleInput } from "./HydrationSampleInput";
import {
  assertChangedDaysTimeZone,
  hasUndatedChange,
  makeChangedRanges,
  makeHealthChangedDays,
} from "./internal/changedDaysMapping";
import { makeHealthChangesResult } from "./internal/healthChangeMapping";
import { withHealthErrors } from "./internal/healthErrorBoundary";
import { toNativeName, toPublicName } from "./internal/nativeNames";
import { NitroHealthNative } from "./internal/nitroHealthNative";
import {
  makeNativeSampleQuery,
  makeNativeStatisticsQuery,
  makeNativeTimeRangeQuery,
} from "./internal/queryMapping";
import {
  makeNativeActiveEnergyBurnedSampleInput,
  makeNativeFloorsClimbedSampleInput,
  makeNativeBasalBodyTemperatureSampleInput,
  makeNativeBloodGlucoseSampleInput,
  makeNativeBloodPressureSampleInput,
  makeNativeBodyFatSampleInput,
  makeNativeBodyTemperatureSampleInput,
  makeNativeBodyMassSampleInput,
  makeNativeCyclingCadenceSampleInput,
  makeNativeDistanceSampleInput,
  makeNativeHeartRateSampleInput,
  makeNativeHeightSampleInput,
  makeNativeHydrationSampleInput,
  makeNativeVo2MaxSampleInput,
  makeNativeLeanBodyMassSampleInput,
  makeNativeMenstrualFlowSampleInput,
  makeNativeMindfulnessSampleInput,
  makeNativeNutritionSampleInput,
  makeNativeOxygenSaturationSampleInput,
  makeNativeRespiratoryRateSampleInput,
  makeNativeRestingHeartRateSampleInput,
  makeNativeSleepSessionInput,
  makeNativeStepSampleInput,
  makeNativeWheelchairPushesSampleInput,
  makeNativeWorkoutSampleInput,
} from "./internal/sampleInputMapping";
import { makeHealthDataOrigin } from "./internal/sampleMetadataMapping";
import {
  makeActiveEnergyBurnedSample,
  makeFloorsClimbedSample,
  makeBasalBodyTemperatureSample,
  makeBloodGlucoseSample,
  makeBloodPressureSample,
  makeBodyFatSample,
  makeBodyTemperatureSample,
  makeBodyMassSample,
  makeCyclingCadenceSample,
  makeDistanceSample,
  makeDistanceWriteResult,
  makeHealthWriteResult,
  makeHeartRateSample,
  makeHeartRateVariabilitySample,
  makeHeightSample,
  makeHydrationSample,
  makeVo2MaxSample,
  makeLeanBodyMassSample,
  makeMenstrualFlowSample,
  makeMindfulnessSample,
  makeNutritionSample,
  makeOxygenSaturationSample,
  makeRespiratoryRateSample,
  makeRestingHeartRateSample,
  makeSamplePage,
  makeSleepSample,
  makeStepSample,
  makeWheelchairPushesSample,
  makeWorkoutSample,
} from "./internal/sampleOutputMapping";
import { makeHealthStatistics, makeHeartRateStatistics } from "./internal/statisticsMapping";
import {
  assertChangeTrackedHealthDataType,
  assertChangesToken,
  assertNonEmptySamples,
  assertNonEmptySessions,
  assertPermissions,
  assertRecordIdentities,
  assertSyncIds,
  assertUniqueSampleSyncIds,
  assertWritableHealthDataType,
  parseChangeTrackedHealthDataTypes,
} from "./internal/validation";
import {
  makeAdditionalAccessResult,
  makeAvailabilityRecoveryResult,
  makeBackgroundChangesResult,
  makeHealthAuthorizationResult,
  makeHealthAvailability,
  makeHealthCapabilities,
  makeHealthPermissionStatusResult,
  makeIdentityDeleteResult,
  makeNativeHealthPermission,
  makePermissionManagementResult,
  makePermissionRevocationResult,
  makeSyncIdDeleteResult,
  makeTimeRangeDeleteResult,
} from "./internal/workflowMapping";
import type { LeanBodyMassSample } from "./LeanBodyMassSample";
import type { LeanBodyMassSampleInput } from "./LeanBodyMassSampleInput";
import type { MenstrualFlowSample } from "./MenstrualFlowSample";
import type { MenstrualFlowSampleInput } from "./MenstrualFlowSampleInput";
import type { MindfulnessSample } from "./MindfulnessSample";
import type { MindfulnessSampleInput } from "./MindfulnessSampleInput";
import type { NutritionSample } from "./NutritionSample";
import type { NutritionSampleInput } from "./NutritionSampleInput";
import type { OxygenSaturationSample } from "./OxygenSaturationSample";
import type { OxygenSaturationSampleInput } from "./OxygenSaturationSampleInput";
import type { RespiratoryRateSample } from "./RespiratoryRateSample";
import type { RespiratoryRateSampleInput } from "./RespiratoryRateSampleInput";
import type { RestingHeartRateSample } from "./RestingHeartRateSample";
import type { RestingHeartRateSampleInput } from "./RestingHeartRateSampleInput";
import type { SleepSample } from "./SleepSample";
import type { SleepSessionInput } from "./SleepSessionInput";
import type { StatisticsMetricFor } from "./StatisticsMetricFor";
import type { StepSample } from "./StepSample";
import type { StepSampleInput } from "./StepSampleInput";
import type { Vo2MaxSample } from "./Vo2MaxSample";
import type { Vo2MaxSampleInput } from "./Vo2MaxSampleInput";
import type { WheelchairPushesSample } from "./WheelchairPushesSample";
import type { WheelchairPushesSampleInput } from "./WheelchairPushesSampleInput";
import type { WorkoutSample } from "./WorkoutSample";
import type { WorkoutSampleInput } from "./WorkoutSampleInput";

const changeNotificationListeners = new Map<
  number,
  (notification: HealthChangeNotification) => void
>();

let nextChangeNotificationListenerId = 1;

let isDispatchingChangeNotification = false;

function makeNativeDataTypes(
  dataTypes: Array<ChangeTrackedHealthDataType>,
  label: string,
): Array<string> {
  return [...new Set(parseChangeTrackedHealthDataTypes(dataTypes, label))].map(toNativeName);
}

function notifyChangeNotificationListeners(dataTypes: Array<string>, deliveryId: string): void {
  const notification: HealthChangeNotification = {
    dataTypes: [
      ...new Set(
        parseChangeTrackedHealthDataTypes(dataTypes.map(toPublicName), "notification.dataTypes"),
      ),
    ],
  };

  const listeners = [...changeNotificationListeners.values()];

  if (listeners.length === 0) {
    return;
  }

  let firstError: unknown;
  isDispatchingChangeNotification = true;

  try {
    for (const listener of listeners) {
      try {
        listener(notification);
      } catch (error) {
        if (firstError === undefined) {
          firstError = error;
        }
      }
    }

    if (!NitroHealthNative.acknowledgeBackgroundChange(deliveryId)) {
      throw new HealthError(
        "internal",
        "Native observer did not acknowledge its background change delivery",
      );
    }
  } finally {
    isDispatchingChangeNotification = false;
  }

  if (changeNotificationListeners.size === 0) {
    NitroHealthNative.setOnBackgroundChangeListener(undefined);
  }

  if (firstError !== undefined) {
    setTimeout(() => {
      // oxlint-disable-next-line typescript/only-throw-error -- rethrows the listener's own error unchanged, so it reaches the global error handler as the listener threw it
      throw firstError;
    }, 0);
  }
}

/**
 * Unified consumer-facing health workflows.
 *
 * Every failure is a {@linkcode HealthError}. Each method lists the codes it can fail with; any of
 * them can also fail with `platform-error` or `internal`.
 */
export interface NitroHealth {
  /**
   * The calling application's own data origin: the identity the health service records
   * for samples this application writes, byte-identical to the
   * {@linkcode HealthDataOrigin.identifier} returned on those samples. Useful for
   * "is this sample mine?" comparisons and for composing identifier-based
   * {@linkcode HealthDateRangeQuery.origins} filters; `origins: 'own-app'` covers the
   * common case without touching an identifier.
   */
  readonly ownOrigin: HealthDataOrigin;
  /** Returns health-service availability and actionable recovery when one exists. */
  getAvailability(): HealthAvailability;
  /**
   * Opens the recovery destination supplied by {@linkcode getAvailability}.
   *
   * @throws {@linkcode HealthError} `invalid-argument` if `recovery` did not come from
   * {@linkcode getAvailability}.
   */
  performAvailabilityRecovery(
    recovery: HealthAvailabilityRecovery,
  ): Promise<HealthAvailabilityRecoveryResult>;
  /**
   * Returns runtime capability and additional-access states.
   *
   * @throws {@linkcode HealthError} `platform-error` on Android if Health Connect can't report the
   * granted access.
   */
  getCapabilities(): Promise<HealthCapabilitiesResult>;
  /**
   * Requests optional background or historical read access when requestable.
   *
   * @throws {@linkcode HealthError} `invalid-argument`, or `not-in-foreground` on Android if a
   * Health Connect permission prompt is needed and the app has no foreground Activity.
   */
  requestAdditionalAccess(
    access: HealthAdditionalAccess,
  ): Promise<RequestHealthAdditionalAccessResult>;
  /**
   * Opens or describes the system workflow for managing health permissions.
   *
   * @throws {@linkcode HealthError} `platform-error` on Android if the Health Connect settings
   * can't be opened.
   */
  managePermissions(): Promise<HealthPermissionManagementResult>;
  /**
   * Revokes health permissions now or once every process of the app has ended, or describes the
   * required manual action.
   *
   * @throws {@linkcode HealthError} `platform-error` on Android if Health Connect can't revoke the
   * permissions.
   */
  revokeAllPermissions(): Promise<HealthPermissionRevocationResult>;
  /**
   * Configures observer delivery or reports app-owned polling requirements.
   *
   * @throws {@linkcode HealthError} `invalid-argument` or `unsupported`, or `permission-required`
   * on iOS if HealthKit refuses delivery, for example because the app lacks the
   * background-delivery entitlement.
   */
  configureBackgroundChanges(
    configuration: BackgroundChangesConfiguration,
  ): Promise<BackgroundChangesConfigurationResult>;
  /**
   * Disables observer delivery or reports app-owned polling cleanup requirements.
   *
   * @param dataTypes Data types to stop observing, or `"all"` for every configured one.
   *
   * @throws {@linkcode HealthError} `invalid-argument` if `dataTypes` is missing or empty, or
   * `unsupported`.
   */
  disableBackgroundChanges(
    dataTypes: Array<ChangeTrackedHealthDataType> | "all",
  ): Promise<BackgroundChangesConfigurationResult>;
  /**
   * Subscribes to observer hints or reports that app-owned polling is required.
   *
   * @throws {@linkcode HealthError} `invalid-argument` if `listener` is not a function.
   */
  subscribeToBackgroundChanges(
    listener: (notification: HealthChangeNotification) => void,
  ): BackgroundChangesSubscriptionResult;
  /**
   * Creates a durable checkpoint for future changes to one health data type.
   *
   * @throws {@linkcode HealthError} `unsupported`, `permission-required` or `unavailable`. On iOS,
   * `permission-required` only means authorization was never requested.
   */
  createChangesToken(dataType: ChangeTrackedHealthDataType): Promise<string>;
  /**
   * Reads record changes after a checkpoint created for the same data type.
   *
   * @throws {@linkcode HealthError} `invalid-changes-token`, `unsupported`, `permission-required`
   * or `unavailable`. An expired token is not an error: the result reports it as `tokenExpired`.
   * On iOS, `permission-required` only means authorization was never requested.
   */
  getChanges<T extends ChangeTrackedHealthDataType>(
    dataType: T,
    changesToken: string,
  ): Promise<HealthChangesResult<T>>;
  /**
   * Finds the days a list of changes touches, for example to re-read only their daily totals. Each
   * day's `startDate` and `endDate` can go straight into a {@linkcode readStatistics} query with
   * the same time zone.
   *
   * An update carries only the record's new dates. On iOS an edited record arrives as a deletion
   * and an upsert, so `hasUndatedChanges` covers the day it left. On Android nothing marks an
   * update that moved a record to another day, so re-read recent days from time to time as well.
   *
   * @param changes Changes from {@linkcode getChanges}, of one or several data types.
   *
   * @throws {@linkcode HealthError} `invalid-argument` for an unknown time zone or an invalid date.
   */
  getChangedDays(
    changes: ReadonlyArray<HealthRecordChange<ChangeTrackedHealthDataType>>,
    options?: HealthChangedDaysOptions,
  ): Promise<HealthChangedDays>;
  /**
   * Returns current permission states without opening system authorization UI.
   *
   * @throws {@linkcode HealthError} `invalid-argument`, or `unsupported` for a write permission on
   * a read-only data type.
   */
  getPermissionStatuses(
    permissions: Array<HealthPermission>,
  ): Promise<HealthPermissionStatusResult>;
  /**
   * Runs authorization and returns one observable post-request state per permission.
   *
   * @throws {@linkcode HealthError} `invalid-argument`, `unsupported` for a write permission on a
   * read-only data type, or `not-in-foreground` on Android if missing permissions require the
   * Health Connect permission prompt and the app has no foreground Activity.
   */
  requestAuthorization(permissions: Array<HealthPermission>): Promise<HealthAuthorizationResult>;
  /**
   * @throws {@linkcode HealthError} `invalid-argument`, `invalid-cursor`, `permission-required` or
   * `unavailable`. On iOS, `permission-required` only means authorization was never requested: a
   * declined read returns no samples.
   */
  readSteps(query: HealthDateRangeQuery): Promise<HealthSamplePage<StepSample>>;
  /**
   * @throws {@linkcode HealthError} `invalid-argument`, `invalid-cursor`, `permission-required` or
   * `unavailable`. On iOS, `permission-required` only means authorization was never requested: a
   * declined read returns no samples.
   */
  readDistance(query: HealthDateRangeQuery): Promise<HealthSamplePage<DistanceSample>>;
  /**
   * @throws {@linkcode HealthError} `invalid-argument`, `invalid-cursor`, `permission-required` or
   * `unavailable`. On iOS, `permission-required` only means authorization was never requested: a
   * declined read returns no samples.
   */
  readActiveEnergyBurned(
    query: HealthDateRangeQuery,
  ): Promise<HealthSamplePage<ActiveEnergyBurnedSample>>;
  /**
   * Reads paginated hydration intervals in milliliters.
   *
   * @throws {@linkcode HealthError} `invalid-argument`, `invalid-cursor`, `permission-required` or
   * `unavailable`. On iOS, `permission-required` only means authorization was never requested: a
   * declined read returns no samples.
   */
  readHydration(query: HealthDateRangeQuery): Promise<HealthSamplePage<HydrationSample>>;
  /**
   * Reads paginated floors-climbed intervals. iOS maps HealthKit flights climbed to `floors`.
   *
   * @throws {@linkcode HealthError} `invalid-argument`, `invalid-cursor`, `permission-required` or
   * `unavailable`. On iOS, `permission-required` only means authorization was never requested: a
   * declined read returns no samples.
   */
  readFloorsClimbed(query: HealthDateRangeQuery): Promise<HealthSamplePage<FloorsClimbedSample>>;
  /**
   * @throws {@linkcode HealthError} `invalid-argument`, `invalid-cursor`, `permission-required` or
   * `unavailable`. On iOS, `permission-required` only means authorization was never requested: a
   * declined read returns no samples.
   */
  readBodyMass(query: HealthDateRangeQuery): Promise<HealthSamplePage<BodyMassSample>>;
  /**
   * @throws {@linkcode HealthError} `invalid-argument`, `invalid-cursor`, `permission-required` or
   * `unavailable`. On iOS, `permission-required` only means authorization was never requested: a
   * declined read returns no samples.
   */
  readHeartRate(query: HealthDateRangeQuery): Promise<HealthSamplePage<HeartRateSample>>;
  /**
   * @throws {@linkcode HealthError} `invalid-argument`, `invalid-cursor`, `permission-required` or
   * `unavailable`. On iOS, `permission-required` only means authorization was never requested: a
   * declined read returns no samples.
   */
  readBloodPressure(query: HealthDateRangeQuery): Promise<HealthSamplePage<BloodPressureSample>>;
  /**
   * @throws {@linkcode HealthError} `invalid-argument`, `invalid-cursor`, `permission-required` or
   * `unavailable`. On iOS, `permission-required` only means authorization was never requested: a
   * declined read returns no samples.
   */
  readBloodGlucose(query: HealthDateRangeQuery): Promise<HealthSamplePage<BloodGlucoseSample>>;
  /**
   * @throws {@linkcode HealthError} `invalid-argument`, `invalid-cursor`, `permission-required` or
   * `unavailable`. On iOS, `permission-required` only means authorization was never requested: a
   * declined read returns no samples.
   */
  readBodyTemperature(
    query: HealthDateRangeQuery,
  ): Promise<HealthSamplePage<BodyTemperatureSample>>;
  /**
   * @throws {@linkcode HealthError} `invalid-argument`, `invalid-cursor`, `permission-required` or
   * `unavailable`. On iOS, `permission-required` only means authorization was never requested: a
   * declined read returns no samples.
   */
  readRespiratoryRate(
    query: HealthDateRangeQuery,
  ): Promise<HealthSamplePage<RespiratoryRateSample>>;
  /**
   * @throws {@linkcode HealthError} `invalid-argument`, `invalid-cursor`, `permission-required` or
   * `unavailable`. On iOS, `permission-required` only means authorization was never requested: a
   * declined read returns no samples.
   */
  readBodyFat(query: HealthDateRangeQuery): Promise<HealthSamplePage<BodyFatSample>>;
  /**
   * @throws {@linkcode HealthError} `invalid-argument`, `invalid-cursor`, `permission-required` or
   * `unavailable`. On iOS, `permission-required` only means authorization was never requested: a
   * declined read returns no samples.
   */
  readLeanBodyMass(query: HealthDateRangeQuery): Promise<HealthSamplePage<LeanBodyMassSample>>;
  /**
   * @throws {@linkcode HealthError} `invalid-argument`, `invalid-cursor`, `permission-required` or
   * `unavailable`. On iOS, `permission-required` only means authorization was never requested: a
   * declined read returns no samples.
   */
  readBasalBodyTemperature(
    query: HealthDateRangeQuery,
  ): Promise<HealthSamplePage<BasalBodyTemperatureSample>>;
  /**
   * @throws {@linkcode HealthError} `invalid-argument`, `permission-required` or `unavailable`. On
   * iOS, `permission-required` only means authorization was never requested.
   */
  readHeartRateStatistics(query: HealthTimeRangeQuery): Promise<HeartRateStatistics>;
  /**
   * @throws {@linkcode HealthError} `invalid-argument`, `invalid-cursor`, `permission-required` or
   * `unavailable`. On iOS, `permission-required` only means authorization was never requested: a
   * declined read returns no samples.
   */
  readRestingHeartRate(
    query: HealthDateRangeQuery,
  ): Promise<HealthSamplePage<RestingHeartRateSample>>;
  /**
   * @throws {@linkcode HealthError} `invalid-argument`, `invalid-cursor`, `permission-required` or
   * `unavailable`. On iOS, `permission-required` only means authorization was never requested: a
   * declined read returns no samples.
   */
  readHeartRateVariability(
    query: HealthDateRangeQuery,
  ): Promise<HealthSamplePage<HeartRateVariabilitySample>>;
  /**
   * @throws {@linkcode HealthError} `invalid-argument`, `invalid-cursor`, `permission-required` or
   * `unavailable`. On iOS, `permission-required` only means authorization was never requested: a
   * declined read returns no samples.
   */
  readOxygenSaturation(
    query: HealthDateRangeQuery,
  ): Promise<HealthSamplePage<OxygenSaturationSample>>;
  /**
   * @throws {@linkcode HealthError} `invalid-argument`, `invalid-cursor`, `permission-required` or
   * `unavailable`. On iOS, `permission-required` only means authorization was never requested: a
   * declined read returns no samples.
   */
  readHeight(query: HealthDateRangeQuery): Promise<HealthSamplePage<HeightSample>>;
  /**
   * @throws {@linkcode HealthError} `invalid-argument`, `invalid-cursor`, `permission-required` or
   * `unavailable`. On iOS, `permission-required` only means authorization was never requested: a
   * declined read returns no samples.
   */
  readVo2Max(query: HealthDateRangeQuery): Promise<HealthSamplePage<Vo2MaxSample>>;
  /**
   * Reads bucketed aggregates. Besides the raw-readable types, accepts the statistics-only
   * energy types: `basal-energy-burned` (iOS resting-energy sums; Android integrates stored
   * metabolic rates, estimating one from body metrics when none exist) and `total-energy-burned`
   * (Android stored totals; iOS composes active + basal and omits buckets without basal data),
   * plus the sum-only nutrition statistics types (`nutrition-energy-consumed`, `nutrition-protein`, …)
   * covered by the `nutrition` permission. Missing buckets mean "no data", never zero.
   *
   * @throws {@linkcode HealthError} `invalid-argument`, `unsupported` for a metric the data type
   * doesn't have, `permission-required` or `unavailable`. On iOS, `permission-required` only means
   * authorization was never requested.
   */
  readStatistics<
    T extends HealthStatisticsDataType,
    const Metrics extends ReadonlyArray<StatisticsMetricFor<T>>,
  >(
    dataType: T,
    query: HealthStatisticsQuery<Metrics>,
  ): Promise<Array<HealthStatisticsByDataType<T, Metrics>>>;
  /**
   * @throws {@linkcode HealthError} `invalid-argument`, `invalid-cursor`, `permission-required` or
   * `unavailable`. On iOS, `permission-required` only means authorization was never requested: a
   * declined read returns no samples.
   */
  readSleepSamples(query: HealthDateRangeQuery): Promise<HealthSamplePage<SleepSample>>;
  /**
   * @throws {@linkcode HealthError} `invalid-argument`, `invalid-cursor`, `permission-required` or
   * `unavailable`. On iOS, `permission-required` only means authorization was never requested: a
   * declined read returns no samples.
   */
  readWorkouts(query: HealthDateRangeQuery): Promise<HealthSamplePage<WorkoutSample>>;
  /**
   * Reads paginated nutrition entries. iOS reads food correlations only, so dietary
   * samples written by other apps outside a correlation are not returned.
   *
   * @throws {@linkcode HealthError} `invalid-argument`, `invalid-cursor`, `permission-required` or
   * `unavailable`. On iOS, `permission-required` only means authorization was never requested: a
   * declined read returns no samples.
   */
  readNutrition(query: HealthDateRangeQuery): Promise<HealthSamplePage<NutritionSample>>;
  /**
   * Reads paginated mindfulness sessions, such as meditation or breathing.
   *
   * @throws {@linkcode HealthError} `invalid-argument`, `invalid-cursor`, `permission-required`,
   * `unavailable`, or `unsupported` if this Android device can't store mindfulness sessions. On iOS,
   * `permission-required` only means authorization was never requested: a declined read returns no
   * samples.
   */
  readMindfulness(query: HealthDateRangeQuery): Promise<HealthSamplePage<MindfulnessSample>>;
  /**
   * Reads paginated cycling cadence readings.
   *
   * @throws {@linkcode HealthError} `invalid-argument`, `invalid-cursor`, `permission-required`,
   * `unavailable`, or `unsupported` before iOS 17. On iOS, `permission-required` only means
   * authorization was never requested: a declined read returns no samples.
   */
  readCyclingCadence(query: HealthDateRangeQuery): Promise<HealthSamplePage<CyclingCadenceSample>>;
  /**
   * @throws {@linkcode HealthError} `invalid-argument`, `invalid-cursor`, `permission-required` or
   * `unavailable`. On iOS, `permission-required` only means authorization was never requested: a
   * declined read returns no samples.
   */
  readWheelchairPushes(
    query: HealthDateRangeQuery,
  ): Promise<HealthSamplePage<WheelchairPushesSample>>;
  /**
   * Reads paginated menstrual flow. On Android, periods that an app logged only as a start and an end
   * are not returned.
   *
   * @throws {@linkcode HealthError} `invalid-argument`, `invalid-cursor`, `permission-required` or
   * `unavailable`. On iOS, `permission-required` only means authorization was never requested: a
   * declined read returns no samples.
   */
  readMenstrualFlow(query: HealthDateRangeQuery): Promise<HealthSamplePage<MenstrualFlowSample>>;
  /**
   * @throws {@linkcode HealthError} `invalid-argument`, `permission-required` or `unavailable`.
   */
  saveSteps(samples: Array<StepSampleInput>): Promise<HealthWriteResult>;
  /**
   * @throws {@linkcode HealthError} `invalid-argument`, `permission-required` or `unavailable`.
   */
  saveDistance(samples: Array<DistanceSampleInput>): Promise<DistanceWriteResult>;
  /**
   * @throws {@linkcode HealthError} `invalid-argument`, `permission-required` or `unavailable`.
   */
  saveActiveEnergyBurned(samples: Array<ActiveEnergyBurnedSampleInput>): Promise<HealthWriteResult>;
  /**
   * Saves hydration intervals in milliliters.
   *
   * @throws {@linkcode HealthError} `invalid-argument`, `permission-required` or `unavailable`.
   */
  saveHydration(samples: Array<HydrationSampleInput>): Promise<HealthWriteResult>;
  /**
   * Saves floors-climbed intervals. iOS stores `floors` as HealthKit flights climbed.
   *
   * @throws {@linkcode HealthError} `invalid-argument`, `permission-required` or `unavailable`.
   */
  saveFloorsClimbed(samples: Array<FloorsClimbedSampleInput>): Promise<HealthWriteResult>;
  /**
   * @throws {@linkcode HealthError} `invalid-argument`, `permission-required` or `unavailable`.
   */
  saveHeartRate(samples: Array<HeartRateSampleInput>): Promise<HealthWriteResult>;
  /**
   * @throws {@linkcode HealthError} `invalid-argument`, `permission-required` or `unavailable`.
   */
  saveBloodPressure(samples: Array<BloodPressureSampleInput>): Promise<HealthWriteResult>;
  /**
   * @throws {@linkcode HealthError} `invalid-argument`, `permission-required` or `unavailable`.
   */
  saveBloodGlucose(samples: Array<BloodGlucoseSampleInput>): Promise<HealthWriteResult>;
  /**
   * @throws {@linkcode HealthError} `invalid-argument`, `permission-required` or `unavailable`.
   */
  saveBodyTemperature(samples: Array<BodyTemperatureSampleInput>): Promise<HealthWriteResult>;
  /**
   * @throws {@linkcode HealthError} `invalid-argument`, `permission-required` or `unavailable`.
   */
  saveRespiratoryRate(samples: Array<RespiratoryRateSampleInput>): Promise<HealthWriteResult>;
  /**
   * @throws {@linkcode HealthError} `invalid-argument`, `permission-required` or `unavailable`.
   */
  saveBodyFat(samples: Array<BodyFatSampleInput>): Promise<HealthWriteResult>;
  /**
   * @throws {@linkcode HealthError} `invalid-argument`, `permission-required` or `unavailable`.
   */
  saveLeanBodyMass(samples: Array<LeanBodyMassSampleInput>): Promise<HealthWriteResult>;
  /**
   * @throws {@linkcode HealthError} `invalid-argument`, `permission-required` or `unavailable`.
   */
  saveBasalBodyTemperature(
    samples: Array<BasalBodyTemperatureSampleInput>,
  ): Promise<HealthWriteResult>;
  /**
   * @throws {@linkcode HealthError} `invalid-argument`, `permission-required` or `unavailable`.
   */
  saveBodyMass(samples: Array<BodyMassSampleInput>): Promise<HealthWriteResult>;
  /**
   * @throws {@linkcode HealthError} `invalid-argument`, `permission-required` or `unavailable`.
   */
  saveRestingHeartRate(samples: Array<RestingHeartRateSampleInput>): Promise<HealthWriteResult>;
  /**
   * @throws {@linkcode HealthError} `invalid-argument`, `permission-required` or `unavailable`.
   */
  saveOxygenSaturation(samples: Array<OxygenSaturationSampleInput>): Promise<HealthWriteResult>;
  /**
   * @throws {@linkcode HealthError} `invalid-argument`, `permission-required` or `unavailable`.
   */
  saveHeight(samples: Array<HeightSampleInput>): Promise<HealthWriteResult>;
  /**
   * @throws {@linkcode HealthError} `invalid-argument`, `permission-required` or `unavailable`, or
   * `unsupported` on iOS versions before 26 for the `prediction-step-test` test type.
   */
  saveVo2Max(samples: Array<Vo2MaxSampleInput>): Promise<HealthWriteResult>;
  /**
   * @throws {@linkcode HealthError} `invalid-argument`, `permission-required` or `unavailable`.
   */
  saveSleepSessions(sessions: Array<SleepSessionInput>): Promise<HealthWriteResult>;
  /**
   * Saves one workout, with its distance and active energy if given, and returns exactly one stored
   * recording method. If a permission for one of them is missing, nothing is saved.
   *
   * @throws {@linkcode HealthError} `invalid-argument`, `permission-required`, `unavailable`, or
   * `unsupported` on iOS for the distance of an activity that can't have one.
   */
  saveWorkout(workout: WorkoutSampleInput): Promise<HealthWriteResult>;
  /**
   * Saves nutrition entries. Each entry must carry at least one nutrient value.
   *
   * On iOS, the user allows each nutrient separately. A save needs only the nutrients in its entries,
   * and rejects with `permission-required` if one of them is turned off. The message names it.
   *
   * @throws {@linkcode HealthError} `invalid-argument`, `permission-required` or `unavailable`.
   */
  saveNutrition(samples: Array<NutritionSampleInput>): Promise<HealthWriteResult>;
  /**
   * Saves mindfulness sessions. iOS stores only the time, so it ignores
   * {@linkcode MindfulnessSampleInput.metadata}.
   *
   * @throws {@linkcode HealthError} `invalid-argument`, `permission-required`, `unavailable`, or
   * `unsupported` if this Android device can't store mindfulness sessions.
   */
  saveMindfulness(samples: Array<MindfulnessSampleInput>): Promise<HealthWriteResult>;
  /**
   * @throws {@linkcode HealthError} `invalid-argument`, `permission-required`, `unavailable`, or
   * `unsupported` before iOS 17.
   */
  saveCyclingCadence(samples: Array<CyclingCadenceSampleInput>): Promise<HealthWriteResult>;
  /**
   * @throws {@linkcode HealthError} `invalid-argument`, `permission-required` or `unavailable`.
   */
  saveWheelchairPushes(samples: Array<WheelchairPushesSampleInput>): Promise<HealthWriteResult>;
  /**
   * Saves menstrual flow. Android can't store {@linkcode MenstrualFlowSampleInput.metadata}, so it
   * ignores it.
   *
   * @throws {@linkcode HealthError} `invalid-argument`, `permission-required` or `unavailable`.
   */
  saveMenstrualFlow(samples: Array<MenstrualFlowSampleInput>): Promise<HealthWriteResult>;
  /**
   * Deletes independently deletable records by physical identity.
   *
   * @throws {@linkcode HealthError} `invalid-argument`, `unsupported`, `permission-required` or
   * `unavailable`, or `not-found` on iOS if no record matched. Android can't tell, so it completes
   * with an `unverifiable` count.
   */
  deleteRecordsByIds(
    dataType: WritableHealthDataType,
    records: Array<HealthRecordIdentity>,
  ): Promise<HealthIdentityDeleteResult>;
  /**
   * Deletes the records this app saved with the given `sync.id` values, whichever version is stored.
   *
   * An ID that matches nothing is skipped, so repeating a delete is safe. The count is known on iOS
   * and `unverifiable` on Android.
   *
   * @throws {@linkcode HealthError} `invalid-argument`, `unsupported`, `permission-required` or
   * `unavailable`.
   */
  deleteRecordsBySyncIds(
    dataType: WritableHealthDataType,
    syncIds: Array<string>,
  ): Promise<HealthIdentityDeleteResult>;
  /**
   * Deletes the app's own records that overlap a time range.
   *
   * @throws {@linkcode HealthError} `invalid-argument`, `unsupported`, `permission-required` or
   * `unavailable`. A range without matching records is not an error.
   */
  deleteRecordsByTimeRange(
    dataType: WritableHealthDataType,
    query: HealthTimeRangeQuery,
  ): Promise<HealthTimeRangeDeleteResult>;
}

export const NitroHealth: NitroHealth = withHealthErrors<NitroHealth>({
  get ownOrigin() {
    return makeHealthDataOrigin(NitroHealthNative.ownOrigin);
  },
  getAvailability() {
    return makeHealthAvailability(NitroHealthNative.getAvailability());
  },
  async performAvailabilityRecovery(recovery) {
    if (recovery.kind !== "install-or-update-provider") {
      throw new HealthError("invalid-argument", "Unsupported health availability recovery action");
    }

    return makeAvailabilityRecoveryResult(await NitroHealthNative.performAvailabilityRecovery());
  },
  async getCapabilities() {
    const availability = makeHealthAvailability(NitroHealthNative.getAvailability());

    if (availability.status === "unavailable") {
      return { status: "unavailable", availability };
    }

    return {
      status: "available",
      ...makeHealthCapabilities(await NitroHealthNative.getCapabilities()),
    };
  },
  async requestAdditionalAccess(access) {
    if (access !== "background-read" && access !== "history-read") {
      throw new HealthError("invalid-argument", "access must be background-read or history-read");
    }

    const availability = makeHealthAvailability(NitroHealthNative.getAvailability());

    if (availability.status === "unavailable") {
      return { access, status: "unavailable", availability };
    }

    return makeAdditionalAccessResult(
      access,
      await NitroHealthNative.requestAdditionalAccess(access),
    );
  },
  async managePermissions() {
    return makePermissionManagementResult(await NitroHealthNative.managePermissions());
  },
  async revokeAllPermissions() {
    return makePermissionRevocationResult(await NitroHealthNative.revokeAllPermissions());
  },
  async configureBackgroundChanges(configuration) {
    if (configuration.dataTypes.length === 0) {
      throw new HealthError(
        "invalid-argument",
        "At least one background change data type is required",
      );
    }

    return makeBackgroundChangesResult(
      await NitroHealthNative.configureBackgroundChanges(
        makeNativeDataTypes(configuration.dataTypes, "configuration.dataTypes"),
        configuration.frequency,
      ),
    );
  },
  async disableBackgroundChanges(dataTypes) {
    if (dataTypes !== "all" && (!Array.isArray(dataTypes) || dataTypes.length === 0)) {
      throw new HealthError(
        "invalid-argument",
        'dataTypes must be "all" or a list with at least one health data type',
      );
    }

    return makeBackgroundChangesResult(
      await NitroHealthNative.disableBackgroundChanges(
        dataTypes === "all" ? undefined : makeNativeDataTypes(dataTypes, "dataTypes"),
      ),
    );
  },
  subscribeToBackgroundChanges(listener) {
    if (typeof listener !== "function") {
      throw new HealthError(
        "invalid-argument",
        "A background change listener function is required",
      );
    }

    const availability = makeHealthAvailability(NitroHealthNative.getAvailability());

    if (availability.status === "unavailable") {
      return { mode: "unavailable", availability };
    }

    if (NitroHealthNative.getBackgroundChangesMode() === "polling") {
      return { mode: "polling", scheduling: "app-owned" };
    }

    if (changeNotificationListeners.size === 0) {
      if (!NitroHealthNative.setOnBackgroundChangeListener(notifyChangeNotificationListeners)) {
        throw new HealthError("internal", "Native observer listener registration is unavailable");
      }
    }

    const listenerId = nextChangeNotificationListenerId;
    nextChangeNotificationListenerId += 1;
    changeNotificationListeners.set(listenerId, listener);
    let isRemoved = false;

    return {
      mode: "observer",
      subscription: {
        remove() {
          if (isRemoved) {
            return;
          }
          isRemoved = true;
          changeNotificationListeners.delete(listenerId);

          if (changeNotificationListeners.size === 0 && !isDispatchingChangeNotification) {
            NitroHealthNative.setOnBackgroundChangeListener(undefined);
          }
        },
      },
    };
  },
  async createChangesToken(dataType) {
    assertChangeTrackedHealthDataType(dataType);

    return NitroHealthNative.createChangesToken(toNativeName(dataType));
  },
  async getChanges(dataType, changesToken) {
    assertChangeTrackedHealthDataType(dataType);
    assertChangesToken(changesToken);

    return makeHealthChangesResult(
      dataType,
      await NitroHealthNative.getChanges(toNativeName(dataType), changesToken),
    );
  },
  async getChangedDays(changes, options) {
    assertChangedDaysTimeZone(options);

    return makeHealthChangedDays(
      await NitroHealthNative.getDays(makeChangedRanges(changes), options?.timeZone),
      hasUndatedChange(changes),
    );
  },
  async getPermissionStatuses(permissions) {
    assertPermissions(permissions);

    return makeHealthPermissionStatusResult(
      await NitroHealthNative.getPermissionStatuses(permissions.map(makeNativeHealthPermission)),
      permissions,
    );
  },
  async requestAuthorization(permissions) {
    assertPermissions(permissions);

    return makeHealthAuthorizationResult(
      await NitroHealthNative.requestAuthorization(permissions.map(makeNativeHealthPermission)),
      permissions,
    );
  },
  async readSteps(query) {
    return makeSamplePage(
      await NitroHealthNative.readSteps(makeNativeSampleQuery(query)),
      makeStepSample,
    );
  },
  async readDistance(query) {
    return makeSamplePage(
      await NitroHealthNative.readDistance(makeNativeSampleQuery(query)),
      makeDistanceSample,
    );
  },
  async readActiveEnergyBurned(query) {
    return makeSamplePage(
      await NitroHealthNative.readActiveEnergyBurned(makeNativeSampleQuery(query)),
      makeActiveEnergyBurnedSample,
    );
  },
  async readHydration(query) {
    return makeSamplePage(
      await NitroHealthNative.readHydration(makeNativeSampleQuery(query)),
      makeHydrationSample,
    );
  },
  async readFloorsClimbed(query) {
    return makeSamplePage(
      await NitroHealthNative.readFloorsClimbed(makeNativeSampleQuery(query)),
      makeFloorsClimbedSample,
    );
  },
  async readBodyMass(query) {
    return makeSamplePage(
      await NitroHealthNative.readBodyMass(makeNativeSampleQuery(query)),
      makeBodyMassSample,
    );
  },
  async readHeartRate(query) {
    return makeSamplePage(
      await NitroHealthNative.readHeartRate(makeNativeSampleQuery(query)),
      makeHeartRateSample,
    );
  },
  async readBloodPressure(query) {
    return makeSamplePage(
      await NitroHealthNative.readBloodPressure(makeNativeSampleQuery(query)),
      makeBloodPressureSample,
    );
  },
  async readBloodGlucose(query) {
    return makeSamplePage(
      await NitroHealthNative.readBloodGlucose(makeNativeSampleQuery(query)),
      makeBloodGlucoseSample,
    );
  },
  async readBodyTemperature(query) {
    return makeSamplePage(
      await NitroHealthNative.readBodyTemperature(makeNativeSampleQuery(query)),
      makeBodyTemperatureSample,
    );
  },
  async readRespiratoryRate(query) {
    return makeSamplePage(
      await NitroHealthNative.readRespiratoryRate(makeNativeSampleQuery(query)),
      makeRespiratoryRateSample,
    );
  },
  async readBodyFat(query) {
    return makeSamplePage(
      await NitroHealthNative.readBodyFat(makeNativeSampleQuery(query)),
      makeBodyFatSample,
    );
  },
  async readLeanBodyMass(query) {
    return makeSamplePage(
      await NitroHealthNative.readLeanBodyMass(makeNativeSampleQuery(query)),
      makeLeanBodyMassSample,
    );
  },
  async readBasalBodyTemperature(query) {
    return makeSamplePage(
      await NitroHealthNative.readBasalBodyTemperature(makeNativeSampleQuery(query)),
      makeBasalBodyTemperatureSample,
    );
  },
  async readHeartRateStatistics(query) {
    return makeHeartRateStatistics(
      await NitroHealthNative.readHeartRateStatistics(makeNativeTimeRangeQuery(query)),
    );
  },
  async readRestingHeartRate(query) {
    return makeSamplePage(
      await NitroHealthNative.readRestingHeartRate(makeNativeSampleQuery(query)),
      makeRestingHeartRateSample,
    );
  },
  async readHeartRateVariability(query) {
    return makeSamplePage(
      await NitroHealthNative.readHeartRateVariability(makeNativeSampleQuery(query)),
      makeHeartRateVariabilitySample,
    );
  },
  async readOxygenSaturation(query) {
    return makeSamplePage(
      await NitroHealthNative.readOxygenSaturation(makeNativeSampleQuery(query)),
      makeOxygenSaturationSample,
    );
  },
  async readHeight(query) {
    return makeSamplePage(
      await NitroHealthNative.readHeight(makeNativeSampleQuery(query)),
      makeHeightSample,
    );
  },
  async readVo2Max(query) {
    return makeSamplePage(
      await NitroHealthNative.readVo2Max(makeNativeSampleQuery(query)),
      makeVo2MaxSample,
    );
  },
  async readStatistics(dataType, query) {
    const statistics = await NitroHealthNative.readStatistics(
      toNativeName(dataType),
      makeNativeStatisticsQuery(dataType, query),
    );

    return statistics.map((bucket) => makeHealthStatistics(dataType, query.metrics, bucket));
  },
  async readSleepSamples(query) {
    return makeSamplePage(
      await NitroHealthNative.readSleepSamples(makeNativeSampleQuery(query)),
      makeSleepSample,
    );
  },
  async readWorkouts(query) {
    return makeSamplePage(
      await NitroHealthNative.readWorkouts(makeNativeSampleQuery(query)),
      makeWorkoutSample,
    );
  },
  async readNutrition(query) {
    return makeSamplePage(
      await NitroHealthNative.readNutrition(makeNativeSampleQuery(query)),
      makeNutritionSample,
    );
  },
  async readMindfulness(query) {
    return makeSamplePage(
      await NitroHealthNative.readMindfulness(makeNativeSampleQuery(query)),
      makeMindfulnessSample,
    );
  },
  async readCyclingCadence(query) {
    return makeSamplePage(
      await NitroHealthNative.readCyclingCadence(makeNativeSampleQuery(query)),
      makeCyclingCadenceSample,
    );
  },
  async readWheelchairPushes(query) {
    return makeSamplePage(
      await NitroHealthNative.readWheelchairPushes(makeNativeSampleQuery(query)),
      makeWheelchairPushesSample,
    );
  },
  async readMenstrualFlow(query) {
    return makeSamplePage(
      await NitroHealthNative.readMenstrualFlow(makeNativeSampleQuery(query)),
      makeMenstrualFlowSample,
    );
  },
  async saveSteps(samples) {
    assertNonEmptySamples(samples);
    const nativeSamples = samples.map(makeNativeStepSampleInput);
    assertUniqueSampleSyncIds(samples);

    return makeHealthWriteResult(await NitroHealthNative.saveSteps(nativeSamples), samples.length);
  },
  async saveDistance(samples) {
    assertNonEmptySamples(samples);
    const nativeSamples = samples.map(makeNativeDistanceSampleInput);
    assertUniqueSampleSyncIds(samples);

    return makeDistanceWriteResult(
      await NitroHealthNative.saveDistance(nativeSamples),
      samples.length,
    );
  },
  async saveActiveEnergyBurned(samples) {
    assertNonEmptySamples(samples);
    const nativeSamples = samples.map(makeNativeActiveEnergyBurnedSampleInput);
    assertUniqueSampleSyncIds(samples);

    return makeHealthWriteResult(
      await NitroHealthNative.saveActiveEnergyBurned(nativeSamples),
      samples.length,
    );
  },
  async saveHydration(samples) {
    assertNonEmptySamples(samples);
    const nativeSamples = samples.map(makeNativeHydrationSampleInput);
    assertUniqueSampleSyncIds(samples);

    return makeHealthWriteResult(
      await NitroHealthNative.saveHydration(nativeSamples),
      samples.length,
    );
  },
  async saveFloorsClimbed(samples) {
    assertNonEmptySamples(samples);
    const nativeSamples = samples.map(makeNativeFloorsClimbedSampleInput);
    assertUniqueSampleSyncIds(samples);

    return makeHealthWriteResult(
      await NitroHealthNative.saveFloorsClimbed(nativeSamples),
      samples.length,
    );
  },
  async saveHeartRate(samples) {
    assertNonEmptySamples(samples);
    const nativeSamples = samples.map(makeNativeHeartRateSampleInput);
    assertUniqueSampleSyncIds(samples);

    return makeHealthWriteResult(
      await NitroHealthNative.saveHeartRate(nativeSamples),
      samples.length,
    );
  },
  async saveBloodPressure(samples) {
    assertNonEmptySamples(samples);
    const nativeSamples = samples.map(makeNativeBloodPressureSampleInput);
    assertUniqueSampleSyncIds(samples);

    return makeHealthWriteResult(
      await NitroHealthNative.saveBloodPressure(nativeSamples),
      samples.length,
    );
  },
  async saveBloodGlucose(samples) {
    assertNonEmptySamples(samples);
    const nativeSamples = samples.map(makeNativeBloodGlucoseSampleInput);
    assertUniqueSampleSyncIds(samples);

    return makeHealthWriteResult(
      await NitroHealthNative.saveBloodGlucose(nativeSamples),
      samples.length,
    );
  },
  async saveBodyTemperature(samples) {
    assertNonEmptySamples(samples);
    const nativeSamples = samples.map(makeNativeBodyTemperatureSampleInput);
    assertUniqueSampleSyncIds(samples);

    return makeHealthWriteResult(
      await NitroHealthNative.saveBodyTemperature(nativeSamples),
      samples.length,
    );
  },
  async saveRespiratoryRate(samples) {
    assertNonEmptySamples(samples);
    const nativeSamples = samples.map(makeNativeRespiratoryRateSampleInput);
    assertUniqueSampleSyncIds(samples);

    return makeHealthWriteResult(
      await NitroHealthNative.saveRespiratoryRate(nativeSamples),
      samples.length,
    );
  },
  async saveBodyFat(samples) {
    assertNonEmptySamples(samples);
    const nativeSamples = samples.map(makeNativeBodyFatSampleInput);
    assertUniqueSampleSyncIds(samples);

    return makeHealthWriteResult(
      await NitroHealthNative.saveBodyFat(nativeSamples),
      samples.length,
    );
  },
  async saveLeanBodyMass(samples) {
    assertNonEmptySamples(samples);
    const nativeSamples = samples.map(makeNativeLeanBodyMassSampleInput);
    assertUniqueSampleSyncIds(samples);

    return makeHealthWriteResult(
      await NitroHealthNative.saveLeanBodyMass(nativeSamples),
      samples.length,
    );
  },
  async saveBasalBodyTemperature(samples) {
    assertNonEmptySamples(samples);
    const nativeSamples = samples.map(makeNativeBasalBodyTemperatureSampleInput);
    assertUniqueSampleSyncIds(samples);

    return makeHealthWriteResult(
      await NitroHealthNative.saveBasalBodyTemperature(nativeSamples),
      samples.length,
    );
  },
  async saveBodyMass(samples) {
    assertNonEmptySamples(samples);
    const nativeSamples = samples.map(makeNativeBodyMassSampleInput);
    assertUniqueSampleSyncIds(samples);

    return makeHealthWriteResult(
      await NitroHealthNative.saveBodyMass(nativeSamples),
      samples.length,
    );
  },
  async saveRestingHeartRate(samples) {
    assertNonEmptySamples(samples);
    const nativeSamples = samples.map(makeNativeRestingHeartRateSampleInput);
    assertUniqueSampleSyncIds(samples);

    return makeHealthWriteResult(
      await NitroHealthNative.saveRestingHeartRate(nativeSamples),
      samples.length,
    );
  },
  async saveOxygenSaturation(samples) {
    assertNonEmptySamples(samples);
    const nativeSamples = samples.map(makeNativeOxygenSaturationSampleInput);
    assertUniqueSampleSyncIds(samples);

    return makeHealthWriteResult(
      await NitroHealthNative.saveOxygenSaturation(nativeSamples),
      samples.length,
    );
  },
  async saveHeight(samples) {
    assertNonEmptySamples(samples);
    const nativeSamples = samples.map(makeNativeHeightSampleInput);
    assertUniqueSampleSyncIds(samples);

    return makeHealthWriteResult(await NitroHealthNative.saveHeight(nativeSamples), samples.length);
  },
  async saveVo2Max(samples) {
    assertNonEmptySamples(samples);
    const nativeSamples = samples.map(makeNativeVo2MaxSampleInput);
    assertUniqueSampleSyncIds(samples);

    return makeHealthWriteResult(await NitroHealthNative.saveVo2Max(nativeSamples), samples.length);
  },
  async saveSleepSessions(sessions) {
    assertNonEmptySessions(sessions);
    assertUniqueSampleSyncIds(sessions);

    return makeHealthWriteResult(
      await NitroHealthNative.saveSleepSessions(sessions.map(makeNativeSleepSessionInput)),
      sessions.length,
    );
  },
  async saveWorkout(workout) {
    return makeHealthWriteResult(
      await NitroHealthNative.saveWorkout(makeNativeWorkoutSampleInput(workout)),
      1,
    );
  },
  async saveNutrition(samples) {
    assertNonEmptySamples(samples);
    const nativeSamples = samples.map(makeNativeNutritionSampleInput);
    assertUniqueSampleSyncIds(samples);

    return makeHealthWriteResult(
      await NitroHealthNative.saveNutrition(nativeSamples),
      samples.length,
    );
  },
  async saveMindfulness(samples) {
    assertNonEmptySamples(samples);
    const nativeSamples = samples.map(makeNativeMindfulnessSampleInput);
    assertUniqueSampleSyncIds(samples);

    return makeHealthWriteResult(
      await NitroHealthNative.saveMindfulness(nativeSamples),
      samples.length,
    );
  },
  async saveCyclingCadence(samples) {
    assertNonEmptySamples(samples);
    const nativeSamples = samples.map(makeNativeCyclingCadenceSampleInput);
    assertUniqueSampleSyncIds(samples);

    return makeHealthWriteResult(
      await NitroHealthNative.saveCyclingCadence(nativeSamples),
      samples.length,
    );
  },
  async saveWheelchairPushes(samples) {
    assertNonEmptySamples(samples);
    const nativeSamples = samples.map(makeNativeWheelchairPushesSampleInput);
    assertUniqueSampleSyncIds(samples);

    return makeHealthWriteResult(
      await NitroHealthNative.saveWheelchairPushes(nativeSamples),
      samples.length,
    );
  },
  async saveMenstrualFlow(samples) {
    assertNonEmptySamples(samples);
    const nativeSamples = samples.map(makeNativeMenstrualFlowSampleInput);
    assertUniqueSampleSyncIds(samples);

    return makeHealthWriteResult(
      await NitroHealthNative.saveMenstrualFlow(nativeSamples),
      samples.length,
    );
  },
  async deleteRecordsByIds(dataType, records) {
    assertWritableHealthDataType(dataType);
    assertRecordIdentities(records);

    return makeIdentityDeleteResult(
      await NitroHealthNative.deleteRecordsByIds(
        toNativeName(dataType),
        records.map((record) => record.id),
      ),
      records.length,
    );
  },
  async deleteRecordsBySyncIds(dataType, syncIds) {
    assertWritableHealthDataType(dataType);
    assertSyncIds(syncIds);

    return makeSyncIdDeleteResult(
      await NitroHealthNative.deleteRecordsBySyncIds(toNativeName(dataType), syncIds),
      syncIds.length,
    );
  },
  async deleteRecordsByTimeRange(dataType, query) {
    assertWritableHealthDataType(dataType);

    return makeTimeRangeDeleteResult(
      await NitroHealthNative.deleteRecordsByTimeRange(
        toNativeName(dataType),
        makeNativeTimeRangeQuery(query),
      ),
    );
  },
});
