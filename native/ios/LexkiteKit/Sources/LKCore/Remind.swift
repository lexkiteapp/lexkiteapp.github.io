import Foundation

/// C06 – reminder planner. Swift port of `Remind.plan` / `pickTime` / `habitMin` / `clampQuiet` / `permStep` / `askDue` / `ignoredOf` (web/js/remind.js).
/// Conformance: native/shared/gen/vectors/remind.json (RemindVectorTests), generated from the real web code. Every shown string is a template KEY
/// (Vietnamese i18n key) + vars – the key table (`tplText` in remind.json) is data, never typed here. Time arithmetic uses the given TimeZone like JS local time.
public enum Remind {
    public static let seq = [0, 1, 2, 3, 5, 7], final = 7, noRepeatDays = 7, backoff = 3
    static let DAY = 86_400_000.0, eve = 17 * 60, saveGap = 150, saveMin = 60, savePre = 60
    public static let types = ["due", "word", "streak", "conf", "week", "goal", "path", "diary"]
    static let route: [String: String] = ["gstart": "#/home", "path": "#/home", "due": "#/review", "streak": "#/review", "conf": "#/confidence", "week": "#/stats", "goal": "#/review", "miss": "#/home", "gen": "#/review", "diary": "#/diary", "bk3": "#/review", "bk7": "#/review"]

    public struct Entry: Equatable { public let id: String, title: String, body: String
        public init(id: String, title: String, body: String) { self.id = id; self.title = title; self.body = body } }
    public struct Card { public var word: String, ctx: String, due: Double, reps: Double, last: Double
        public init(word: String, ctx: String, due: Double, reps: Double, last: Double) { self.word = word; self.ctx = ctx; self.due = due; self.reps = reps; self.last = last } }
    public struct Settings { public var reminderOn: Bool? = nil, reminderAuto: Bool? = nil; public var reminderTime: String? = nil, quietStart: String? = nil, quietEnd: String? = nil
        public var dailyGoal: Double = 0; public var remTypes: [String: Bool] = [:]; public init() {} }
    public struct Input {
        public var now: Double, settings = Settings(), hours: [Double] = [], days: [String: Double] = [:], streak: Double = 0, cards: [Card] = []
        public var hist: [(day: String, tpl: String)] = [], recent: [(day: String, m: Double)] = [], next: (u: String, url: String)? = nil, diary: (at: Double, m: Double)? = nil
        public var remote = false, past = false, s2: Bool? = nil, opens: Double = 0
        public init(now: Double) { self.now = now }
    }
    public struct Item: Equatable { public let at: Double, day: String, d: Int, type: String, tpl: String, url: String, title: String, body: String, vars: Vars }
    public struct Vars: Equatable { public var n = 0, s = 0, d = 0, g = 0, r = 0, m = 0; public var w = "", c = "", u = "" }

