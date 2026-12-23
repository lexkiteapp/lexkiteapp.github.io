import XCTest

/// StreakRules (LKCore/StreakRules.swift) against vectors/streak.json – read straight from native/shared/gen/vectors (one source, never copied).
final class StreakVectorTests: XCTestCase {
    func testStreakRulesMatchWebVectors() throws {
        let path = URL(fileURLWithPath: #filePath).deletingLastPathComponent().appendingPathComponent("../../../../shared/gen/vectors/streak.json").standardized.path
        let bad = try StreakVectorCheck.run(path: path)
        XCTAssertTrue(bad.isEmpty, bad.prefix(5).joined(separator: "\n"))
    }
}
