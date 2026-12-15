package com.nitrohealth

internal sealed interface PermissionActivityState {
    data object AwaitingPrompt : PermissionActivityState

    class WaitingForHostResume(
        val result: Set<String>,
        val unregisterListener: () -> Unit
    ) : PermissionActivityState

    data object Completed : PermissionActivityState
}
