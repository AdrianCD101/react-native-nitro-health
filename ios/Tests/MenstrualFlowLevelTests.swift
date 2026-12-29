import XCTest
@testable import NitroHealthHelpers

final class MenstrualFlowLevelTests: XCTestCase {
    func testReadsEveryHealthKitValue() {
        XCTAssertEqual(MenstrualFlowLevel(healthKitValue: 1), .unspecified)
        XCTAssertEqual(MenstrualFlowLevel(healthKitValue: 2), .light)
        XCTAssertEqual(MenstrualFlowLevel(healthKitValue: 3), .medium)
        XCTAssertEqual(MenstrualFlowLevel(healthKitValue: 4), .heavy)
        XCTAssertEqual(MenstrualFlowLevel(healthKitValue: 5), .noFlow)
    }

    func testReadsAValueFromALaterIOSVersionAsUnspecified() {
        XCTAssertEqual(MenstrualFlowLevel(healthKitValue: 0), .unspecified)
        XCTAssertEqual(MenstrualFlowLevel(healthKitValue: 99), .unspecified)
    }

    func testWritesTheValueItReads() {
        for level in MenstrualFlowLevel.allCases {
            XCTAssertEqual(MenstrualFlowLevel(healthKitValue: level.rawValue), level)
        }
    }
}
