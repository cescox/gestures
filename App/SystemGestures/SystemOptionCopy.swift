/// An option's copy, in System Settings' own words: its name, the choice of its row that frees a
/// gesture, and the name of the place it is changed.
extension SystemOption {
    /// The option's name as System Settings spells it.
    var name: String {
        let name: MacOSName = switch self {
        case .lookUp: .lookUp
        case .threeFingerDrag: .threeFingerDrag
        case .pagesWithThreeFingers: .swipeBetweenPages
        case .spacesWithThreeFingers, .spacesWithFourFingers: .swipeBetweenSpaces
        case .missionControlWithThreeFingers, .missionControlWithFourFingers: .missionControl
        case .appExposeWithThreeFingers, .appExposeWithFourFingers: .appExpose
        case .apps: .apps
        case .showDesktop: .showDesktop
        }
        return name.text
    }

    /// The choice of the option's row, other than Off, under which macOS lets go of a gesture of
    /// `fingers`, or nil where only Off frees it. A swipe option's four-finger choice takes four
    /// and five as well, so it frees three alone.
    func otherChoice(freeing fingers: Int) -> String? {
        let choice: MacOSName? = switch self {
        case .lookUp: .forceClickWithOneFinger
        // Every other dragging style frees it, which no single name says.
        case .threeFingerDrag: nil
        case .pagesWithThreeFingers: .scrollWithTwoFingers
        case .spacesWithThreeFingers where fingers == 3: .swipeWithFourFingers
        case .missionControlWithThreeFingers where fingers == 3: .swipeUpWithFourFingers
        case .appExposeWithThreeFingers where fingers == 3: .swipeDownWithFourFingers
        case .spacesWithThreeFingers, .missionControlWithThreeFingers, .appExposeWithThreeFingers,
            .spacesWithFourFingers, .missionControlWithFourFingers, .appExposeWithFourFingers,
            .apps, .showDesktop:
            nil
        }
        return choice?.text
    }
}
