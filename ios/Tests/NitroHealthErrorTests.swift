import XCTest
@testable import NitroHealthHelpers

final class NitroHealthErrorTests: XCTestCase {
    func testDescriptionTagsTheCodeForJavaScript() {
        let error: Error = NitroHealthError(code: .invalidCursor, message: "Invalid cursor for steps read")

        XCTAssertEqual(
            String(describing: error),
            "[NitroHealth:invalid-cursor] Invalid cursor for steps read"
        )
        XCTAssertEqual(error.localizedDescription, "Invalid cursor for steps read")
    }

    func testReportsMissingAuthorizationAsPermissionRequired() {
        for code in [4, 5] {
            XCTAssertEqual(
                NitroHealthError.fromHealthKit(makeHealthKitError(code: code)) as? NitroHealthError,
                NitroHealthError(code: .permissionRequired, message: "HealthKit failed")
            )
        }
    }

    func testReportsUnavailableAndLockedHealthDataAsUnavailable() {
        for code in [1, 6] {
            XCTAssertEqual(
                NitroHealthError.fromHealthKit(makeHealthKitError(code: code)) as? NitroHealthError,
                NitroHealthError(code: .unavailable, message: "HealthKit failed")
            )
        }
    }

    func testLeavesEveryOtherErrorUnchanged() {
        let invalidArgument = makeHealthKitError(code: 3)
        let otherDomain = NSError(domain: NSCocoaErrorDomain, code: 4)

        XCTAssertEqual(NitroHealthError.fromHealthKit(invalidArgument) as NSError, invalidArgument)
        XCTAssertEqual(NitroHealthError.fromHealthKit(otherDomain) as NSError, otherDomain)
    }

    func testGivesEachRejectionItsOwnCode() {
        assertCode(.invalidArgument) { try resolveIanaTimeZone("Not/A_Zone", errorPrefix: "workout") }
        assertCode(.invalidArgument) { try healthKitSleepStageValue("inBed") }
        assertCode(.invalidArgument) { try healthKitWorkoutActivityRawValue("archery") }
        assertCode(.invalidArgument) { try makeSampleUuids(["not-a-uuid"]) }
        assertCode(.invalidArgument) { try normalizeSyncMetadata(syncId: "", syncVersion: 1) }
        assertCode(.invalidChangesToken) { try decodeHealthChangesToken("not a token!", dataType: "steps") }
        assertCode(.invalidCursor) {
            try decodeSampleCursor(
                "not a cursor!!",
                dataType: "steps",
                ascending: true,
                queryStartTimeMs: 0,
                queryEndTimeMs: 1
            )
        }
    }

    private func makeHealthKitError(code: Int) -> NSError {
        return NSError(
            domain: "com.apple.healthkit",
            code: code,
            userInfo: [NSLocalizedDescriptionKey: "HealthKit failed"]
        )
    }

    private func assertCode<T>(_ code: NitroHealthErrorCode, _ run: () throws -> T) {
        XCTAssertThrowsError(try run()) { error in
            XCTAssertEqual((error as? NitroHealthError)?.code, code)
        }
    }
}
