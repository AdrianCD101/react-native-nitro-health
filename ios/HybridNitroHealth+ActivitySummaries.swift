import HealthKit
import NitroModules

extension HybridNitroHealth {
    func readActivitySummaries(query: NativeHealthTimeRangeQuery) throws -> Promise<[NativeActivitySummary]> {
        guard HKHealthStore.isHealthDataAvailable() else {
            throw NitroHealthError(code: .unavailable, message: "Health data is not available")
        }

        return Promise<[NativeActivitySummary]>.async {
            try await self.requireDeterminedReadAuthorization(
                for: HKObjectType.activitySummaryType(),
                label: "activity summaries"
            )
            let days = makeActivitySummaryDayRange(
                startTimeMs: query.startTimeMs,
                endTimeMs: query.endTimeMs,
                timeZone: .current
            )
            let summaries = try await self.queryActivitySummaries(
                predicate: HKQuery.predicate(forActivitySummariesBetweenStart: days.first, end: days.last)
            )

            return summaries
                .map { $0.nativeActivitySummary }
                .sorted { $0.date < $1.date }
        }
    }

    private func queryActivitySummaries(predicate: NSPredicate) async throws -> [HKActivitySummary] {
        do {
            return try await HKActivitySummaryQueryDescriptor(predicate: predicate).result(for: healthStore)
        } catch let error as HKError where error.code == .errorNoData {
            return []
        } catch {
            throw NitroHealthError.fromHealthKit(error)
        }
    }
}
