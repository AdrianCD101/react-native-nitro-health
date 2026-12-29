import type { Nutrient } from "../Nutrient";

export const NUTRIENT_FIELDS = [
  "energyKilocalories",
  "proteinGrams",
  "totalCarbohydrateGrams",
  "totalFatGrams",
  "dietaryFiberGrams",
  "sugarGrams",
  "sodiumMilligrams",
  "saturatedFatGrams",
  "cholesterolMilligrams",
  "potassiumMilligrams",
  "caffeineMilligrams",
] as const satisfies ReadonlyArray<Nutrient>;
