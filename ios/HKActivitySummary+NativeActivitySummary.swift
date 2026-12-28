import HealthKit

extension HKActivitySummary {
    var nativeActivitySummary: NativeActivitySummary {
        let isMoveTime = activityMoveMode == .appleMoveTime
        let move = isMoveTime ? appleMoveTime : activeEnergyBurned
        let moveGoal = isMoveTime ? appleMoveTimeGoal : activeEnergyBurnedGoal
        let moveUnit = isMoveTime ? HKUnit.minute() : HKUnit.kilocalorie()

        return NativeActivitySummary(
            date: dateComponents(for: Calendar(identifier: .gregorian)).dayString,
            moveMode: isMoveTime ? .movetime : .activeenergy,
            moveValue: move.doubleValue(for: moveUnit),
            moveGoal: makeActivityGoal(moveGoal.doubleValue(for: moveUnit)),
            exerciseMinutes: appleExerciseTime.doubleValue(for: .minute()),
            exerciseGoalMinutes: makeActivityGoal(exerciseTimeGoal?.doubleValue(for: .minute())),
            standHours: appleStandHours.doubleValue(for: .count()),
            standGoalHours: makeActivityGoal(standHoursGoal?.doubleValue(for: .count()))
        )
    }
}
