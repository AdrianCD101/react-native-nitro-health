/**
 * The Move ring of an {@linkcode ActivitySummary}. HealthKit measures it in active energy or in time,
 * depending on how the user's Activity rings are set up.
 */
export type ActivityMoveSummary =
  | {
      /** The Move ring measures active energy. */
      mode: "active-energy";
      /** Active energy burned that day. */
      kilocalories: number;
      /** The day's Move goal. Absent when the user has none. */
      goalKilocalories?: number;
    }
  | {
      /** The Move ring measures time spent moving. */
      mode: "move-time";
      /** Minutes spent moving that day. */
      minutes: number;
      /** The day's Move goal. Absent when the user has none. */
      goalMinutes?: number;
    };

/**
 * One day of the user's Activity rings, with the goals that applied that day.
 *
 * @see {@linkcode NitroHealthIOS.readActivitySummaries}
 */
export interface ActivitySummary {
  /** The day as `YYYY-MM-DD`. */
  date: string;
  /** Progress on the Move ring. */
  move: ActivityMoveSummary;
  /** Progress on the Exercise ring. */
  exercise: {
    /** Exercise minutes earned that day. */
    minutes: number;
    /** The day's Exercise goal. Absent when the user has none. */
    goalMinutes?: number;
  };
  /** Progress on the Stand ring. */
  stand: {
    /** Stand hours earned that day. */
    hours: number;
    /** The day's Stand goal. Absent when the user has none. */
    goalHours?: number;
  };
}
