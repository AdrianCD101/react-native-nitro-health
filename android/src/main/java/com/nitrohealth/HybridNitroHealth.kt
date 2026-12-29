@file:OptIn(ExperimentalMindfulnessSessionApi::class)

package com.nitrohealth

import android.content.ActivityNotFoundException
import android.content.Intent
import android.net.Uri
import android.os.Build
import androidx.annotation.Keep
import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.aggregate.AggregationResult
import androidx.health.connect.client.changes.UpsertionChange
import androidx.health.connect.client.feature.ExperimentalMindfulnessSessionApi
import androidx.health.connect.client.permission.HealthPermission
import androidx.health.connect.client.records.ActiveCaloriesBurnedRecord
import androidx.health.connect.client.records.BasalBodyTemperatureRecord
import androidx.health.connect.client.records.BloodGlucoseRecord
import androidx.health.connect.client.records.BloodPressureRecord
import androidx.health.connect.client.records.BodyFatRecord
import androidx.health.connect.client.records.BodyTemperatureRecord
import androidx.health.connect.client.records.CyclingPedalingCadenceRecord
import androidx.health.connect.client.records.DistanceRecord
import androidx.health.connect.client.records.ExerciseSessionRecord
import androidx.health.connect.client.records.FloorsClimbedRecord
import androidx.health.connect.client.records.HeartRateRecord
import androidx.health.connect.client.records.HeartRateVariabilityRmssdRecord
import androidx.health.connect.client.records.HeightRecord
import androidx.health.connect.client.records.HydrationRecord
import androidx.health.connect.client.records.MenstruationFlowRecord
import androidx.health.connect.client.records.MindfulnessSessionRecord
import androidx.health.connect.client.records.NutritionRecord
import androidx.health.connect.client.records.LeanBodyMassRecord
import androidx.health.connect.client.records.OxygenSaturationRecord
import androidx.health.connect.client.records.Record
import androidx.health.connect.client.records.RespiratoryRateRecord
import androidx.health.connect.client.records.RestingHeartRateRecord
import androidx.health.connect.client.records.SleepSessionRecord
import androidx.health.connect.client.records.StepsRecord
import androidx.health.connect.client.records.Vo2MaxRecord
import androidx.health.connect.client.records.WeightRecord
import androidx.health.connect.client.records.WheelchairPushesRecord
import androidx.health.connect.client.records.metadata.DataOrigin
import androidx.health.connect.client.request.AggregateGroupByDurationRequest
import androidx.health.connect.client.request.AggregateGroupByPeriodRequest
import androidx.health.connect.client.request.AggregateRequest
import androidx.health.connect.client.request.ChangesTokenRequest
import androidx.health.connect.client.request.ReadRecordsRequest
import androidx.health.connect.client.response.ReadRecordsResponse
import androidx.health.connect.client.time.TimeRangeFilter
import com.margelo.nitro.NitroModules
import com.margelo.nitro.core.Promise
import com.margelo.nitro.nitrohealth.BackgroundDeliveryFrequency
import com.margelo.nitro.nitrohealth.HybridNitroHealthSpec
import com.margelo.nitro.nitrohealth.NativeActiveEnergyBurnedSampleInput
import com.margelo.nitro.nitrohealth.NativeActiveEnergyBurnedSamplePage
import com.margelo.nitro.nitrohealth.NativeActivitySummary
import com.margelo.nitro.nitrohealth.NativeBloodGlucoseSampleInput
import com.margelo.nitro.nitrohealth.NativeBloodGlucoseSamplePage
import com.margelo.nitro.nitrohealth.NativeBasalBodyTemperatureSampleInput
import com.margelo.nitro.nitrohealth.NativeBasalBodyTemperatureSamplePage
import com.margelo.nitro.nitrohealth.NativeBodyFatSampleInput
import com.margelo.nitro.nitrohealth.NativeBodyFatSamplePage
import com.margelo.nitro.nitrohealth.NativeBodyTemperatureSampleInput
import com.margelo.nitro.nitrohealth.NativeBodyTemperatureSamplePage
import com.margelo.nitro.nitrohealth.NativeBloodPressureSampleInput
import com.margelo.nitro.nitrohealth.NativeBloodPressureSamplePage
import com.margelo.nitro.nitrohealth.NativeBodyMassSampleInput
import com.margelo.nitro.nitrohealth.NativeBodyMassSamplePage
import com.margelo.nitro.nitrohealth.NativeCyclingCadenceSampleInput
import com.margelo.nitro.nitrohealth.NativeCyclingCadenceSamplePage
import com.margelo.nitro.nitrohealth.NativeDistanceSampleInput
import com.margelo.nitro.nitrohealth.NativeDistanceSamplePage
import com.margelo.nitro.nitrohealth.NativeDistanceScope
import com.margelo.nitro.nitrohealth.NativeDistanceWriteResult
import com.margelo.nitro.nitrohealth.NativeBackgroundChangesMode
import com.margelo.nitro.nitrohealth.NativeBackgroundChangesResult
import com.margelo.nitro.nitrohealth.NativeBackgroundChangesResultStatus
import com.margelo.nitro.nitrohealth.NativeFloorsClimbedSampleInput
import com.margelo.nitro.nitrohealth.NativeFloorsClimbedSamplePage
import com.margelo.nitro.nitrohealth.NativeHealthAdditionalAccessStatus
import com.margelo.nitro.nitrohealth.NativeHealthAuthorizationResult
import com.margelo.nitro.nitrohealth.NativeHealthAuthorizationStatus
import com.margelo.nitro.nitrohealth.NativeHealthAvailability
import com.margelo.nitro.nitrohealth.NativeHealthAvailabilityRecoveryResult
import com.margelo.nitro.nitrohealth.NativeHealthAvailabilityStatus
import com.margelo.nitro.nitrohealth.NativeHealthCapabilities
import com.margelo.nitro.nitrohealth.NativeHealthChangedRange
import com.margelo.nitro.nitrohealth.NativeHealthChangesResult
import com.margelo.nitro.nitrohealth.NativeHealthDateRangeQuery
import com.margelo.nitro.nitrohealth.NativeHealthDataOrigin
import com.margelo.nitro.nitrohealth.NativeHealthDaysResult
import com.margelo.nitro.nitrohealth.NativeHealthDeleteResult
import com.margelo.nitro.nitrohealth.NativeHealthPermission
import com.margelo.nitro.nitrohealth.NativeHealthPermissionStatusResult
import com.margelo.nitro.nitrohealth.NativeHealthStatistics
import com.margelo.nitro.nitrohealth.NativeHealthStatisticsQuery
import com.margelo.nitro.nitrohealth.NativeHealthTimeRangeQuery
import com.margelo.nitro.nitrohealth.NativeHealthWriteResult
import com.margelo.nitro.nitrohealth.NativeHeartRateSampleInput
import com.margelo.nitro.nitrohealth.NativeHeartRateSamplePage
import com.margelo.nitro.nitrohealth.NativeHeartRateStatistics
import com.margelo.nitro.nitrohealth.NativeHeartRateVariabilitySamplePage
import com.margelo.nitro.nitrohealth.NativeLeanBodyMassSampleInput
import com.margelo.nitro.nitrohealth.NativeLeanBodyMassSamplePage
import com.margelo.nitro.nitrohealth.NativeHeightSampleInput
import com.margelo.nitro.nitrohealth.NativeHeightSamplePage
import com.margelo.nitro.nitrohealth.NativeHydrationSampleInput
import com.margelo.nitro.nitrohealth.NativeHydrationSamplePage
import com.margelo.nitro.nitrohealth.NativeMenstrualFlowSampleInput
import com.margelo.nitro.nitrohealth.NativeMenstrualFlowSamplePage
import com.margelo.nitro.nitrohealth.NativeMindfulnessSampleInput
import com.margelo.nitro.nitrohealth.NativeMindfulnessSamplePage
import com.margelo.nitro.nitrohealth.NativeNutritionSampleInput
import com.margelo.nitro.nitrohealth.NativeNutritionSamplePage
import com.margelo.nitro.nitrohealth.NativeOxygenSaturationSampleInput
import com.margelo.nitro.nitrohealth.NativeOxygenSaturationSamplePage
import com.margelo.nitro.nitrohealth.NativePermissionActionKind
import com.margelo.nitro.nitrohealth.NativePermissionDestination
import com.margelo.nitro.nitrohealth.NativePermissionWorkflowResult
import com.margelo.nitro.nitrohealth.NativePermissionWorkflowStatus
import com.margelo.nitro.nitrohealth.NativeRespiratoryRateSampleInput
import com.margelo.nitro.nitrohealth.NativeRespiratoryRateSamplePage
import com.margelo.nitro.nitrohealth.NativeRestingHeartRateSampleInput
import com.margelo.nitro.nitrohealth.NativeRestingHeartRateSamplePage
import com.margelo.nitro.nitrohealth.NativeSleepSessionInput
import com.margelo.nitro.nitrohealth.NativeSleepSample
import com.margelo.nitro.nitrohealth.NativeSleepSamplePage
import com.margelo.nitro.nitrohealth.NativeStepSampleInput
import com.margelo.nitro.nitrohealth.NativeStepSamplePage
import com.margelo.nitro.nitrohealth.NativeVo2MaxSampleInput
import com.margelo.nitro.nitrohealth.NativeVo2MaxSamplePage
import com.margelo.nitro.nitrohealth.NativeWheelchairPushesSampleInput
import com.margelo.nitro.nitrohealth.NativeWheelchairPushesSamplePage
import com.margelo.nitro.nitrohealth.NativeWorkoutSampleInput
import com.margelo.nitro.nitrohealth.NativeWorkoutSamplePage
import com.facebook.proguard.annotations.DoNotStrip
import java.time.Instant
import java.time.ZoneId
import kotlin.reflect.KClass

