import AppKit
import SwiftUI

/// Opens System Settings where an option is changed.
///
/// Named for the window it arrives at, as System Settings titles it; a tab is not in the window's
/// title, so the steps beside the button name it.
struct OpenSystemSettingsButton: View {
    let location: SystemSettings.Location

    var body: some View {
        Button(Self.title(location)) {
            NSWorkspace.shared.open(location.url)
        }
    }

    private static func title(_ location: SystemSettings.Location) -> String {
        let window: MacOSName = switch location {
        case .pointAndClick, .moreGestures: .trackpad
        case .pointerControl: .pointerControl
        case .zoom: .zoom
        }
        return String(
            localized: "Open \(window.text) Settings…",
            comment: """
                Button that opens System Settings, on the sheet behind a gesture page's note. The \
                value is the window it arrives at, a pane or a page of one, as macOS spells it. The \
                ellipsis says another window follows.
                """)
    }
}
