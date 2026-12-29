package com.nitrohealth

import androidx.health.connect.client.records.BasalBodyTemperatureRecord
import androidx.health.connect.client.records.BloodGlucoseRecord
import androidx.health.connect.client.records.BloodPressureRecord
import androidx.health.connect.client.records.BodyTemperatureMeasurementLocation
import androidx.health.connect.client.records.MealType
import androidx.health.connect.client.records.Vo2MaxRecord
import androidx.health.connect.client.records.metadata.Device
import androidx.health.connect.client.records.metadata.Metadata
import com.margelo.nitro.nitrohealth.NativeActiveEnergyBurnedSampleInput
import com.margelo.nitro.nitrohealth.NativeBloodGlucoseSampleInput
import com.margelo.nitro.nitrohealth.NativeBloodGlucoseMealType
import com.margelo.nitro.nitrohealth.NativeBloodGlucoseRelationToMeal
import com.margelo.nitro.nitrohealth.NativeBloodGlucoseSpecimenSource
import com.margelo.nitro.nitrohealth.NativeBloodPressureBodyPosition
import com.margelo.nitro.nitrohealth.NativeBloodPressureMeasurementLocation
import com.margelo.nitro.nitrohealth.NativeBloodPressureSampleInput
import com.margelo.nitro.nitrohealth.NativeBasalBodyTemperatureSampleInput
import com.margelo.nitro.nitrohealth.NativeBodyFatSampleInput
import com.margelo.nitro.nitrohealth.NativeBodyTemperatureSampleInput
import com.margelo.nitro.nitrohealth.NativeBodyMassSampleInput
import com.margelo.nitro.nitrohealth.NativeDistanceSampleInput
import com.margelo.nitro.nitrohealth.NativeDistanceScope
import com.margelo.nitro.nitrohealth.NativeFloorsClimbedSampleInput
import com.margelo.nitro.nitrohealth.NativeHeartRateSampleInput
import com.margelo.nitro.nitrohealth.NativeHealthDeviceType
import com.margelo.nitro.nitrohealth.NativeHealthRecordingMethod
import com.margelo.nitro.nitrohealth.NativeHeightSampleInput
import com.margelo.nitro.nitrohealth.NativeHydrationSampleInput
import com.margelo.nitro.nitrohealth.NativeLeanBodyMassSampleInput
import com.margelo.nitro.nitrohealth.NativeNutritionMealType
import com.margelo.nitro.nitrohealth.NativeNutritionSampleInput
import com.margelo.nitro.nitrohealth.NativeOxygenSaturationSampleInput
import com.margelo.nitro.nitrohealth.NativeRespiratoryRateSampleInput
import com.margelo.nitro.nitrohealth.NativeRestingHeartRateSampleInput
import com.margelo.nitro.nitrohealth.NativeStepSampleInput
import com.margelo.nitro.nitrohealth.NativeVo2MaxSampleInput
import com.margelo.nitro.nitrohealth.NativeAndroidVo2MaxMeasurementMethod
import java.time.Instant
import java.time.ZoneId
import java.time.ZoneOffset
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertThrows
import org.junit.Test

class SampleInputConvertersTest {
    private val startTimeMs = 1_767_222_000_000.0
    private val endTimeMs = 1_767_223_800_000.0

    // Omitted timeZone resolves to the device zone at write time, per instant.
    private val deviceStartOffset =
        ZoneId.systemDefault().rules.getOffset(Instant.ofEpochMilli(startTimeMs.toLong()))
    private val deviceEndOffset =
        ZoneId.systemDefault().rules.getOffset(Instant.ofEpochMilli(endTimeMs.toLong()))

    @Test
    fun toStepsRecordsMapsTimesAndCount() {
        val records = toStepsRecords(
            arrayOf(
                NativeStepSampleInput(
                    startTimeMs = startTimeMs,
                    endTimeMs = endTimeMs,
                    count = 512.0,
                    writeMetadata = makeTestWriteMetadata()
                )
            )
        )

        assertEquals(1, records.size)
        assertEquals(Instant.ofEpochMilli(startTimeMs.toLong()), records[0].startTime)
        assertEquals(Instant.ofEpochMilli(endTimeMs.toLong()), records[0].endTime)
        assertEquals(512L, records[0].count)
    }

