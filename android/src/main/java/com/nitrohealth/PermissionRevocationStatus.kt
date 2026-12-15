package com.nitrohealth

import android.os.Build
import com.margelo.nitro.nitrohealth.NativePermissionWorkflowStatus

// From Android 14, revokeSelfPermissionsOnKill revokes only once every process of the app has ended.
internal fun resolvePermissionRevocationStatus(sdkInt: Int): NativePermissionWorkflowStatus {
    if (sdkInt >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
        return NativePermissionWorkflowStatus.SCHEDULED
    }
    return NativePermissionWorkflowStatus.COMPLETED
}
