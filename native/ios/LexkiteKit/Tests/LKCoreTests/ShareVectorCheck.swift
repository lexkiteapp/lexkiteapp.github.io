import Foundation
@testable import LKCore

/// Checks ShareLink (LKCore/ShareLink.swift) against vectors/share.json (generated from web/js/share-card.js by scripts/native/gen-share.mjs). Returns mismatches.
enum ShareVectorCheck {
    typealias O = [String: Any]
    static func run(path: String) throws -> [String] {
        let d = try JSONSerialization.jsonObject(with: Data(contentsOf: URL(fileURLWithPath: path))) as! O
        var bad: [String] = []
        if (d["origin"] as! String) != ShareLink.origin || (d["qrMaxBytes"] as! Int) != ShareLink.qrMaxBytes { bad.append("constants") }
        for k in d["kinds"] as! [O] {
            let s = k["S"] as! O, n = { (key: String) -> Double? in (s[key] as? NSNumber)?.doubleValue }
            let got = ShareLink.kind(streak: Int(n("streak") ?? 0), acc: n("acc"), today: Int(n("today") ?? 0), goal: Int(n("goal") ?? 0))
            if got != (k["kind"] as! String) { bad.append("kind \(s) got \(got) want \(k["kind"]!)") }
        }
        for l in d["links"] as! [O] {
            let got = ShareLink.link(lang: l["lang"] as! String, kind: l["kind"] as! String, medium: l["medium"] as! String, code: l["code"] as? String)
            if got != (l["url"] as! String) { bad.append("link \(l) got \(got)") }
            if l["medium"] as? String == "qr" && got.utf8.count > ShareLink.qrMaxBytes { bad.append("qr too long \(got)") }
        }
        return bad
    }
}
