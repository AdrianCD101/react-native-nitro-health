/** One calendar day in a time zone. */
export interface HealthDay {
  /** The day as `YYYY-MM-DD`. */
  date: string;
  /** Inclusive start of the day. */
  startDate: Date;
  /** Exclusive end of the day. A day with a clock change isn't 24 hours long. */
  endDate: Date;
}

/** Options for {@linkcode NitroHealth.getChangedDays}. */
export interface HealthChangedDaysOptions {
  /**
   * IANA time-zone identifier the days are computed in. Use the zone you pass to
   * {@linkcode NitroHealth.readStatistics}.
   *
   * @default The device's current time zone.
   */
  timeZone?: string;
}

/** Days touched by a list of changes, returned by {@linkcode NitroHealth.getChangedDays}. */
export interface HealthChangedDays {
  /**
   * Every day a created or updated sample touches, once each, earliest first.
   *
   * A sample goes on the same day as in {@linkcode NitroHealth.readStatistics}. On iOS that is its
   * day in {@linkcode HealthChangedDays.timeZone}. On Android it is the date on the clock where the
   * sample was recorded, whichever time zone you ask for.
   */
  days: Array<HealthDay>;
  /**
   * Whether some changes can't be placed on a day: a deletion, or an update that left a record
   * without samples. Re-read every day you track when this is `true`.
   */
  hasUndatedChanges: boolean;
  /** Resolved IANA time zone of {@linkcode HealthChangedDays.days}. */
  timeZone: string;
}
