import XCTest
@testable import NitroHealthHelpers

final class ActivityGoalMappingTests: XCTestCase {
    func testKeepsAGoalTheUserHasSet() {
        XCTAssertEqual(makeActivityGoal(500), 500)
    }

    // HealthKit reports 0 for a Move goal the user doesn't have.
    func testLeavesOutAMissingOrZeroGoal() {
        XCTAssertNil(makeActivityGoal(nil))
        XCTAssertNil(makeActivityGoal(0))
    }
}
