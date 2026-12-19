import XCTest
@testable import LKFeatures

/// C14: the soft update card shows only for builds older than `min_supported_app`.
final class UpdatePolicyTests: XCTestCase {
    func testNeeded() {
        XCTAssertTrue(UpdatePolicy.needed(app: "1.9.9", min: "2.0.0"))
        XCTAssertTrue(UpdatePolicy.needed(app: "2.0", min: "2.0.1"))
        XCTAssertFalse(UpdatePolicy.needed(app: "2.0.0", min: "2.0.0"))
        XCTAssertFalse(UpdatePolicy.needed(app: "2.1.0", min: "2.0.9"))
        XCTAssertFalse(UpdatePolicy.needed(app: "10.0.0", min: "9.9.9"))
        XCTAssertFalse(UpdatePolicy.needed(app: "2.0.0", min: ""))
        XCTAssertFalse(UpdatePolicy.needed(app: "2.0.0-beta", min: "2.0.0"))
    }
}