    @Test
    fun toStepsRecordsResolvesExplicitZonePerInstantAcrossDaylightSaving() {
        // America/New_York springs forward on 2026-03-08: 06:30Z is still EST, 07:30Z is EDT.
        val dstStartMs = Instant.parse("2026-03-08T06:30:00Z").toEpochMilli().toDouble()
        val dstEndMs = Instant.parse("2026-03-08T07:30:00Z").toEpochMilli().toDouble()
        val records = toStepsRecords(
            arrayOf(
                NativeStepSampleInput(
                    startTimeMs = dstStartMs,
                    endTimeMs = dstEndMs,
                    count = 100.0,
                    writeMetadata = makeTestWriteMetadata(timeZone = "America/New_York")
                )
            )
        )

        assertEquals(ZoneOffset.of("-05:00"), records[0].startZoneOffset)
        assertEquals(ZoneOffset.of("-04:00"), records[0].endZoneOffset)
    }

    @Test
    fun toStepsRecordsRejectsInvalidTimeZone() {
        assertThrows(NitroHealthException::class.java) {
            toStepsRecords(
                arrayOf(
                    NativeStepSampleInput(
                        startTimeMs = startTimeMs,
                        endTimeMs = endTimeMs,
                        count = 1.0,
                        writeMetadata = makeTestWriteMetadata(timeZone = "Not/A_Zone")
                    )
                )
            )
        }
    }

    @Test
    fun toDistanceRecordsMapsMeters() {
        val records = toDistanceRecords(
            arrayOf(
                NativeDistanceSampleInput(
                    startTimeMs = startTimeMs,
                    endTimeMs = endTimeMs,
                    distanceMeters = 1250.5,
                    scope = NativeDistanceScope.WALKINGRUNNING,
                    writeMetadata = makeTestWriteMetadata()
                )
            )
        )

        assertEquals(1, records.size)
        assertEquals(1250.5, records[0].distance.inMeters, 0.0)
    }

    @Test
    fun toDistanceRecordsRejectsNonWalkingRunningInputScope() {
        val error = assertThrows(NitroHealthException::class.java) {
            toDistanceRecords(
                arrayOf(
                    NativeDistanceSampleInput(
                        startTimeMs = startTimeMs,
                        endTimeMs = endTimeMs,
                        distanceMeters = 1250.5,
                        scope = NativeDistanceScope.ACTIVITYUNSPECIFIED,
                        writeMetadata = makeTestWriteMetadata()
                    )
                )
            )
        }

        assertEquals("samples[0].scope must be walkingRunning", error.detail)
    }

    @Test
    fun toActiveCaloriesBurnedRecordsMapsKilocalories() {
        val records = toActiveCaloriesBurnedRecords(
            arrayOf(
                NativeActiveEnergyBurnedSampleInput(
                    startTimeMs = startTimeMs,
                    endTimeMs = endTimeMs,
                    kilocalories = 215.25,
                    writeMetadata = makeTestWriteMetadata()
                )
            )
        )

        assertEquals(1, records.size)
        assertEquals(215.25, records[0].energy.inKilocalories, 0.0)
    }

    @Test
    fun toHydrationRecordsMapsMillilitersAndSyncMetadata() {
        val records = toHydrationRecords(
            arrayOf(
                NativeHydrationSampleInput(
                    startTimeMs = startTimeMs,
                    endTimeMs = endTimeMs,
                    milliliters = 250.5,
                    writeMetadata = makeTestWriteMetadata(
                        syncId = "hydration-sync",
                        syncVersion = 2.0
                    )
                )
            )
        )

        assertEquals(1, records.size)
        assertEquals(Instant.ofEpochMilli(startTimeMs.toLong()), records[0].startTime)
        assertEquals(Instant.ofEpochMilli(endTimeMs.toLong()), records[0].endTime)
        assertEquals(250.5, records[0].volume.inMilliliters, 0.0)
        assertEquals("hydration-sync", records[0].metadata.clientRecordId)
        assertEquals(2L, records[0].metadata.clientRecordVersion)
    }

    @Test
    fun toFloorsClimbedRecordsMapsIntervalFloors() {
        val records = toFloorsClimbedRecords(
            arrayOf(
                NativeFloorsClimbedSampleInput(
                    startTimeMs = startTimeMs,
                    endTimeMs = endTimeMs,
                    floors = 12.5,
                    writeMetadata = makeTestWriteMetadata()
                )
            )
        )

        assertEquals(1, records.size)
        assertEquals(Instant.ofEpochMilli(startTimeMs.toLong()), records[0].startTime)
        assertEquals(Instant.ofEpochMilli(endTimeMs.toLong()), records[0].endTime)
        assertEquals(deviceStartOffset, records[0].startZoneOffset)
        assertEquals(deviceEndOffset, records[0].endZoneOffset)
        assertEquals(12.5, records[0].floors, 0.0)
    }

