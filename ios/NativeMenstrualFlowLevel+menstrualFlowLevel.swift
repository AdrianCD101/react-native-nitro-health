extension NativeMenstrualFlowLevel {
    var menstrualFlowLevel: MenstrualFlowLevel {
        switch self {
        case .unspecified: return .unspecified
        case .light: return .light
        case .medium: return .medium
        case .heavy: return .heavy
        case .none: return .noFlow
        }
    }
}
