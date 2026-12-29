import type { HealthPermissionStatus } from "./HealthPermissionStatus";
import type { Nutrient } from "./Nutrient";

/**
 * Whether the app can write one nutrient. iOS lets the user turn each one on or off.
 *
 * @see {@linkcode HealthPermissionStatusEntry.nutrients}
 */
export interface NutrientPermissionStatus {
  /** Field that holds the nutrient in a {@linkcode NutritionSampleInput}. */
  nutrient: Nutrient;
  /** `not-determined` means the app hasn't asked for this nutrient yet. */
  status: Exclude<HealthPermissionStatus, "unverifiable" | "unsupported">;
}