// Nitro creates this class from C++ by name, so R8 must keep it.
@DoNotStrip
@Keep
class HybridNitroHealth: HybridNitroHealthSpec() {
    // The app's own identity is constant for the process lifetime. `by lazy` caches the
    // successful value; a thrown initializer (context not yet attached) re-runs on the
    // next access, which is the desired retry behavior.
    override val ownOrigin: NativeHealthDataOrigin by lazy {
        val context = NitroModules.applicationContext
            ?: throw NitroHealthException(
                NitroHealthErrorCode.INTERNAL,
                "Android application context is unavailable"
            )
        NativeHealthDataOrigin(
            identifier = context.packageName,
            displayName = context.applicationInfo.loadLabel(context.packageManager).toString()
        )
    }

    override fun getAvailability(): NativeHealthAvailability {
        val context = NitroModules.applicationContext
            ?: return makeUnavailableHealthConnectAvailability()
        return makeHealthConnectAvailability(
            sdkStatus = HealthConnectClient.getSdkStatus(context),
            isPlatformSupported = Build.VERSION.SDK_INT >= Build.VERSION_CODES.P
        )
    }

    override fun performAvailabilityRecovery(): Promise<NativeHealthAvailabilityRecoveryResult> {
        val context = NitroModules.applicationContext
            ?: return Promise.resolved(NativeHealthAvailabilityRecoveryResult.NORECOVERYACTION)
        if (getAvailability().recovery != installOrUpdateProviderRecovery) {
            return Promise.resolved(NativeHealthAvailabilityRecoveryResult.NORECOVERYACTION)
        }

        val providerPackageName = "com.google.android.apps.healthdata"
        val uri = Uri.parse(
            "market://details?id=$providerPackageName&url=healthconnect%3A%2F%2Fonboarding"
        )
        val intent = Intent(Intent.ACTION_VIEW).apply {
            setPackage("com.android.vending")
            data = uri
            putExtra("overlay", true)
            putExtra("callerId", context.packageName)
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }

        val result = try {
            context.startActivity(intent)
            NativeHealthAvailabilityRecoveryResult.OPENED
        } catch (_: ActivityNotFoundException) {
            NativeHealthAvailabilityRecoveryResult.DESTINATIONUNAVAILABLE
        } catch (_: SecurityException) {
            NativeHealthAvailabilityRecoveryResult.DESTINATIONUNAVAILABLE
        }
        return Promise.resolved(result)
    }

    override fun getCapabilities(): Promise<NativeHealthCapabilities> {
        val context = NitroModules.applicationContext
            ?: return Promise.resolved(
                NativeHealthCapabilities(
                    backgroundChangesMode = NativeBackgroundChangesMode.POLLING,
                    backgroundRead = NativeHealthAdditionalAccessStatus.UNSUPPORTED,
                    historyRead = NativeHealthAdditionalAccessStatus.UNSUPPORTED
                )
            )
        if (getAvailability().status != NativeHealthAvailabilityStatus.AVAILABLE) {
            return Promise.resolved(
                NativeHealthCapabilities(
                    backgroundChangesMode = NativeBackgroundChangesMode.POLLING,
                    backgroundRead = NativeHealthAdditionalAccessStatus.UNSUPPORTED,
                    historyRead = NativeHealthAdditionalAccessStatus.UNSUPPORTED
                )
            )
        }

        return healthConnectPromise {
            val client = HealthConnectClient.getOrCreate(context)
            NativeHealthCapabilities(
                backgroundChangesMode = NativeBackgroundChangesMode.POLLING,
                backgroundRead = getBackgroundReadAccessStatus(context, client),
                historyRead = getHistoryReadAccessStatus(context, client)
            )
        }
    }

    override fun requestAdditionalAccess(
        access: String
    ): Promise<NativeHealthAdditionalAccessStatus> {
        val permission = when (access) {
            "background-read" -> backgroundReadPermission
            "history-read" -> historyReadPermission
            else -> throw NitroHealthException(
                NitroHealthErrorCode.INVALID_ARGUMENT,
                "Unsupported additional health access '$access'; expected 'background-read' or 'history-read'"
            )
        }
        val context = NitroModules.applicationContext
            ?: return Promise.resolved(NativeHealthAdditionalAccessStatus.UNSUPPORTED)
        if (getAvailability().status != NativeHealthAvailabilityStatus.AVAILABLE) {
            return Promise.resolved(NativeHealthAdditionalAccessStatus.UNSUPPORTED)
        }

        return healthConnectPromise {
            val client = HealthConnectClient.getOrCreate(context)
            val currentStatus = getAdditionalAccessStatus(access, context, client)
            if (currentStatus == NativeHealthAdditionalAccessStatus.NOTGRANTED) {
                NitroHealthPermissionActivity.requestPermissions(context, setOf(permission))
                getAdditionalAccessStatus(access, context, client)
            } else {
                currentStatus
            }
        }
    }

    override fun managePermissions(): Promise<NativePermissionWorkflowResult> {
        val availability = getAvailability()
        if (availability.status != NativeHealthAvailabilityStatus.AVAILABLE) {
            return Promise.resolved(
                NativePermissionWorkflowResult(
                    status = NativePermissionWorkflowStatus.UNAVAILABLE,
                    actionKind = null,
                    destination = null,
                    availability = availability
                )
            )
        }
        val context = NitroModules.applicationContext
            ?: return Promise.resolved(
                NativePermissionWorkflowResult(
                    status = NativePermissionWorkflowStatus.UNAVAILABLE,
                    actionKind = null,
                    destination = null,
                    availability = makeUnavailableHealthConnectAvailability()
                )
            )
        val intent = Intent(HealthConnectClient.ACTION_HEALTH_CONNECT_SETTINGS).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        // Not healthConnectPromise: a SecurityException here means the settings screen, not a permission.
        return Promise.async {
            context.startActivity(intent)
            NativePermissionWorkflowResult(
                status = NativePermissionWorkflowStatus.USERACTIONREQUIRED,
                actionKind = NativePermissionActionKind.OPENED,
                destination = NativePermissionDestination.HEALTHCONNECTSETTINGS,
                availability = null
            )
        }
    }

