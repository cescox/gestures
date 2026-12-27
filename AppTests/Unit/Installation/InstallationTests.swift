import Foundation
import Testing

/// What opening the app outside Applications leads to, with the person, the installer and the
/// installed copy stood in for.
@MainActor
@Suite struct InstallationTests {
    @Test func aCopyThatIsNotThereIsInstalledAndOpened() async {
        let steps = await steps(installed: nil)

        #expect(steps == [.asked, .installed, .opened])
    }

    @Test func anOlderCopyIsReplaced() async {
        let steps = await steps(installed: "0.9.0")

        #expect(steps == [.asked, .installed, .opened])
    }

    /// Opening the disk image again is how some people look for the app they already installed.
    @Test(arguments: ["0.10.0", "0.10.1", "1.0.0"])
    func aCopyAtLeastAsNewIsOpenedUnasked(installed: String) async {
        let steps = await steps(installed: installed)

        #expect(steps == [.installed, .opened])
    }

    /// Opened regardless, a copy still marked as downloaded would open itself again without end.
    @Test func aCopyThatCannotBeMadeReadyIsNotOpened() async {
        let steps = await steps(installed: "0.10.0", installs: false)

        #expect(steps == [.installed, .explained])
    }

    @Test func aNoLeavesEverythingAsItWas() async {
        let steps = await steps(installed: nil, agrees: false)

        #expect(steps == [.asked])
    }

    @Test func aFailureSaysHowToMoveItByHand() async {
        let steps = await steps(installed: nil, installs: false)

        #expect(steps == [.asked, .installed, .explained])
    }

    private enum Step { case asked, installed, opened, explained }

    private func steps(
        installed: String?, agrees: Bool = true, installs: Bool = true
    ) async -> [Step] {
        var steps: [Step] = []
        await Installation(
            version: "0.10.0", installedVersion: installed,
            ask: { steps.append(.asked); return agrees },
            install: { steps.append(.installed); return installs },
            open: { steps.append(.opened) },
            explain: { steps.append(.explained) }
        ).run()
        return steps
    }
}