    // MARK: time-of-day helpers (minutes)
    static func toMin(_ s: String?) -> Int {
        guard let s, let i = s.firstIndex(of: ":") else { return -1 }
        let a = s[s.startIndex..<i], b = s[s.index(after: i)...]
        guard (1...2).contains(a.count), b.count == 2, a.allSatisfy({ $0.isASCII && $0.isNumber }), b.allSatisfy({ $0.isASCII && $0.isNumber }) else { return -1 }
        return Swift.min(23, Int(a)!) * 60 + Swift.min(59, Int(b)!)
    }
    static func quietOf(_ s: Settings) -> (Int, Int) { let a = toMin(s.quietStart), b = toMin(s.quietEnd); return (a >= 0 ? a : 1320, b >= 0 ? b : 480) }
    public static func inQuiet(_ n: Int, _ s: Settings) -> Bool { let (a, b) = quietOf(s); return a == b ? false : a < b ? (n >= a && n < b) : (n >= a || n < b) }
    public static func clampQuiet(_ n: Int, _ s: Settings) -> Int {
        if !inQuiet(n, s) { return n }
        let (a, b) = quietOf(s), toEnd = (b - n + 1440) % 1440, fromStart = (n - a + 1440) % 1440
        return fromStart <= toEnd ? (a - 30 + 1440) % 1440 : b
    }
    static func jsRound(_ x: Double) -> Int { Int((x + 0.5).rounded(.down)) }
    /// Habitual study minute from the last ≤21 session starts (−1 when < 5 sessions).
    public static func habitMin(_ recent: [(day: String, m: Double)]) -> Int {
        let r = Array(recent.filter { $0.m >= 0 && $0.m < 1440 }.suffix(21)); if r.count < 5 { return -1 }
        func wt(_ i: Int) -> Double { pow(0.9, Double(r.count - 1 - i)) }
        var w = [Double](repeating: 0, count: 48); for (i, x) in r.enumerated() { w[Int(x.m / 30)] += wt(i) }
        var best = 0, bv = -1.0
        for b in 0..<48 { let v = 2 * w[b] + w[(b + 47) % 48] + w[(b + 1) % 48]; if v > bv { bv = v; best = b } }
        let c = Double(best * 30 + 15); var sx = 0.0, sy = 0.0
        for (i, x) in r.enumerated() where abs((x.m - c + 2160).truncatingRemainder(dividingBy: 1440) - 720) <= 60 { let a = x.m / 1440 * 2 * Double.pi; sx += wt(i) * cos(a); sy += wt(i) * sin(a) }
        let v = (atan2(sy, sx) / (2 * Double.pi) * 1440 + 1440).truncatingRemainder(dividingBy: 1440)
        return jsRound(v) % 1440
    }
    /// Reminder minute of day: 30 min before the habitual hour (recent sessions, then 24-h histogram), else the chosen time / 20:00; never inside quiet hours.
    public static func pickTime(hours: [Double], days: [String: Double], _ s: Settings, recent: [(day: String, m: Double)]?) -> Int {
        let manual = toMin(s.reminderTime), auto = s.reminderAuto != false, hb = auto ? habitMin(recent ?? []) : -1
        if hb >= 0 { return clampQuiet((jsRound(Double(hb - 30) / 5) * 5 + 1440) % 1440, s) }
        if auto && hours.count == 24 && hours.reduce(0, +) >= 8 && days.count >= 3 {
            var best = 0; for h in 1..<24 where hours[h] > hours[best] { best = h }
            return clampQuiet((best * 60 - 30 + 1440) % 1440, s)
        }
        return clampQuiet(manual >= 0 ? manual : 1200, s)
    }
    /// Notification permission change: nil = nothing; ev "" (first observation), "optout", "optin".
    public static func permStep(prev: String, st raw: String) -> (st: String, ev: String)? {
        let st = raw == "granted" || raw == "denied" ? raw : "default"; if prev == st { return nil }
        return (st, prev.isEmpty ? "" : st == "denied" ? "optout" : st == "granted" && prev == "denied" ? "optin" : "")
    }
    /// Ask for notification permission again? r = nil or (n asked, at ms, no = deferred). Never more than twice (no dark pattern).
    public static func askDue(_ r: (n: Int, at: Double, no: Bool)?, days: [String: Double], now: Double, tz: TimeZone = .gmt) -> Bool {
        guard let r, r.n > 0 else { return true }
        if r.n >= 2 || !r.no { return false }
        let since = keyOf(r.at, tz)
        return now - r.at >= 7 * DAY && days.filter { $0.value > 0 && $0.key > since }.count >= 3
    }
    /// Consecutive recent reminder days that were ignored (no study) + the latest reminder day.
    public static func ignoredOf(hist: [String], days: [String: Double], today: String) -> (n: Int, last: String) {
        let ds = Array(Set(hist.filter { !$0.isEmpty && $0 < today })).sorted(by: >)
        var n = 0; for d in ds { if (days[d] ?? 0) > 0 { break }; n += 1 }
        return (n, ds.first ?? "")
    }

