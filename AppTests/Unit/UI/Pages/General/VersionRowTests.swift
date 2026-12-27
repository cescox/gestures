import Foundation
import Testing

/// What the line under the version says.
@MainActor
@Suite struct VersionRowTests {
    @Test func aCheckNeverMadeSaysSo() {
        let caption = VersionRow.caption(lastCheck: nil, now: .now)

        #expect(caption == "Not checked yet")
    }

    /// Seconds would tick in a line read at a glance.
    @Test func aCheckJustMadeSaysJustNow() {
        let now = Date.now
        let caption = VersionRow.caption(
            lastCheck: now.addingTimeInterval(-30), now: now)

        #expect(caption == "Last checked just now")
    }

    @Test func aCheckMadeSaysWhen() {
        let now = Date.now
        let caption = VersionRow.caption(
            lastCheck: now.addingTimeInterval(-120), now: now)

        #expect(caption.hasPrefix("Last checked "))
        #expect(caption != "Last checked just now")
    }
}