    override fun revokeAllPermissions(): Promise<NativePermissionWorkflowResult> {
        val availability = getAvailability()
        val context = NitroModules.applicationContext
        if (availability.status != NativeHealthAvailabilityStatus.AVAILABLE || context == null) {
            return Promise.resolved(
                NativePermissionWorkflowResult(
                    status = NativePermissionWorkflowStatus.UNAVAILABLE,
                    actionKind = null,
                    destination = null,
                    availability = availability
                )
            )
        }

        return healthConnectPromise {
            HealthConnectClient.getOrCreate(context).permissionController.revokeAllPermissions()
            NativePermissionWorkflowResult(
                status = resolvePermissionRevocationStatus(Build.VERSION.SDK_INT),
                actionKind = null,
                destination = null,
                availability = null
            )
        }
    }

    override fun getBackgroundChangesMode(): NativeBackgroundChangesMode {
        return NativeBackgroundChangesMode.POLLING
    }

    override fun configureBackgroundChanges(
        dataTypes: Array<String>,
        frequency: BackgroundDeliveryFrequency
    ): Promise<NativeBackgroundChangesResult> {
        if (dataTypes.isEmpty()) {
            throw NitroHealthException(
                NitroHealthErrorCode.INVALID_ARGUMENT,
                "At least one background change data type is required"
            )
        }
        dataTypes.forEach(::healthDataTypeDescriptorFor)
        return makePollingBackgroundChangesResult()
    }

    override fun disableBackgroundChanges(
        dataTypes: Array<String>?
    ): Promise<NativeBackgroundChangesResult> {
        dataTypes?.forEach(::healthDataTypeDescriptorFor)
        return makePollingBackgroundChangesResult()
    }

    override fun setOnBackgroundChangeListener(
        listener: ((Array<String>, String) -> Unit)?
    ): Boolean {
        return false
    }

    override fun acknowledgeBackgroundChange(deliveryId: String): Boolean {
        return false
    }

    override fun createChangesToken(dataType: String): Promise<String> {
        return healthConnectPromise {
            val context = NitroModules.applicationContext
                ?: throw NitroHealthException(
                    NitroHealthErrorCode.INTERNAL,
                    "Android application context is unavailable"
                )

            if (getAvailability().status != NativeHealthAvailabilityStatus.AVAILABLE) {
                throw NitroHealthException(
                    NitroHealthErrorCode.UNAVAILABLE,
                    "Health Connect is not available"
                )
            }

            val descriptor = healthDataTypeDescriptorFor(dataType)
            val client = HealthConnectClient.getOrCreate(context)
            requireReadPermission(client, dataType)
            val nativeToken = client.getChangesToken(
                ChangesTokenRequest(recordTypes = setOf(descriptor.recordType))
            )

            encodeChangesToken(dataType, nativeToken)
        }
    }

    override fun getChanges(
        dataType: String,
        changesToken: String
    ): Promise<NativeHealthChangesResult> {
        return healthConnectPromise {
            val context = NitroModules.applicationContext
                ?: throw NitroHealthException(
                    NitroHealthErrorCode.INTERNAL,
                    "Android application context is unavailable"
                )

            if (getAvailability().status != NativeHealthAvailabilityStatus.AVAILABLE) {
                throw NitroHealthException(
                    NitroHealthErrorCode.UNAVAILABLE,
                    "Health Connect is not available"
                )
            }

            val descriptor = healthDataTypeDescriptorFor(dataType)
            val client = HealthConnectClient.getOrCreate(context)
            requireReadPermission(client, dataType)
            val nativeToken = decodeChangesToken(changesToken, dataType)
            val response = client.getChanges(nativeToken)

            if (response.changesTokenExpired) {
                NativeHealthChangesResult(
                    changes = emptyArray(),
                    nextChangesToken = null,
                    hasMore = false,
                    tokenExpired = true
                )
            } else {
                val changedWorkouts = response.changes
                    .filterIsInstance<UpsertionChange>()
                    .map { it.record }
                    .filterIsInstance<ExerciseSessionRecord>()
                val workoutTotals = client.readWorkoutTotals(changedWorkouts)
                NativeHealthChangesResult(
                    changes = response.changes.map { change ->
                        makeNativeHealthChange(
                            change,
                            dataType,
                            descriptor.recordType,
                            workoutTotals
                        )
                    }.toTypedArray(),
                    nextChangesToken = encodeChangesToken(dataType, response.nextChangesToken),
                    hasMore = response.hasMore,
                    tokenExpired = false
                )
            }
        }
    }

    override fun readActivitySummaries(
        query: NativeHealthTimeRangeQuery
    ): Promise<Array<NativeActivitySummary>> {
        throw NitroHealthException(
            NitroHealthErrorCode.UNSUPPORTED,
            "Health Connect has no activity summaries"
        )
    }

    override fun getDays(
        ranges: Array<NativeHealthChangedRange>,
        timeZone: String?
    ): Promise<NativeHealthDaysResult> {
        return Promise.async {
            val zoneId = resolveIanaZoneId(timeZone, "getChangedDays")
            NativeHealthDaysResult(
                days = makeNativeHealthDays(ranges, zoneId),
                timeZone = zoneId.id
            )
        }
    }

    override fun readSteps(query: NativeHealthDateRangeQuery): Promise<NativeStepSamplePage> {
        return healthConnectPromise {
            val client = requireReadableClient("steps")
            val response = client.readRecords(
                makeSampleReadRecordsRequest("steps", StepsRecord::class, query)
            )

            NativeStepSamplePage(
                samples = response.records.map(::makeNativeStepSample).toTypedArray(),
                nextCursor = response.pageToken?.let { encodeSampleCursor("steps", query, it) }
            )
        }
    }

    override fun readDistance(query: NativeHealthDateRangeQuery): Promise<NativeDistanceSamplePage> {
        return healthConnectPromise {
            val client = requireReadableClient("distance")
            val response = client.readRecords(
                makeSampleReadRecordsRequest("distance", DistanceRecord::class, query)
            )

            NativeDistanceSamplePage(
                samples = response.records.map(::makeNativeDistanceSample).toTypedArray(),
                nextCursor = response.pageToken?.let { encodeSampleCursor("distance", query, it) }
            )
        }
    }

    override fun readActiveEnergyBurned(query: NativeHealthDateRangeQuery): Promise<NativeActiveEnergyBurnedSamplePage> {
        return healthConnectPromise {
            val client = requireReadableClient("activeEnergyBurned")
            val response = client.readRecords(
                makeSampleReadRecordsRequest("activeEnergyBurned", ActiveCaloriesBurnedRecord::class, query)
            )

            NativeActiveEnergyBurnedSamplePage(
                samples = response.records.map(::makeNativeActiveEnergyBurnedSample).toTypedArray(),
                nextCursor = response.pageToken?.let { encodeSampleCursor("activeEnergyBurned", query, it) }
            )
        }
    }

    override fun readHydration(query: NativeHealthDateRangeQuery): Promise<NativeHydrationSamplePage> {
        return healthConnectPromise {
            val client = requireReadableClient("hydration")
            val response = client.readRecords(
                makeSampleReadRecordsRequest("hydration", HydrationRecord::class, query)
            )

            NativeHydrationSamplePage(
                samples = response.records.map(::makeNativeHydrationSample).toTypedArray(),
                nextCursor = response.pageToken?.let { encodeSampleCursor("hydration", query, it) }
            )
        }
    }

    override fun readFloorsClimbed(query: NativeHealthDateRangeQuery): Promise<NativeFloorsClimbedSamplePage> {
        return healthConnectPromise {
            val client = requireReadableClient("floorsClimbed")
            val response = client.readRecords(
                makeSampleReadRecordsRequest("floorsClimbed", FloorsClimbedRecord::class, query)
            )

            NativeFloorsClimbedSamplePage(
                samples = response.records.map(::makeNativeFloorsClimbedSample).toTypedArray(),
                nextCursor = response.pageToken?.let { encodeSampleCursor("floorsClimbed", query, it) }
            )
        }
    }

