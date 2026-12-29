//
//  SampleInputMapping.swift
//  Pods
//
//  Created by Adrian White on 7/19/2026.
//

import Foundation
import HealthKit

func makeStepQuantitySamples(
    samples: [NativeStepSampleInput],
    quantityType: HKQuantityType
) throws -> [HKQuantitySample] {
    return try samples.map { sample in
        HKQuantitySample(
            type: quantityType,
            quantity: HKQuantity(unit: HKUnit.count(), doubleValue: sample.count),
            start: Date(timeIntervalSince1970: sample.startTimeMs / 1000),
            end: Date(timeIntervalSince1970: sample.endTimeMs / 1000),
            device: sample.writeMetadata.healthKitDevice,
            metadata: try sample.writeMetadata.healthKitMetadata()
        )
    }
}

func makeDistanceQuantitySamples(
    samples: [NativeDistanceSampleInput],
    quantityType: HKQuantityType
) throws -> [HKQuantitySample] {
    return try samples.map { sample in
        HKQuantitySample(
            type: quantityType,
            quantity: HKQuantity(unit: HKUnit.meter(), doubleValue: sample.distanceMeters),
            start: Date(timeIntervalSince1970: sample.startTimeMs / 1000),
            end: Date(timeIntervalSince1970: sample.endTimeMs / 1000),
            device: sample.writeMetadata.healthKitDevice,
            metadata: try sample.writeMetadata.healthKitMetadata()
        )
    }
}

func makeActiveEnergyBurnedQuantitySamples(
    samples: [NativeActiveEnergyBurnedSampleInput],
    quantityType: HKQuantityType
) throws -> [HKQuantitySample] {
    return try samples.map { sample in
        HKQuantitySample(
            type: quantityType,
            quantity: HKQuantity(unit: HKUnit.kilocalorie(), doubleValue: sample.kilocalories),
            start: Date(timeIntervalSince1970: sample.startTimeMs / 1000),
            end: Date(timeIntervalSince1970: sample.endTimeMs / 1000),
            device: sample.writeMetadata.healthKitDevice,
            metadata: try sample.writeMetadata.healthKitMetadata()
        )
    }
}

func makeHydrationQuantitySamples(
    samples: [NativeHydrationSampleInput],
    quantityType: HKQuantityType
) throws -> [HKQuantitySample] {
    return try samples.map { sample in
        HKQuantitySample(
            type: quantityType,
            quantity: HKQuantity(
                unit: HKUnit.literUnit(with: .milli),
                doubleValue: sample.milliliters
            ),
            start: Date(timeIntervalSince1970: sample.startTimeMs / 1000),
            end: Date(timeIntervalSince1970: sample.endTimeMs / 1000),
            device: sample.writeMetadata.healthKitDevice,
            metadata: try sample.writeMetadata.healthKitMetadata()
        )
    }
}

func makeFloorsClimbedQuantitySamples(
    samples: [NativeFloorsClimbedSampleInput],
    quantityType: HKQuantityType
) throws -> [HKQuantitySample] {
    return try samples.map { sample in
        HKQuantitySample(
            type: quantityType,
            quantity: HKQuantity(unit: HKUnit.count(), doubleValue: sample.floors),
            start: Date(timeIntervalSince1970: sample.startTimeMs / 1000),
            end: Date(timeIntervalSince1970: sample.endTimeMs / 1000),
            device: sample.writeMetadata.healthKitDevice,
            metadata: try sample.writeMetadata.healthKitMetadata()
        )
    }
}

func makeHeartRateQuantitySamples(
    samples: [NativeHeartRateSampleInput],
    quantityType: HKQuantityType
) throws -> [HKQuantitySample] {
    let bpmUnit = HKUnit.count().unitDivided(by: HKUnit.minute())

    return try samples.map { sample in
        let date = Date(timeIntervalSince1970: sample.timeMs / 1000)

        return HKQuantitySample(
            type: quantityType,
            quantity: HKQuantity(unit: bpmUnit, doubleValue: sample.bpm),
            start: date,
            end: date,
            device: sample.writeMetadata.healthKitDevice,
            metadata: try sample.writeMetadata.healthKitMetadata()
        )
    }
}

