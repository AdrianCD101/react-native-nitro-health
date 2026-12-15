package com.nitrohealth

import android.app.Activity
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.common.LifecycleState

internal fun isForegroundActivityAvailable(
    lifecycleState: LifecycleState,
    hasActivity: Boolean,
    isFinishing: Boolean,
    isDestroyed: Boolean
): Boolean {
    return lifecycleState == LifecycleState.RESUMED &&
        hasActivity &&
        !isFinishing &&
        !isDestroyed
}

internal fun ReactApplicationContext.requireForegroundActivity(): Activity {
    val activity = currentActivity
    if (
        !isForegroundActivityAvailable(
            lifecycleState = lifecycleState,
            hasActivity = activity != null,
            isFinishing = activity?.isFinishing == true,
            isDestroyed = activity?.isDestroyed == true
        ) || activity == null
    ) {
        throw IllegalStateException(
            "Cannot request Health Connect permissions without a foreground Activity"
        )
    }
    return activity
}