    @Test
    fun toHeartRateRecordsCreatesOneSingleSampleRecordPerReading() {
        val secondTimeMs = startTimeMs + 60_000

        val records = toHeartRateRecords(
            arrayOf(
                NativeHeartRateSampleInput(
                    timeMs = startTimeMs,
                    bpm = 72.0,
                    writeMetadata = makeTestWriteMetadata()
                ),
                NativeHeartRateSampleInput(
                    timeMs = secondTimeMs,
                    bpm = 138.0,
                    writeMetadata = makeTestWriteMetadata()
                )
            )
        )

        assertEquals(2, records.size)
        assertEquals(1, records[0].samples.size)
        assertEquals(Instant.ofEpochMilli(startTimeMs.toLong()), records[0].startTime)
        assertEquals(records[0].startTime, records[0].endTime)
        assertEquals(Instant.ofEpochMilli(startTimeMs.toLong()), records[0].samples[0].time)
        assertEquals(72L, records[0].samples[0].beatsPerMinute)
        assertEquals(138L, records[1].samples[0].beatsPerMinute)
    }

    @Test
    fun toHeartRateRecordsRoundsFractionalBpmToNearest() {
        val records = toHeartRateRecords(
            arrayOf(
                NativeHeartRateSampleInput(
                    timeMs = startTimeMs,
                    bpm = 72.9,
                    writeMetadata = makeTestWriteMetadata()
                ),
                NativeHeartRateSampleInput(
                    timeMs = startTimeMs,
                    bpm = 72.4,
                    writeMetadata = makeTestWriteMetadata()
                )
            )
        )

        assertEquals(73L, records[0].samples[0].beatsPerMinute)
        assertEquals(72L, records[1].samples[0].beatsPerMinute)
    }

    @Test
    fun toWeightRecordsMapsPointInTimeKilograms() {
        val records = toWeightRecords(
            arrayOf(
                NativeBodyMassSampleInput(
                    timeMs = startTimeMs,
                    kilograms = 72.5,
                    writeMetadata = makeTestWriteMetadata()
                )
            )
        )

        assertEquals(1, records.size)
        assertEquals(Instant.ofEpochMilli(startTimeMs.toLong()), records[0].time)
        assertEquals(72.5, records[0].weight.inKilograms, 0.0)
    }

    @Test
    fun toRestingHeartRateRecordsMapsPointInTimeBpm() {
        val records = toRestingHeartRateRecords(
            arrayOf(
                NativeRestingHeartRateSampleInput(
                    timeMs = startTimeMs,
                    bpm = 58.0,
                    writeMetadata = makeTestWriteMetadata()
                )
            )
        )

        assertEquals(1, records.size)
        assertEquals(Instant.ofEpochMilli(startTimeMs.toLong()), records[0].time)
        assertEquals(58L, records[0].beatsPerMinute)
    }

    @Test
    fun toRestingHeartRateRecordsRoundsFractionalBpmToNearest() {
        val records = toRestingHeartRateRecords(
            arrayOf(
                NativeRestingHeartRateSampleInput(
                    timeMs = startTimeMs,
                    bpm = 58.9,
                    writeMetadata = makeTestWriteMetadata()
                ),
                NativeRestingHeartRateSampleInput(
                    timeMs = startTimeMs,
                    bpm = 58.4,
                    writeMetadata = makeTestWriteMetadata()
                )
            )
        )

        assertEquals(59L, records[0].beatsPerMinute)
        assertEquals(58L, records[1].beatsPerMinute)
    }

