import Foundation

// Both days are inclusive, as in HealthKit's activity summary predicate, while the range excludes its end.
func makeActivitySummaryDayRange(
    startTimeMs: Double,
    endTimeMs: Double,
    timeZone: TimeZone
) -> (first: DateComponents, last: DateComponents) {
    var calendar = Calendar(identifier: .gregorian)
    calendar.timeZone = timeZone

    func makeDay(timeMs: Double) -> DateComponents {
        return calendar.dateComponents(
            [.calendar, .era, .year, .month, .day],
            from: Date(timeIntervalSince1970: timeMs / 1000)
        )
    }

    return (first: makeDay(timeMs: startTimeMs), last: makeDay(timeMs: endTimeMs - 1))
}
