import type { NativeActivityMoveMode } from "./NativeActivityMoveMode";

export interface NativeActivitySummary {
  date: string;
  moveMode: NativeActivityMoveMode;
  /** Kilocalories or minutes, depending on `moveMode`. */
  moveValue: number;
  moveGoal?: number;
  exerciseMinutes: number;
  exerciseGoalMinutes?: number;
  standHours: number;
  standGoalHours?: number;
}
