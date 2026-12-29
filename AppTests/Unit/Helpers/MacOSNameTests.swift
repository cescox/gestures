import Foundation
import Testing

/// macOS's names, read from the tables this macOS keeps them in.
@Suite struct MacOSNameTests {
    /// The sheet macOS 27.3 shows while a person allows the app, which no earlier macOS has.
    private static let since273: Set<MacOSName> = [
        .overrideSystemProtections, .allowOverride, .chooseApps, .chooseApp, .recentlyRequested,
        .ok, .cancel,
    ]

    private static var onThisMac: [MacOSName] {
        if #available(macOS 27.3, *) { return MacOSName.allCases }
        return MacOSName.allCases.filter { !since273.contains($0) }
    }

    /// A name Apple moves or renames the key of fails here, not on somebody's Mac.
    @Test(arguments: onThisMac, ["en-US", "it-IT", "pt-BR", "zh-Hans-CN"])
    func everyNameIsRead(_ name: MacOSName, in language: String) {
        #expect(name.read(in: [language])?.isEmpty == false)
    }

    @Test func theLanguageAskedForIsTheOneRead() {
        #expect(MacOSName.moreGestures.read(in: ["en-US"]) == "More Gestures")
        #expect(MacOSName.moreGestures.read(in: ["it-IT"]) == "Altre azioni")
    }

    /// As macOS falls back: the next language the person lists, then English.
    @Test func aLanguageMacOSLacksFallsToTheNextThenToEnglish() {
        #expect(MacOSName.moreGestures.read(in: ["eo", "it-IT"]) == "Altre azioni")
        #expect(MacOSName.moreGestures.read(in: ["eo"]) == "More Gestures")
    }

    /// It opens a sheet, and the dots would run into the sentence's full stop.
    @Test func theOptionsButtonIsNamedWithoutItsEllipsis() {
        #expect(MacOSName.trackpadOptions.read(in: ["en"]) == "Trackpad Options")
        #expect(MacOSName.trackpadOptions.read(in: ["zh-Hant"])?.contains("⋯") == false)
    }
}
