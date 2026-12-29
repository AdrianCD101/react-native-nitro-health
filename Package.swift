// swift-tools-version: 5.9

// Test-only package: lets `swift test` unit test the pure Swift helpers in ios/
// without the React Native / CocoaPods build graph. Consumers never use this —
// the pod compiles the same sources via NitroHealth.podspec. This manifest must
// stay at the repo root: the podspec globs ios/*.swift, so a Package.swift
// inside ios/ would be compiled into the pod and break consumer builds.
import PackageDescription

let package = Package(
    name: "NitroHealthHelpers",
    targets: [
        .target(
            name: "NitroHealthHelpers",
            path: "ios",
            exclude: ["Tests"],
            sources: [
                "ActivityGoalMapping.swift",
                "ActivitySummaryDayRange.swift",
                "DailyBucketUtils.swift",
                "DateComponents+DayString.swift",
                "DurationBucketUtils.swift",
                "HealthDeleteResultMapping.swift",
                "HealthChangesToken.swift",
                "HealthSampleMetadataMapping.swift",
                "MenstrualFlowLevel.swift",
                "NitroHealthError.swift",
                "NitroHealthError+fromHealthKit.swift",
                "NitroHealthErrorCode.swift",
                "Nutrient.swift",
                "NutrientWriteAccess.swift",
                "SampleCursorUtils.swift",
                "SampleUuidParsing.swift",
                "SleepStageMapping.swift",
                "SleepSyncSuffixUtils.swift",
                "StatisticsBucketUtils.swift",
                "SyncMetadataNormalization.swift",
                "TimeZoneMapping.swift",
                "WorkoutActivityTypeMapping.swift",
                "WorkoutTotal.swift",
                "WorkoutTotalWriteAccess.swift",
                "ZonedDay.swift",
            ]
        ),
        .testTarget(
            name: "NitroHealthHelpersTests",
            dependencies: ["NitroHealthHelpers"],
            path: "ios/Tests"
        ),
    ]
)
