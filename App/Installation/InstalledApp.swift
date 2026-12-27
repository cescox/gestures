import Foundation

extension Bundle {
    /// The app that was opened, asked from the app itself or from the service inside it.
    static var openedApp: Bundle {
        guard main.bundleURL.pathExtension == "xpc" else { return main }
        var url = main.bundleURL
        for _ in 1 ... 3 { url.deleteLastPathComponent() }
        return Bundle(url: url)!
    }

    /// The copy in Applications, if there is one and it is this app, not another of the same name.
    static var installedApp: Bundle? {
        guard let installed = Bundle(url: .installedApp),
            installed.bundleIdentifier == openedApp.bundleIdentifier
        else { return nil }
        return installed
    }
}

extension URL {
    /// Where the app belongs, whether it is there yet or not. By the product's name, never the opened
    /// copy's: a second download gets a number after its name, and would be installed beside the first.
    static var installedApp: URL {
        URL(filePath: "/Applications/\(Bundle.openedApp.name).app", directoryHint: .isDirectory)
            .standardizedFileURL
    }
}
