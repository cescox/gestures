import CoreGraphics
import Foundation
import IOKit.hidsystem

/// The key that starts macOS's Dictation, as this Mac has it set.
enum Dictation {
    /// Read from macOS's own preferences, which the sandbox opens by name in `App.entitlements`.
    static func action() -> Action? {
        let shortcuts = UserDefaults(suiteName: "com.apple.symbolichotkeys")?
            .dictionary(forKey: "AppleSymbolicHotKeys")
        let isOn = UserDefaults(suiteName: "com.apple.assistant.support")?.bool(forKey: "Dictation Enabled")
        return action(shortcut: shortcuts?[hotKey] as? [String: Any], isOn: isOn ?? false)
    }

    /// Nil while Dictation is off, or where its shortcut is one the app cannot press.
    static func action(shortcut: [String: Any]?, isOn: Bool) -> Action? {
        guard isOn, shortcut?["enabled"] as? Bool == true,
              let value = shortcut?["value"] as? [String: Any],
              let parameters = value["parameters"] as? [Int]
        else { return nil }
        switch value["type"] as? String {
        // A key pressed twice, named by its flag and, for Command, its side.
        case "modifier":
            return parameters.first.flatMap(modifier(mask:)).map { .press(.modifier($0, twice: true)) }
        // A character, a keycode and the flags; 65535 is no key.
        case "standard" where parameters.count == 3 && parameters[1] != 65535:
            return .press(.keyCombination(KeyCombination(
                key: CGKeyCode(truncatingIfNeeded: parameters[1]),
                modifiers: KeyCombination.Modifiers(
                    flags: CGEventFlags(rawValue: UInt64(truncatingIfNeeded: parameters[2]))))))
        default:
            return nil
        }
    }

    private static func modifier(mask: Int) -> KeyOrButton.ModifierKey? {
        let flags = CGEventFlags(rawValue: UInt64(truncatingIfNeeded: mask))
        if flags.contains(.maskSecondaryFn) { return .function }
        if flags.contains(.maskControl) { return .leftControl }
        // Either Command names no side, and the left one answers it.
        if flags.contains(.maskCommand) {
            return mask & Int(NX_DEVICERCMDKEYMASK) != 0 ? .rightCommand : .leftCommand
        }
        return nil
    }

    /// Dictation's number among macOS's shortcuts.
    private static let hotKey = "164"
}
