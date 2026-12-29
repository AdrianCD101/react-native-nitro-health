import HealthKit
import NitroModules

extension HybridNitroHealth {
    func readWheelchairPushes(query: NativeHealthDateRangeQuery) throws -> Promise<NativeWheelchairPushesSamplePage> {
        if !HKHealthStore.isHealthDataAvailable() {
            throw NitroHealthError(code: .unavailable, message: "Health data is not available")
        }

        let quantityType = try makeHealthKitQuantityType(dataType: "wheelchairPushes")

        return Promise<NativeWheelchairPushesSamplePage>.async {
            let page = try await self.queryPagedSamples(
                sampleType: quantityType,
                dataType: "wheelchairPushes",
                query: query,
                authorizationLabel: "wheelchair pushes"
            ) { sample in
                (sample as? HKQuantitySample)?.nativeWheelchairPushesSample
            }

            return NativeWheelchairPushesSamplePage(samples: page.samples, nextCursor: page.nextCursor)
        }
    }

    func saveWheelchairPushes(samples: [NativeWheelchairPushesSampleInput]) throws -> Promise<NativeHealthWriteResult> {
        return try saveQuantitySamples(dataType: "wheelchairPushes", label: "wheelchair pushes") { quantityType in
            try samples.map { try $0.healthKitSample(type: quantityType) }
        }
    }
}
