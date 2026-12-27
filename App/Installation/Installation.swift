import AppKit

/// Getting the app into Applications when it was opened from its disk image, or where it was
/// downloaded. There macOS runs it from a read-only volume, where the permission does not hold and
/// no update can replace it, so nothing else of the app starts.
@MainActor
struct Installation {
    let version: String
    /// The version of the copy already in Applications, if there is one.
    let installedVersion: String?
    let ask: () -> Bool
    /// Leaves a copy at least as new as this one in Applications, ready to open.
    let install: () async -> Bool
    let open: () async -> Void
    let explain: () -> Void

    static var isOwed: Bool {
        let values = try? Bundle.main.bundleURL.resourceValues(forKeys: [.volumeIsReadOnlyKey])
        return values?.volumeIsReadOnly == true
    }

    /// Ends with the installed copy open, unless the person said no or it could not be installed.
    func run() async {
        guard isInstalled || ask() else { return }
        // A copy already there too: one still marked as downloaded would run from a read-only volume
        // in its turn, and open itself again without end.
        guard await install() else { return explain() }
        await open()
    }

    private var isInstalled: Bool {
        installedVersion?.isVersion(atLeast: version) == true
    }
}

extension Installation {
    static func live() -> Installation {
        Installation(
            version: Bundle.main.version, installedVersion: Bundle.installedApp?.version,
            ask: { alert(title, message, buttons: [move, quit]) == .alertFirstButtonReturn },
            install: installThroughTheService,
            open: openInstalledApp,
            explain: { alert(failedTitle, failedMessage, buttons: [quit]) })
    }

    /// Off the main actor, since XPC answers on a queue of its own: either the reply or the error
    /// handler, once.
    private nonisolated static func installThroughTheService() async -> Bool {
        let connection = NSXPCConnection(serviceName: Bundle.main.bundleIdentifier! + ".installer")
        connection.remoteObjectInterface = NSXPCInterface(with: Installing.self)
        connection.resume()
        defer { connection.invalidate() }
        return await withCheckedContinuation { continuation in
            let service = connection.remoteObjectProxyWithErrorHandler { _ in
                continuation.resume(returning: false)
            }
            (service as! any Installing).install { continuation.resume(returning: $0) }
        }
    }

    private static func openInstalledApp() async {
        let configuration = NSWorkspace.OpenConfiguration()
        // Or macOS brings this copy forward, which has the same identifier. One already running is
        // asked for its window instead.
        configuration.createsNewApplicationInstance = !NSRunningApplication
            .runningApplications(withBundleIdentifier: Bundle.main.bundleIdentifier!)
            .contains { $0.bundleURL?.standardizedFileURL == .installedApp }
        do {
            _ = try await NSWorkspace.shared.openApplication(
                at: .installedApp, configuration: configuration)
        } catch {
            NSWorkspace.shared.activateFileViewerSelecting([.installedApp])
        }
    }

    @discardableResult
    private static func alert(
        _ title: String, _ message: String, buttons: [String]
    ) -> NSApplication.ModalResponse {
        let alert = NSAlert()
        alert.messageText = title
        alert.informativeText = message
        for button in buttons { alert.addButton(withTitle: button) }
        // In the Dock and already on screen, or macOS leaves it behind the window in front.
        NSApp.setActivationPolicy(.regular)
        alert.layout()
        alert.window.center()
        alert.window.orderFrontRegardless()
        NSApp.takeTheForeground()
        return alert.runModal()
    }

    private static let title = String(
        localized: "Move \(Bundle.main.name) to Applications?",
        comment: """
            Heading of the alert shown when the app is opened from its disk image or from where it \
            was downloaded, before anything else of it starts. %@ is the app's name.
            """)

    private static let message = String(
        localized: """
            That's where \(Bundle.main.name) works and keeps itself up to date. It opens again by \
            itself once it has moved.
            """,
        comment: """
            Under the alert that offers to move the app to the Applications folder: why, and what \
            happens next. %@ is the app's name.
            """)

    private static let move = String(
        localized: "Move to Applications",
        comment: "Default button of the alert that offers to move the app to the Applications folder.")

    private static let quit = String(
        localized: "Quit",
        comment: """
            Button of the alerts about moving the app to the Applications folder: closes the app \
            and moves nothing.
            """)

    private static let failedTitle = String(
        localized: "\(Bundle.main.name) could not move itself",
        comment: "Heading of the alert shown when moving to Applications failed. %@ is the app's name.")

    private static let failedMessage = String(
        localized: """
            Drag it to your Applications folder in Finder, then open it from there. Your Mac may \
            ask for an administrator's password.
            """,
        comment: """
            Under the alert shown when the app could not move itself to Applications, most often \
            because the person's account is not an administrator's: how to do it by hand.
            """)
}
