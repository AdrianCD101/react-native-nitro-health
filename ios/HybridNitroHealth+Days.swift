import Foundation
import NitroModules

extension HybridNitroHealth {
    func getDays(
        ranges: [NativeHealthTimeRangeQuery],
        timeZone: String?
    ) throws -> Promise<NativeHealthDaysResult> {
        return Promise<NativeHealthDaysResult>.async {
            let resolvedTimeZone = try resolveIanaTimeZone(timeZone, errorPrefix: "getChangedDays")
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
