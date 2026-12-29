import type { HybridObject } from "react-native-nitro-modules";

import type { BackgroundDeliveryFrequency } from "../BackgroundDeliveryFrequency";
import type { NativeActiveEnergyBurnedSampleInput } from "../NativeActiveEnergyBurnedSampleInput";
import type { NativeActiveEnergyBurnedSamplePage } from "../NativeActiveEnergyBurnedSamplePage";
import type { NativeActivitySummary } from "../NativeActivitySummary";
import type { NativeBackgroundChangesResult } from "../NativeBackgroundChangesResult";
import type { NativeBasalBodyTemperatureSampleInput } from "../NativeBasalBodyTemperatureSampleInput";
import type { NativeBasalBodyTemperatureSamplePage } from "../NativeBasalBodyTemperatureSamplePage";
import type { NativeBloodGlucoseSampleInput } from "../NativeBloodGlucoseSampleInput";
import type { NativeBloodGlucoseSamplePage } from "../NativeBloodGlucoseSamplePage";
import type { NativeBloodPressureSampleInput } from "../NativeBloodPressureSampleInput";
import type { NativeBloodPressureSamplePage } from "../NativeBloodPressureSamplePage";
import type { NativeBodyFatSampleInput } from "../NativeBodyFatSampleInput";
import type { NativeBodyFatSamplePage } from "../NativeBodyFatSamplePage";
import type { NativeBodyMassSampleInput } from "../NativeBodyMassSampleInput";
import type { NativeBodyMassSamplePage } from "../NativeBodyMassSamplePage";
import type { NativeBodyTemperatureSampleInput } from "../NativeBodyTemperatureSampleInput";
import type { NativeBodyTemperatureSamplePage } from "../NativeBodyTemperatureSamplePage";
import type { NativeCyclingCadenceSampleInput } from "../NativeCyclingCadenceSampleInput";
import type { NativeCyclingCadenceSamplePage } from "../NativeCyclingCadenceSamplePage";
import type { NativeDistanceSampleInput } from "../NativeDistanceSampleInput";
import type { NativeDistanceSamplePage } from "../NativeDistanceSamplePage";
import type { NativeDistanceWriteResult } from "../NativeDistanceWriteResult";
import type { NativeFloorsClimbedSampleInput } from "../NativeFloorsClimbedSampleInput";
import type { NativeFloorsClimbedSamplePage } from "../NativeFloorsClimbedSamplePage";
import type { NativeHealthAuthorizationResult } from "../NativeHealthAuthorizationResult";
import type {
  NativeHealthAvailability,
  NativeHealthAvailabilityRecoveryResult,
} from "../NativeHealthAvailability";
import type {
  NativeHealthAdditionalAccessStatus,
  NativeBackgroundChangesMode,
  NativeHealthCapabilities,
} from "../NativeHealthCapabilities";
import type { NativeHealthChangedRange } from "../NativeHealthChangedRange";
import type { NativeHealthChangesResult } from "../NativeHealthChangesResult";
import type { NativeHealthDataOrigin } from "../NativeHealthDataOrigin";
import type { NativeHealthDateRangeQuery } from "../NativeHealthDateRangeQuery";
import type { NativeHealthDaysResult } from "../NativeHealthDaysResult";
import type { NativeHealthDeleteResult } from "../NativeHealthDeleteResult";
import type { NativeHealthPermission } from "../NativeHealthPermission";
import type { NativeHealthPermissionStatusResult } from "../NativeHealthPermissionStatusResult";
import type { NativeHealthStatistics } from "../NativeHealthStatistics";
import type { NativeHealthStatisticsQuery } from "../NativeHealthStatisticsQuery";
import type { NativeHealthTimeRangeQuery } from "../NativeHealthTimeRangeQuery";
import type { NativeHealthWriteResult } from "../NativeHealthWriteResult";
import type { NativeHeartRateSampleInput } from "../NativeHeartRateSampleInput";
import type { NativeHeartRateSamplePage } from "../NativeHeartRateSamplePage";
import type { NativeHeartRateStatistics } from "../NativeHeartRateStatistics";
import type { NativeHeartRateVariabilitySamplePage } from "../NativeHeartRateVariabilitySamplePage";
import type { NativeHeightSampleInput } from "../NativeHeightSampleInput";
import type { NativeHeightSamplePage } from "../NativeHeightSamplePage";
import type { NativeHydrationSampleInput } from "../NativeHydrationSampleInput";
import type { NativeHydrationSamplePage } from "../NativeHydrationSamplePage";
import type { NativeLeanBodyMassSampleInput } from "../NativeLeanBodyMassSampleInput";
import type { NativeLeanBodyMassSamplePage } from "../NativeLeanBodyMassSamplePage";
import type { NativeMenstrualFlowSampleInput } from "../NativeMenstrualFlowSampleInput";
import type { NativeMenstrualFlowSamplePage } from "../NativeMenstrualFlowSamplePage";
import type { NativeMindfulnessSampleInput } from "../NativeMindfulnessSampleInput";
import type { NativeMindfulnessSamplePage } from "../NativeMindfulnessSamplePage";
import type { NativeNutritionSampleInput } from "../NativeNutritionSampleInput";
import type { NativeNutritionSamplePage } from "../NativeNutritionSamplePage";
import type { NativeOxygenSaturationSampleInput } from "../NativeOxygenSaturationSampleInput";
import type { NativeOxygenSaturationSamplePage } from "../NativeOxygenSaturationSamplePage";
import type { NativePermissionWorkflowResult } from "../NativePermissionWorkflowResult";
import type { NativeRespiratoryRateSampleInput } from "../NativeRespiratoryRateSampleInput";
import type { NativeRespiratoryRateSamplePage } from "../NativeRespiratoryRateSamplePage";
import type { NativeRestingHeartRateSampleInput } from "../NativeRestingHeartRateSampleInput";
import type { NativeRestingHeartRateSamplePage } from "../NativeRestingHeartRateSamplePage";
import type { NativeSleepSamplePage } from "../NativeSleepSamplePage";
import type { NativeSleepSessionInput } from "../NativeSleepSessionInput";
import type { NativeStepSampleInput } from "../NativeStepSampleInput";
import type { NativeStepSamplePage } from "../NativeStepSamplePage";
import type { NativeVo2MaxSampleInput } from "../NativeVo2MaxSampleInput";
import type { NativeVo2MaxSamplePage } from "../NativeVo2MaxSamplePage";
import type { NativeWheelchairPushesSampleInput } from "../NativeWheelchairPushesSampleInput";
import type { NativeWheelchairPushesSamplePage } from "../NativeWheelchairPushesSamplePage";
import type { NativeWorkoutSampleInput } from "../NativeWorkoutSampleInput";
import type { NativeWorkoutSamplePage } from "../NativeWorkoutSamplePage";

