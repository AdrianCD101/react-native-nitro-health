import type {
  NativeBloodGlucoseMealTime,
  NativeBloodGlucoseMealType,
  NativeBloodGlucoseRelationToMeal,
  NativeBloodGlucoseSpecimenSource,
} from "./NativeBloodGlucoseMetadata";
import type { NativeHealthSampleMetadata } from "./NativeHealthSampleMetadata";

/** Native blood glucose sample shape returned through the Nitro spec. */
export interface NativeBloodGlucoseSample {
  sampleMetadata: NativeHealthSampleMetadata;
  timeMs: number;
  millimolesPerLiter: number;
  androidSpecimenSource?: NativeBloodGlucoseSpecimenSource;
  androidMealType?: NativeBloodGlucoseMealType;
  androidRelationToMeal?: NativeBloodGlucoseRelationToMeal;
  iosMealTime?: NativeBloodGlucoseMealTime;
}
