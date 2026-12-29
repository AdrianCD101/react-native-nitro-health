import Foundation
import HealthKit

extension HybridNitroHealth {
    func workoutTotalsWithoutWriteAccess() throws -> Set<WorkoutTotal> {
        let blocked = try WorkoutTotal.allCases.filter { total in
            let quantityType = try makeHealthKitQuantityType(dataType: total.rawValue)
            return healthStore.authorizationStatus(for: quantityType) != .sharingAuthorized
        }
        return Set(blocked)
    }

    // A re-save can drop a total, or move the distance to another type by changing the activity.
    // HealthKit replaces neither, so the samples of the older version are removed explicitly.
    func staleWorkoutTotals(
        workout: NativeWorkoutSampleInput,
        written: Set<WorkoutTotal>
    ) async throws -> [WorkoutTotal: Set<UUID>] {
        guard let sync = workout.writeMetadata.sync else {
            return [:]
        }

        var staleTotals = [WorkoutTotal: Set<UUID>]()
        for total in WorkoutTotal.allCases where !written.contains(total) {
            let samples = try await ownWorkoutTotalSamples(total, workoutSyncIds: [sync.id])
            let staleUuids = samples.compactMap { sample -> UUID? in
                guard
                    let storedVersion = sample.metadata?[HKMetadataKeySyncVersion] as? NSNumber,
                    storedVersion.int64Value < Int64(sync.version)
                else {
                    return nil
                }
                return sample.uuid
            }

            if !staleUuids.isEmpty {
                staleTotals[total] = Set(staleUuids)
            }
        }

        return staleTotals
    }

    // HealthKit rejects a delete of a type without write access even when nothing matches, so this
    // touches only the totals that have samples.
    func deleteWorkoutTotals(_ totals: [WorkoutTotal: Set<UUID>]) async throws {
        for (total, uuids) in totals {
            _ = try await deleteHealthKitObjects(
                of: try makeHealthKitQuantityType(dataType: total.rawValue),
                predicate: HKQuery.predicateForObjects(with: uuids)
            )
        }
    }

    // Totals go first, so a delete that fails halfway can be repeated.
    func deleteWorkouts(predicate: NSPredicate) async throws -> Int {
        let workouts = try await queryHealthKitSamples(
            sampleType: HKObjectType.workoutType(),
            limit: HKObjectQueryNoLimit,
            predicate: predicate,
            sortDescriptors: []
        ).compactMap { $0 as? HKWorkout }
        // The predicate can match other apps' workouts, which HealthKit leaves alone.
        let totals = try await attachedWorkoutTotals(of: workouts.filter(\.isFromThisApp))
        try requireWorkoutTotalWriteAccess(
            Set(totals.keys),
            blocked: try workoutTotalsWithoutWriteAccess()
        )

        try await deleteWorkoutTotals(totals)
        return try await deleteHealthKitObjects(of: HKObjectType.workoutType(), predicate: predicate)
    }

    // The totals are found by sync id too, so they are removed even if the workout is already gone.
    func deleteWorkouts(syncIds: [String]) async throws -> Int {
        var totals = [WorkoutTotal: Set<UUID>]()
        for total in WorkoutTotal.allCases {
            let samples = try await ownWorkoutTotalSamples(total, workoutSyncIds: syncIds)
            if !samples.isEmpty {
                totals[total] = Set(samples.map(\.uuid))
            }
        }
        try requireWorkoutTotalWriteAccess(
            Set(totals.keys),
            blocked: try workoutTotalsWithoutWriteAccess()
        )

        try await deleteWorkoutTotals(totals)
        return try await deleteHealthKitObjects(of: HKObjectType.workoutType(), syncIds: syncIds)
    }

    private func attachedWorkoutTotals(
        of workouts: [HKWorkout]
    ) async throws -> [WorkoutTotal: Set<UUID>] {
        var totals = [WorkoutTotal: Set<UUID>]()

        for total in WorkoutTotal.allCases {
            for workout in workouts {
                let samples = try await ownWorkoutTotalSamples(
                    total,
                    predicate: HKQuery.predicateForObjects(from: workout)
                )
                if !samples.isEmpty {
                    totals[total, default: []].formUnion(samples.map(\.uuid))
                }
            }
        }

        return totals
    }

    private func ownWorkoutTotalSamples(
        _ total: WorkoutTotal,
        workoutSyncIds: [String]
    ) async throws -> [HKSample] {
        return try await ownWorkoutTotalSamples(
            total,
            predicate: HKQuery.predicateForObjects(
                withMetadataKey: HKMetadataKeySyncIdentifier,
                allowedValues: workoutSyncIds.map { "\($0)\(total.syncIdentifierSuffix)" }
            )
        )
    }

    private func ownWorkoutTotalSamples(
        _ total: WorkoutTotal,
        predicate: NSPredicate
    ) async throws -> [HKSample] {
        let quantityType = try makeHealthKitQuantityType(dataType: total.rawValue)
        // HealthKit rejects a query for a type the app never asked about, which can't have samples.
        guard healthStore.authorizationStatus(for: quantityType) != .notDetermined else {
            return []
        }

        return try await queryHealthKitSamples(
            sampleType: quantityType,
            limit: HKObjectQueryNoLimit,
            predicate: predicate,
            sortDescriptors: []
        ).filter(\.isFromThisApp)
    }
}
