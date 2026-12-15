package com.nitrohealth

import com.facebook.react.common.LifecycleState
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.async
import kotlinx.coroutines.cancelAndJoin
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.runBlocking
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Assert.fail
import org.junit.Test

class PermissionRequestCoordinatorTest {
    @Test
    fun skipsPromptWhenAllPermissionsAreAlreadyGranted() = runBlocking {
        val coordinator = PermissionRequestCoordinator(launchTimeoutMs = 50L)
        var launchCount = 0

        val result = coordinator.requestPermissions(
            requestedPermissions = setOf("read.steps"),
            getGrantedPermissions = { setOf("read.steps", "write.steps") },
            launchPrompt = { _, _ -> launchCount += 1 }
        )

        assertEquals(setOf("read.steps"), result)
        assertEquals(0, launchCount)
    }

    @Test
    fun rejectsImmediatelyAndReleasesLockWhenLaunchThrows() = runBlocking {
        val coordinator = PermissionRequestCoordinator(launchTimeoutMs = 50L)

        try {
            coordinator.requestPermissions(
                requestedPermissions = setOf("read.steps"),
                getGrantedPermissions = { emptySet() },
                launchPrompt = { _, _ ->
                    throw IllegalStateException("no foreground activity")
                }
            )
            fail("Expected requestPermissions to reject when launchPrompt throws")
        } catch (error: IllegalStateException) {
            assertEquals("no foreground activity", error.message)
        }

        val secondResult = coordinator.requestPermissions(
            requestedPermissions = setOf("read.steps"),
            getGrantedPermissions = { emptySet() },
            launchPrompt = { requestId, missing ->
                assertEquals(setOf("read.steps"), missing)
                assertTrue(coordinator.markStarted(requestId))
                coordinator.completeRequest(requestId, setOf("read.steps"))
            }
        )

        assertEquals(setOf("read.steps"), secondResult)
    }

    @Test
    fun timesOutAndReleasesLockWhenActivityNeverStarts() = runBlocking {
        val coordinator = PermissionRequestCoordinator(launchTimeoutMs = 50L)
        var droppedRequestId: String? = null

        try {
            coordinator.requestPermissions(
                requestedPermissions = setOf("read.steps"),
                getGrantedPermissions = { emptySet() },
                launchPrompt = { requestId, _ ->
                    droppedRequestId = requestId
                }
            )
            fail("Expected requestPermissions to time out when activity never starts")
        } catch (error: IllegalStateException) {
            assertTrue(error.message.orEmpty().contains("did not start"))
        }

        assertFalse(coordinator.markStarted(droppedRequestId))

        val followUpResult = coordinator.requestPermissions(
            requestedPermissions = setOf("read.steps"),
            getGrantedPermissions = { emptySet() },
            launchPrompt = { requestId, _ ->
                assertTrue(coordinator.markStarted(requestId))
                coordinator.completeRequest(requestId, setOf("read.steps"))
            }
        )

        assertEquals(setOf("read.steps"), followUpResult)
    }

    @Test
    fun waitsWithoutTimeoutOnceActivityHasStarted() = runBlocking {
        val coordinator = PermissionRequestCoordinator(launchTimeoutMs = 50L)
        val startedId = CompletableDeferred<String>()

        val deferredResult = async {
            coordinator.requestPermissions(
                requestedPermissions = setOf("read.steps"),
                getGrantedPermissions = { emptySet() },
                launchPrompt = { requestId, _ ->
                    assertTrue(coordinator.markStarted(requestId))
                    startedId.complete(requestId)
                }
            )
        }

        val requestId = startedId.await()
        delay(120L)
        coordinator.completeRequest(requestId, setOf("read.steps"))

        assertEquals(setOf("read.steps"), deferredResult.await())
    }

    @Test
    fun propagatesFailureFromActivityAndReleasesLock() = runBlocking {
        val coordinator = PermissionRequestCoordinator(launchTimeoutMs = 50L)

        try {
            coordinator.requestPermissions(
                requestedPermissions = setOf("read.steps"),
                getGrantedPermissions = { emptySet() },
                launchPrompt = { requestId, _ ->
                    assertTrue(coordinator.markStarted(requestId))
                    coordinator.failRequest(requestId, IllegalStateException("launch failed"))
                }
            )
            fail("Expected requestPermissions to propagate failRequest")
        } catch (error: IllegalStateException) {
            assertEquals("launch failed", error.message)
        }

        val nextResult = coordinator.requestPermissions(
            requestedPermissions = setOf("read.steps"),
            getGrantedPermissions = { emptySet() },
            launchPrompt = { requestId, _ ->
                assertTrue(coordinator.markStarted(requestId))
                coordinator.completeRequest(requestId, setOf("read.steps"))
            }
        )

        assertEquals(setOf("read.steps"), nextResult)
    }

