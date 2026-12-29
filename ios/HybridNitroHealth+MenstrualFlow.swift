import HealthKit
import NitroModules

extension HybridNitroHealth {
    func readMenstrualFlow(query: NativeHealthDateRangeQuery) throws -> Promise<NativeMenstrualFlowSamplePage> {
        if !HKHealthStore.isHealthDataAvailable() {
            throw NitroHealthError(code: .unavailable, message: "Health data is not available")
        }

        let categoryType = try makeMenstrualFlowCategoryType()

        return Promise<NativeMenstrualFlowSamplePage>.async {
            let page = try await self.queryPagedSamples(
                sampleType: categoryType,
                dataType: "menstrualFlow",
                query: query,
                authorizationLabel: "menstrual flow"
            ) { sample in
                (sample as? HKCategorySample)?.nativeMenstrualFlowSample
            }

            return NativeMenstrualFlowSamplePage(samples: page.samples, nextCursor: page.nextCursor)
        }
    }

    func saveMenstrualFlow(samples: [NativeMenstrualFlowSampleInput]) throws -> Promise<NativeHealthWriteResult> {
        if !HKHealthStore.isHealthDataAvailable() {
            throw NitroHealthError(code: .unavailable, message: "Health data is not available")
        }

        let categoryType = try makeMenstrualFlowCategoryType()

        return Promise<NativeHealthWriteResult>.async {
            try self.requireWriteAuthorization(for: categoryType, label: "menstrual flow")
            let healthKitSamples = try samples.map { try $0.healthKitSample(type: categoryType) }
            try await self.saveHealthKitSamples(healthKitSamples)
            return NativeHealthWriteResult(
                storedRecordingMethods: await self.storedRecordingMethods(for: healthKitSamples)
            )
        }
    }
}
