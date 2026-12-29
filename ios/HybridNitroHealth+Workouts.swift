//
//  HybridNitroHealth+Workouts.swift
//  Pods
//
//  Workout session reads and writes (HKWorkout). This file is HealthKit-only, so it must NOT be
//  added to Package.swift's pure-Foundation SPM test target; the podspec globs
//  ios/**/*.swift and picks it up automatically. Kept separate from
//  HybridNitroHealth.swift to stay under that file's line budget.
//

import HealthKit
import NitroModules

extension HybridNitroHealth {
    func readWorkouts(query: NativeHealthDateRangeQuery) throws -> Promise<NativeWorkoutSamplePage> {
        if !HKHealthStore.isHealthDataAvailable() {
            throw NitroHealthError(code: .unavailable, message: "Health data is not available")
        }

        let workoutType = HKObjectType.workoutType()

        return Promise<NativeWorkoutSamplePage>.async {
            let page = try await self.queryPagedSamples(
                sampleType: workoutType,
                dataType: "workout",
                query: query,
                authorizationLabel: "workouts"
            ) { sample -> NativeWorkoutSample? in
                guard let workout = sample as? HKWorkout else {
                    return nil
                }

                return workout.nativeWorkoutSample
            }

            return NativeWorkoutSamplePage(samples: page.samples, nextCursor: page.nextCursor)
        }
    }

    func saveWorkout(workout: NativeWorkoutSampleInput) throws -> Promise<NativeHealthWriteResult> {
        if !HKHealthStore.isHealthDataAvailable() {
            throw NitroHealthError(code: .unavailable, message: "Health data is not available")
        }

        return Promise<NativeHealthWriteResult>.async {
            let workoutType = HKObjectType.workoutType()
            try self.requireWriteAuthorization(for: workoutType, label: "workouts")
            let input = try makeWorkoutBuilderInput(workout: workout)
            if let newerWorkout = try await self.storedWorkout(newerThan: workout.writeMetadata.sync) {
                return NativeHealthWriteResult(
                    storedRecordingMethods: await self.storedRecordingMethods(for: [newerWorkout])
                )
            }

            let totalSamples = try workout.healthKitTotalSamples()
            let blockedTotals = try self.workoutTotalsWithoutWriteAccess()
            try requireWorkoutTotalWriteAccess(Set(totalSamples.keys), blocked: blockedTotals)
            let staleTotals = try await self.staleWorkoutTotals(
                workout: workout,
                written: Set(totalSamples.keys)
            )
            try requireWorkoutTotalWriteAccess(Set(staleTotals.keys), blocked: blockedTotals)

            let builder = HKWorkoutBuilder(
                healthStore: healthStore,
                configuration: input.configuration,
                device: input.device
            )

            do {
                try await builder.beginCollection(at: input.startDate)
                try await builder.addMetadata(input.metadata)
                if !totalSamples.isEmpty {
                    try await builder.addSamples(Array(totalSamples.values))
                }
                try await builder.endCollection(at: input.endDate)
            } catch {
                builder.discardWorkout()
                throw NitroHealthError.fromHealthKit(error)
            }

            let finishedWorkout: HKWorkout?
            do {
                finishedWorkout = try await builder.finishWorkout()
            } catch {
                throw NitroHealthError.fromHealthKit(error)
            }
            try await self.deleteWorkoutTotals(staleTotals)

            let storedRecordingMethods: [NativeHealthRecordingMethod]
            if let finishedWorkout {
                storedRecordingMethods = await self.storedRecordingMethods(for: [finishedWorkout])
            } else {
                storedRecordingMethods = [makeNativeHealthRecordingMethod(metadata: input.metadata)]
            }
            return NativeHealthWriteResult(storedRecordingMethods: storedRecordingMethods)
        }
    }

    // HealthKit ignores an older version of a sample, but fails to finish an older version of a
    // workout. A stale save completes either way (ADR-0003), so it stops here.
    private func storedWorkout(newerThan sync: NativeHealthSyncMetadata?) async throws -> HKWorkout? {
        guard let sync else {
            return nil
        }

        let workouts = try await queryHealthKitSamples(
            sampleType: HKObjectType.workoutType(),
            limit: HKObjectQueryNoLimit,
            predicate: HKQuery.predicateForObjects(
                withMetadataKey: HKMetadataKeySyncIdentifier,
                allowedValues: [sync.id]
            ),
            sortDescriptors: []
        ).compactMap { $0 as? HKWorkout }

        return workouts.first { workout in
            guard let storedVersion = workout.metadata?[HKMetadataKeySyncVersion] as? NSNumber else {
                return false
            }
            return workout.isFromThisApp && storedVersion.int64Value > Int64(sync.version)
        }
    }
}
