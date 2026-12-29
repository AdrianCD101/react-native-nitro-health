import type { HealthMetricValue } from "./HealthMetricValue";
import type { IntervalHealthSample } from "./IntervalHealthSample";
import type { WorkoutActivity } from "./WorkoutActivity";

/** Workout session returned by {@linkcode NitroHealth.readWorkouts}. */
export interface WorkoutSample extends IntervalHealthSample {
  /** Wall-clock duration between `startDate` and `endDate`, in seconds. */
  elapsedDurationSeconds: number;
  /** Pause-aware active duration in seconds when the health service reports it. */
  activeDurationSeconds: HealthMetricValue;
  /** Normalized activity plus portability and mapping fidelity. */
  activity: WorkoutActivity;
  /**
   * Name the saving app gave the workout. On iOS, HealthKit keeps it as a brand name, so for
   * workouts saved by other apps it can be a brand rather than a title.
   */
  displayName?: string;
  /**
   * Distance of the workout in meters. Android adds up the distance that the app in
   * {@linkcode HealthSample.origin} saved for the same time, and needs read permission for `distance`.
   */
  totalDistanceMeters: HealthMetricValue;
  /**
   * Active energy of the workout in kilocalories. Android finds it like
   * {@linkcode totalDistanceMeters}, and needs read permission for `active-energy-burned`.
   */
  totalActiveEnergyBurnedKilocalories: HealthMetricValue;
}