    @Test
    fun toNutritionRecordsMapsEveryFieldAndSyncMetadata() {
        val records = toNutritionRecords(
            arrayOf(
                NativeNutritionSampleInput(
                    startTimeMs = startTimeMs,
                    endTimeMs = endTimeMs,
                    writeMetadata = makeTestWriteMetadata(
                        syncId = "nutrition-sync",
                        syncVersion = 3.0
                    ),
                    foodName = "Chicken salad",
                    mealType = NativeNutritionMealType.LUNCH,
                    energyKilocalories = 640.0,
                    proteinGrams = 42.0,
                    totalCarbohydrateGrams = 38.5,
                    totalFatGrams = 22.0,
                    dietaryFiberGrams = 6.0,
                    sugarGrams = 9.5,
                    sodiumMilligrams = 820.0,
                    saturatedFatGrams = 3.5,
                    cholesterolMilligrams = 95.0,
                    potassiumMilligrams = 710.0,
                    caffeineMilligrams = 40.0
                )
            )
        )

        assertEquals(1, records.size)
        assertEquals(Instant.ofEpochMilli(startTimeMs.toLong()), records[0].startTime)
        assertEquals(Instant.ofEpochMilli(endTimeMs.toLong()), records[0].endTime)
        assertEquals("Chicken salad", records[0].name)
        assertEquals(MealType.MEAL_TYPE_LUNCH, records[0].mealType)
        assertEquals(640.0, records[0].energy!!.inKilocalories, 0.0001)
        assertEquals(42.0, records[0].protein!!.inGrams, 0.0001)
        assertEquals(38.5, records[0].totalCarbohydrate!!.inGrams, 0.0001)
        assertEquals(22.0, records[0].totalFat!!.inGrams, 0.0001)
        assertEquals(6.0, records[0].dietaryFiber!!.inGrams, 0.0001)
        assertEquals(9.5, records[0].sugar!!.inGrams, 0.0001)
        assertEquals(820.0, records[0].sodium!!.inMilligrams, 0.0001)
        assertEquals(3.5, records[0].saturatedFat!!.inGrams, 0.0001)
        assertEquals(95.0, records[0].cholesterol!!.inMilligrams, 0.0001)
        assertEquals(710.0, records[0].potassium!!.inMilligrams, 0.0001)
        assertEquals(40.0, records[0].caffeine!!.inMilligrams, 0.0001)
        assertEquals("nutrition-sync", records[0].metadata.clientRecordId)
        assertEquals(3L, records[0].metadata.clientRecordVersion)
    }

    @Test
    fun toNutritionRecordsLeavesAbsentFieldsNullAndMealTypeUnknown() {
        val record = toNutritionRecords(
            arrayOf(
                NativeNutritionSampleInput(
                    startTimeMs = startTimeMs,
                    endTimeMs = endTimeMs,
                    writeMetadata = makeTestWriteMetadata(),
                    foodName = null,
                    mealType = null,
                    energyKilocalories = null,
                    proteinGrams = 30.0,
                    totalCarbohydrateGrams = null,
                    totalFatGrams = null,
                    dietaryFiberGrams = null,
                    sugarGrams = null,
                    sodiumMilligrams = null,
                    saturatedFatGrams = null,
                    cholesterolMilligrams = null,
                    potassiumMilligrams = null,
                    caffeineMilligrams = null
                )
            )
        ).single()

        assertEquals(30.0, record.protein!!.inGrams, 0.0001)
        assertNull(record.energy)
        assertNull(record.totalCarbohydrate)
        assertNull(record.totalFat)
        assertNull(record.dietaryFiber)
        assertNull(record.sugar)
        assertNull(record.sodium)
        assertNull(record.saturatedFat)
        assertNull(record.cholesterol)
        assertNull(record.potassium)
        assertNull(record.caffeine)
        assertNull(record.name)
        assertEquals(MealType.MEAL_TYPE_UNKNOWN, record.mealType)
    }

    @Test
    fun toBloodPressureRecordsMapsPointInTimeValuesWithUnknownEnumFieldsByDefault() {
        val records = toBloodPressureRecords(
            arrayOf(
                NativeBloodPressureSampleInput(
                    timeMs = startTimeMs,
                    systolicMmHg = 118.0,
                    diastolicMmHg = 76.0,
                    writeMetadata = makeTestWriteMetadata(),
                    androidBodyPosition = null,
                    androidMeasurementLocation = null
                )
            )
        )

        assertEquals(1, records.size)
        assertEquals(Instant.ofEpochMilli(startTimeMs.toLong()), records[0].time)
        assertEquals(deviceStartOffset, records[0].zoneOffset)
        assertEquals(118.0, records[0].systolic.inMillimetersOfMercury, 0.0)
        assertEquals(76.0, records[0].diastolic.inMillimetersOfMercury, 0.0)
        assertEquals(BloodPressureRecord.BODY_POSITION_UNKNOWN, records[0].bodyPosition)
        assertEquals(BloodPressureRecord.MEASUREMENT_LOCATION_UNKNOWN, records[0].measurementLocation)
    }

