import Foundation

/// C15 – share-card kind + measurable invite link. Swift port of `ShareCard.kindOf` / `ShareCard.link` (web/js/share-card.js); same UTM/referral rules as web,
/// so the funnel (docs/specs/funnel.md) is identical across web, iOS and Android. Conformance: vectors/share.json (ShareVectorTests).
public enum ShareLink {
    public static let origin = "https://lexkite.com", qrMaxBytes = 62

    /// Which card to show: streak ≥ 3 → streak · accuracy ≥ 80 recorded → result · daily goal reached → goal · else day.
    public static func kind(streak: Int, acc: Double?, today: Int, goal: Int) -> String {
        streak >= 3 ? "streak" : (acc ?? 0) != 0 ? "result" : today >= goal ? "goal" : "day"
    }

    /// Landing page /go/<lang>/ + UTM. medium "qr" → source qr (short, no code); otherwise source share + medium + optional valid referral code (≤ 40 of [A-Za-z0-9_.~-]).
    public static func link(lang: String, kind: String, medium: String, code: String?) -> String {
        let base = "\(origin)/go/\(lang)/?utm_source="
        if medium == "qr" { return base + "qr&utm_campaign=\(kind)" }
        let ok = code.map { !$0.isEmpty && $0.utf8.count <= 40 && $0.utf8.allSatisfy { b in (b >= 48 && b <= 57) || (b >= 65 && b <= 90) || (b >= 97 && b <= 122) || b == 95 || b == 46 || b == 126 || b == 45 } } ?? false
        return base + "share&utm_medium=\(medium)&utm_campaign=\(kind)" + (ok ? "&c=\(code!)" : "")
    }
}