    // MARK: calendar helpers (device time zone)
    static func cal(_ tz: TimeZone) -> Calendar { var c = Calendar(identifier: .gregorian); c.timeZone = tz; return c }
    static func date(_ ms: Double) -> Date { Date(timeIntervalSince1970: ms / 1000) }
    static func keyOf(_ ms: Double, _ tz: TimeZone) -> String { let c = cal(tz).dateComponents([.year, .month, .day], from: date(ms)); return String(format: "%04d-%02d-%02d", c.year!, c.month!, c.day!) }
    static func midnight(_ ms: Double, _ tz: TimeZone) -> Double { cal(tz).startOfDay(for: date(ms)).timeIntervalSince1970 * 1000 }
    static func addDays(_ ms: Double, _ n: Int, _ tz: TimeZone) -> Double { cal(tz).date(byAdding: .day, value: n, to: date(ms))!.timeIntervalSince1970 * 1000 }
    static func weekday0(_ ms: Double, _ tz: TimeZone) -> Int { cal(tz).component(.weekday, from: date(ms)) - 1 } // 0 = Sunday like JS getDay()
    static func dayN(_ key: String, _ tz: TimeZone) -> Double {
        let p = key.split(separator: "-").compactMap { Int($0) }; var c = DateComponents(); c.year = p[0]; c.month = p[1]; c.day = p[2]
        return jsRound((cal(tz).date(from: c)!.timeIntervalSince1970 * 1000) / DAY).asDouble
    }
    static func okURL(_ u: String) -> Bool {
        guard u.hasPrefix("#/") else { return false }
        return u.dropFirst(2).unicodeScalars.allSatisfy { ($0.value < 128 && (CharacterSet.alphanumerics.contains($0) || "_/?=&%~.-".unicodeScalars.contains($0))) }
    }
    static func encodeURIComponent(_ s: String) -> String {
        var o = ""; let keep = Set("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_.!~*'()")
        for ch in s { if keep.contains(ch) { o.append(ch) } else { for b in String(ch).utf8 { o += String(format: "%%%02X", b) } } }
        return o
    }
    static func slice(_ s: String, _ n: Int) -> String { let u = Array(s.utf16); return u.count <= n ? s : String(decoding: u[0..<n], as: UTF16.self) }
    static func collapse(_ s: String) -> String { s.split(whereSeparator: { $0.isWhitespace }).joined(separator: " ") }

