import XCTest

/// ShareLink (LKCore/ShareLink.swift) against vectors/share.json – read straight from native/shared/gen/vectors (one source, never copied).
final class ShareVectorTests: XCTestCase {
    func testShareLinkMatchesWebVectors() throws {
        let path = URL(fileURLWithPath: #filePath).deletingLastPathComponent().appendingPathComponent("../../../../shared/gen/vectors/share.json").standardized.path
        let bad = try ShareVectorCheck.run(path: path)
        XCTAssertTrue(bad.isEmpty, bad.prefix(5).joined(separator: "\n"))
    }
}