    @Test
    fun toBloodPressureRecordsMapsAndroidMetadataFields() {
        val record = toBloodPressureRecords(
            arrayOf(
                NativeBloodPressureSampleInput(
                    timeMs = startTimeMs,
                    systolicMmHg = 118.0,
                    diastolicMmHg = 76.0,
                    writeMetadata = makeTestWriteMetadata(),
                    androidBodyPosition = NativeBloodPressureBodyPosition.SITTINGDOWN,
                    androidMeasurementLocation =
                        NativeBloodPressureMeasurementLocation.LEFTUPPERARM
                )
            )
        ).single()

        assertEquals(BloodPressureRecord.BODY_POSITION_SITTING_DOWN, record.bodyPosition)
        assertEquals(
            BloodPressureRecord.MEASUREMENT_LOCATION_LEFT_UPPER_ARM,
            record.measurementLocation
        )
    }

    @Test
    fun toBloodGlucoseRecordsMapsPointInTimeLevelWithUnknownEnumFields() {
        val records = toBloodGlucoseRecords(
            arrayOf(
                NativeBloodGlucoseSampleInput(
                    timeMs = startTimeMs,
                    millimolesPerLiter = 5.4,
                    writeMetadata = makeTestWriteMetadata(),
                    androidSpecimenSource = null,
                    androidMealType = null,
                    androidRelationToMeal = null,
                    iosMealTime = null
                )
            )
        )

        assertEquals(1, records.size)
        assertEquals(Instant.ofEpochMilli(startTimeMs.toLong()), records[0].time)
        assertEquals(deviceStartOffset, records[0].zoneOffset)
        assertEquals(5.4, records[0].level.inMillimolesPerLiter, 0.0)
        assertEquals(BloodGlucoseRecord.SPECIMEN_SOURCE_UNKNOWN, records[0].specimenSource)
        assertEquals(MealType.MEAL_TYPE_UNKNOWN, records[0].mealType)
        assertEquals(BloodGlucoseRecord.RELATION_TO_MEAL_UNKNOWN, records[0].relationToMeal)
    }

    @Test
    fun toBloodGlucoseRecordsMapsAndroidMetadataFields() {
        val record = toBloodGlucoseRecords(
            arrayOf(
                NativeBloodGlucoseSampleInput(
                    timeMs = startTimeMs,
                    millimolesPerLiter = 5.4,
                    writeMetadata = makeTestWriteMetadata(),
                    androidSpecimenSource = NativeBloodGlucoseSpecimenSource.CAPILLARYBLOOD,
                    androidMealType = NativeBloodGlucoseMealType.BREAKFAST,
                    androidRelationToMeal = NativeBloodGlucoseRelationToMeal.BEFOREMEAL,
                    iosMealTime = null
                )
            )
        ).single()

        assertEquals(BloodGlucoseRecord.SPECIMEN_SOURCE_CAPILLARY_BLOOD, record.specimenSource)
        assertEquals(MealType.MEAL_TYPE_BREAKFAST, record.mealType)
        assertEquals(BloodGlucoseRecord.RELATION_TO_MEAL_BEFORE_MEAL, record.relationToMeal)
    }

    @Test
    fun toBodyTemperatureRecordsMapsPointInTimeCelsiusWithUnknownLocation() {
        val records = toBodyTemperatureRecords(
            arrayOf(
                NativeBodyTemperatureSampleInput(
                    timeMs = startTimeMs,
                    celsius = 36.6,
                    writeMetadata = makeTestWriteMetadata(),
                    androidMeasurementLocation = null,
                    iosSensorLocation = null
                )
            )
        )

        assertEquals(1, records.size)
        assertEquals(Instant.ofEpochMilli(startTimeMs.toLong()), records[0].time)
        assertEquals(deviceStartOffset, records[0].zoneOffset)
        assertEquals(36.6, records[0].temperature.inCelsius, 0.0)
        assertEquals(
            BodyTemperatureMeasurementLocation.MEASUREMENT_LOCATION_UNKNOWN,
            records[0].measurementLocation
        )
    }

    @Test
    fun toRespiratoryRateRecordsMapsPointInTimeBreathsPerMinute() {
        val records = toRespiratoryRateRecords(
            arrayOf(
                NativeRespiratoryRateSampleInput(
                    timeMs = startTimeMs,
                    breathsPerMinute = 16.5,
                    writeMetadata = makeTestWriteMetadata()
                )
            )
        )

        assertEquals(1, records.size)
        assertEquals(Instant.ofEpochMilli(startTimeMs.toLong()), records[0].time)
        assertEquals(deviceStartOffset, records[0].zoneOffset)
        assertEquals(16.5, records[0].rate, 0.0)
    }

