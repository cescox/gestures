import Foundation
import Synchronization

/// A name macOS itself shows, a pane, a setting or a button, in the words this Mac shows it in.
enum MacOSName: CaseIterable, Sendable {
    case systemSettings, trackpad, accessibility, privacyAndSecurity

    case pointAndClick, moreGestures, lookUp, tapWithThreeFingers, forceClickWithOneFinger
    case swipeBetweenPages, scrollWithTwoFingers, swipeBetweenSpaces, swipeWithFourFingers
    case missionControl, swipeUpWithFourFingers, appExpose, swipeDownWithFourFingers
    case apps, showDesktop

    case pointerControl, trackpadOptions, useTrackpadForDragging, draggingStyle, threeFingerDrag
    case zoom, useScrollGesture, scrollGestureModifier

    case overrideSystemProtections, allowOverride, chooseApps, chooseApp
    case recentlyRequested, ok, cancel

    /// As macOS spells it, in macOS's own language rather than the app's: it has to match what the
    /// person sees. The catalog's copy where this macOS keeps the name elsewhere.
    var text: String { onThisMac ?? String(localized: fallback) }

    /// What macOS writes for this name in the first of `languages` it has, or nil.
    func read(in languages: [String]) -> String? {
        written { Self.strings(at: $0, in: languages) }
    }

    /// Each table's strings in macOS's language, read when a name in it is first asked for.
    private static let tables = Mutex<[String: [String: String]]>([:])

    private var onThisMac: String? { written(in: Self.stringsOnThisMac) }

    private static func stringsOnThisMac(at path: String) -> [String: String] {
        tables.withLock { tables in
            if let known = tables[path] { return known }
            // The global list, which a language chosen for the app alone does not change.
            let global = UserDefaults.standard.persistentDomain(forName: UserDefaults.globalDomain)
            let languages = global?["AppleLanguages"] as? [String] ?? Locale.preferredLanguages
            let read = strings(at: path, in: languages)
            tables[path] = read
            return read
        }
    }

    /// A table's strings in one language. Some tables file a language under `en~mac` alone.
    private static func strings(at path: String, in languages: [String]) -> [String: String] {
        guard let table = NSDictionary(contentsOfFile: path) as? [String: Any] else { return [:] }
        let have = Set(table.keys.map { String($0.prefix { $0 != "~" }) }).subtracting(["LocProvenance"])
        // English first, which is what a list naming none of them falls to.
        let offered = ["en"] + have.subtracting(["en"]).sorted()
        guard let language = Bundle.preferredLocalizations(from: offered, forPreferences: languages).first
        else { return [:] }
        let entry = table["\(language)~mac"] ?? table[language]
        return (entry as? [String: Any])?.compactMapValues { $0 as? String } ?? [:]
    }

    /// The name as the first place that has it writes it.
    private func written(in strings: (String) -> [String: String]) -> String? {
        let found = strings(source.table)[source.key]
            ?? olderSource.flatMap { strings($0.table)[$0.key] }
        return self == .trackpadOptions ? found?.replacing("…", with: "").trimmingCharacters(in: .whitespaces) : found
    }

    private var source: (table: String, key: String) {
        switch self {
        case .systemSettings:
            (Table.systemSettingsInfo, "CFBundleDisplayName")
        case .trackpad: (Table.trackpadInfo, "CFBundleDisplayName")
        case .accessibility: (Table.accessibilityInfo, "CFBundleDisplayName")
        case .privacyAndSecurity: (Table.privacyInfo, "CFBundleDisplayName")
        case .pointAndClick: (Table.trackpad, "Point & Click")
        case .moreGestures: (Table.trackpad, "More Gestures")
        case .lookUp: (Table.trackpad, "GNAME_LOOKUP")
        case .tapWithThreeFingers: (Table.trackpad, "GNAME_LOOKUP_T3FAP")
        case .forceClickWithOneFinger: (Table.trackpad, "GNAME_LOOKUP_FORCECLICK")
        case .swipeBetweenPages: (Table.trackpad, "GNAME_NAVIGATION")
        case .scrollWithTwoFingers: (Table.trackpad, "GNAME_NAVIGATION_EDGE")
        case .swipeBetweenSpaces: (Table.trackpad, "GNAME_DASHBOARD")
        case .swipeWithFourFingers: (Table.trackpad, "GNAME_DASHBOARD_H4FINGER")
        case .missionControl: (Table.trackpad, "GNAME_MISSIONCONTROL")
        case .swipeUpWithFourFingers: (Table.trackpad, "GNAME_MISSIONCONTROL_V4FINGER")
        case .appExpose: (Table.trackpad, "GNAME_APPEXPOSE")
        case .swipeDownWithFourFingers: (Table.trackpad, "GNAME_APPEXPOSE_V4FINGER")
        case .apps: (Table.trackpad, "GNAME_LAUNCHPAD")
        case .showDesktop: (Table.trackpad, "GNAME_SHOWDESKTOP")
        case .pointerControl: (Table.accessibilityWidget, "AX.PointerControl.axFeaturePointercontrol.title")
        case .trackpadOptions: (Table.accessibility, "pointerControl.trackpadOptions")
        case .useTrackpadForDragging:
            (Table.accessibility, "pointerControl.trackpadOptions.draggingEnabled")
        case .draggingStyle: (Table.accessibility, "pointerControl.trackpadOptions.draggingStyle")
        case .threeFingerDrag:
            (Table.accessibility, "pointerControl.trackpadOptions.draggingStyle.threeFinger")
        case .zoom: (Table.accessibilityWidget, "AX.Zoom.axFeatureZoom.title")
        case .useScrollGesture: (Table.accessibility, "zoom.useScrollGesture")
        case .scrollGestureModifier: (Table.accessibility, "zoom.scrollGestureSelectModifier")
        case .overrideSystemProtections: (Table.privacy, "ACCESSIBILITY_ADD_BYPASS")
        case .allowOverride: (Table.privacy, "ACCESSIBILITY_BYPASS_ALLOW")
        case .chooseApps: (Table.privacy, "ACCESSIBILITY_ADD_CHOOSE_APPS")
        case .chooseApp: (Table.privacy, "ACCESSIBILITY_ADD_MENU_CHOOSE_APP")
        case .recentlyRequested: (Table.privacy, "ACCESSIBILITY_ADD_MENU_RECENTLY_REQUESTED")
        case .ok: (Table.privacy, "OK")
        case .cancel: (Table.privacy, "Cancel")
        }
    }