export interface NitroHealth extends HybridObject<{ ios: "swift"; android: "kotlin" }> {
  readonly ownOrigin: NativeHealthDataOrigin;
  getAvailability(): NativeHealthAvailability;
  performAvailabilityRecovery(): Promise<NativeHealthAvailabilityRecoveryResult>;
  getCapabilities(): Promise<NativeHealthCapabilities>;
  requestAdditionalAccess(access: string): Promise<NativeHealthAdditionalAccessStatus>;
  managePermissions(): Promise<NativePermissionWorkflowResult>;
  revokeAllPermissions(): Promise<NativePermissionWorkflowResult>;
  getBackgroundChangesMode(): NativeBackgroundChangesMode;
  configureBackgroundChanges(
    dataTypes: Array<string>,
    frequency: BackgroundDeliveryFrequency,
  ): Promise<NativeBackgroundChangesResult>;
  disableBackgroundChanges(dataTypes?: Array<string>): Promise<NativeBackgroundChangesResult>;
  setOnBackgroundChangeListener(
    listener: ((dataTypes: Array<string>, deliveryId: string) => void) | undefined,
  ): boolean;
  acknowledgeBackgroundChange(deliveryId: string): boolean;
  createChangesToken(dataType: string): Promise<string>;
  getChanges(dataType: string, changesToken: string): Promise<NativeHealthChangesResult>;
  getDays(
    ranges: Array<NativeHealthChangedRange>,
    timeZone?: string,
  ): Promise<NativeHealthDaysResult>;
  readSteps(query: NativeHealthDateRangeQuery): Promise<NativeStepSamplePage>;
  readDistance(query: NativeHealthDateRangeQuery): Promise<NativeDistanceSamplePage>;
  readActiveEnergyBurned(
    query: NativeHealthDateRangeQuery,
  ): Promise<NativeActiveEnergyBurnedSamplePage>;
  readHydration(query: NativeHealthDateRangeQuery): Promise<NativeHydrationSamplePage>;
  readFloorsClimbed(query: NativeHealthDateRangeQuery): Promise<NativeFloorsClimbedSamplePage>;
  readBodyMass(query: NativeHealthDateRangeQuery): Promise<NativeBodyMassSamplePage>;
  readHeartRate(query: NativeHealthDateRangeQuery): Promise<NativeHeartRateSamplePage>;
  readBloodPressure(query: NativeHealthDateRangeQuery): Promise<NativeBloodPressureSamplePage>;
  readBloodGlucose(query: NativeHealthDateRangeQuery): Promise<NativeBloodGlucoseSamplePage>;
  readBodyTemperature(query: NativeHealthDateRangeQuery): Promise<NativeBodyTemperatureSamplePage>;
  readRespiratoryRate(query: NativeHealthDateRangeQuery): Promise<NativeRespiratoryRateSamplePage>;
  readBodyFat(query: NativeHealthDateRangeQuery): Promise<NativeBodyFatSamplePage>;
  readLeanBodyMass(query: NativeHealthDateRangeQuery): Promise<NativeLeanBodyMassSamplePage>;
  readBasalBodyTemperature(
    query: NativeHealthDateRangeQuery,
  ): Promise<NativeBasalBodyTemperatureSamplePage>;
  readHeartRateStatistics(query: NativeHealthTimeRangeQuery): Promise<NativeHeartRateStatistics>;
  readRestingHeartRate(
    query: NativeHealthDateRangeQuery,
  ): Promise<NativeRestingHeartRateSamplePage>;
  readHeartRateVariability(
    query: NativeHealthDateRangeQuery,
  ): Promise<NativeHeartRateVariabilitySamplePage>;
  readOxygenSaturation(
    query: NativeHealthDateRangeQuery,
  ): Promise<NativeOxygenSaturationSamplePage>;
  readHeight(query: NativeHealthDateRangeQuery): Promise<NativeHeightSamplePage>;
  readVo2Max(query: NativeHealthDateRangeQuery): Promise<NativeVo2MaxSamplePage>;
  readStatistics(
    dataType: string,
    query: NativeHealthStatisticsQuery,
  ): Promise<Array<NativeHealthStatistics>>;
  readSleepSamples(query: NativeHealthDateRangeQuery): Promise<NativeSleepSamplePage>;
  readWorkouts(query: NativeHealthDateRangeQuery): Promise<NativeWorkoutSamplePage>;
  readNutrition(query: NativeHealthDateRangeQuery): Promise<NativeNutritionSamplePage>;
  readMindfulness(query: NativeHealthDateRangeQuery): Promise<NativeMindfulnessSamplePage>;
  readCyclingCadence(query: NativeHealthDateRangeQuery): Promise<NativeCyclingCadenceSamplePage>;
  readWheelchairPushes(
    query: NativeHealthDateRangeQuery,
  ): Promise<NativeWheelchairPushesSamplePage>;
  readMenstrualFlow(query: NativeHealthDateRangeQuery): Promise<NativeMenstrualFlowSamplePage>;
  readActivitySummaries(query: NativeHealthTimeRangeQuery): Promise<Array<NativeActivitySummary>>;
  saveSteps(samples: Array<NativeStepSampleInput>): Promise<NativeHealthWriteResult>;
  saveDistance(samples: Array<NativeDistanceSampleInput>): Promise<NativeDistanceWriteResult>;
  saveActiveEnergyBurned(
    samples: Array<NativeActiveEnergyBurnedSampleInput>,
  ): Promise<NativeHealthWriteResult>;
  saveHydration(samples: Array<NativeHydrationSampleInput>): Promise<NativeHealthWriteResult>;
  saveFloorsClimbed(
    samples: Array<NativeFloorsClimbedSampleInput>,
  ): Promise<NativeHealthWriteResult>;
  saveHeartRate(samples: Array<NativeHeartRateSampleInput>): Promise<NativeHealthWriteResult>;
  saveBloodPressure(
    samples: Array<NativeBloodPressureSampleInput>,
  ): Promise<NativeHealthWriteResult>;
  saveBloodGlucose(samples: Array<NativeBloodGlucoseSampleInput>): Promise<NativeHealthWriteResult>;
  saveBodyTemperature(
    samples: Array<NativeBodyTemperatureSampleInput>,
  ): Promise<NativeHealthWriteResult>;
  saveRespiratoryRate(
    samples: Array<NativeRespiratoryRateSampleInput>,
  ): Promise<NativeHealthWriteResult>;
  saveBodyFat(samples: Array<NativeBodyFatSampleInput>): Promise<NativeHealthWriteResult>;
  saveLeanBodyMass(samples: Array<NativeLeanBodyMassSampleInput>): Promise<NativeHealthWriteResult>;
  saveBasalBodyTemperature(
    samples: Array<NativeBasalBodyTemperatureSampleInput>,
  ): Promise<NativeHealthWriteResult>;
  saveBodyMass(samples: Array<NativeBodyMassSampleInput>): Promise<NativeHealthWriteResult>;
  saveRestingHeartRate(
    samples: Array<NativeRestingHeartRateSampleInput>,
  ): Promise<NativeHealthWriteResult>;
  saveOxygenSaturation(
    samples: Array<NativeOxygenSaturationSampleInput>,
  ): Promise<NativeHealthWriteResult>;
  saveHeight(samples: Array<NativeHeightSampleInput>): Promise<NativeHealthWriteResult>;
  saveVo2Max(samples: Array<NativeVo2MaxSampleInput>): Promise<NativeHealthWriteResult>;
  saveSleepSessions(sessions: Array<NativeSleepSessionInput>): Promise<NativeHealthWriteResult>;
  saveWorkout(workout: NativeWorkoutSampleInput): Promise<NativeHealthWriteResult>;
  saveNutrition(samples: Array<NativeNutritionSampleInput>): Promise<NativeHealthWriteResult>;
  saveMindfulness(samples: Array<NativeMindfulnessSampleInput>): Promise<NativeHealthWriteResult>;
  saveCyclingCadence(
    samples: Array<NativeCyclingCadenceSampleInput>,
  ): Promise<NativeHealthWriteResult>;
  saveWheelchairPushes(
    samples: Array<NativeWheelchairPushesSampleInput>,
  ): Promise<NativeHealthWriteResult>;
  saveMenstrualFlow(
    samples: Array<NativeMenstrualFlowSampleInput>,
  ): Promise<NativeHealthWriteResult>;
  deleteRecordsByIds(dataType: string, recordIds: Array<string>): Promise<NativeHealthDeleteResult>;
  deleteRecordsBySyncIds(
    dataType: string,
    syncIds: Array<string>,
  ): Promise<NativeHealthDeleteResult>;
  deleteRecordsByTimeRange(
    dataType: string,
    query: NativeHealthTimeRangeQuery,
  ): Promise<NativeHealthDeleteResult>;
  getPermissionStatuses(
    permissions: Array<NativeHealthPermission>,
  ): Promise<NativeHealthPermissionStatusResult>;
  requestAuthorization(
    permissions: Array<NativeHealthPermission>,
  ): Promise<NativeHealthAuthorizationResult>;
}
