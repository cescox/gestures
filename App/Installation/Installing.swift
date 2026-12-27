import Foundation

/// What the app asks of its installer service. It takes no path: the service installs the app it is
/// inside, so nothing else can be installed through it.
@objc protocol Installing {
    /// Replies whether Applications now holds a copy at least as new as this one, ready to open.
    func install(reply: @escaping @Sendable (Bool) -> Void)
}