    override fun readHeartRate(query: NativeHealthDateRangeQuery): Promise<NativeHeartRateSamplePage> {
        return healthConnectPromise {
            val client = requireReadableClient("heartRate")
            val response = client.readRecords(
                makeSampleReadRecordsRequest("heartRate", HeartRateRecord::class, query)
            )

            // Deliberately NOT built on readInstantRecords: a HeartRateRecord is a series record —
            // an interval holding many (time, bpm) samples — so records must be flattened to
            // individual readings, the record's source carried onto each, then ordered in post.
            // Paging counts records (pageSize/limit and the cursor operate on records, not
            // flattened samples), so every reading of every returned record is kept — capping
            // in post would silently drop data between pages.
            val samples = response.records.flatMap { record ->
                makeNativeHeartRateSamples(record).asIterable()
            }

            val ordered = if (query.ascending) {
                samples.sortedBy { it.timeMs }
            } else {
                samples.sortedByDescending { it.timeMs }
            }

            NativeHeartRateSamplePage(
                samples = ordered.toTypedArray(),
                nextCursor = response.pageToken?.let { encodeSampleCursor("heartRate", query, it) }
            )
        }
    }

    override fun readBodyMass(query: NativeHealthDateRangeQuery): Promise<NativeBodyMassSamplePage> {
        return healthConnectPromise {
            val response = readInstantRecords<WeightRecord>("bodyMass", query)
            NativeBodyMassSamplePage(
                samples = response.records.map(::makeNativeBodyMassSample).toTypedArray(),
                nextCursor = response.pageToken?.let { encodeSampleCursor("bodyMass", query, it) }
            )
        }
    }

    // Shared boilerplate for instantaneous (single-instant, one-record-per-reading) data types:
    // availability check, client creation, read-permission gate, and a time-ranged
    // ReadRecordsRequest that applies the query's ascending order, limit, and cursor directly
    // (unlike readHeartRate/readSleepSamples, these records don't need post-read flattening).
    // Returns the full response so callers can map the records and wrap the next-page token in
    // a cursor. The record class comes from the data type's descriptor; the type argument T only
    // re-states it for typed mapping at the call site, so the unchecked cast is safe as long
    // as T matches the descriptor entry for dataType.
    private suspend fun <T : Record> readInstantRecords(
        dataType: String,
        query: NativeHealthDateRangeQuery
    ): ReadRecordsResponse<T> {
        val client = requireReadableClient(dataType)

        @Suppress("UNCHECKED_CAST")
        val recordType = healthDataTypeDescriptorFor(dataType).recordType as KClass<T>

        return client.readRecords(makeSampleReadRecordsRequest(dataType, recordType, query))
    }

    override fun readBloodPressure(
        query: NativeHealthDateRangeQuery
    ): Promise<NativeBloodPressureSamplePage> {
        return healthConnectPromise {
            val response = readInstantRecords<BloodPressureRecord>("bloodPressure", query)
            NativeBloodPressureSamplePage(
                samples = response.records.map(::makeNativeBloodPressureSample).toTypedArray(),
                nextCursor = response.pageToken?.let { encodeSampleCursor("bloodPressure", query, it) }
            )
        }
    }

    override fun readBloodGlucose(
        query: NativeHealthDateRangeQuery
    ): Promise<NativeBloodGlucoseSamplePage> {
        return healthConnectPromise {
            val response = readInstantRecords<BloodGlucoseRecord>("bloodGlucose", query)
            NativeBloodGlucoseSamplePage(
                samples = response.records.map(::makeNativeBloodGlucoseSample).toTypedArray(),
                nextCursor = response.pageToken?.let { encodeSampleCursor("bloodGlucose", query, it) }
            )
        }
    }

    override fun readBodyTemperature(
        query: NativeHealthDateRangeQuery
    ): Promise<NativeBodyTemperatureSamplePage> {
        return healthConnectPromise {
            val response = readInstantRecords<BodyTemperatureRecord>("bodyTemperature", query)
            NativeBodyTemperatureSamplePage(
                samples = response.records.map(::makeNativeBodyTemperatureSample).toTypedArray(),
                nextCursor = response.pageToken?.let { encodeSampleCursor("bodyTemperature", query, it) }
            )
        }
    }

    override fun readRespiratoryRate(
        query: NativeHealthDateRangeQuery
    ): Promise<NativeRespiratoryRateSamplePage> {
        return healthConnectPromise {
            val response = readInstantRecords<RespiratoryRateRecord>("respiratoryRate", query)
            NativeRespiratoryRateSamplePage(
                samples = response.records.map(::makeNativeRespiratoryRateSample).toTypedArray(),
                nextCursor = response.pageToken?.let { encodeSampleCursor("respiratoryRate", query, it) }
            )
        }
    }

    override fun readBodyFat(
        query: NativeHealthDateRangeQuery
    ): Promise<NativeBodyFatSamplePage> {
        return healthConnectPromise {
            val response = readInstantRecords<BodyFatRecord>("bodyFat", query)
            NativeBodyFatSamplePage(
                samples = response.records.map(::makeNativeBodyFatSample).toTypedArray(),
                nextCursor = response.pageToken?.let { encodeSampleCursor("bodyFat", query, it) }
            )
        }
    }

    override fun readLeanBodyMass(
        query: NativeHealthDateRangeQuery
    ): Promise<NativeLeanBodyMassSamplePage> {
        return healthConnectPromise {
            val response = readInstantRecords<LeanBodyMassRecord>("leanBodyMass", query)
            NativeLeanBodyMassSamplePage(
                samples = response.records.map(::makeNativeLeanBodyMassSample).toTypedArray(),
                nextCursor = response.pageToken?.let { encodeSampleCursor("leanBodyMass", query, it) }
            )
        }
    }

    override fun readBasalBodyTemperature(
        query: NativeHealthDateRangeQuery
    ): Promise<NativeBasalBodyTemperatureSamplePage> {
        return healthConnectPromise {
            val response = readInstantRecords<BasalBodyTemperatureRecord>("basalBodyTemperature", query)
            NativeBasalBodyTemperatureSamplePage(
                samples = response.records.map(::makeNativeBasalBodyTemperatureSample).toTypedArray(),
                nextCursor = response.pageToken?.let { encodeSampleCursor("basalBodyTemperature", query, it) }
            )
        }
    }

    override fun readRestingHeartRate(
        query: NativeHealthDateRangeQuery
    ): Promise<NativeRestingHeartRateSamplePage> {
        return healthConnectPromise {
            val response = readInstantRecords<RestingHeartRateRecord>("restingHeartRate", query)
            NativeRestingHeartRateSamplePage(
                samples = response.records.map(::makeNativeRestingHeartRateSample).toTypedArray(),
                nextCursor = response.pageToken?.let { encodeSampleCursor("restingHeartRate", query, it) }
            )
        }
    }

    override fun readHeartRateVariability(
        query: NativeHealthDateRangeQuery
    ): Promise<NativeHeartRateVariabilitySamplePage> {
        return healthConnectPromise {
            val response = readInstantRecords<HeartRateVariabilityRmssdRecord>("heartRateVariability", query)
            NativeHeartRateVariabilitySamplePage(
                samples = response.records.map(::makeNativeHeartRateVariabilitySample).toTypedArray(),
                nextCursor = response.pageToken?.let { encodeSampleCursor("heartRateVariability", query, it) }
            )
        }
    }

    override fun readOxygenSaturation(
        query: NativeHealthDateRangeQuery
    ): Promise<NativeOxygenSaturationSamplePage> {
        return healthConnectPromise {
            val response = readInstantRecords<OxygenSaturationRecord>("oxygenSaturation", query)
            NativeOxygenSaturationSamplePage(
                samples = response.records.map(::makeNativeOxygenSaturationSample).toTypedArray(),
                nextCursor = response.pageToken?.let { encodeSampleCursor("oxygenSaturation", query, it) }
            )
        }
    }

    override fun readHeight(query: NativeHealthDateRangeQuery): Promise<NativeHeightSamplePage> {
        return healthConnectPromise {
            val response = readInstantRecords<HeightRecord>("height", query)
            NativeHeightSamplePage(
                samples = response.records.map(::makeNativeHeightSample).toTypedArray(),
                nextCursor = response.pageToken?.let { encodeSampleCursor("height", query, it) }
            )
        }
    }

