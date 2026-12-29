import Foundation
import Testing

/// The string catalog as translations leave it: whole in every language the app ships.
@Suite struct LocalisationTests {
    static let languages = ["it", "de", "fr", "es", "ru", "uk", "tr", "pl", "zh-Hans", "zh-Hant", "ja", "ko", "vi", "pt-BR"]

    /// A plural entry needs a form for each of these, or a count reads wrong.
    private static func pluralForms(_ language: String) -> Set<String> {
        switch language {
        case "ru", "uk", "pl": ["one", "few", "many", "other"]
        case "ja", "ko", "vi", "zh-Hans", "zh-Hant": ["other"]
        default: ["one", "other"]
        }
    }

    /// The app looks a key up with no positions in it: `%@`, never `%1$@`.
    @Test func noKeyNumbersItsValues() throws {
        let numbered = try Catalog.read().strings.keys.filter { $0.contains(/%\d\$/) }
        #expect(numbered == [])
    }

    /// A language only the catalog knows ships with whatever it happens to hold.
    @Test func theCatalogHoldsNoOtherLanguage() throws {
        let held = try Catalog.read().strings.values.flatMap { $0.localizations?.keys.map(\.self) ?? [] }
        #expect(Set(held) == Set(Self.languages + ["en"]))
    }

    @Test(arguments: languages) func everyEntryIsTranslated(into language: String) throws {
        let untranslated = try Catalog.read().strings
            .filter { _, entry in entry.localizations?[language]?.values.isEmpty != false }
            .map(\.key)
        #expect(untranslated == [])
    }

    @Test(arguments: languages) func everyPluralHasItsForms(in language: String) throws {
        for (key, entry) in try Catalog.read().strings where entry.localizations?["en"]?.variations != nil {
            let plural = entry.localizations?[language]?.variations?.plural ?? [:]
            let forms = Set(plural.filter { $0.value.stringUnit.isTranslated }.keys)
            #expect(forms.isSuperset(of: Self.pluralForms(language)), "\(key)")
        }
    }

    /// A value dropped or added shows as a hole or as garbage where the name should be.
    @Test(arguments: languages) func everyTranslationCarriesTheKeysValues(into language: String) throws {
        for (key, entry) in try Catalog.read().strings {
            for value in entry.localizations?[language]?.values ?? [] {
                #expect(Self.specifiers(value) == Self.specifiers(key), "\(key) → \(value)")
            }
        }
    }

    /// Markdown gives up on a bold that has a mark just inside it and a letter just outside, as
    /// happens where words are not spaced apart, and the reader sees the asterisks.
    @Test(arguments: languages) func everyBoldIsRead(in language: String) throws {
        let inline = AttributedString.MarkdownParsingOptions(interpretedSyntax: .inlineOnlyPreservingWhitespace)
        for (key, entry) in try Catalog.read().strings where key.contains("**") {
            for value in entry.localizations?[language]?.values ?? [] {
                let filled = value.replacing(/%(\d\$)?(lld|@)/, with: "a")
                let read = try AttributedString(markdown: filled, options: inline)
                #expect(!String(read.characters).contains("**"), "\(key) → \(value)")
            }
        }
    }

    /// The copy that stands in for a name macOS could not be asked for, checked against the macOS
    /// whose names it copies.
    @Test(.enabled(if: ProcessInfo.processInfo.isOperatingSystemAtLeast(.init(majorVersion: 27, minorVersion: 2, patchVersion: 0))),
          arguments: languages)
    func macOSNamesAreCopiedAsMacOSWritesThem(in language: String) throws {
        let strings = try Catalog.read().strings
        for name in MacOSName.allCases {
            guard let system = name.read(in: [language]) else { continue }
            let copy = strings[name.fallback.key]?.localizations?[language]?.values
            #expect(copy == [system], "\(name)")
        }
    }

    /// Each value's type by its position, which a translation may move but not lose.
    private static func specifiers(_ text: String) -> Set<String> {
        let found = text.matches(of: /%(?:(\d)\$)?(lld|@)/).enumerated()
        return Set(found.map { index, match in
            "\(match.output.1.map(String.init) ?? "\(index + 1)") \(match.output.2)"
        })
    }

    private struct Catalog: Decodable {
        let strings: [String: Entry]

        static func read() throws -> Catalog {
            let file = PlacementTests.root.appending(path: "App/Localizable.xcstrings")
            return try JSONDecoder().decode(Catalog.self, from: Data(contentsOf: file))
        }

        struct Entry: Decodable {
            let localizations: [String: Localization]?
        }

        struct Localization: Decodable {
            let stringUnit: Unit?
            let variations: Variations?

            /// Every translated text, one per plural form where there are forms.
            var values: [String] {
                let units = stringUnit.map { [$0] } ?? variations?.plural.values.map(\.stringUnit) ?? []
                return units.filter(\.isTranslated).map(\.value)
            }
        }

        struct Variations: Decodable {
            let plural: [String: Form]
        }

        struct Form: Decodable {
            let stringUnit: Unit
        }

        struct Unit: Decodable {
            let state: String
            let value: String

            var isTranslated: Bool { state == "translated" && !value.isEmpty }
        }
    }
}