    @Test
    fun cancellingInFlightRequestReleasesLockForLaterRequests() = runBlocking {
        val coordinator = PermissionRequestCoordinator(launchTimeoutMs = 200L)
        val startedId = CompletableDeferred<String>()

        val cancelledJob = launch {
            coordinator.requestPermissions(
                requestedPermissions = setOf("read.steps"),
                getGrantedPermissions = { emptySet() },
                launchPrompt = { requestId, _ ->
                    assertTrue(coordinator.markStarted(requestId))
                    startedId.complete(requestId)
                }
            )
        }

        val staleRequestId = startedId.await()
        cancelledJob.cancelAndJoin()
        assertFalse(coordinator.markStarted(staleRequestId))

        val nextResult = coordinator.requestPermissions(
            requestedPermissions = setOf("read.steps"),
            getGrantedPermissions = { emptySet() },
            launchPrompt = { requestId, _ ->
                assertTrue(coordinator.markStarted(requestId))
                coordinator.completeRequest(requestId, setOf("read.steps"))
            }
        )

        assertEquals(setOf("read.steps"), nextResult)
    }

    @Test
    fun ignoresMismatchedRequestIdsAndRechecksGrantedPermissionsUnderLock() = runBlocking {
        val coordinator = PermissionRequestCoordinator(launchTimeoutMs = 200L)
        val granted = mutableSetOf<String>()
        val firstRequestStarted = CompletableDeferred<String>()
        var launchCount = 0

        val first = async {
            coordinator.requestPermissions(
                requestedPermissions = setOf("read.steps"),
                getGrantedPermissions = { granted.toSet() },
                launchPrompt = { requestId, _ ->
                    launchCount += 1
                    assertTrue(coordinator.markStarted(requestId))
                    firstRequestStarted.complete(requestId)
                }
            )
        }

        val firstId = firstRequestStarted.await()
        val second = async {
            coordinator.requestPermissions(
                requestedPermissions = setOf("read.steps"),
                getGrantedPermissions = { granted.toSet() },
                launchPrompt = { _, _ -> launchCount += 1 }
            )
        }

        assertFalse(coordinator.markStarted("other-id"))
        assertFalse(coordinator.markStarted(null))
        coordinator.completeRequest("other-id", emptySet())
        coordinator.failRequest("other-id", IllegalStateException("ignored"))
        assertFalse(first.isCompleted)

        granted.add("read.steps")
        coordinator.completeRequest(firstId, setOf("read.steps"))

        assertEquals(setOf("read.steps"), first.await())
        assertEquals(setOf("read.steps"), second.await())
        assertEquals(1, launchCount)
    }

    @Test
    fun foregroundActivityAvailabilityRequiresResumedLiveActivity() {
        assertTrue(
            isForegroundActivityAvailable(
                lifecycleState = LifecycleState.RESUMED,
                hasActivity = true,
                isFinishing = false,
                isDestroyed = false
            )
        )
        assertFalse(
            isForegroundActivityAvailable(
                lifecycleState = LifecycleState.BEFORE_RESUME,
                hasActivity = true,
                isFinishing = false,
                isDestroyed = false
            )
        )
        assertFalse(
            isForegroundActivityAvailable(
                lifecycleState = LifecycleState.BEFORE_CREATE,
                hasActivity = true,
                isFinishing = false,
                isDestroyed = false
            )
        )
        assertFalse(
            isForegroundActivityAvailable(
                lifecycleState = LifecycleState.RESUMED,
                hasActivity = false,
                isFinishing = false,
                isDestroyed = false
            )
        )
        assertFalse(
            isForegroundActivityAvailable(
                lifecycleState = LifecycleState.RESUMED,
                hasActivity = true,
                isFinishing = true,
                isDestroyed = false
            )
        )
        assertFalse(
            isForegroundActivityAvailable(
                lifecycleState = LifecycleState.RESUMED,
                hasActivity = true,
                isFinishing = false,
                isDestroyed = true
            )
        )
    }
}