    override fun readVo2Max(query: NativeHealthDateRangeQuery): Promise<NativeVo2MaxSamplePage> {
        return healthConnectPromise {
            val response = readInstantRecords<Vo2MaxRecord>("vo2Max", query)
            NativeVo2MaxSamplePage(
                samples = response.records.map(::makeNativeVo2MaxSample).toTypedArray(),
                nextCursor = response.pageToken?.let { encodeSampleCursor("vo2Max", query, it) }
            )
        }
    }

    override fun readHeartRateStatistics(query: NativeHealthTimeRangeQuery): Promise<NativeHeartRateStatistics> {
        return healthConnectPromise {
            val context = NitroModules.applicationContext
                ?: throw NitroHealthException(
                    NitroHealthErrorCode.INTERNAL,
                    "Android application context is unavailable"
                )

            if (getAvailability().status != NativeHealthAvailabilityStatus.AVAILABLE) {
                throw NitroHealthException(
                    NitroHealthErrorCode.UNAVAILABLE,
                    "Health Connect is not available"
                )
            }

            val client = HealthConnectClient.getOrCreate(context)
            requireReadPermission(client, "heartRate")

            val request = AggregateRequest(
                metrics = setOf(
                    HeartRateRecord.BPM_AVG,
                    HeartRateRecord.BPM_MIN,
                    HeartRateRecord.BPM_MAX
                ),
                timeRangeFilter = TimeRangeFilter.between(
                    Instant.ofEpochMilli(query.startTimeMs.toLong()),
                    Instant.ofEpochMilli(query.endTimeMs.toLong())
                )
            )
            val result = client.aggregate(request)

            NativeHeartRateStatistics(
                average = result[HeartRateRecord.BPM_AVG]?.toDouble(),
                min = result[HeartRateRecord.BPM_MIN]?.toDouble(),
                max = result[HeartRateRecord.BPM_MAX]?.toDouble()
            )
        }
    }

    override fun readStatistics(
        dataType: String,
        query: NativeHealthStatisticsQuery
    ): Promise<Array<NativeHealthStatistics>> {
        if (dataType == "mindfulness") {
            return healthConnectPromise {
                requireReadableClient(dataType).readMindfulnessStatistics(query)
            }
        }

        return healthConnectPromise {
            val context = NitroModules.applicationContext
                ?: throw NitroHealthException(
                    NitroHealthErrorCode.INTERNAL,
                    "Android application context is unavailable"
                )

            if (getAvailability().status != NativeHealthAvailabilityStatus.AVAILABLE) {
                throw NitroHealthException(
                    NitroHealthErrorCode.UNAVAILABLE,
                    "Health Connect is not available"
                )
            }

            val descriptor = healthDataTypeDescriptorFor(dataType)
            val requestedMetrics = query.metrics.associateWith { metricName ->
                descriptor.statisticsMetrics[metricName]
                    ?: throw NitroHealthException(
                        NitroHealthErrorCode.UNSUPPORTED,
                        "Unsupported statistics metric \"$metricName\" for data type: $dataType"
                    )
            }

            val client = HealthConnectClient.getOrCreate(context)
            requireReadPermission(client, dataType)

            val slicer = makeBucketSlicer(query.bucket)
                ?: throw NitroHealthException(
                    NitroHealthErrorCode.INVALID_ARGUMENT,
                    "Unsupported statistics bucket: ${query.bucket}"
                )
            val zoneId = resolveIanaZoneId(query.timeZone, "readStatistics")
            val metrics = requestedMetrics.values.map { it.metric }.toSet()

            val samples = when (slicer) {
                is BucketSlicer.ByDuration -> {
                    val request = AggregateGroupByDurationRequest(
                        metrics = metrics,
                        timeRangeFilter = TimeRangeFilter.between(
                            Instant.ofEpochMilli(query.startTimeMs.toLong()),
                            Instant.ofEpochMilli(query.endTimeMs.toLong())
                        ),
                        timeRangeSlicer = slicer.duration
                    )
                    client.aggregateGroupByDuration(request).mapNotNull { group ->
                        makeStatistics(
                            dataType = dataType,
                            requestedMetrics = requestedMetrics,
                            result = group.result,
                            bucketStartTimeMs = group.startTime.toEpochMilli().toDouble(),
                            bucketEndTimeMs = group.endTime.toEpochMilli().toDouble(),
                            query = query,
                            zoneId = zoneId
                        )
                    }
                }
                is BucketSlicer.ByPeriod -> {
                    val request = AggregateGroupByPeriodRequest(
                        metrics = metrics,
                        timeRangeFilter = TimeRangeFilter.between(
                            Instant.ofEpochMilli(query.startTimeMs.toLong()).atZone(zoneId).toLocalDateTime(),
                            Instant.ofEpochMilli(query.endTimeMs.toLong()).atZone(zoneId).toLocalDateTime()
                        ),
                        timeRangeSlicer = slicer.period
                    )
                    client.aggregateGroupByPeriod(request).mapNotNull { group ->
                        makeStatistics(
                            dataType = dataType,
                            requestedMetrics = requestedMetrics,
                            result = group.result,
                            bucketStartTimeMs = group.startTime.atZone(zoneId).toInstant().toEpochMilli().toDouble(),
                            bucketEndTimeMs = group.endTime.atZone(zoneId).toInstant().toEpochMilli().toDouble(),
                            query = query,
                            zoneId = zoneId
                        )
                    }
                }
            }

            samples.sortedBy { it.startTimeMs }.toTypedArray()
        }
    }

    private fun makeStatistics(
        dataType: String,
        requestedMetrics: Map<String, StatisticsMetricBinding>,
        result: AggregationResult,
        bucketStartTimeMs: Double,
        bucketEndTimeMs: Double,
        query: NativeHealthStatisticsQuery,
        zoneId: ZoneId
    ): NativeHealthStatistics? {
        val values = requestedMetrics.mapValues { (_, binding) -> binding.extract(result) }
        if (values.values.all { it == null }) {
            return null
        }

        val range = clampDailyBucketRange(
            bucketStartTimeMs = bucketStartTimeMs,
            bucketEndTimeMs = bucketEndTimeMs,
            queryStartTimeMs = query.startTimeMs,
            queryEndTimeMs = query.endTimeMs
        )

        return NativeHealthStatistics(
            startTimeMs = range.startTimeMs,
            endTimeMs = range.endTimeMs,
            sum = values["sum"],
            avg = values["avg"],
            min = values["min"],
            max = values["max"],
            duration = values["duration"],
            scope = if (dataType == "distance") {
                NativeDistanceScope.ACTIVITYUNSPECIFIED
            } else {
                null
            },
            timeZone = zoneId.id
        )
    }

    override fun readSleepSamples(query: NativeHealthDateRangeQuery): Promise<NativeSleepSamplePage> {
        return healthConnectPromise {
            val client = requireReadableClient("sleep")
            val response = client.readRecords(
                makeSampleReadRecordsRequest("sleep", SleepSessionRecord::class, query)
            )
            // Paging counts sessions (pageSize/limit and the cursor operate on records, not
            // flattened stages), so every stage of every returned session is kept — capping
            // in post would silently drop data between pages.
            val samples = response.records.flatMap { record ->
                makeNativeSleepSamples(record).asIterable()
            }
            val ordered = if (query.ascending) {
                samples.sortedWith(compareBy({ it.startTimeMs }, { it.sampleMetadata.identityId }))
            } else {
                samples.sortedWith(compareByDescending<NativeSleepSample> {
                    it.startTimeMs
                }.thenByDescending { it.sampleMetadata.identityId })
            }

            NativeSleepSamplePage(
                samples = ordered.toTypedArray(),
                nextCursor = response.pageToken?.let { encodeSampleCursor("sleep", query, it) }
            )
        }
    }

    override fun readNutrition(query: NativeHealthDateRangeQuery): Promise<NativeNutritionSamplePage> {
        return healthConnectPromise {
            val client = requireReadableClient("nutrition")
            val response = client.readRecords(
                makeSampleReadRecordsRequest("nutrition", NutritionRecord::class, query)
            )

            NativeNutritionSamplePage(
                samples = response.records.map(::makeNativeNutritionSample).toTypedArray(),
                nextCursor = response.pageToken?.let { encodeSampleCursor("nutrition", query, it) }
            )
        }
    }