    @Test
    fun toBodyFatRecordsMapsPointInTimePercentage() {
        val records = toBodyFatRecords(
            arrayOf(
                NativeBodyFatSampleInput(
                    timeMs = startTimeMs,
                    percentage = 18.5,
                    writeMetadata = makeTestWriteMetadata()
                )
            )
        )

        assertEquals(1, records.size)
        assertEquals(Instant.ofEpochMilli(startTimeMs.toLong()), records[0].time)
        assertEquals(deviceStartOffset, records[0].zoneOffset)
        assertEquals(18.5, records[0].percentage.value, 0.0)
    }

    @Test
    fun toLeanBodyMassRecordsMapsPointInTimeKilograms() {
        val records = toLeanBodyMassRecords(
            arrayOf(
                NativeLeanBodyMassSampleInput(
                    timeMs = startTimeMs,
                    kilograms = 55.4,
                    writeMetadata = makeTestWriteMetadata()
                )
            )
        )

        assertEquals(1, records.size)
        assertEquals(Instant.ofEpochMilli(startTimeMs.toLong()), records[0].time)
        assertEquals(deviceStartOffset, records[0].zoneOffset)
        assertEquals(55.4, records[0].mass.inKilograms, 0.0)
    }

    @Test
    fun toBasalBodyTemperatureRecordsMapsPointInTimeCelsiusWithUnknownLocation() {
        val records = toBasalBodyTemperatureRecords(
            arrayOf(
                NativeBasalBodyTemperatureSampleInput(
                    timeMs = startTimeMs,
                    celsius = 36.4,
                    writeMetadata = makeTestWriteMetadata(),
                    androidMeasurementLocation = null,
                    iosSensorLocation = null
                )
            )
        )

        assertEquals(1, records.size)
        assertEquals(Instant.ofEpochMilli(startTimeMs.toLong()), records[0].time)
        assertEquals(deviceStartOffset, records[0].zoneOffset)
        assertEquals(36.4, records[0].temperature.inCelsius, 0.0)
        assertEquals(
            BodyTemperatureMeasurementLocation.MEASUREMENT_LOCATION_UNKNOWN,
            records[0].measurementLocation
        )
    }

    @Test
    fun toOxygenSaturationRecordsMapsPointInTimePercentage() {
        val records = toOxygenSaturationRecords(
            arrayOf(
                NativeOxygenSaturationSampleInput(
                    timeMs = startTimeMs,
                    percentage = 97.5,
                    writeMetadata = makeTestWriteMetadata()
                )
            )
        )

        assertEquals(1, records.size)
        assertEquals(Instant.ofEpochMilli(startTimeMs.toLong()), records[0].time)
        assertEquals(97.5, records[0].percentage.value, 0.0)
    }

    @Test
    fun toHeightRecordsMapsPointInTimeMeters() {
        val records = toHeightRecords(
            arrayOf(
                NativeHeightSampleInput(
                    timeMs = startTimeMs,
                    meters = 1.78,
                    writeMetadata = makeTestWriteMetadata()
                )
            )
        )

        assertEquals(1, records.size)
        assertEquals(Instant.ofEpochMilli(startTimeMs.toLong()), records[0].time)
        assertEquals(1.78, records[0].height.inMeters, 0.0)
    }

    @Test
    fun toVo2MaxRecordsMapsPointInTimeMillilitersPerKilogramPerMinute() {
        val records = toVo2MaxRecords(
            arrayOf(
                NativeVo2MaxSampleInput(
                    timeMs = startTimeMs,
                    millilitersPerKilogramPerMinute = 42.5,
                    writeMetadata = makeTestWriteMetadata(),
                    androidMeasurementMethod =
                        NativeAndroidVo2MaxMeasurementMethod.MULTISTAGEFITNESSTEST,
                    iosTestType = null
                )
            )
        )

        assertEquals(1, records.size)
        assertEquals(Instant.ofEpochMilli(startTimeMs.toLong()), records[0].time)
        assertEquals(deviceStartOffset, records[0].zoneOffset)
        assertEquals(42.5, records[0].vo2MillilitersPerMinuteKilogram, 0.0)
        assertEquals(
            Vo2MaxRecord.MEASUREMENT_METHOD_MULTISTAGE_FITNESS_TEST,
            records[0].measurementMethod
        )
    }

    @Test
    fun allConvertersPreserveUnknownUnkeyedMetadata() {
        val metadata = metadataFromAllConverters(
            recordingMethod = null,
            syncId = null,
            syncVersion = null
        )

        assertEquals(18, metadata.size)
        metadata.forEach {
            assertNull(it.clientRecordId)
            assertEquals(0L, it.clientRecordVersion)
            assertEquals(Metadata.RECORDING_METHOD_UNKNOWN, it.recordingMethod)
        }
    }

