package com.nitrohealth

import com.margelo.nitro.core.Promise

internal fun <T> healthConnectPromise(run: suspend () -> T): Promise<T> {
    return Promise.async { translatingHealthConnectErrors(run) }
}
