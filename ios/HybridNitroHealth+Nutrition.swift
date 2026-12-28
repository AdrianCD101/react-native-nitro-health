//
//  HybridNitroHealth+Nutrition.swift
//  Pods
//
//  Nutrition reads, saves, and deletion helpers. One entry is a food HKCorrelation
//  wrapping one dietary HKQuantitySample per present nutrient, so the quantity
//  read/save helpers do not apply: reads unpack correlations (dietary samples written by
//  other apps outside a correlation are invisible by design), saves build each correlation
//  atomically, and a write needs access only to the nutrients it touches.
//  This file is HealthKit-only, so it must NOT be added to Package.swift's pure-Foundation
//  SPM test target; the podspec globs ios/**/*.swift and picks it up automatically.
//

import Foundation
import HealthKit
import NitroModules

extension HybridNitroHealth {
    func readNutrition(query: NativeHealthDateRangeQuery) throws -> Promise<NativeNutritionSamplePage> {
        if !HKHealthStore.isHealthDataAvailable() {
            throw NitroHealthError(code: .unavailable, message: "Health data is not available")
        }

        let correlationType = try makeNutritionCorrelationType()

        return Promise<NativeNutritionSamplePage>.async {
            let page = try await self.queryPagedSamples(
                sampleType: correlationType,
                dataType: "nutrition",
                query: query,
                authorizationLabel: "nutrition"
            ) { sample -> NativeNutritionSample? in
                guard let correlation = sample as? HKCorrelation else {
                    return nil
                }

                return try correlation.nativeNutritionSample()
            }

            return NativeNutritionSamplePage(samples: page.samples, nextCursor: page.nextCursor)
        }
    }

    func saveNutrition(samples: [NativeNutritionSampleInput]) throws -> Promise<NativeHealthWriteResult> {
        if !HKHealthStore.isHealthDataAvailable() {
            throw NitroHealthError(code: .unavailable, message: "Health data is not available")
        }

        return Promise<NativeHealthWriteResult>.async {
            let blocked = try self.nutrientsWithoutWriteAccess()
            let written = NutritionNutrients.all.filter { descriptor in
                samples.contains { $0[keyPath: descriptor.inputValue] != nil }
            }
            try requireNutrientWriteAccess(Set(written.map(\.nutrient)), blocked: blocked)

            // A versioned re-save that DROPS a nutrient has no new member to replace the old
            // one, so the stale member must be removed explicitly or it lingers as a loose
            // dietary sample visible to other HealthKit consumers.
            let staleMembers = try await self.staleNutritionMembers(samples: samples)
            try requireNutrientWriteAccess(Set(staleMembers.keys), blocked: blocked)

            let correlations = try makeNutritionCorrelations(
                samples: samples,
                correlationType: try makeNutritionCorrelationType()
            )
            // One save call persists each correlation together with its member samples, so
            // an entry can never be stored half-written.
            try await self.saveHealthKitSamples(correlations)
            try await self.deleteNutritionMembers(staleMembers)
            return NativeHealthWriteResult(
                storedRecordingMethods: await self.storedRecordingMethods(for: correlations)
            )
        }
    }

    // For every synced input, each nutrient ABSENT from the input may have a member sample
    // left over from an earlier version of the same logical record (sync id + member
    // suffix). Only members with a strictly lower stored sync version are stale: when the
    // incoming save is ignored because a newer version is already stored, the stored
    // members carry a version >= the incoming one and are preserved, matching HealthKit's
    // own replacement semantics.
    private func staleNutritionMembers(
        samples: [NativeNutritionSampleInput]
    ) async throws -> [Nutrient: Set<UUID>] {
        var staleMembers = [Nutrient: Set<UUID>]()

        for descriptor in NutritionNutrients.all {
            var incomingVersionBySyncId = [String: Int64]()
            for sample in samples {
                guard let sync = sample.writeMetadata.sync,
                      sample[keyPath: descriptor.inputValue] == nil else {
                    continue
                }
                let memberSyncId = "\(sync.id)\(descriptor.syncIdentifierSuffix)"
                incomingVersionBySyncId[memberSyncId] = Int64(sync.version)
            }

            let candidates = try await ownNutritionMembers(
                descriptor,
                memberSyncIds: Array(incomingVersionBySyncId.keys)
            )
            let staleUuids = candidates.compactMap { candidate -> UUID? in
                guard
                    let syncId = candidate.metadata?[HKMetadataKeySyncIdentifier] as? String,
                    let incomingVersion = incomingVersionBySyncId[syncId],
                    let storedVersion = candidate.metadata?[HKMetadataKeySyncVersion] as? NSNumber,
                    storedVersion.int64Value < incomingVersion
                else {
                    return nil
                }
                return candidate.uuid
            }

            if !staleUuids.isEmpty {
                staleMembers[descriptor.nutrient] = Set(staleUuids)
            }
        }

        return staleMembers
    }

