import Foundation

/// C13 – ad placement rules (frequency caps, no-ad zones, rewarded gating). Swift port of web/js/ads/policy.js (pure: no network, no SDK, no ad-unit IDs).
/// Conformance: native/shared/gen/vectors/ads.json (AdsVectorTests), generated from the real web code by scripts/native/gen-ads.mjs. AdMob/UMP wiring is a later slice.
public enum AdsPolicy {
    public static let calmMin = 30.0, failPct = 50.0, rewGapMin = 3.0
    public static let breakRoutes = ["home", "vocab", "skills", "tests", "me"], webRew = ["streak", "retry", "xp2"], native = ["android", "ios"]
    public static let rewards: Set<String> = ["streak", "ai", "chat", "retry", "xp2", "cosmetic"]
    public static let perDay: [String: Double] = ["streak": 1, "ai": 3, "chat": 3, "retry": 3, "xp2": 2, "cosmetic": 1]
    public static let defaultCaps = Caps(everySessions: 3, gapMin: 10, firstDayH: 24, newbie: 5, dayMax: 4)
    static let holdout = 0.1, hardZone = 1
    static let bounds: [String: (Double, Double)] = ["everySessions": (3, 20), "gapMin": (10, 240), "firstDayH": (24, 336), "newbie": (5, 50), "dayMax": (1, 4)]

    public struct Caps: Equatable { public var everySessions: Double, gapMin: Double, firstDayH: Double, newbie: Double, dayMax: Double
        public init(everySessions: Double, gapMin: Double, firstDayH: Double, newbie: Double, dayMax: Double) { self.everySessions = everySessions; self.gapMin = gapMin; self.firstDayH = firstDayH; self.newbie = newbie; self.dayMax = dayMax } }
    public struct Flags: Equatable { public var web = false, android = false, ios = false, inter = false, rew = false, guardRatio = 1.0, caps = AdsPolicy.defaultCaps; public init() {} }
    public struct Ctx { public var plat = "", route = "", path = "", proto = "", vid = ""
        public var edu = false, u13 = false, sandbox = false, bot = false, pro = false, mic = false, call = false, answering = false, onboard = false, pay = false, brk = false, done = false, modal = false, rwUnit = false
        public var ageH: Double? = nil, pct: Double? = nil; public init() {} }
    public struct State { public var firstAt: Double? = nil, lastAt: Double? = nil, rewAt: Double? = nil, lastPct: Double? = nil, sessions: Double? = nil, total: Double? = nil
        public var pending = false, idDay: String? = nil, idN: Double? = nil; public init() {} }
    public struct Zone: Equatable { public let k: String, hard: Bool }