// Sync identity goes on the correlation AND both member samples (with derived member ids)
// so a versioned re-save replaces all three objects in one call; correlation-only identity
// would orphan the previous members as stray systolic/diastolic samples.
func makeBloodPressureCorrelations(
    samples: [NativeBloodPressureSampleInput],
    correlationType: HKCorrelationType,
    quantityTypes: (systolic: HKQuantityType, diastolic: HKQuantityType)
) throws -> [HKCorrelation] {
    return try samples.map { sample in
        let date = Date(timeIntervalSince1970: sample.timeMs / 1000)

        let systolic = HKQuantitySample(
            type: quantityTypes.systolic,
            quantity: HKQuantity(unit: bloodPressureMmHgUnit, doubleValue: sample.systolicMmHg),
            start: date,
            end: date,
            device: sample.writeMetadata.healthKitDevice,
            metadata: try sample.writeMetadata.healthKitMetadata(
                syncIdentifierSuffix: BloodPressureSyncSuffix.systolic
            )
        )
        let diastolic = HKQuantitySample(
            type: quantityTypes.diastolic,
            quantity: HKQuantity(unit: bloodPressureMmHgUnit, doubleValue: sample.diastolicMmHg),
            start: date,
            end: date,
            device: sample.writeMetadata.healthKitDevice,
            metadata: try sample.writeMetadata.healthKitMetadata(
                syncIdentifierSuffix: BloodPressureSyncSuffix.diastolic
            )
        )

        return HKCorrelation(
            type: correlationType,
            start: date,
            end: date,
            objects: [systolic, diastolic],
            device: sample.writeMetadata.healthKitDevice,
            metadata: try sample.writeMetadata.healthKitMetadata()
        )
    }
}

// Sync identity goes on the correlation AND every member sample (with derived member ids)
// so a versioned re-save replaces all stored objects in one call; correlation-only identity
// would orphan the previous members as stray dietary samples.
func makeNutritionCorrelations(
    samples: [NativeNutritionSampleInput],
    correlationType: HKCorrelationType
) throws -> [HKCorrelation] {
    return try samples.map { sample in
        let start = Date(timeIntervalSince1970: sample.startTimeMs / 1000)
        let end = Date(timeIntervalSince1970: sample.endTimeMs / 1000)

        let members: [HKSample] = try NutritionNutrients.all.compactMap { descriptor in
            guard let value = sample[keyPath: descriptor.inputValue] else {
                return nil
            }

            return HKQuantitySample(
                type: try makeNutritionQuantityType(descriptor),
                quantity: HKQuantity(unit: descriptor.unit, doubleValue: value),
                start: start,
                end: end,
                device: sample.writeMetadata.healthKitDevice,
                metadata: try sample.writeMetadata.healthKitMetadata(
                    syncIdentifierSuffix: descriptor.syncIdentifierSuffix
                )
            )
        }

        // JS validation requires at least one nutrient; an empty correlation would be a
        // contract violation HealthKit rejects with an opaque error, so fail loudly here.
        guard !members.isEmpty else {
            throw NitroHealthError(code: .invalidArgument, message: "A nutrition entry requires at least one nutrient value")
        }

        return HKCorrelation(
            type: correlationType,
            start: start,
            end: end,
            objects: Set(members),
            device: sample.writeMetadata.healthKitDevice,
            metadata: try sample.healthKitCorrelationMetadata()
        )
    }
}

func makeBodyMassQuantitySamples(
    samples: [NativeBodyMassSampleInput],
    quantityType: HKQuantityType
) throws -> [HKQuantitySample] {
    let kilogramUnit = HKUnit.gramUnit(with: .kilo)

    return try samples.map { sample in
        let date = Date(timeIntervalSince1970: sample.timeMs / 1000)

        return HKQuantitySample(
            type: quantityType,
            quantity: HKQuantity(unit: kilogramUnit, doubleValue: sample.kilograms),
            start: date,
            end: date,
            device: sample.writeMetadata.healthKitDevice,
            metadata: try sample.writeMetadata.healthKitMetadata()
        )
    }
}

