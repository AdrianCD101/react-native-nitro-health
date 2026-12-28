func requireNutrientWriteAccess(_ needed: Set<Nutrient>, blocked: Set<Nutrient>) throws {
    let missing = Nutrient.allCases.filter { needed.contains($0) && blocked.contains($0) }
    guard missing.isEmpty else {
        throw NitroHealthError(
            code: .permissionRequired,
            message: "Missing permission to write nutrition: \(missing.map(\.rawValue).joined(separator: ", "))"
        )
    }
}
