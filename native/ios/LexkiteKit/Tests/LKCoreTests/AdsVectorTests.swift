import XCTest

/// AdsPolicy (LKCore/AdsPolicy.swift) against vectors/ads.json – read straight from native/shared/gen/vectors (one source, never copied).
final class AdsVectorTests: XCTestCase {
    func testAdsPolicyMatchesWebVectors() throws {
        let path = URL(fileURLWithPath: #filePath).deletingLastPathComponent().appendingPathComponent("../../../../shared/gen/vectors/ads.json").standardized.path
        let bad = try AdsVectorCheck.run(path: path)
        XCTAssertTrue(bad.isEmpty, bad.prefix(5).joined(separator: "\n"))
    }
}
