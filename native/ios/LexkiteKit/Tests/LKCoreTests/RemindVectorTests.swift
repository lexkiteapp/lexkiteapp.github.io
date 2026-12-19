import XCTest

/// Remind (LKCore/Remind.swift) against vectors/remind.json – read straight from native/shared/gen/vectors (one source, never copied).
final class RemindVectorTests: XCTestCase {
    func testRemindMatchesWebVectors() throws {
        let path = URL(fileURLWithPath: #filePath).deletingLastPathComponent().appendingPathComponent("../../../../shared/gen/vectors/remind.json").standardized.path
        let bad = try RemindVectorCheck.run(path: path)
        XCTAssertTrue(bad.isEmpty, bad.prefix(5).joined(separator: "\n"))
    }
}