    override fun readMenstrualFlow(query: NativeHealthDateRangeQuery): Promise<NativeMenstrualFlowSamplePage> {
        return healthConnectPromise {
            val response = readInstantRecords<MenstruationFlowRecord>("menstrualFlow", query)
            NativeMenstrualFlowSamplePage(
                samples = response.records.map(::makeNativeMenstrualFlowSample).toTypedArray(),
                nextCursor = response.pageToken?.let { encodeSampleCursor("menstrualFlow", query, it) }
            )
        }
    }

    // Cadence is a series record, so its readings are flattened and ordered like heart rate.
    override fun readCyclingCadence(query: NativeHealthDateRangeQuery): Promise<NativeCyclingCadenceSamplePage> {
        return healthConnectPromise {
            val client = requireReadableClient("cyclingCadence")
            val response = client.readRecords(
                makeSampleReadRecordsRequest("cyclingCadence", CyclingPedalingCadenceRecord::class, query)
            )
            val samples = response.records.flatMap { makeNativeCyclingCadenceSamples(it).asIterable() }
            val ordered = if (query.ascending) {
                samples.sortedBy { it.timeMs }
            } else {
                samples.sortedByDescending { it.timeMs }
            }

            NativeCyclingCadenceSamplePage(
                samples = ordered.toTypedArray(),
                nextCursor = response.pageToken?.let { encodeSampleCursor("cyclingCadence", query, it) }
            )
        }
    }

    override fun readWheelchairPushes(
        query: NativeHealthDateRangeQuery
    ): Promise<NativeWheelchairPushesSamplePage> {
        return healthConnectPromise {
            val client = requireReadableClient("wheelchairPushes")
            val response = client.readRecords(
                makeSampleReadRecordsRequest("wheelchairPushes", WheelchairPushesRecord::class, query)
            )

            NativeWheelchairPushesSamplePage(
                samples = response.records.map(::makeNativeWheelchairPushesSample).toTypedArray(),
                nextCursor = response.pageToken?.let { encodeSampleCursor("wheelchairPushes", query, it) }
            )
        }
    }

    override fun readMindfulness(query: NativeHealthDateRangeQuery): Promise<NativeMindfulnessSamplePage> {
        return healthConnectPromise {
            val client = requireReadableClient("mindfulness")
            val response = client.readRecords(
                makeSampleReadRecordsRequest("mindfulness", MindfulnessSessionRecord::class, query)
            )

            NativeMindfulnessSamplePage(
                samples = response.records.map(::makeNativeMindfulnessSample).toTypedArray(),
                nextCursor = response.pageToken?.let { encodeSampleCursor("mindfulness", query, it) }
            )
        }
    }

    override fun readWorkouts(query: NativeHealthDateRangeQuery): Promise<NativeWorkoutSamplePage> {
        return healthConnectPromise {
            val client = requireReadableClient("workout")
            val response = client.readRecords(
                makeSampleReadRecordsRequest("workout", ExerciseSessionRecord::class, query)
            )

            val totals = client.readWorkoutTotals(response.records)
            NativeWorkoutSamplePage(
                samples = response.records.map {
                    makeNativeWorkoutSample(it, totals.getValue(it.metadata.id))
                }.toTypedArray(),
                nextCursor = response.pageToken?.let { encodeSampleCursor("workout", query, it) }
            )
        }
    }

    override fun saveSteps(samples: Array<NativeStepSampleInput>): Promise<NativeHealthWriteResult> {
        return healthConnectPromise {
            val records = toStepsRecords(samples)
            val client = requireWritableClient("steps")
            val response = client.insertRecords(records)
            makeHealthWriteResult(client, records, response.recordIdsList)
        }
    }

    override fun saveDistance(
        samples: Array<NativeDistanceSampleInput>
    ): Promise<NativeDistanceWriteResult> {
        return healthConnectPromise {
            val records = toDistanceRecords(samples)
            val client = requireWritableClient("distance")
            val response = client.insertRecords(records)
            NativeDistanceWriteResult(
                storedScope = NativeDistanceScope.ACTIVITYUNSPECIFIED,
                storedRecordingMethods = storedHealthRecordingMethods(
                    client,
                    records,
                    response.recordIdsList
                )
            )
        }
    }

    override fun saveActiveEnergyBurned(
        samples: Array<NativeActiveEnergyBurnedSampleInput>
    ): Promise<NativeHealthWriteResult> {
        return healthConnectPromise {
            val records = toActiveCaloriesBurnedRecords(samples)
            val client = requireWritableClient("activeEnergyBurned")
            val response = client.insertRecords(records)
            makeHealthWriteResult(client, records, response.recordIdsList)
        }
    }

    override fun saveHydration(
        samples: Array<NativeHydrationSampleInput>
    ): Promise<NativeHealthWriteResult> {
        return healthConnectPromise {
            val records = toHydrationRecords(samples)
            val client = requireWritableClient("hydration")
            val response = client.insertRecords(records)
            makeHealthWriteResult(client, records, response.recordIdsList)
        }
    }

    override fun saveFloorsClimbed(
        samples: Array<NativeFloorsClimbedSampleInput>
    ): Promise<NativeHealthWriteResult> {
        return healthConnectPromise {
            val records = toFloorsClimbedRecords(samples)
            val client = requireWritableClient("floorsClimbed")
            val response = client.insertRecords(records)
            makeHealthWriteResult(client, records, response.recordIdsList)
        }
    }

    override fun saveHeartRate(
        samples: Array<NativeHeartRateSampleInput>
    ): Promise<NativeHealthWriteResult> {
        return healthConnectPromise {
            val records = toHeartRateRecords(samples)
            val client = requireWritableClient("heartRate")
            val response = client.insertRecords(records)
            makeHealthWriteResult(client, records, response.recordIdsList)
        }
    }

    override fun saveBloodPressure(
        samples: Array<NativeBloodPressureSampleInput>
    ): Promise<NativeHealthWriteResult> {
        return healthConnectPromise {
            val records = toBloodPressureRecords(samples)
            val client = requireWritableClient("bloodPressure")
            val response = client.insertRecords(records)
            makeHealthWriteResult(client, records, response.recordIdsList)
        }
    }

    override fun saveNutrition(
        samples: Array<NativeNutritionSampleInput>
    ): Promise<NativeHealthWriteResult> {
        return healthConnectPromise {
            val records = toNutritionRecords(samples)
            val client = requireWritableClient("nutrition")
            val response = client.insertRecords(records)
            makeHealthWriteResult(client, records, response.recordIdsList)
        }
    }

    override fun saveMenstrualFlow(
        samples: Array<NativeMenstrualFlowSampleInput>
    ): Promise<NativeHealthWriteResult> {
        return healthConnectPromise {
            val records = toMenstruationFlowRecords(samples)
            val client = requireWritableClient("menstrualFlow")
            val response = client.insertRecords(records)
            makeHealthWriteResult(client, records, response.recordIdsList)
        }
    }

    override fun saveCyclingCadence(
        samples: Array<NativeCyclingCadenceSampleInput>
    ): Promise<NativeHealthWriteResult> {
        return healthConnectPromise {
            val records = toCyclingPedalingCadenceRecords(samples)
            val client = requireWritableClient("cyclingCadence")
            val response = client.insertRecords(records)
            makeHealthWriteResult(client, records, response.recordIdsList)
        }
    }

    override fun saveWheelchairPushes(
        samples: Array<NativeWheelchairPushesSampleInput>
    ): Promise<NativeHealthWriteResult> {
        return healthConnectPromise {
            val records = toWheelchairPushesRecords(samples)
            val client = requireWritableClient("wheelchairPushes")
            val response = client.insertRecords(records)
            makeHealthWriteResult(client, records, response.recordIdsList)
        }
    }

