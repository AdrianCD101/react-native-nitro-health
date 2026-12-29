func requireWorkoutTotalWriteAccess(_ needed: Set<WorkoutTotal>, blocked: Set<WorkoutTotal>) throws {
    let missing = WorkoutTotal.allCases.filter { needed.contains($0) && blocked.contains($0) }
    guard missing.isEmpty else {
        throw NitroHealthError(
            code: .permissionRequired,
            message: "Missing permission to write workout totals: \(missing.map(\.permissionName).joined(separator: ", "))"
        )
    }
}
