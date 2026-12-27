import AppKit

/// Copies the app this service is inside into Applications. A service because it runs outside the
/// app's sandbox, which lets the app write nothing there.
final class Installer: NSObject, Installing, NSXPCListenerDelegate {
    func listener(_ listener: NSXPCListener, shouldAcceptNewConnection connection: NSXPCConnection) -> Bool {
        connection.exportedInterface = NSXPCInterface(with: Installing.self)
        connection.exportedObject = self
        connection.resume()
        return true
    }

    func install(reply: @escaping @Sendable (Bool) -> Void) {
        do {
            try install(askedBy: NSXPCConnection.current()?.processIdentifier)
            reply(true)
        } catch {
            NSLog("The app could not be installed: %@", String(describing: error))
            reply(false)
        }
    }

    private func install(askedBy asker: pid_t?) throws {
        let installed = Bundle.installedApp
        if let installed, installed.version.isVersion(atLeast: Bundle.openedApp.version) {
            try releaseFromQuarantine(.installedApp)
            try quitCopies {
                $0.processIdentifier != asker && $0.bundleURL?.standardizedFileURL != .installedApp
            }
        } else {
            // Never another developer's app of the same name.
            if installed == nil, FileManager.default.fileExists(atPath: URL.installedApp.path) {
                throw CocoaError(.fileWriteFileExists)
            }
            try putInPlace()
            // Only now, so a failure leaves the older copy running.
            try quitCopies { $0.processIdentifier != asker }
        }
    }

    /// Copied whole first, then swapped in at once: a copy cut short is never installed.
    private func putInPlace() throws {
        let files = FileManager.default
        let staging = try files.url(
            for: .itemReplacementDirectory, in: .userDomainMask, appropriateFor: .installedApp,
            create: true)
        defer { try? files.removeItem(at: staging) }
        let copy = staging.appending(path: URL.installedApp.lastPathComponent)
        try files.copyItem(at: Bundle.openedApp.bundleURL, to: copy)
        try releaseFromQuarantine(copy)
        _ = try files.replaceItemAt(.installedApp, withItemAt: copy, options: .usingNewMetadataOnly)
    }

    /// The person has already let this app open, and macOS would ask them again for the copy.
    private func releaseFromQuarantine(_ app: URL) throws {
        var released = URLResourceValues()
        released.quarantineProperties = nil
        let inside = try FileManager.default.subpathsOfDirectory(atPath: app.path)
        for var item in [app] + inside.map({ app.appending(path: $0) }) {
            try item.setResourceValues(released)
        }
    }

    /// Wherever they run from: two copies running would both act on every gesture. By force if one
    /// will not quit.
    private func quitCopies(where isUnwanted: (NSRunningApplication) -> Bool) throws {
        let identifier = Bundle.openedApp.bundleIdentifier!
        for app in NSRunningApplication.runningApplications(withBundleIdentifier: identifier)
        where isUnwanted(app) {
            app.terminate()
            if hasQuit(app) { continue }
            app.forceTerminate()
            if !hasQuit(app) { throw CocoaError(.fileWriteUnknown) }
        }
    }

    /// Gone from the system's list, not only ended: a copy still listed is brought forward in place of
    /// opening the new one. The list is asked anew, since `isTerminated` needs a run loop to change.
    private func hasQuit(_ app: NSRunningApplication) -> Bool {
        let deadline = Date.now.addingTimeInterval(5)
        while NSRunningApplication.runningApplications(withBundleIdentifier: app.bundleIdentifier!)
            .contains(where: { $0.processIdentifier == app.processIdentifier }) {
            if .now > deadline { return false }
            usleep(50_000)
        }
        return true
    }
}

let installer = Installer()
let listener = NSXPCListener.service()
listener.delegate = installer
listener.resume()
