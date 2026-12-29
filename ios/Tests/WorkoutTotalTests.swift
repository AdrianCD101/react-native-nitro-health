import XCTest
@testable import NitroHealthHelpers

final class WorkoutTotalTests: XCTestCase {
    func testDistanceTypeFollowsTheActivity() throws {
        for activityType in ["running", "walking", "hiking"] {
            XCTAssertEqual(try WorkoutTotal.distance(forActivityType: activityType), .distance)
        }
        XCTAssertEqual(try WorkoutTotal.distance(forActivityType: "cycling"), .cyclingDistance)
    }

    func testDistanceOfAnotherActivityIsUnsupported() {
        XCTAssertThrowsError(try WorkoutTotal.distance(forActivityType: "swimming")) { error in
            XCTAssertEqual((error as? NitroHealthError)?.code, .unsupported)
        }
    }

    func testStoredSuffixesStayTheSame() {
        XCTAssertEqual(WorkoutTotal.distance.syncIdentifierSuffix, "#distance")
        XCTAssertEqual(WorkoutTotal.cyclingDistance.syncIdentifierSuffix, "#distance")
        XCTAssertEqual(WorkoutTotal.activeEnergyBurned.syncIdentifierSuffix, "#activeEnergyBurned")
    }

    func testMissingAccessNamesOnlyTheTotalsTheWorkoutHas() {
        XCTAssertThrowsError(
            try requireWorkoutTotalWriteAccess(
                [.cyclingDistance, .activeEnergyBurned],
                blocked: [.distance, .cyclingDistance, .activeEnergyBurned]
            )
        ) { error in
            XCTAssertEqual(
                error as? NitroHealthError,
                NitroHealthError(
                    code: .permissionRequired,
                    message: "Missing permission to write workout totals: cycling-distance, active-energy-burned"
                )
            )
        }
    }

    func testWorkoutWithoutTotalsNeedsNoAccess() {
        XCTAssertNoThrow(try requireWorkoutTotalWriteAccess([], blocked: Set(WorkoutTotal.allCases)))
    }
}
