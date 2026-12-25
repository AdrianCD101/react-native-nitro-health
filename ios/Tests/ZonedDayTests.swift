import XCTest
@testable import NitroHealthHelpers

final class ZonedDayTests: XCTestCase {
    func testPlacesAnInstantOnItsLocalDay() throws {
        XCTAssertEqual(
            try makeDays("America/New_York", [("2026-01-02T03:00:00Z", "2026-01-02T03:00:00Z")]),
            [makeDay("2026-01-01", "2026-01-01T05:00:00Z", "2026-01-02T05:00:00Z")]
        )
    }

    func testExcludesTheDayARangeEndsAt() throws {
        XCTAssertEqual(
            try makeDates("America/New_York", [("2026-01-01T20:00:00Z", "2026-01-02T05:00:00Z")]),
            ["2026-01-01"]
        )
        XCTAssertEqual(
            try makeDates("America/New_York", [("2026-01-01T20:00:00Z", "2026-01-02T05:00:01Z")]),
            ["2026-01-01", "2026-01-02"]
        )
    }

    func testListsEachDayOnceInOrder() throws {
        XCTAssertEqual(
            try makeDates("UTC", [
                ("2026-01-09T10:00:00Z", "2026-01-09T10:00:00Z"),
                ("2026-01-01T10:00:00Z", "2026-01-03T10:00:00Z"),
                ("2026-01-02T10:00:00Z", "2026-01-02T11:00:00Z"),
                ("2026-01-02T12:00:00Z", "2026-01-04T12:00:00Z"),
                ("2026-01-04T12:00:00Z", "2026-01-04T12:00:00Z"),
            ]),
            ["2026-01-01", "2026-01-02", "2026-01-03", "2026-01-04", "2026-01-09"]
        )
    }

    func testFollowsClockChanges() throws {
        XCTAssertEqual(
            try makeDays("America/New_York", [("2026-03-08T12:00:00Z", "2026-03-08T13:00:00Z")]),
            [makeDay("2026-03-08", "2026-03-08T05:00:00Z", "2026-03-09T04:00:00Z")]
        )
        // Beirut skips midnight, so its day starts at 01:00.
        XCTAssertEqual(
            try makeDays("Asia/Beirut", [("2026-03-29T12:00:00Z", "2026-03-29T13:00:00Z")]),
            [makeDay("2026-03-29", "2026-03-28T22:00:00Z", "2026-03-29T21:00:00Z")]
        )
    }

    func testEndsWhenAClockChangeRepeatsMidnight() throws {
        // St. John's went from 00:01 back to 23:01 the day before.
        XCTAssertEqual(
            try makeDates("America/St_Johns", [("2010-11-06T12:00:00Z", "2010-11-07T12:00:00Z")]),
            ["2010-11-06", "2010-11-07"]
        )
    }

    func testReturnsNoDaysForNoRanges() throws {
        XCTAssertEqual(try makeDates("UTC", []), [])
    }

    private func makeDates(_ timeZone: String, _ ranges: [(String, String)]) throws -> [String] {
        return try makeDays(timeZone, ranges).map(\.date)
    }

    private func makeDays(_ timeZone: String, _ ranges: [(String, String)]) throws -> [ZonedDay] {
        return makeZonedDays(
            ranges: ranges.map { (startTimeMs: timeMs($0.0), endTimeMs: timeMs($0.1)) },
            timeZone: try XCTUnwrap(TimeZone(identifier: timeZone))
        )
    }

    private func makeDay(_ date: String, _ start: String, _ end: String) -> ZonedDay {
        return ZonedDay(date: date, startTimeMs: timeMs(start), endTimeMs: timeMs(end))
    }

    private func timeMs(_ instant: String) -> Double {
        return (ISO8601DateFormatter().date(from: instant)?.timeIntervalSince1970 ?? .nan) * 1000
    }
}
