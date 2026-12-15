package com.nitrohealth

import kotlinx.coroutines.CompletableDeferred

internal class PendingPermissionRequest(
    val id: String,
    val started: CompletableDeferred<Unit> = CompletableDeferred(),
    val result: CompletableDeferred<Set<String>> = CompletableDeferred()
)
