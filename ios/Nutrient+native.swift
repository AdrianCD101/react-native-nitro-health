extension Nutrient {
    var native: NativeNutrient {
        switch self {
        case .energyKilocalories: return .energykilocalories
        case .proteinGrams: return .proteingrams
        case .totalCarbohydrateGrams: return .totalcarbohydrategrams
        case .totalFatGrams: return .totalfatgrams
        case .dietaryFiberGrams: return .dietaryfibergrams
        case .sugarGrams: return .sugargrams
        case .sodiumMilligrams: return .sodiummilligrams
        }
    }
}
