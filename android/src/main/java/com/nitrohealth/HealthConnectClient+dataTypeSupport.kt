package com.nitrohealth

import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.HealthConnectFeatures

internal fun HealthConnectClient.supportsDataType(dataType: String): Boolean {
    val feature = healthDataTypeDescriptorFor(dataType).requiredFeature ?: return true

    return features.getFeatureStatus(feature) == HealthConnectFeatures.FEATURE_STATUS_AVAILABLE
}

internal fun HealthConnectClient.requireDataTypeSupport(dataType: String) {
    if (!supportsDataType(dataType)) {
        throw NitroHealthException(
            NitroHealthErrorCode.UNSUPPORTED,
            "Health Connect on this device can't store ${healthDataTypeDescriptorFor(dataType).permissionLabel}"
        )
    }
}
