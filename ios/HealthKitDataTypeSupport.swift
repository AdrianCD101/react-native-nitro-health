// Permissions skip these types. Everything else rejects with the error from
// makeHealthDataTypeDescriptor.
func supportsHealthKitDataType(_ dataType: String) -> Bool {
    guard dataType == "cyclingCadence" else {
        return true
    }

    if #available(iOS 17.0, *) {
        return true
    }
    return false
}
