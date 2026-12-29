import CoreGraphics
import Testing

/// The shapes macOS writes its Dictation shortcut in, and what each one has the app press.
@MainActor
@Suite struct DictationTests {
    @Test(arguments: [
        (0x800000, KeyOrButton.ModifierKey.function),
        (0x40000, .leftControl),
        (0x100010, .rightCommand),
        (0x100008, .leftCommand),
        (0x100000, .leftCommand),
    ])
    func aKeyPressedTwiceIsThatModifierTwice(mask: Int, key: KeyOrButton.ModifierKey) {
        let entry = Self.entry("modifier", [mask, 0])

        #expect(Dictation.action(shortcut: entry, isOn: true) == .press(.modifier(key, twice: true)))
    }

    @Test func aCustomShortcutIsItsKeyCombination() {
        let flags = CGEventFlags([.maskControl, .maskAlternate]).rawValue
        let entry = Self.entry("standard", [100, 2, Int(flags)])

        #expect(Dictation.action(shortcut: entry, isOn: true)
            == .press(.keyCombination(KeyCombination(key: 2, modifiers: [.control, .option]))))
    }

    /// The microphone key is written as a shortcut switched off, with no key.
    @Test func nothingIsPressedForTheMicrophoneKeyOrWhileDictationIsOff() {
        let microphone: [String: Any] = [
            "enabled": false, "value": ["type": "standard", "parameters": [65535, 65535, 0]],
        ]
        let fn = Self.entry("modifier", [0x800000, 0])

        #expect(Dictation.action(shortcut: microphone, isOn: true) == nil)
        #expect(Dictation.action(shortcut: fn, isOn: false) == nil)
        #expect(Dictation.action(shortcut: nil, isOn: true) == nil)
        #expect(Dictation.action(shortcut: Self.entry("modifier", [0x20000, 0]), isOn: true) == nil)
    }

    @Test func theListOffersDictationOnlyWhereThereIsAKeyToPress() {
        let fnTwice = Action.press(.modifier(.function, twice: true))
        defer { OfferedActions.dictation = { nil } }

        OfferedActions.dictation = { fnTwice }
        #expect(OfferedActions.offer(id: "dictation")?.action == fnTwice)
        #expect(fnTwice.name == "Dictation")

        OfferedActions.dictation = { nil }
        #expect(OfferedActions.offer(id: "dictation") == nil)
        #expect(fnTwice.name == "Fn Twice")
    }

    private static func entry(_ type: String, _ parameters: [Int]) -> [String: Any] {
        ["enabled": true, "value": ["type": type, "parameters": parameters]]
    }
}