    /// Where an older macOS writes a name that the newest keeps elsewhere.
    private var olderSource: (table: String, key: String)? {
        switch self {
        // macOS 15 and 26 file it under the English words alone.
        case .systemSettings: (Table.systemSettingsInfo, "System Settings")
        // macOS 15's Accessibility pane has no table naming these two.
        case .pointerControl: (Table.universalAccess, "feature.pointerControl.title")
        case .zoom: (Table.universalAccess, "feature.zoom.title")
        default: nil
        }
    }

    /// The files macOS keeps its names in, each holding every language.
    private enum Table {
        private static let extensions = "/System/Library/ExtensionKit/Extensions/"
        private static func table(_ pane: String, _ file: String) -> String {
            "\(extensions)\(pane).appex/Contents/Resources/\(file).loctable"
        }
        static let trackpad = table("TrackpadExtension", "Localizable")
        static let trackpadInfo = table("TrackpadExtension", "InfoPlist")
        static let accessibility = table("AccessibilitySettingsExtension", "Localizable")
        static let accessibilityInfo = table("AccessibilitySettingsExtension", "InfoPlist")
        static let accessibilityWidget =
            table("AccessibilitySettingsWidgetExtension", "Localizable-WidgetExtension")
        static let systemSettingsInfo =
            "/System/Applications/System Settings.app/Contents/Resources/InfoPlist.loctable"
        static let universalAccess =
            "/System/Library/PrivateFrameworks/UniversalAccess.framework/Resources/Localizable.loctable"
        static let privacy = table("SecurityPrivacyExtension", "Localizable")
        static let privacyInfo = table("SecurityPrivacyExtension", "InfoPlist")
    }