    /// The reminder plan: ≤ 1 normal reminder a day (+ one "save the streak" second), quiet hours, back-off after 3 ignored, last "Kit misses you" on day 7.
    /// `tpl` = template table keyed by type (from remind.json `tplText`).
    public static func plan(_ x: Input, tpl: [String: [Entry]], tz: TimeZone = .gmt) -> [Item] {
        let now = x.now, s = x.settings
        if s.reminderOn == false { return [] }
        let tp = types.filter { s.remTypes[$0] != false }
        let min = pickTime(hours: x.hours, days: x.days, s, recent: x.recent), t0 = midnight(now, tz)
        let cards = x.cards, today = keyOf(now, tz)
        let rev = cards.filter { $0.reps > 0 || $0.last != 0 }
        func dueBy(_ end: Double) -> Int { rev.filter { $0.due <= end }.count }
        let ctxCards = cards.filter { !$0.word.isEmpty && !$0.ctx.isEmpty }.enumerated().sorted { a, b in a.element.due != b.element.due ? a.element.due < b.element.due : a.offset < b.offset }.map { $0.element }
        var used: [String: String] = [:]; for h in x.hist where !h.tpl.isEmpty && !h.day.isEmpty { if h.day > (used[h.tpl] ?? "") { used[h.tpl] = h.day } }
        let done = x.days[today] ?? 0, studied = done > 0, goal = Swift.max(0, x.settings.dailyGoal), partial = studied && goal > 0 && done < goal && tp.contains("goal")
        let st = Swift.max(0, Int(x.streak))
        let ig = ignoredOf(hist: x.hist.map { $0.day }, days: x.days, today: today)
        var lastKept: Double? = ig.n >= backoff && !ig.last.isEmpty ? dayN(ig.last, tz) : nil
        var vd: (at: Double, m: Double)? = tp.contains("diary") ? x.diary.flatMap { $0.at > 0 && $0.m > 0 ? $0 : nil } : nil
        var out: [Item] = []
        for d in seq {
            if x.remote && d >= 3 { break }
            let base = addDays(t0, d, tz), at = base + Double(min) * 60_000, day = keyOf(at, tz)
            if at <= now + 60_000 && !(x.past && d == 0) { continue }
            if d == 0 && studied && !partial { continue }
            if let lk = lastKept, dayN(day, tz) - lk < 2 { continue }
            var type: String
            if d == final { type = "miss" }
            else if let v = vd, day >= keyOf(v.at, tz) { type = "diary" }
            else if (d == 3 || d == 5) && !tp.isEmpty { type = d == 3 ? "bk3" : "bk7" }
            else if d == 0 && partial { type = "goal" }
            else {
                var cand: [String] = []
                if tp.contains("streak") && st > 0 && min >= eve && ((d == 0 && !studied) || (d == 1 && studied)) { cand.append("streak") }
                if tp.contains("week") && weekday0(at, tz) == 0 && d <= 7 { cand.append("week") }
                let nx = x.next.flatMap { !$0.u.isEmpty && okURL($0.url) ? $0 : nil }
                let fresh = dueBy(base + DAY - 1) == 0 && ctxCards.isEmpty
                let rot = ["due", "word", "path", "gstart", "conf"].filter { k in
                    (k == "gstart" ? tp.contains("goal") && fresh && goal > 0 : tp.contains(k)) && (k != "due" || dueBy(base + DAY - 1) > 0) && (k != "word" || !ctxCards.isEmpty) && (k != "path" || nx != nil)
                }
                for i in 0..<rot.count { cand.append(rot[(d + i) % rot.count]) }
                guard let t = cand.first else { continue }
                type = t
            }
            let lim = keyOf(addDays(at, -noRepeatDays, tz), tz)
            let list: [Entry] = type == "bk3" && dueBy(base + DAY - 1) == 0 ? Array((tpl["bk3"] ?? []).dropFirst()) : (tpl[type] ?? [])
            guard !list.isEmpty else { continue }
            let pick = list.first { used[$0.id] == nil || used[$0.id]! <= lim } ?? list.enumerated().sorted { a, b in
                let p = used[a.element.id] ?? "", q = used[b.element.id] ?? ""; return p != q ? p < q : a.offset < b.offset }.first!.element
            used[pick.id] = day
            var v = Vars(); v.s = st; v.g = Int(goal); v.r = Swift.max(0, Int(goal - done))
            if type == "diary", let q = vd { v.m = Int(q.m); vd = nil }
            var url = route[type] ?? "#/review"
            if type == "path", let n = x.next { v.u = slice(n.u, 40); url = n.url }
            if type == "gstart", let n = x.next, okURL(n.url) { url = n.url }
            if type == "due" || type == "bk3" { v.n = dueBy(base + DAY - 1) }
            if type == "goal" { v.n = Int(done) }
            if type == "word" {
                let c = ctxCards[(d + out.count) % ctxCards.count], cx = collapse(c.ctx)
                v.w = slice(c.word, 40); v.c = cx.utf16.count > 110 ? slice(cx, 108).trimmingCharacters(in: .whitespaces) + "…" : cx; url = "#/review?w=" + encodeURIComponent(c.word)
            }
            if type == "week" { for i in 0..<7 { let n = Int(x.days[keyOf(addDays(t0, d - i, tz), tz)] ?? 0); v.n += n; if n > 0 { v.d += 1 } } }
            if lastKept != nil { lastKept = dayN(day, tz) }
            out.append(Item(at: at, day: day, d: d, type: type, tpl: pick.id, url: url, title: pick.title, body: pick.body, vars: v))
            if d == 0 && x.s2 != false && !studied && lastKept == nil && (st >= 2 || x.opens >= 1) {
                let qa = quietOf(s).0, m2 = Swift.min(min + saveGap, qa > min ? qa - savePre : 1439), at2 = base + Double(m2) * 60_000
                if m2 - min >= saveMin && !inQuiet(m2, s) && at2 > now + 60_000 {
                    let sl = (tpl["save"] ?? []).filter { $0.id != "sv2" || st >= 2 }
                    if let pk = sl.first(where: { used[$0.id] == nil || used[$0.id]! <= lim }) ?? sl.enumerated().sorted(by: { a, b in
                        let p = used[a.element.id] ?? "", q = used[b.element.id] ?? ""; return p != q ? p < q : a.offset < b.offset }).first?.element {
                        used[pk.id] = day
                        out.append(Item(at: at2, day: day, d: 0, type: "save", tpl: pk.id, url: "#/review", title: pk.title, body: pk.body, vars: v))
                    }
                }
            }
        }
        return Array(out.prefix(2 + seq.count))
    }
}
private extension Int { var asDouble: Double { Double(self) } }
