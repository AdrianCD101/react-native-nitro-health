import XCTest
@testable import NitroHealthHelpers

final class NutrientWriteAccessTests: XCTestCase {
    func testAllowsAnEntryWithoutTheNutrientThatIsTurnedOff() {
        XCTAssertNoThrow(
            try requireNutrientWriteAccess([.energyKilocalories, .proteinGrams], blocked: [.sugarGrams])
        )
    }

    func testNamesEveryBlockedNutrientInTheEntry() {
        XCTAssertThrowsError(
            try requireNutrientWriteAccess(
                [.sodiumMilligrams, .proteinGrams, .sugarGrams],
                blocked: [.sodiumMilligrams, .sugarGrams, .dietaryFiberGrams]
            )
        ) { error in
            XCTAssertEqual(
                error as? NitroHealthError,
                NitroHealthError(
                    code: .permissionRequired,
                    message: "Missing permission to write nutrition: sugarGrams, sodiumMilligrams"
                )
            )
        }
    }
}