    private func ownNutritionMembers(
        _ descriptor: NutritionNutrientDescriptor,
        memberSyncIds: [String]
    ) async throws -> [HKSample] {
        let quantityType = try makeNutritionQuantityType(descriptor)
        // HealthKit rejects a query for a type the app never asked about, which can't have members.
        guard !memberSyncIds.isEmpty,
              healthStore.authorizationStatus(for: quantityType) != .notDetermined else {
            return []
        }

        return try await queryHealthKitSamples(
            sampleType: quantityType,
            limit: HKObjectQueryNoLimit,
            predicate: HKQuery.predicateForObjects(
                withMetadataKey: HKMetadataKeySyncIdentifier,
                allowedValues: memberSyncIds
            ),
            sortDescriptors: []
        ).filter(\.isFromThisApp)
    }

    // HealthKit rejects a delete of a type without write access even when nothing matches, so this
    // touches only the nutrients that have members.
    private func deleteNutritionMembers(_ members: [Nutrient: Set<UUID>]) async throws {
        for descriptor in NutritionNutrients.all {
            guard let uuids = members[descriptor.nutrient] else {
                continue
            }

            _ = try await deleteHealthKitObjects(
                of: try makeNutritionQuantityType(descriptor),
                predicate: HKQuery.predicateForObjects(with: uuids)
            )
        }
    }

    // Correlation types have no meaningful authorizationStatus, so access is checked on the
    // member quantity types.
    private func nutrientsWithoutWriteAccess() throws -> Set<Nutrient> {
        let blocked = try NutritionNutrients.all.filter { descriptor in
            let quantityType = try makeNutritionQuantityType(descriptor)
            return healthStore.authorizationStatus(for: quantityType) != .sharingAuthorized
        }
        return Set(blocked.map(\.nutrient))
    }

    func requireAnyNutritionWriteAuthorization() throws {
        if try nutrientsWithoutWriteAccess().count == Nutrient.allCases.count {
            throw NitroHealthError(code: .permissionRequired, message: "Missing permission to write nutrition")
        }
    }

    // Deleting an HKCorrelation does not delete its member samples, so member UUIDs are
    // collected from the matched correlations first and removed alongside; otherwise
    // orphaned dietary samples would stay visible to other HealthKit consumers. Members
    // are deleted strictly by UUID (never by time predicate) so own-app dietary data
    // outside these correlations — hydration's dietary water, for example — is untouched.
    // The returned count reports correlation deletions only, matching requestedCount
    // semantics.
    func deleteNutritionRecords(uuids: [UUID]) async throws -> Int {
        return try await deleteNutritionRecords(
            correlationPredicate: HKQuery.predicateForObjects(with: Set(uuids))
        )
    }

    func deleteNutritionRecords(timeRangePredicate: NSPredicate) async throws -> Int {
        return try await deleteNutritionRecords(correlationPredicate: timeRangePredicate)
    }

    // Each member's sync id is derived from the correlation's, so members are removed even if an
    // earlier attempt already deleted the correlation.
    func deleteNutritionRecords(syncIds: [String]) async throws -> Int {
        let blocked = try nutrientsWithoutWriteAccess()
        var blockedMembers = Set<Nutrient>()
        for descriptor in NutritionNutrients.all where blocked.contains(descriptor.nutrient) {
            let members = try await ownNutritionMembers(
                descriptor,
                memberSyncIds: syncIds.map { "\($0)\(descriptor.syncIdentifierSuffix)" }
            )
            if !members.isEmpty {
                blockedMembers.insert(descriptor.nutrient)
            }
        }
        try requireNutrientWriteAccess(blockedMembers, blocked: blocked)

        let deletedCount = try await deleteHealthKitObjects(
            of: try makeNutritionCorrelationType(),
            syncIds: syncIds
        )

        for descriptor in NutritionNutrients.all where !blocked.contains(descriptor.nutrient) {
            _ = try await deleteHealthKitObjects(
                of: try makeNutritionQuantityType(descriptor),
                syncIds: syncIds.map { "\($0)\(descriptor.syncIdentifierSuffix)" }
            )
        }

        return deletedCount
    }

    private func deleteNutritionRecords(correlationPredicate: NSPredicate) async throws -> Int {
        let correlationType = try makeNutritionCorrelationType()

        let correlations = try await queryHealthKitSamples(
            sampleType: correlationType,
            limit: HKObjectQueryNoLimit,
            predicate: correlationPredicate,
            sortDescriptors: []
        ).compactMap { $0 as? HKCorrelation }
        let blocked = try nutrientsWithoutWriteAccess()
        // The predicate can match other apps' entries, which HealthKit leaves alone.
        let ownMembers = try nutritionMembers(of: correlations.filter(\.isFromThisApp))
        try requireNutrientWriteAccess(Set(ownMembers.keys), blocked: blocked)

        let deletedCount = try await deleteHealthKitObjects(
            of: correlationType,
            predicate: correlationPredicate
        )
        try await deleteNutritionMembers(ownMembers)

        return deletedCount
    }

    private func nutritionMembers(of correlations: [HKCorrelation]) throws -> [Nutrient: Set<UUID>] {
        var members = [Nutrient: Set<UUID>]()

        for descriptor in NutritionNutrients.all {
            let quantityType = try makeNutritionQuantityType(descriptor)
            let uuids = correlations.flatMap { $0.objects(for: quantityType).map(\.uuid) }
            if !uuids.isEmpty {
                members[descriptor.nutrient] = Set(uuids)
            }
        }

        return members
    }
}