    override fun saveMindfulness(
        samples: Array<NativeMindfulnessSampleInput>
    ): Promise<NativeHealthWriteResult> {
        return healthConnectPromise {
            val records = toMindfulnessSessionRecords(samples)
            val client = requireWritableClient("mindfulness")
            val response = client.insertRecords(records)
            makeHealthWriteResult(client, records, response.recordIdsList)
        }
    }

    override fun saveBloodGlucose(
        samples: Array<NativeBloodGlucoseSampleInput>
    ): Promise<NativeHealthWriteResult> {
        return healthConnectPromise {
            val records = toBloodGlucoseRecords(samples)
            val client = requireWritableClient("bloodGlucose")
            val response = client.insertRecords(records)
            makeHealthWriteResult(client, records, response.recordIdsList)
        }
    }

    override fun saveBodyTemperature(
        samples: Array<NativeBodyTemperatureSampleInput>
    ): Promise<NativeHealthWriteResult> {
        return healthConnectPromise {
            val records = toBodyTemperatureRecords(samples)
            val client = requireWritableClient("bodyTemperature")
            val response = client.insertRecords(records)
            makeHealthWriteResult(client, records, response.recordIdsList)
        }
    }

    override fun saveBodyMass(
        samples: Array<NativeBodyMassSampleInput>
    ): Promise<NativeHealthWriteResult> {
        return healthConnectPromise {
            val records = toWeightRecords(samples)
            val client = requireWritableClient("bodyMass")
            val response = client.insertRecords(records)
            makeHealthWriteResult(client, records, response.recordIdsList)
        }
    }

    override fun saveRespiratoryRate(
        samples: Array<NativeRespiratoryRateSampleInput>
    ): Promise<NativeHealthWriteResult> {
        return healthConnectPromise {
            val records = toRespiratoryRateRecords(samples)
            val client = requireWritableClient("respiratoryRate")
            val response = client.insertRecords(records)
            makeHealthWriteResult(client, records, response.recordIdsList)
        }
    }

    override fun saveBodyFat(
        samples: Array<NativeBodyFatSampleInput>
    ): Promise<NativeHealthWriteResult> {
        return healthConnectPromise {
            val records = toBodyFatRecords(samples)
            val client = requireWritableClient("bodyFat")
            val response = client.insertRecords(records)
            makeHealthWriteResult(client, records, response.recordIdsList)
        }
    }

    override fun saveLeanBodyMass(
        samples: Array<NativeLeanBodyMassSampleInput>
    ): Promise<NativeHealthWriteResult> {
        return healthConnectPromise {
            val records = toLeanBodyMassRecords(samples)
            val client = requireWritableClient("leanBodyMass")
            val response = client.insertRecords(records)
            makeHealthWriteResult(client, records, response.recordIdsList)
        }
    }

    override fun saveBasalBodyTemperature(
        samples: Array<NativeBasalBodyTemperatureSampleInput>
    ): Promise<NativeHealthWriteResult> {
        return healthConnectPromise {
            val records = toBasalBodyTemperatureRecords(samples)
            val client = requireWritableClient("basalBodyTemperature")
            val response = client.insertRecords(records)
            makeHealthWriteResult(client, records, response.recordIdsList)
        }
    }

    override fun saveRestingHeartRate(
        samples: Array<NativeRestingHeartRateSampleInput>
    ): Promise<NativeHealthWriteResult> {
        return healthConnectPromise {
            val records = toRestingHeartRateRecords(samples)
            val client = requireWritableClient("restingHeartRate")
            val response = client.insertRecords(records)
            makeHealthWriteResult(client, records, response.recordIdsList)
        }
    }

    override fun saveOxygenSaturation(
        samples: Array<NativeOxygenSaturationSampleInput>
    ): Promise<NativeHealthWriteResult> {
        return healthConnectPromise {
            val records = toOxygenSaturationRecords(samples)
            val client = requireWritableClient("oxygenSaturation")
            val response = client.insertRecords(records)
            makeHealthWriteResult(client, records, response.recordIdsList)
        }
    }

    override fun saveHeight(
        samples: Array<NativeHeightSampleInput>
    ): Promise<NativeHealthWriteResult> {
        return healthConnectPromise {
            val records = toHeightRecords(samples)
            val client = requireWritableClient("height")
            val response = client.insertRecords(records)
            makeHealthWriteResult(client, records, response.recordIdsList)
        }
    }

    override fun saveVo2Max(
        samples: Array<NativeVo2MaxSampleInput>
    ): Promise<NativeHealthWriteResult> {
        return healthConnectPromise {
            val records = toVo2MaxRecords(samples)
            val client = requireWritableClient("vo2Max")
            val response = client.insertRecords(records)
            makeHealthWriteResult(client, records, response.recordIdsList)
        }
    }

    override fun saveSleepSessions(
        sessions: Array<NativeSleepSessionInput>
    ): Promise<NativeHealthWriteResult> {
        return healthConnectPromise {
            val records = toSleepSessionRecords(sessions)
            val client = requireWritableClient("sleep")
            val response = client.insertRecords(records)
            makeHealthWriteResult(client, records, response.recordIdsList)
        }
    }

    override fun saveWorkout(workout: NativeWorkoutSampleInput): Promise<NativeHealthWriteResult> {
        return healthConnectPromise {
            val records = workout.toRecords()
            val client = requireWritableClient("workout")
            val ownDataOrigin = DataOrigin(ownOrigin.identifier)
            val staleTotals = client.findStaleWorkoutTotals(workout, ownDataOrigin)
            client.requireWorkoutTotalWriteAccess(workout.totalTypes + staleTotals.keys)

            val session = records.take(1)
            val isStaleSave = records.size > 1 && client.hasNewerWorkout(workout, ownDataOrigin)
            val response = client.insertRecords(if (isStaleSave) session else records)
            client.deleteWorkoutTotals(staleTotals)
            makeHealthWriteResult(client, session, response.recordIdsList.take(1))
        }
    }

    override fun deleteRecordsByIds(
        dataType: String,
        recordIds: Array<String>
    ): Promise<NativeHealthDeleteResult> {
        return healthConnectPromise {
            val validatedRecordIds = ensureDeletableRecordIds(recordIds)
            val client = requireWritableClient(dataType)
            if (dataType == "workout") {
                val sessions =
                    client.readOwnWorkouts(validatedRecordIds, DataOrigin(ownOrigin.identifier))
                deleteTotalsOfWorkouts(client, sessions)
            }
            client.deleteRecords(
                recordType = healthDataTypeDescriptorFor(dataType).recordType,
                recordIdsList = validatedRecordIds,
                clientRecordIdsList = emptyList()
            )
            // Health Connect exposes no deleted count, and providers can ignore IDs that do not
            // match a record this app saved. Success proves only that the delete operation completed.
            makeCompletedIdDeleteResult()
        }
    }

    override fun deleteRecordsBySyncIds(
        dataType: String,
        syncIds: Array<String>
    ): Promise<NativeHealthDeleteResult> {
        return healthConnectPromise {
            val client = requireWritableClient(dataType)
            if (dataType == "workout") {
                client.deleteWorkoutTotals(workoutSyncIds = syncIds.toList())
            }
            client.deleteRecords(
                recordType = healthDataTypeDescriptorFor(dataType).recordType,
                recordIdsList = emptyList(),
                clientRecordIdsList = syncIds.toList()
            )
            makeCompletedIdDeleteResult()
        }
    }

    override fun deleteRecordsByTimeRange(
        dataType: String,
        query: NativeHealthTimeRangeQuery
    ): Promise<NativeHealthDeleteResult> {
        return healthConnectPromise {
            val client = requireWritableClient(dataType)
            val timeRangeFilter = TimeRangeFilter.between(
                Instant.ofEpochMilli(query.startTimeMs.toLong()),
                Instant.ofEpochMilli(query.endTimeMs.toLong())
            )
            if (dataType == "workout") {
                val sessions = client.readOwnRecords(
                    ExerciseSessionRecord::class,
                    timeRangeFilter,
                    DataOrigin(ownOrigin.identifier)
                )
                deleteTotalsOfWorkouts(client, sessions.map { WorkoutSession.from(it) })
            }
            client.deleteRecords(
                recordType = healthDataTypeDescriptorFor(dataType).recordType,
                timeRangeFilter = timeRangeFilter
            )
            makeCompletedTimeRangeDeleteResult()
        }
    }

