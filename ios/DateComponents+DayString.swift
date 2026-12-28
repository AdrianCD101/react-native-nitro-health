import Foundation

extension DateComponents {
    var dayString: String {
        return String(format: "%04d-%02d-%02d", year ?? 0, month ?? 0, day ?? 0)
    }
}
