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
        case .saturatedFatGrams: return .saturatedfatgrams
        case .cholesterolMilligrams: return .cholesterolmilligrams
        case .potassiumMilligrams: return .potassiummilligrams
        case .caffeineMilligrams: return .caffeinemilligrams
        }
    }
}
