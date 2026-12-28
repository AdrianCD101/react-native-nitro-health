// HealthKit reports a goal the user doesn't have as nil or 0, depending on the ring.
func makeActivityGoal(_ value: Double?) -> Double? {
    guard let value, value > 0 else {
        return nil
    }

    return value
}