    /// The name in the app's language, as the newest macOS spells it.
    private var fallback: LocalizedStringResource {
        switch self {
        case .systemSettings:
            LocalizedStringResource(
                "System Settings",
                comment: "Copy what macOS writes in this language. The app macOS's settings are in.")
        case .trackpad:
            LocalizedStringResource(
                "Trackpad",
                comment: "Copy what macOS writes in this language. A pane of System Settings.")
        case .accessibility:
            LocalizedStringResource(
                "Accessibility",
                comment: "Copy what macOS writes in this language. A pane of System Settings.")
        case .privacyAndSecurity:
            LocalizedStringResource(
                "Privacy & Security",
                comment: "Copy what macOS writes in this language. A pane of System Settings.")
        case .pointAndClick:
            LocalizedStringResource(
                "Point & Click",
                comment: "Copy what macOS writes in this language. A tab of the Trackpad pane.")
        case .moreGestures:
            LocalizedStringResource(
                "More Gestures",
                comment: "Copy what macOS writes in this language. A tab of the Trackpad pane.")
        case .lookUp:
            LocalizedStringResource(
                "Look up & data detectors",
                comment: "Copy what macOS writes in this language. An option on the Trackpad pane.")
        case .tapWithThreeFingers:
            LocalizedStringResource(
                "Tap with Three Fingers",
                comment: "Copy what macOS writes in this language. A choice of an option on the Trackpad pane.")
        case .forceClickWithOneFinger:
            LocalizedStringResource(
                "Force Click with One Finger",
                comment: "Copy what macOS writes in this language. A choice of an option on the Trackpad pane.")
        case .swipeBetweenPages:
            LocalizedStringResource(
                "Swipe between pages",
                comment: "Copy what macOS writes in this language. An option on the Trackpad pane.")
        case .scrollWithTwoFingers:
            LocalizedStringResource(
                "Scroll Left or Right with Two Fingers",
                comment: "Copy what macOS writes in this language. A choice of an option on the Trackpad pane.")
        case .swipeBetweenSpaces:
            LocalizedStringResource(
                "Swipe between spaces",
                comment: "Copy what macOS writes in this language. An option on the Trackpad pane.")
        case .swipeWithFourFingers:
            LocalizedStringResource(
                "Swipe Left or Right with Four Fingers",
                comment: "Copy what macOS writes in this language. A choice of an option on the Trackpad pane.")
        case .missionControl:
            LocalizedStringResource(
                "Mission Control",
                comment: "Copy what macOS writes in this language. An option on the Trackpad pane.")
        case .swipeUpWithFourFingers:
            LocalizedStringResource(
                "Swipe Up with Four Fingers",
                comment: "Copy what macOS writes in this language. A choice of an option on the Trackpad pane.")
        case .appExpose:
            LocalizedStringResource(
                "App Exposé",
                comment: "Copy what macOS writes in this language. An option on the Trackpad pane.")
        case .swipeDownWithFourFingers:
            LocalizedStringResource(
                "Swipe Down with Four Fingers",
                comment: "Copy what macOS writes in this language. A choice of an option on the Trackpad pane.")
        case .apps:
            LocalizedStringResource(
                "Apps",
                comment: "Copy what macOS writes in this language. An option on the Trackpad pane.")
        case .showDesktop:
            LocalizedStringResource(
                "Show Desktop",
                comment: "Copy what macOS writes in this language. An option on the Trackpad pane.")
        case .pointerControl:
            LocalizedStringResource(
                "Pointer Control",
                comment: "Copy what macOS writes in this language. A page of the Accessibility pane.")
        case .trackpadOptions:
            LocalizedStringResource(
                "Trackpad Options",
                comment: "Copy what macOS writes in this language. A button on the Pointer Control page, without its ellipsis.")
        case .useTrackpadForDragging:
            LocalizedStringResource(
                "Use trackpad for dragging",
                comment: "Copy what macOS writes in this language. A setting in the Accessibility pane.")
        case .draggingStyle:
            LocalizedStringResource(
                "Dragging style",
                comment: "Copy what macOS writes in this language. A setting in the Accessibility pane.")
        case .threeFingerDrag:
            LocalizedStringResource(
                "Three Finger Drag",
                comment: "Copy what macOS writes in this language. A choice of the Dragging style pop-up.")
        case .zoom:
            LocalizedStringResource(
                "Zoom",
                comment: "Copy what macOS writes in this language. A page of the Accessibility pane.")
        case .useScrollGesture:
            LocalizedStringResource(
                "Use scroll gesture with modifier keys to zoom",
                comment: "Copy what macOS writes in this language. A setting in the Accessibility pane.")
        case .scrollGestureModifier:
            LocalizedStringResource(
                "Modifier key for scroll gesture",
                comment: "Copy what macOS writes in this language. A setting in the Accessibility pane.")
        case .overrideSystemProtections:
            LocalizedStringResource(
                "Override System Protections",
                comment: "Copy what macOS writes in this language. The button that allows the app fully, on the sheet of macOS 27.3; named in the app's steps to allow it.")
        case .allowOverride:
            LocalizedStringResource(
                "Allow System & App Protection Override",
                comment: "Copy what macOS writes in this language. The button under those warnings of macOS 27.3; named in the app's steps to allow it.")
        case .chooseApps:
            LocalizedStringResource(
                "Choose Apps",
                comment: "Copy what macOS writes in this language. The default button on that sheet of macOS 27.3, which limits the app; named where the app warns against it.")
        case .chooseApp:
            LocalizedStringResource(
                "Choose App…",
                comment: "Copy what macOS writes in this language. The menu item for picking an app. In the menu under +, in System Settings from macOS 27.3; drawn in the app's picture of it.")
        case .recentlyRequested:
            LocalizedStringResource(
                "Recently Requested",
                comment: "Copy what macOS writes in this language. The heading over the apps that asked lately. In the menu under +, in System Settings from macOS 27.3; drawn in the app's picture of it.")
        case .ok:
            LocalizedStringResource(
                "OK",
                comment: "Copy what macOS writes in this language. The button beside each warning macOS 27.3 then shows; named in the app's steps to allow it.")
        case .cancel:
            LocalizedStringResource(
                "Cancel",
                comment: "Copy what macOS writes in this language. The middle button on that sheet of macOS 27.3; drawn in the app's picture of it.")
        }
    }
}
