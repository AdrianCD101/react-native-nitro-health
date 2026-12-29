extension MenstrualFlowLevel {
    var native: NativeMenstrualFlowLevel {
        switch self {
        case .unspecified: return .unspecified
        case .light: return .light
        case .medium: return .medium
        case .heavy: return .heavy
        case .noFlow: return .none
        }
    }
}
