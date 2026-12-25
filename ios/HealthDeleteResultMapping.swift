enum HealthDeletedCountStatusMapping: Equatable {
    case known
}

struct HealthDeleteResultMapping: Equatable {
    let deletedCountStatus: HealthDeletedCountStatusMapping
    let deletedCount: Double
}

func makeHealthDeleteResultMapping(deletedCount: Int) -> HealthDeleteResultMapping {
    return HealthDeleteResultMapping(
        deletedCountStatus: .known,
        deletedCount: Double(deletedCount)
    )
}
