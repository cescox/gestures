#!/usr/bin/env swift
// Fails where the string catalog and the code disagree: a string the code asks for that the catalog
// lacks, which no translation would reach, or an entry nothing asks for. Reads what the compiler
// extracted while building, so it runs on a build made with SWIFT_EMIT_LOC_STRINGS=YES.
//
//   ./scripts/check-strings.swift <folder of .stringsdata files>
import Foundation

struct Catalog: Decodable {
    struct Entry: Decodable {}
    let strings: [String: Entry]
}
struct Extracted: Decodable {
    struct Entry: Decodable { let key: String }
    let tables: [String: [Entry]]
}

func fail(_ message: String) -> Never {
    FileHandle.standardError.write(Data("❌ \(message)\n".utf8))
    exit(1)
}

guard CommandLine.arguments.count == 2 else { fail("usage: check-strings.swift <folder>") }
let folder = URL(fileURLWithPath: CommandLine.arguments[1])
let app = URL(fileURLWithPath: #filePath).deletingLastPathComponent().appendingPathComponent("../App").standardized

// A build folder keeps what a deleted source left behind, so only today's sources are read.
let sources = Set(
    (FileManager.default.enumerator(atPath: app.path)?.compactMap { $0 as? String } ?? [])
        .filter { $0.hasSuffix(".swift") }
        .map { URL(fileURLWithPath: $0).deletingPathExtension().lastPathComponent })
let files = ((try? FileManager.default.contentsOfDirectory(at: folder, includingPropertiesForKeys: nil)) ?? [])
    .filter { $0.pathExtension == "stringsdata" && sources.contains($0.deletingPathExtension().lastPathComponent) }
guard !files.isEmpty else { fail("no extracted strings in \(folder.path)") }

do {
    let catalog = try JSONDecoder().decode(
        Catalog.self, from: Data(contentsOf: app.appendingPathComponent("Localizable.xcstrings")))
    var asked: Set<String> = []
    for file in files {
        let extracted = try JSONDecoder().decode(Extracted.self, from: Data(contentsOf: file))
        asked.formUnion(extracted.tables["Localizable"]?.map(\.key) ?? [])
    }
    let listed = Set(catalog.strings.keys)
    var lines: [String] = []
    for key in asked.subtracting(listed).sorted() { lines.append("not in the catalog: \(key.debugDescription)") }
    for key in listed.subtracting(asked).sorted() { lines.append("asked for by nothing: \(key.debugDescription)") }
    if !lines.isEmpty { fail("App/Localizable.xcstrings and the code disagree\n" + lines.joined(separator: "\n")) }
} catch {
    fail("\(error)")
}