    @Test
    fun allConvertersMapVersionedSyncMetadata() {
        val metadata = metadataFromAllConverters(
            recordingMethod = null,
            syncId = "sample-sync-id",
            syncVersion = 42.0
        )

        assertEquals(18, metadata.size)
        metadata.forEach {
            assertEquals("sample-sync-id", it.clientRecordId)
            assertEquals(42L, it.clientRecordVersion)
            assertEquals(Metadata.RECORDING_METHOD_UNKNOWN, it.recordingMethod)
        }
    }

    @Test
    fun allConvertersMapEveryRecordingMethod() {
        val values = listOf(
            NativeHealthRecordingMethod.MANUAL to Metadata.RECORDING_METHOD_MANUAL_ENTRY,
            NativeHealthRecordingMethod.ACTIVELYRECORDED to
                Metadata.RECORDING_METHOD_ACTIVELY_RECORDED,
            NativeHealthRecordingMethod.AUTOMATICALLYRECORDED to
                Metadata.RECORDING_METHOD_AUTOMATICALLY_RECORDED,
            NativeHealthRecordingMethod.UNKNOWN to Metadata.RECORDING_METHOD_UNKNOWN
        )

        values.forEach { (native, healthConnect) ->
            val metadata = metadataFromAllConverters(
                recordingMethod = native,
                syncId = null,
                syncVersion = null
            )

            assertEquals(18, metadata.size)
            metadata.forEach { assertEquals(healthConnect, it.recordingMethod) }
        }
    }

    @Test
    fun allConvertersPreserveDeviceProvenance() {
        val metadata = metadataFromAllConverters(
            recordingMethod = NativeHealthRecordingMethod.AUTOMATICALLYRECORDED,
            syncId = null,
            syncVersion = null,
            deviceType = NativeHealthDeviceType.SMARTDISPLAY,
            deviceManufacturer = "Example",
            deviceModel = "Sensor Hub"
        )

        assertEquals(18, metadata.size)
        metadata.forEach {
            assertEquals(Device.TYPE_SMART_DISPLAY, it.device?.type)
            assertEquals("Example", it.device?.manufacturer)
            assertEquals("Sensor Hub", it.device?.model)
        }
    }

    @Test
    fun toHeartRateRecordsSetsSyncMetadataOnParentRecord() {
        val record = toHeartRateRecords(
            arrayOf(
                NativeHeartRateSampleInput(
                    timeMs = startTimeMs,
                    bpm = 72.0,
                    writeMetadata = makeTestWriteMetadata(
                        syncId = "heart-rate-sync-id",
                        syncVersion = 7.0
                    )
                )
            )
        ).single()

        assertEquals("heart-rate-sync-id", record.metadata.clientRecordId)
        assertEquals(7L, record.metadata.clientRecordVersion)
        assertEquals(Metadata.RECORDING_METHOD_UNKNOWN, record.metadata.recordingMethod)
        assertEquals(1, record.samples.size)
    }