    override fun getPermissionStatuses(
        permissions: Array<NativeHealthPermission>
    ): Promise<NativeHealthPermissionStatusResult> {
        val availability = getAvailability()
        val context = NitroModules.applicationContext
        if (availability.status != NativeHealthAvailabilityStatus.AVAILABLE || context == null) {
            return Promise.resolved(
                makePermissionStatusResult(permissions, availability)
            )
        }

        return healthConnectPromise {
            val client = HealthConnectClient.getOrCreate(context)
            makePermissionStatusResult(
                permissions = permissions,
                availability = availability,
                grantedHealthConnectPermissions = client.permissionController.getGrantedPermissions(),
                supportsDataType = client::supportsDataType
            )
        }
    }

    override fun requestAuthorization(
        permissions: Array<NativeHealthPermission>
    ): Promise<NativeHealthAuthorizationResult> {
        val availability = getAvailability()
        val context = NitroModules.applicationContext
        if (availability.status != NativeHealthAvailabilityStatus.AVAILABLE || context == null) {
            return Promise.resolved(
                NativeHealthAuthorizationResult(
                    status = NativeHealthAuthorizationStatus.UNAVAILABLE,
                    availability = availability,
                    statuses = makePermissionStatusEntries(permissions, null)
                )
            )
        }

        return healthConnectPromise {
            val client = HealthConnectClient.getOrCreate(context)
            val requestedPermissionSet = permissions
                .filter { client.supportsDataType(it.dataType) }
                .map { toHealthConnectPermission(it.dataType, it.accessType) }
                .toSet()
            val grantedPermissions = client.permissionController.getGrantedPermissions()
            if (!grantedPermissions.containsAll(requestedPermissionSet)) {
                NitroHealthPermissionActivity.requestPermissions(context, requestedPermissionSet)
            }

            NativeHealthAuthorizationResult(
                status = NativeHealthAuthorizationStatus.COMPLETED,
                availability = availability,
                statuses = makePermissionStatusEntries(
                    permissions = permissions,
                    grantedHealthConnectPermissions =
                        client.permissionController.getGrantedPermissions(),
                    supportsDataType = client::supportsDataType
                )
            )
        }
    }

    private fun makePermissionStatusResult(
        permissions: Array<NativeHealthPermission>,
        availability: NativeHealthAvailability,
        grantedHealthConnectPermissions: Set<String>? = null,
        supportsDataType: (String) -> Boolean = { true }
    ): NativeHealthPermissionStatusResult {
        return NativeHealthPermissionStatusResult(
            availability = availability,
            statuses = makePermissionStatusEntries(
                permissions = permissions,
                grantedHealthConnectPermissions = grantedHealthConnectPermissions,
                supportsDataType = supportsDataType
            )
        )
    }

    private suspend fun getAdditionalAccessStatus(
        access: String,
        context: android.content.Context,
        client: HealthConnectClient
    ): NativeHealthAdditionalAccessStatus {
        return when (access) {
            "background-read" -> getBackgroundReadAccessStatus(context, client)
            "history-read" -> getHistoryReadAccessStatus(context, client)
            else -> throw NitroHealthException(
                NitroHealthErrorCode.INVALID_ARGUMENT,
                "Unsupported additional health access '$access'; expected 'background-read' or 'history-read'"
            )
        }
    }

    private fun makePollingBackgroundChangesResult(): Promise<NativeBackgroundChangesResult> {
        val context = NitroModules.applicationContext
        if (
            context == null ||
            getAvailability().status != NativeHealthAvailabilityStatus.AVAILABLE
        ) {
            return Promise.resolved(
                NativeBackgroundChangesResult(
                    status = NativeBackgroundChangesResultStatus.UNAVAILABLE,
                    mode = NativeBackgroundChangesMode.POLLING,
                    backgroundRead = NativeHealthAdditionalAccessStatus.UNSUPPORTED
                )
            )
        }

        return healthConnectPromise {
            val backgroundRead = getBackgroundReadAccessStatus(
                context,
                HealthConnectClient.getOrCreate(context)
            )
            NativeBackgroundChangesResult(
                status = NativeBackgroundChangesResultStatus.USERACTIONREQUIRED,
                mode = NativeBackgroundChangesMode.POLLING,
                backgroundRead = backgroundRead
            )
        }
    }

    // Totals go first, so a delete that fails halfway can be repeated.
    private suspend fun deleteTotalsOfWorkouts(
        client: HealthConnectClient,
        sessions: List<WorkoutSession>
    ) {
        val totals = client.findWorkoutTotals(sessions, DataOrigin(ownOrigin.identifier))
        client.requireWorkoutTotalWriteAccess(totals.keys)
        client.deleteWorkoutTotals(totals)
    }

    private suspend fun requireWritableClient(dataType: String): HealthConnectClient {
        val context = NitroModules.applicationContext
            ?: throw NitroHealthException(
                NitroHealthErrorCode.INTERNAL,
                "Android application context is unavailable"
            )

        if (getAvailability().status != NativeHealthAvailabilityStatus.AVAILABLE) {
            throw NitroHealthException(
                NitroHealthErrorCode.UNAVAILABLE,
                "Health Connect is not available"
            )
        }

        val client = HealthConnectClient.getOrCreate(context)
        requireWritePermission(client, dataType)

        return client
    }

    private suspend fun requireWritePermission(client: HealthConnectClient, dataType: String) {
        client.requireDataTypeSupport(dataType)
        val descriptor = healthDataTypeDescriptorFor(dataType)
        val permission = HealthPermission.getWritePermission(descriptor.recordType)
        if (!client.permissionController.getGrantedPermissions().contains(permission)) {
            throw NitroHealthException(
                NitroHealthErrorCode.PERMISSION_REQUIRED,
                "Missing permission to write ${descriptor.permissionLabel}"
            )
        }
    }

    private suspend fun requireReadPermission(client: HealthConnectClient, dataType: String) {
        client.requireDataTypeSupport(dataType)
        val descriptor = healthDataTypeDescriptorFor(dataType)
        val permission = HealthPermission.getReadPermission(descriptor.recordType)
        if (!client.permissionController.getGrantedPermissions().contains(permission)) {
            throw NitroHealthException(
                NitroHealthErrorCode.PERMISSION_REQUIRED,
                "Missing permission to read ${descriptor.permissionLabel}"
            )
        }
    }

    private suspend fun requireReadableClient(dataType: String): HealthConnectClient {
        val context = NitroModules.applicationContext
            ?: throw NitroHealthException(
                NitroHealthErrorCode.INTERNAL,
                "Android application context is unavailable"
            )

        if (getAvailability().status != NativeHealthAvailabilityStatus.AVAILABLE) {
            throw NitroHealthException(
                NitroHealthErrorCode.UNAVAILABLE,
                "Health Connect is not available"
            )
        }

        val client = HealthConnectClient.getOrCreate(context)
        requireReadPermission(client, dataType)

        return client
    }

    private fun <T : Record> makeSampleReadRecordsRequest(
        dataType: String,
        recordType: KClass<T>,
        query: NativeHealthDateRangeQuery
    ): ReadRecordsRequest<T> {
        val context = NitroModules.applicationContext
            ?: throw NitroHealthException(
                NitroHealthErrorCode.INTERNAL,
                "Android application context is unavailable"
            )

        return ReadRecordsRequest(
            recordType = recordType,
            timeRangeFilter = TimeRangeFilter.between(
                Instant.ofEpochMilli(query.startTimeMs.toLong()),
                Instant.ofEpochMilli(query.endTimeMs.toLong())
            ),
            dataOriginFilter = makeDataOriginFilter(query) { context.packageName },
            ascendingOrder = query.ascending,
            pageSize = query.limit.toInt(),
            pageToken = query.cursor?.let { decodeSampleCursor(it, dataType, query) }
        )
    }

}
