import HealthKit
import NitroModules

extension HybridNitroHealth {
    func readMindfulness(query: NativeHealthDateRangeQuery) throws -> Promise<NativeMindfulnessSamplePage> {
        if !HKHealthStore.isHealthDataAvailable() {
            throw NitroHealthError(code: .unavailable, message: "Health data is not available")
        }

        let categoryType = try makeMindfulnessCategoryType()

        return Promise<NativeMindfulnessSamplePage>.async {
            let page = try await self.queryPagedSamples(
                sampleType: categoryType,
                dataType: "mindfulness",
                query: query,
                authorizationLabel: "mindfulness"
            ) { sample in
                (sample as? HKCategorySample)?.nativeMindfulnessSample
            }

            return NativeMindfulnessSamplePage(samples: page.samples, nextCursor: page.nextCursor)
        }
    }

    func saveMindfulness(samples: [NativeMindfulnessSampleInput]) throws -> Promise<NativeHealthWriteResult> {
        if !HKHealthStore.isHealthDataAvailable() {
            throw NitroHealthError(code: .unavailable, message: "Health data is not available")
        }

        let categoryType = try makeMindfulnessCategoryType()

        return Promise<NativeHealthWriteResult>.async {
            try self.requireWriteAuthorization(for: categoryType, label: "mindfulness")
            let healthKitSamples = try samples.map { try $0.healthKitSample(type: categoryType) }
            try await self.saveHealthKitSamples(healthKitSamples)
            return NativeHealthWriteResult(
                storedRecordingMethods: await self.storedRecordingMethods(for: healthKitSamples)
            )
        }
    }
}
