import type { ActivityMoveSummary, ActivitySummary } from "../ActivitySummary";
import type { NativeActivitySummary } from "../NativeActivitySummary";

function makeActivityMoveSummary({
  moveMode,
  moveValue,
  moveGoal,
}: NativeActivitySummary): ActivityMoveSummary {
  if (moveMode === "moveTime") {
    return {
      mode: "move-time",
      minutes: moveValue,
      ...(moveGoal !== undefined && { goalMinutes: moveGoal }),
    };
  }

  return {
    mode: "active-energy",
    kilocalories: moveValue,
    ...(moveGoal !== undefined && { goalKilocalories: moveGoal }),
  };
}

export function makeActivitySummary(summary: NativeActivitySummary): ActivitySummary {
  const { date, exerciseMinutes, exerciseGoalMinutes, standHours, standGoalHours } = summary;

  return {
    date,
    move: makeActivityMoveSummary(summary),
    exercise: {
      minutes: exerciseMinutes,
      ...(exerciseGoalMinutes !== undefined && { goalMinutes: exerciseGoalMinutes }),
    },
    stand: {
      hours: standHours,
      ...(standGoalHours !== undefined && { goalHours: standGoalHours }),
    },
  };
}
