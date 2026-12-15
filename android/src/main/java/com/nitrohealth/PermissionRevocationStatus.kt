package com.nitrohealth

import android.os.Build
import com.margelo.nitro.nitrohealth.NativePermissionWorkflowStatus

/**
 * From Android 14, Health Connect revokes through Context.revokeSelfPermissionsOnKill, which takes
 * effect only once every process of the app has ended. Before Android 14, the Health Connect app
 * revokes directly.
 */
internal fun resolvePermissionRevocationStatus(sdkInt: Int): NativePermissionWorkflowStatus {
    if (sdkInt >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
        return NativePermissionWorkflowStatus.SCHEDULED
    }
    return NativePermissionWorkflowStatus.COMPLETED
}
