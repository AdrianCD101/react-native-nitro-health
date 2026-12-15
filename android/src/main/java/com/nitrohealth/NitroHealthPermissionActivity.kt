package com.nitrohealth

import android.content.Intent
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.contracts.HealthPermissionsRequestContract
import com.facebook.react.bridge.LifecycleEventListener
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.common.LifecycleState
import com.margelo.nitro.NitroModules
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

class NitroHealthPermissionActivity : ComponentActivity() {
    private var state: PermissionActivityState = PermissionActivityState.AwaitingPrompt

    private val requestPermissions = registerForActivityResult(
        HealthPermissionsRequestContract()
    ) { grantedPermissions ->
        deliverResultAndFinish(grantedPermissions)
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        val requestId = requestId()
        if (requestId == null || !coordinator.markStarted(requestId)) {
            finish()
            return
        }

        if (savedInstanceState != null) {
            return
        }

        val permissions = intent.getStringArrayListExtra(EXTRA_PERMISSIONS)?.toSet().orEmpty()
        if (permissions.isEmpty()) {
            complete(emptySet())
            finish()
            return
        }

        try {
            requestPermissions.launch(permissions)
        } catch (error: Exception) {
            state = PermissionActivityState.Completed
            coordinator.failRequest(requestId, error)
            finish()
        }
    }

    override fun onStop() {
        if (isFinishing) {
            completeWithCurrentResult()
        }
        super.onStop()
    }

    override fun onDestroy() {
        if (isFinishing) {
            completeWithCurrentResult()
        } else {
            clearHostResumeListener()
        }
        super.onDestroy()
    }

    private fun deliverResultAndFinish(grantedPermissions: Set<String>) {
        val reactContext = NitroModules.applicationContext
        if (reactContext == null || reactContext.lifecycleState == LifecycleState.RESUMED) {
            complete(grantedPermissions)
            finish()
            return
        }

        // Wait until the host activity resumes so an immediate follow-up permission request sees
        // LifecycleState.RESUMED; onStop/onDestroy still complete if the app leaves the foreground.
        val listener = object : LifecycleEventListener {
            override fun onHostResume() {
                complete(grantedPermissions)
            }

            override fun onHostPause() = Unit

            override fun onHostDestroy() {
                complete(grantedPermissions)
            }
        }
        state = PermissionActivityState.WaitingForHostResume(
            result = grantedPermissions,
            unregisterListener = { reactContext.removeLifecycleEventListener(listener) }
        )
        reactContext.addLifecycleEventListener(listener)
        finish()
    }

    private fun completeWithCurrentResult() {
        when (val current = state) {
            PermissionActivityState.AwaitingPrompt -> complete(emptySet())
            is PermissionActivityState.WaitingForHostResume -> complete(current.result)
            PermissionActivityState.Completed -> Unit
        }
    }

    private fun complete(result: Set<String>) {
        val previous = state
        if (previous is PermissionActivityState.Completed) {
            return
        }
        state = PermissionActivityState.Completed
        if (previous is PermissionActivityState.WaitingForHostResume) {
            previous.unregisterListener()
        }
        coordinator.completeRequest(requestId(), result)
    }

    private fun clearHostResumeListener() {
        val current = state
        if (current is PermissionActivityState.WaitingForHostResume) {
            current.unregisterListener()
        }
    }

    private fun requestId(): String? = intent.getStringExtra(EXTRA_REQUEST_ID)

    companion object {
        private const val EXTRA_PERMISSIONS = "com.nitrohealth.PERMISSIONS"
        private const val EXTRA_REQUEST_ID = "com.nitrohealth.PERMISSION_REQUEST_ID"
        private val coordinator = PermissionRequestCoordinator()

        suspend fun requestPermissions(
            context: ReactApplicationContext,
            permissions: Set<String>
        ): Set<String> {
            val client = HealthConnectClient.getOrCreate(context)
            return coordinator.requestPermissions(
                requestedPermissions = permissions,
                getGrantedPermissions = { client.permissionController.getGrantedPermissions() },
                launchPrompt = { requestId, missingPermissions ->
                    withContext(Dispatchers.Main.immediate) {
                        val activity = context.requireForegroundActivity()
                        val intent = Intent(activity, NitroHealthPermissionActivity::class.java).apply {
                            putExtra(EXTRA_REQUEST_ID, requestId)
                            putStringArrayListExtra(EXTRA_PERMISSIONS, ArrayList(missingPermissions))
                        }
                        activity.startActivity(intent)
                    }
                }
            )
        }
    }
}
