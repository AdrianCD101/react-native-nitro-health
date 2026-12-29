import type { HealthDeviceInfo } from "./HealthDeviceInfo";
import type { HealthWriteMetadataInput } from "./HealthWriteMetadataInput";
import type { WritableWorkoutActivityType } from "./WritableWorkoutActivityType";

/** Completed workout accepted by {@linkcode NitroHealth.saveWorkout}. */
export interface WorkoutSampleInput extends HealthWriteMetadataInput {
  /** Physical device asserted as having generated this workout. */
  device?: HealthDeviceInfo;

  /** Start of the workout. */
  startDate: Date;
  /** End of the workout. */
  endDate: Date;
  /** Portable workout activity recorded during the interval. */
  activityType: WritableWorkoutActivityType;
  /** Name shown for the workout. Reads return it as {@linkcode WorkoutSample.displayName}. */
  displayName?: string;
  /**
   * Distance covered, from 0 to 1,000,000 meters. It is saved as one distance sample over the whole
   * workout, which is replaced and deleted with the workout and counts towards distance statistics.
   * Don't also pass it to {@linkcode NitroHealth.saveDistance}.
   *
   * Needs write permission for `distance`. On iOS only `running`, `walking`, `hiking` and `cycling`
   * workouts can have one, and `cycling` needs `cycling-distance` from {@linkcode IOSHealthPermission}
   * instead.
   */
  totalDistanceMeters?: number;
  /**
   * Active energy burned, from 0 to 1,000,000 kilocalories. It is saved as one active energy sample
   * over the whole workout, like {@linkcode totalDistanceMeters}.
   *
   * Needs write permission for `active-energy-burned`.
   */
  totalActiveEnergyBurnedKilocalories?: number;
}
