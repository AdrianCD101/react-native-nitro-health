import Foundation
import NitroModules

extension HybridNitroHealth {
    func getDays(
        ranges: [NativeHealthChangedRange],
        timeZone: String?
    ) throws -> Promise<NativeHealthDaysResult> {
        return Promise<NativeHealthDaysResult>.async {
            let resolvedTimeZone = try resolveIanaTimeZone(timeZone, errorPrefix: "getChangedDays")
            // Unlike Health Connect, HealthKit buckets by instant, so a range's zoneOffset is unused.
            let days = makeZonedDays(
                ranges: ranges.map { (startTimeMs: $0.startTimeMs, endTimeMs: $0.endTimeMs) },
                timeZone: resolvedTimeZone
            )

            return NativeHealthDaysResult(
                days: days.map { day in
                    NativeHealthDay(date: day.date, startTimeMs: day.startTimeMs, endTimeMs: day.endTimeMs)
                },
                timeZone: resolvedTimeZone.identifier
            )
        }
    }
}
