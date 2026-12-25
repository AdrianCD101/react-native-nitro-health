import Foundation

struct ZonedDay: Equatable {
    let date: String
    let startTimeMs: Double
    let endTimeMs: Double
}

// A range excludes its end, so one that ends at midnight doesn't touch the next day.
func makeZonedDays(
    ranges: [(startTimeMs: Double, endTimeMs: Double)],
    timeZone: TimeZone
) -> [ZonedDay] {
    var calendar = Calendar(identifier: .gregorian)
    calendar.timeZone = timeZone
    var days = [ZonedDay]()

    // In start order, every day between a range's start and the last day found is already listed.
    for range in ranges.sorted(by: { $0.startTimeMs < $1.startTimeMs }) {
        var nextTimeMs = max(range.startTimeMs, days.last?.endTimeMs ?? range.startTimeMs)
        while nextTimeMs == range.startTimeMs || nextTimeMs < range.endTimeMs {
            guard let day = makeZonedDay(timeMs: nextTimeMs, calendar: calendar) else {
                break
            }
            days.append(day)
            nextTimeMs = day.endTimeMs
        }
    }

    return days
}

private func makeZonedDay(timeMs: Double, calendar: Calendar) -> ZonedDay? {
    let instant = Date(timeIntervalSince1970: timeMs / 1000)
    guard let interval = calendar.dateInterval(of: .day, for: instant) else {
        return nil
    }

    let components = calendar.dateComponents([.year, .month, .day], from: instant)
    return ZonedDay(
        date: String(format: "%04d-%02d-%02d", components.year ?? 0, components.month ?? 0, components.day ?? 0),
        startTimeMs: interval.start.timeIntervalSince1970 * 1000,
        endTimeMs: interval.end.timeIntervalSince1970 * 1000
    )
}