    private fun metadataFromAllConverters(
        recordingMethod: NativeHealthRecordingMethod?,
        syncId: String?,
        syncVersion: Double?,
        deviceType: NativeHealthDeviceType? = null,
        deviceManufacturer: String? = null,
        deviceModel: String? = null
    ): List<Metadata> {
        val writeMetadata = makeTestWriteMetadata(
            deviceType = deviceType,
            deviceManufacturer = deviceManufacturer,
            deviceModel = deviceModel,
            recordingMethod = recordingMethod,
            syncId = syncId,
            syncVersion = syncVersion
        )
        return listOf(
            toStepsRecords(
                arrayOf(
                    NativeStepSampleInput(
                        startTimeMs = startTimeMs,
                        endTimeMs = endTimeMs,
                        count = 512.0,
                        writeMetadata = writeMetadata
                    )
                )
            ).single().metadata,
            toDistanceRecords(
                arrayOf(
                    NativeDistanceSampleInput(
                        startTimeMs = startTimeMs,
                        endTimeMs = endTimeMs,
                        distanceMeters = 1250.5,
                        scope = NativeDistanceScope.WALKINGRUNNING,
                        writeMetadata = writeMetadata
                    )
                )
            ).single().metadata,
            toActiveCaloriesBurnedRecords(
                arrayOf(
                    NativeActiveEnergyBurnedSampleInput(
                        startTimeMs = startTimeMs,
                        endTimeMs = endTimeMs,
                        kilocalories = 215.25,
                        writeMetadata = writeMetadata
                    )
                )
            ).single().metadata,
            toHydrationRecords(
                arrayOf(
                    NativeHydrationSampleInput(
                        startTimeMs = startTimeMs,
                        endTimeMs = endTimeMs,
                        milliliters = 250.5,
                        writeMetadata = writeMetadata
                    )
                )
            ).single().metadata,
            toFloorsClimbedRecords(
                arrayOf(
                    NativeFloorsClimbedSampleInput(
                        startTimeMs = startTimeMs,
                        endTimeMs = endTimeMs,
                        floors = 12.5,
                        writeMetadata = writeMetadata
                    )
                )
            ).single().metadata,
            toHeartRateRecords(
                arrayOf(
                    NativeHeartRateSampleInput(
                        timeMs = startTimeMs,
                        bpm = 72.0,
                        writeMetadata = writeMetadata
                    )
                )
            ).single().metadata,
            toWeightRecords(
                arrayOf(
                    NativeBodyMassSampleInput(
                        timeMs = startTimeMs,
                        kilograms = 72.5,
                        writeMetadata = writeMetadata
                    )
                )
            ).single().metadata,
            toRestingHeartRateRecords(
                arrayOf(
                    NativeRestingHeartRateSampleInput(
                        timeMs = startTimeMs,
                        bpm = 58.0,
                        writeMetadata = writeMetadata
                    )
                )
            ).single().metadata,
            toBloodPressureRecords(
                arrayOf(
                    NativeBloodPressureSampleInput(
                        timeMs = startTimeMs,
                        systolicMmHg = 118.0,
                        diastolicMmHg = 76.0,
                        writeMetadata = writeMetadata,
                        androidBodyPosition = null,
                        androidMeasurementLocation = null
                    )
                )
            ).single().metadata,
            toBloodGlucoseRecords(
                arrayOf(
                    NativeBloodGlucoseSampleInput(
                        timeMs = startTimeMs,
                        millimolesPerLiter = 5.4,
                        writeMetadata = writeMetadata,
                        androidSpecimenSource = null,
                        androidMealType = null,
                        androidRelationToMeal = null,
                        iosMealTime = null
                    )
                )
            ).single().metadata,
            toBodyTemperatureRecords(
                arrayOf(
                    NativeBodyTemperatureSampleInput(
                        timeMs = startTimeMs,
                        celsius = 36.6,
                        writeMetadata = writeMetadata,
                        androidMeasurementLocation = null,
                        iosSensorLocation = null
                    )
                )
            ).single().metadata,
            toRespiratoryRateRecords(
                arrayOf(
                    NativeRespiratoryRateSampleInput(
                        timeMs = startTimeMs,
                        breathsPerMinute = 16.5,
                        writeMetadata = writeMetadata
                    )
                )
            ).single().metadata,
            toBodyFatRecords(
                arrayOf(
                    NativeBodyFatSampleInput(
                        timeMs = startTimeMs,
                        percentage = 18.5,
                        writeMetadata = writeMetadata
                    )
                )
            ).single().metadata,
            toLeanBodyMassRecords(
                arrayOf(
                    NativeLeanBodyMassSampleInput(
                        timeMs = startTimeMs,
                        kilograms = 55.4,
                        writeMetadata = writeMetadata
                    )
                )
            ).single().metadata,
            toBasalBodyTemperatureRecords(
                arrayOf(
                    NativeBasalBodyTemperatureSampleInput(
                        timeMs = startTimeMs,
                        celsius = 36.4,
                        writeMetadata = writeMetadata,
                        androidMeasurementLocation = null,
                        iosSensorLocation = null
                    )
                )
            ).single().metadata,
            toOxygenSaturationRecords(
                arrayOf(
                    NativeOxygenSaturationSampleInput(
                        timeMs = startTimeMs,
                        percentage = 97.5,
                        writeMetadata = writeMetadata
                    )
                )
            ).single().metadata,
            toHeightRecords(
                arrayOf(
                    NativeHeightSampleInput(
                        timeMs = startTimeMs,
                        meters = 1.78,
                        writeMetadata = writeMetadata
                    )
                )
            ).single().metadata,
            toVo2MaxRecords(
                arrayOf(
                    NativeVo2MaxSampleInput(
                        timeMs = startTimeMs,
                        millilitersPerKilogramPerMinute = 42.5,
                        writeMetadata = writeMetadata,
                        androidMeasurementMethod = null,
                        iosTestType = null
                    )
                )
            ).single().metadata
        )
    }
}
