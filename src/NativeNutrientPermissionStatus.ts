import type { NativeHealthPermissionStatus } from "./NativeHealthPermissionStatus";
import type { NativeNutrient } from "./NativeNutrient";

export interface NativeNutrientPermissionStatus {
  nutrient: NativeNutrient;
  status: NativeHealthPermissionStatus;
}
