import Foundation
#if canImport(LKCore)
@testable import LKCore
#endif

/// Runs StreakRules against vectors/streak.json and returns every mismatch (empty = conformant). No XCTest here so the same file
/// also compiles in a plain `swiftc` harness.
enum StreakVectorCheck {
    static func run(path: String) throws -> [String] {
        let root = try JSONSerialization.jsonObject(with: Data(contentsOf: URL(fileURLWithPath: path))) as? [String: Any] ?? [:]
        var cal = Calendar(identifier: .gregorian); cal.timeZone = TimeZone(identifier: "UTC")!
        var bad: [String] = [], n = 0
        func rows(_ k: String) -> [[String: Any]] { root[k] as? [[String: Any]] ?? [] }
        func date(_ r: [String: Any]) -> Date { Date(timeIntervalSince1970: ((r["now"] as? NSNumber)?.doubleValue ?? 0) / 1000) }
        func set(_ v: Any?) -> Set<String> { Set(v as? [String] ?? []) }
        func keys(_ v: Any?) -> Set<String> { Set((v as? [String: Any] ?? [:]).filter { StreakRules.truthy($0.value) }.keys) }
        func obj(_ v: Any?) -> [String: Any]? { v as? [String: Any] }
        func int(_ v: Any?) -> Int? { (v as? NSNumber)?.intValue }
        func eq<T: Equatable>(_ what: String, _ got: T, _ want: T) { n += 1; if got != want { bad.append("\(what): \(got) ≠ \(want)") } }

        let c = obj(root["consts"]) ?? [:]
        eq("MILESTONES", StreakRules.milestones, (c["MILESTONES"] as? [NSNumber] ?? []).map(\.intValue))
        eq("POOL", StreakRules.pool, c["POOL"] as? [String] ?? [])
        eq("freezeMax", StreakRules.freezeMax, int(c["freezeMax"]) ?? -1)
        let ev = c["EVENTS"] as? [[String: Any]] ?? []
        eq("EVENTS", StreakRules.events.map { "\($0.id)|\($0.from)|\($0.to)|\($0.need)|\($0.frame)" }, ev.map { "\($0["id"] ?? "")|\($0["from"] ?? "")|\($0["to"] ?? "")|\(int($0["need"]) ?? -1)|\($0["frame"] ?? "")" })

        for r in rows("active") {
            let got = StreakRules.active(stats: obj(r["stats"]), game: obj(r["game"])).sorted()
            eq("active", got, r["out"] as? [String] ?? []); eq("active.ret", got, r["ret"] as? [String] ?? [])
        }
        for r in rows("count") {
            let d = set(r["days"]), now = date(r), nm = r["name"] as? String ?? ""
            let got = StreakRules.count(d, now: now, calendar: cal)
            eq("count \(nm)", got, int(r["out"]) ?? -1); eq("count.ret \(nm)", got, int(r["ret"]) ?? -1)
            eq("gap \(nm)", StreakRules.gap(d, now: now, calendar: cal), int(r["gap"]))
            eq("firstWeek \(nm)", StreakRules.firstWeek(d, now: now, calendar: cal), r["firstWeek"] as? Bool ?? false)
        }
        for r in rows("freeze") { eq("freeze \(r["name"] ?? "")", StreakRules.freezeDays(game: obj(r["game"]), days: set(r["days"]), now: date(r), calendar: cal), r["out"] as? [String] ?? ["?"]) }
        for r in rows("grant") { eq("grant \(r["st"] ?? "") \(r["game"] ?? "nil")", StreakRules.grantDue(game: obj(r["game"]), streak: int(r["st"]) ?? 0, now: date(r), calendar: cal), r["out"] as? Bool ?? false) }
        for r in rows("welcome") { eq("welcome \(r["game"] ?? "nil") \(r["delta"] ?? "nil")", StreakRules.welcomeDue(game: obj(r["game"]), delta: obj(r["delta"])), r["out"] as? Bool ?? false) }
        for r in rows("info") {
            let g = StreakRules.freezeInfo(game: obj(r["game"])), o = obj(r["out"]) ?? [:]
            eq("info \(r["game"] ?? "nil")", g, StreakRules.FreezeInfo(left: int(o["left"]) ?? -1, max: int(o["max"]) ?? -1, used: o["used"] as? [String] ?? [], lastSave: o["lastSave"] as? String ?? "?", savedN: int(o["savedN"]) ?? -1))
        }
        for r in rows("week") {
            let got = StreakRules.week(set(r["days"]), frozen: keys(r["frozen"]), now: date(r), calendar: cal).map { "\($0.k)|\($0.dow)|\($0.st.rawValue)" }
            eq("week \(r["name"] ?? "")", got, (r["out"] as? [[String: Any]] ?? []).map { "\($0["k"] ?? "")|\(int($0["dow"]) ?? -1)|\($0["st"] ?? "")" })
        }
        for r in rows("month") {
            let m = StreakRules.month(set(r["days"]), frozen: keys(r["frozen"]), now: date(r), off: int(r["off"]) ?? 0, calendar: cal), o = obj(r["out"]) ?? [:], nm = r["name"] as? String ?? ""
            eq("month.y \(nm)", m.y, int(o["y"]) ?? -1); eq("month.m \(nm)", m.m, int(o["m"]) ?? -1); eq("month.learned \(nm)", m.learned, int(o["learned"]) ?? -1)
            let want = (o["cells"] as? [Any] ?? []).map { x -> String in guard let c = x as? [String: Any] else { return "-" }; return "\(c["k"] ?? "")|\(int(c["day"]) ?? -1)|\(c["st"] ?? "")|\(c["today"] as? Bool ?? false)" }
            eq("month.cells \(nm)", m.cells.map { $0.map { "\($0.k)|\($0.day)|\($0.st.rawValue)|\($0.today)" } ?? "-" }, want)
        }
        for r in rows("weeks") {
            let w = StreakRules.weeks(set(r["days"]), now: date(r), need: int(r["need"]), calendar: cal), o = obj(r["out"]) ?? [:]
            eq("weeks \(r["name"] ?? "") need \(r["need"] ?? "")", w, StreakRules.Weeks(cur: int(o["cur"]) ?? -1, ok: o["ok"] as? Bool ?? false, run: int(o["run"]) ?? -1))
        }
        for r in rows("backTier") { eq("backTier \(r["gap"] ?? "")", StreakRules.backTier(int(r["gap"])), int(r["out"]) ?? -1) }
        for r in rows("next") { eq("next \(r["streak"] ?? "")", StreakRules.next(int(r["streak"]) ?? 0), int(r["out"]) ?? -1) }
        for r in rows("pending") { eq("pending \(r["streak"] ?? "") \(r["ret"] ?? "nil")", StreakRules.pending(ret: obj(r["ret"]), streak: int(r["streak"]) ?? 0), int(r["out"]) ?? -1) }
        for r in rows("event") { eq("event \(r["today"] ?? "")", StreakRules.event(today: r["today"] as? String ?? "")?.id, r["out"] as? String) }
        for r in rows("chests") { eq("chests \(r["ret"] ?? "nil")", StreakRules.chests(ret: obj(r["ret"])), int(r["out"]) ?? -1) }
        for r in rows("prize") { eq("prize \(r["ret"] ?? "nil")", StreakRules.nextPrize(ret: obj(r["ret"])), r["out"] as? String ?? "?") }
        if n < 400 { bad.append("only \(n) checks ran – vectors/streak.json looks truncated") }
        return bad
    }
}
