package com.nitrohealth

import com.margelo.nitro.nitrohealth.NativeHealthPermissionStatus
import com.margelo.nitro.nitrohealth.NativeHealthPermission
import com.margelo.nitro.nitrohealth.NativeHealthPermissionStatusEntry

internal fun makePermissionStatusEntries(
    permissions: Array<NativeHealthPermission>,
    grantedHealthConnectPermissions: Set<String>?
): Array<NativeHealthPermissionStatusEntry> {
    return permissions.map { permission ->
        val status = when {
            grantedHealthConnectPermissions == null -> NativeHealthPermissionStatus.UNVERIFIABLE
            toHealthConnectPermission(permission.dataType, permission.accessType) in
                grantedHealthConnectPermissions -> NativeHealthPermissionStatus.GRANTED
            else -> NativeHealthPermissionStatus.NOTGRANTED
        }
        // Health Connect has one permission for every nutrient.
        NativeHealthPermissionStatusEntry(permission = permission, status = status, nutrients = null)
    }.toTypedArray()
}
