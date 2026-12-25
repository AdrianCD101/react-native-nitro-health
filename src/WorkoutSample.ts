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
  /** Session-associated total distance in meters. */
  totalDistanceMeters: HealthMetricValue;
  /** Session-associated active energy in kilocalories. */
  totalActiveEnergyBurnedKilocalories: HealthMetricValue;
}
