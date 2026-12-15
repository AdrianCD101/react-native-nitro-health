package com.nitrohealth

import android.os.Build
import com.margelo.nitro.nitrohealth.NativePermissionWorkflowStatus
import org.junit.Assert.assertEquals
import org.junit.Test

class PermissionRevocationStatusTest {
    @Test
    fun healthConnectAppRevokesDirectlyBeforeAndroid14() {
        assertEquals(
            NativePermissionWorkflowStatus.COMPLETED,
            resolvePermissionRevocationStatus(sdkInt = Build.VERSION_CODES.TIRAMISU)
        )
    }

    @Test
    fun platformRevokesOnceTheAppProcessEndsFromAndroid14() {
        assertEquals(
            NativePermissionWorkflowStatus.SCHEDULED,
            resolvePermissionRevocationStatus(sdkInt = Build.VERSION_CODES.UPSIDE_DOWN_CAKE)
        )
    }
}
