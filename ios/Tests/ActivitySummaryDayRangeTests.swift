import XCTest
@testable import NitroHealthHelpers

final class ActivitySummaryDayRangeTests: XCTestCase {
    func testCoversEveryLocalDayTheRangeTouches() throws {
        XCTAssertEqual(
            try makeDays("America/New_York", "2026-12-21T03:00:00Z", "2026-12-27T18:00:00Z"),
            ["2026-12-20", "2026-12-27"]
        )
    }

    func testExcludesTheDayTheRangeEndsAt() throws {
        XCTAssertEqual(
            try makeDays("America/New_York", "2026-12-21T05:00:00Z", "2026-12-28T05:00:00Z"),
            ["2026-12-21", "2026-12-27"]
        )
        XCTAssertEqual(
            try makeDays("America/New_York", "2026-12-21T05:00:00Z", "2026-12-28T05:00:01Z"),
            ["2026-12-21", "2026-12-28"]
        )
    }

    func testStartsAndEndsOnTheSameDayForARangeWithinOneDay() throws {
        XCTAssertEqual(
            try makeDays("UTC", "2026-12-27T08:00:00Z", "2026-12-27T09:00:00Z"),
            ["2026-12-27", "2026-12-27"]
        )
    }

    // HealthKit's activity summary predicates need Gregorian components with an era and a calendar.
    func testGivesHealthKitCompleteGregorianComponents() throws {
        let days = makeActivitySummaryDayRange(
            startTimeMs: timeMs("2026-12-27T08:00:00Z"),
            endTimeMs: timeMs("2026-12-27T09:00:00Z"),
            timeZone: try XCTUnwrap(TimeZone(identifier: "UTC"))
        )

        for day in [days.first, days.last] {
            XCTAssertEqual(day.calendar?.identifier, .gregorian)
            XCTAssertEqual(day.era, 1)
            XCTAssertNil(day.hour)
        }
    }

    private func makeDays(_ timeZone: String, _ start: String, _ end: String) throws -> [String] {
        let days = makeActivitySummaryDayRange(
            startTimeMs: timeMs(start),
            endTimeMs: timeMs(end),
            timeZone: try XCTUnwrap(TimeZone(identifier: timeZone))
        )

        return [days.first.dayString, days.last.dayString]
    }

    private func timeMs(_ instant: String) -> Double {
        return (ISO8601DateFormatter().date(from: instant)?.timeIntervalSince1970 ?? .nan) * 1000
    }
}