    // MARK: helpers
    static func rx(_ p: String) -> NSRegularExpression { try! NSRegularExpression(pattern: p) }
    static func test(_ r: NSRegularExpression, _ s: String) -> Bool { r.firstMatch(in: s, range: NSRange(s.startIndex..., in: s)) != nil }
    static let zones: [(String, Bool, NSRegularExpression)] = [
        ("exam", true, rx(#"^(mock|placement|toeic-test|toeic-r|toeic-sw|toefl|toefl-p|listen-test|cbt|ielts-test|exam-.+|test-.+)$"#)),
        ("onboarding", true, rx(#"^(welcome|onb|onboard|setup|start|signup)$"#)),
        ("pay", true, rx(#"^(pay|checkout|billing|upgrade|pro|plans?|subscribe|donate)$"#)),
        ("admin", true, rx(#"^admin"#)),
        ("classroom", true, rx(#"^(class|classes|teacher|school|schools|ta)(-.*)?$"#)),
        ("call", false, rx(#"^(call|calls|roleplay|handsfree)$"#)),
        ("speak", false, rx(#"^(speak|speaking|say|pron|confidence|reflex|dictation|shadow)$"#)),
        ("lesson", false, rx(#"^(lesson|learn|practice|review|study|quiz|path|day|quick|train|listen|listening|read|reading|write|task1|letters|grammar|verb|phrases|paraphrase|cards|deck|course|topic|rtype|fix|model|models|ideas|dict)$"#)),
    ]
    static let blogPath = rx(#"^/(?:[a-z]{2}/)?blog/[^/]+/$"#)
    static let dictPath = rx(#"^/[a-z]{2}/(?:tu-dien|dictionary|diccionario|dicionario|dictionnaire|woerterbuch|kamus|sozluk|slovar|jisho|sajeon|cidian|photchananukrom|shabdkosh|qamus)/[a-z0-9]+(?:-[a-z0-9]+)*/$"#)
    static let extProto = rx(#"^chrome-extension:|^moz-extension:"#), adminPath = rx(#"^/admin"#), appPath = rx(#"^/app/"#), classRoute = rx(#"^class"#)
    static func jsRound(_ x: Double) -> Double { (x + 0.5).rounded(.down) }

    /// FNV-1a over UTF-16 units → [0,1).
    public static func hash(_ s: String) -> Double { var h: UInt32 = 2166136261; for u in s.utf16 { h ^= UInt32(u); h = h &* 16777619 }; return Double(h) / 4294967296.0 }
    /// 'h' = holdout (10 % of devices never see ads, for retention measurement), else 'a'.
    public static func cohort(_ vid: String) -> String { !vid.isEmpty && hash("ads|" + vid) < holdout ? "h" : "a" }

    static func clamp(_ v: String?, _ k: String, _ d: Double) -> Double {
        guard let v, !v.isEmpty, let n = Double(v), n.isFinite else { return d }
        let (lo, hi) = bounds[k]!; return min(hi, max(lo, jsRound(n)))
    }
    /// Effective flags: remote config strings AND the in-code switch (`enabled`). Everything defaults OFF; caps never go denser than the defaults.
    public static func flags(remote r: [String: String], enabled: Bool) -> Flags {
        func on(_ k: String) -> Bool { r[k] == "1" }
        let kill = on("ads_kill") || !enabled; var f = Flags()
        if let g = r["ads_guard"], !g.isEmpty { let n = Double(g) ?? 0; f.guardRatio = max(0, min(1, n.isNaN ? 0 : n)) } else { f.guardRatio = 1 }
        f.caps = Caps(everySessions: clamp(r["ads_cap_sessions"], "everySessions", defaultCaps.everySessions), gapMin: clamp(r["ads_cap_gap"], "gapMin", defaultCaps.gapMin), firstDayH: clamp(r["ads_cap_firstday"], "firstDayH", defaultCaps.firstDayH),
                      newbie: clamp(r["ads_cap_newbie"], "newbie", defaultCaps.newbie), dayMax: clamp(r["ads_cap_daymax"], "dayMax", defaultCaps.dayMax))
        f.web = !kill && on("ads_web"); f.android = !kill && on("ads_android"); f.ios = !kill && on("ads_ios")
        f.inter = !kill && (r["ads_inter"] ?? "1") != "0"; f.rew = !kill && (r["ads_rew"] ?? "1") != "0"; return f
    }
    static func platOn(_ f: Flags, _ plat: String) -> Bool { plat == "web" || plat == "pwa" ? f.web : plat == "android" ? f.android : plat == "ios" ? f.ios : false }

    /// No-ad zone of a context (nil = allowed). `hard` = never any ad, not even a chosen rewarded video.
    public static func zone(_ c: Ctx) -> Zone? {
        if c.pro { return Zone(k: "pro", hard: true) }
        if c.mic { return Zone(k: "mic", hard: true) }; if c.call { return Zone(k: "call", hard: true) }; if c.answering { return Zone(k: "answering", hard: true) }
        if c.onboard { return Zone(k: "onboarding", hard: true) }; if c.pay { return Zone(k: "pay", hard: true) }
        for (k, hard, re) in zones where test(re, c.route) { return Zone(k: k, hard: hard) }
        return nil
    }
    /// Reason an ad is blocked ("" = allowed). fmt: "rew" (rewarded video) | slot name | nil.
    public static func blocked(_ c: Ctx, _ fmt: String?) -> String {
        if c.plat == "ext" || test(extProto, c.proto) { return "ext" }
        if test(adminPath, c.path) || c.route == "admin" { return "admin" }
        if c.edu || test(classRoute, c.route) { return "classroom" }
        if c.u13 { return "u13" }; if c.sandbox { return "sandbox" }; if c.bot { return "bot" }
        if cohort(c.vid) == "h" { return "holdout" }
        if let z = zone(c), z.hard || !((fmt == "rew" || fmt == "done") && (c.brk || (fmt == "done" && c.done))) { return z.k }
        return ""
    }
    /// Banner/native slot at `place` (home, blog, blog_mid, dict, done).
    public static func slot(_ c: Ctx, _ f: Flags, _ place: String) -> Bool {
        guard ["home", "blog", "blog_mid", "dict", "done"].contains(place), blocked(c, place).isEmpty, platOn(f, c.plat) else { return false }
        let isNative = native.contains(c.plat)
        if place == "done" { return !isNative && c.done && (c.ageH ?? 0) >= 24 && (c.pct ?? 100) >= failPct }
        if place == "blog_mid" || place == "dict" { return !isNative && !test(appPath, c.path) && test(place == "dict" ? dictPath : blogPath, c.path) }
        return place == "blog" ? c.route == "blog" : c.route == "home"
    }
    /// Local calendar day of an instant (JS `Date.toDateString()` equality): same-day test in the given zone.
    static func sameDay(_ a: Double, _ b: Double, _ tz: TimeZone) -> Bool { var cal = Calendar(identifier: .gregorian); cal.timeZone = tz; return cal.isDate(Date(timeIntervalSince1970: a / 1000), inSameDayAs: Date(timeIntervalSince1970: b / 1000)) }
    /// "EEE MMM dd yyyy" – the key the web stores in `id.d` (JS `toDateString()`).
    public static func dateString(_ ms: Double, _ tz: TimeZone) -> String { let f = DateFormatter(); f.locale = Locale(identifier: "en_US_POSIX"); f.timeZone = tz; f.dateFormat = "EEE MMM dd yyyy"; return f.string(from: Date(timeIntervalSince1970: ms / 1000)) }

    /// Full-screen ad after a finished session (native only): ≤ dayMax/day, none in the first N sessions or the first day, spaced by sessions and minutes, calm 30 min after a rewarded video, none after a poor session.
    public static func interstitial(_ c: Ctx, _ f: Flags, _ st: State, now: Double, tz: TimeZone = .current) -> Bool {
        if !native.contains(c.plat) || !blocked(c, nil).isEmpty || !platOn(f, c.plat) || !f.inter { return false }
        if !(f.guardRatio > 0.25) { return false }
        if !st.pending || !breakRoutes.contains(c.route) || c.modal { return false }
        let k = f.caps
        if let t = st.total, t < k.newbie { return false }
        if let d = st.idDay, d == dateString(now, tz), (st.idN ?? 0) >= k.dayMax { return false }
        guard let first = st.firstAt, first != 0, now - first >= k.firstDayH * 3600e3 else { return false }
        if sameDay(now, first, tz) { return false }
        if (st.sessions ?? 0) < (k.everySessions / f.guardRatio).rounded(.up) { return false }
        if let l = st.lastAt, l != 0, now - l < (k.gapMin / f.guardRatio) * 60e3 { return false }
        if let r = st.rewAt, r != 0, now - r < calmMin * 60e3 { return false }
        if let p = st.lastPct, p < failPct { return false }
        return true
    }
    /// Rewarded video – only when the user chose it (`reason` in `rewards`); web only for reasons that need no server-side verification, and only with a GPT slot.
    public static func rewarded(_ c: Ctx, _ f: Flags, _ reason: String) -> Bool {
        let web = (c.plat == "web" || c.plat == "pwa") && c.rwUnit && webRew.contains(reason)
        return rewards.contains(reason) && (native.contains(c.plat) || web) && blocked(c, "rew").isEmpty && platOn(f, c.plat) && f.rew
    }
    /// ≥ 3 min since the last rewarded video (any reason).
    public static func rewReady(rewAt: Double?, now: Double) -> Bool { !(rewAt != nil && rewAt != 0 && now - rewAt! < rewGapMin * 60e3) }
    /// Rewarded views left today for `reason`; `rwDay`/`rwN` = the stored day and per-reason counts.
    public static func rewLeft(rwDay: String?, rwN: [String: Double], reason: String, day: String) -> Double { (perDay[reason] ?? 0) - (rwDay == day ? (rwN[reason] ?? 0) : 0) }
    /// Non-personalised ads: Do Not Track / Global Privacy Control / no consent.
    public static func npa(dnt: String?, gpc: Bool?, consent: Bool?) -> Bool { dnt == "1" || dnt == "yes" || gpc == true || consent == false }
}
