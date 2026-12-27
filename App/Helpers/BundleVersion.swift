import Foundation

extension Bundle {
    /// The version a person sees, as the build wrote it from `MARKETING_VERSION`.
    var version: String {
        object(forInfoDictionaryKey: "CFBundleShortVersionString") as? String ?? ""
    }
}

extension String {
    /// Compares versions, where 0.10 is newer than 0.9.
    func isVersion(atLeast other: String) -> Bool {
        compare(other, options: .numeric) != .orderedAscending
    }
}