func makeRestingHeartRateQuantitySamples(
    samples: [NativeRestingHeartRateSampleInput],
    quantityType: HKQuantityType
) throws -> [HKQuantitySample] {
    let bpmUnit = HKUnit.count().unitDivided(by: HKUnit.minute())

    return try samples.map { sample in
        let date = Date(timeIntervalSince1970: sample.timeMs / 1000)

        return HKQuantitySample(
            type: quantityType,
            quantity: HKQuantity(unit: bpmUnit, doubleValue: sample.bpm),
            start: date,
            end: date,
            device: sample.writeMetadata.healthKitDevice,
            metadata: try sample.writeMetadata.healthKitMetadata()
        )
    }
}

func makeBloodGlucoseQuantitySamples(
    samples: [NativeBloodGlucoseSampleInput],
    quantityType: HKQuantityType
) throws -> [HKQuantitySample] {
    return try samples.map { sample in
        let date = Date(timeIntervalSince1970: sample.timeMs / 1000)

        return HKQuantitySample(
            type: quantityType,
            quantity: HKQuantity(unit: bloodGlucoseMmolPerLiterUnit, doubleValue: sample.millimolesPerLiter),
            start: date,
            end: date,
            device: sample.writeMetadata.healthKitDevice,
            metadata: try sample.healthKitMetadata()
        )
    }
}

func makeBodyTemperatureQuantitySamples(
    samples: [NativeBodyTemperatureSampleInput],
    quantityType: HKQuantityType
) throws -> [HKQuantitySample] {
    return try samples.map { sample in
        let date = Date(timeIntervalSince1970: sample.timeMs / 1000)

        return HKQuantitySample(
            type: quantityType,
            quantity: HKQuantity(unit: HKUnit.degreeCelsius(), doubleValue: sample.celsius),
            start: date,
            end: date,
            device: sample.writeMetadata.healthKitDevice,
            metadata: try sample.healthKitMetadata()
        )
    }
}

func makeRespiratoryRateQuantitySamples(
    samples: [NativeRespiratoryRateSampleInput],
    quantityType: HKQuantityType
) throws -> [HKQuantitySample] {
    let breathsPerMinuteUnit = HKUnit.count().unitDivided(by: HKUnit.minute())

    return try samples.map { sample in
        let date = Date(timeIntervalSince1970: sample.timeMs / 1000)

        return HKQuantitySample(
            type: quantityType,
            quantity: HKQuantity(unit: breathsPerMinuteUnit, doubleValue: sample.breathsPerMinute),
            start: date,
            end: date,
            device: sample.writeMetadata.healthKitDevice,
            metadata: try sample.writeMetadata.healthKitMetadata()
        )
    }
}

func makeCyclingCadenceQuantitySamples(
    samples: [NativeCyclingCadenceSampleInput],
    quantityType: HKQuantityType
) throws -> [HKQuantitySample] {
    let revolutionsPerMinuteUnit = HKUnit.count().unitDivided(by: HKUnit.minute())

    return try samples.map { sample in
        let date = Date(timeIntervalSince1970: sample.timeMs / 1000)

        return HKQuantitySample(
            type: quantityType,
            quantity: HKQuantity(unit: revolutionsPerMinuteUnit, doubleValue: sample.revolutionsPerMinute),
            start: date,
            end: date,
            device: sample.writeMetadata.healthKitDevice,
            metadata: try sample.writeMetadata.healthKitMetadata()
        )
    }
}

