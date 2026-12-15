package com.nitrohealth

import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.coroutines.withTimeoutOrNull
import java.util.UUID

internal class PermissionRequestCoordinator(
    private val launchTimeoutMs: Long = DEFAULT_LAUNCH_TIMEOUT_MS,
    private val createRequestId: () -> String = { UUID.randomUUID().toString() }
) {
    private val requestMutex = Mutex()
    @Volatile
    private var pendingRequest: PendingPermissionRequest? = null

    fun markStarted(requestId: String?): Boolean {
        val request = pendingRequest
        if (requestId == null || request?.id != requestId) {
            return false
        }
        request.started.complete(Unit)
        return true
    }

    fun completeRequest(requestId: String?, grantedPermissions: Set<String>) {
        val request = pendingRequest
        if (requestId != null && request?.id == requestId) {
            request.started.complete(Unit)
            request.result.complete(grantedPermissions)
        }
    }

    fun failRequest(requestId: String, error: Exception) {
        val request = pendingRequest
        if (request?.id == requestId) {
            request.started.complete(Unit)
            request.result.completeExceptionally(error)
        }
    }

    suspend fun requestPermissions(
        requestedPermissions: Set<String>,
        getGrantedPermissions: suspend () -> Set<String>,
        launchPrompt: suspend (requestId: String, missingPermissions: Set<String>) -> Unit
    ): Set<String> {
        return requestMutex.withLock {
            val missingPermissions = requestedPermissions - getGrantedPermissions()
            if (missingPermissions.isEmpty()) {
                return@withLock requestedPermissions
            }

            val request = PendingPermissionRequest(id = createRequestId())
            pendingRequest = request
            try {
                launchPrompt(request.id, missingPermissions)
                // Only bound the launch handoff; once the Activity starts, let the user take as long as needed.
                val started = withTimeoutOrNull(launchTimeoutMs) {
                    request.started.await()
                }
                if (started == null) {
                    throw IllegalStateException(
                        "Health Connect permission prompt did not start; ensure the app is in the foreground"
                    )
                }
                return@withLock request.result.await()
            } finally {
                if (pendingRequest === request) {
                    pendingRequest = null
                }
            }
        }
    }

    companion object {
        internal const val DEFAULT_LAUNCH_TIMEOUT_MS = 5_000L
    }
}
