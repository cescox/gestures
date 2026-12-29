import Testing

@Suite struct WithoutEllipsisTests {
    @Test(arguments: ["Open App…", "Open App⋯", "Open App\u{00A0}…", "Open App"])
    func theNameIsLeft(_ written: String) {
        #expect(written.withoutEllipsis == "Open App")
    }

    @Test func anEllipsisInsideStays() {
        #expect("Open… App".withoutEllipsis == "Open… App")
    }
}