func makeBodyFatQuantitySamples(
    samples: [NativeBodyFatSampleInput],
    quantityType: HKQuantityType
) throws -> [HKQuantitySample] {
    return try samples.map { sample in
        let date = Date(timeIntervalSince1970: sample.timeMs / 1000)

        return HKQuantitySample(
            type: quantityType,
            // HealthKit stores body fat as a fraction (0-1); the JS surface uses
            // percentage (0-100), so convert here (inverse of the *100 in readBodyFat).
            quantity: HKQuantity(unit: HKUnit.percent(), doubleValue: sample.percentage / 100),
            start: date,
            end: date,
            device: sample.writeMetadata.healthKitDevice,
            metadata: try sample.writeMetadata.healthKitMetadata()
        )
    }
}

func makeLeanBodyMassQuantitySamples(
    samples: [NativeLeanBodyMassSampleInput],
    quantityType: HKQuantityType
) throws -> [HKQuantitySample] {
    let kilogramUnit = HKUnit.gramUnit(with: .kilo)

    return try samples.map { sample in
        let date = Date(timeIntervalSince1970: sample.timeMs / 1000)

        return HKQuantitySample(
            type: quantityType,
            quantity: HKQuantity(unit: kilogramUnit, doubleValue: sample.kilograms),
            start: date,
            end: date,
            device: sample.writeMetadata.healthKitDevice,
            metadata: try sample.writeMetadata.healthKitMetadata()
        )
    }
}

func makeBasalBodyTemperatureQuantitySamples(
    samples: [NativeBasalBodyTemperatureSampleInput],
    quantityType: HKQuantityType
) throws -> [HKQuantitySample] {
    return try samples.map { sample in
        let date = Date(timeIntervalSince1970: sample.timeMs / 1000)

        return HKQuantitySample(
            type: quantityType,
            quantity: HKQuantity(unit: HKUnit.degreeCelsius(), doubleValue: sample.celsius),
            start: date,
            end: date,
            device: sample.writeMetadata.healthKitDevice,
            metadata: try sample.healthKitMetadata()
        )
    }
}

func makeOxygenSaturationQuantitySamples(
    samples: [NativeOxygenSaturationSampleInput],
    quantityType: HKQuantityType
) throws -> [HKQuantitySample] {
    return try samples.map { sample in
        let date = Date(timeIntervalSince1970: sample.timeMs / 1000)

        return HKQuantitySample(
            type: quantityType,
            // HealthKit stores oxygen saturation as a fraction (0-1); the JS surface uses
            // percentage (0-100), so convert here (inverse of the *100 in readOxygenSaturation).
            quantity: HKQuantity(unit: HKUnit.percent(), doubleValue: sample.percentage / 100),
            start: date,
            end: date,
            device: sample.writeMetadata.healthKitDevice,
            metadata: try sample.writeMetadata.healthKitMetadata()
        )
    }
}

func makeHeightQuantitySamples(
    samples: [NativeHeightSampleInput],
    quantityType: HKQuantityType
) throws -> [HKQuantitySample] {
    return try samples.map { sample in
        let date = Date(timeIntervalSince1970: sample.timeMs / 1000)

        return HKQuantitySample(
            type: quantityType,
            quantity: HKQuantity(unit: HKUnit.meter(), doubleValue: sample.meters),
            start: date,
            end: date,
            device: sample.writeMetadata.healthKitDevice,
            metadata: try sample.writeMetadata.healthKitMetadata()
        )
    }
}

func makeVo2MaxQuantitySamples(
    samples: [NativeVo2MaxSampleInput],
    quantityType: HKQuantityType
) throws -> [HKQuantitySample] {
    let vo2MaxUnit = HKUnit.literUnit(with: .milli).unitDivided(
        by: HKUnit.gramUnit(with: .kilo).unitMultiplied(by: HKUnit.minute())
    )

    return try samples.map { sample in
        let date = Date(timeIntervalSince1970: sample.timeMs / 1000)

        return HKQuantitySample(
            type: quantityType,
            quantity: HKQuantity(
                unit: vo2MaxUnit,
                doubleValue: sample.millilitersPerKilogramPerMinute
            ),
            start: date,
            end: date,
            device: sample.writeMetadata.healthKitDevice,
            metadata: try sample.healthKitMetadata()
        )
    }
}
