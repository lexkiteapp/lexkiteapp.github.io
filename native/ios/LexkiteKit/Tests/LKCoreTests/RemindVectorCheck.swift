import Foundation
@testable import LKCore

/// Checks Remind (LKCore/Remind.swift) against vectors/remind.json (generated from web/js/remind.js by scripts/native/gen-remind.mjs, TZ=UTC).
/// Returns the list of mismatches (empty = conformant). Plain Foundation JSON so it also runs outside XCTest.
enum RemindVectorCheck {
    typealias O = [String: Any]
    static func num(_ v: Any?) -> Double? { (v as? NSNumber).flatMap { $0 === kCFBooleanTrue || $0 === kCFBooleanFalse ? nil : $0.doubleValue } }
    static func bool(_ v: Any?) -> Bool? { (v as? NSNumber).map { $0.boolValue } }
    static func settings(_ o: O?) -> Remind.Settings {
        var s = Remind.Settings(); guard let o else { return s }
        s.reminderOn = bool(o["reminderOn"]); s.reminderAuto = bool(o["reminderAuto"]); s.reminderTime = o["reminderTime"] as? String
        s.quietStart = o["quietStart"] as? String; s.quietEnd = o["quietEnd"] as? String; s.dailyGoal = num(o["dailyGoal"]) ?? 0
        for (k, v) in (o["remTypes"] as? O) ?? [:] { if let b = bool(v) { s.remTypes[k] = b } }
        return s
    }
    static func input(_ o: O, now: Double) -> Remind.Input {
        var x = Remind.Input(now: now); x.settings = settings(o["settings"] as? O)
        let st = o["stats"] as? O ?? [:]
        x.hours = (st["hours"] as? [Any])?.compactMap { num($0) } ?? []
        x.days = (st["days"] as? O ?? [:]).compactMapValues { num($0) }
        x.streak = num(o["streak"]) ?? 0
        x.cards = (o["cards"] as? [O] ?? []).map { c in let s = c["srs"] as? O ?? [:]
            return Remind.Card(word: c["word"] as? String ?? "", ctx: c["ctx"] as? String ?? "", due: num(s["due"]) ?? 0, reps: num(s["reps"]) ?? 0, last: num(s["last"]) ?? 0) }
        x.hist = (o["hist"] as? [O] ?? []).map { ($0["day"] as? String ?? "", $0["tpl"] as? String ?? "") }
        x.recent = (o["recent"] as? [O] ?? []).map { ($0["day"] as? String ?? "", num($0["m"]) ?? 0) }
        if let n = o["next"] as? O, let u = n["u"] as? String, let url = n["url"] as? String { x.next = (u, url) }
        if let d = o["diary"] as? O, let at = num(d["at"]), let m = num(d["m"]) { x.diary = (at, m) }
        x.remote = bool(o["remote"]) ?? false; x.past = bool(o["past"]) ?? false; x.s2 = bool(o["s2"]); x.opens = num(o["opens"]) ?? 0
        return x
    }
    static func run(path: String) throws -> [String] {
        let d = try JSONSerialization.jsonObject(with: Data(contentsOf: URL(fileURLWithPath: path))) as! O
        var bad: [String] = []; let now = num(d["now"])!
        var tpl: [String: [Remind.Entry]] = [:]
        for (k, v) in d["tplText"] as! O { tpl[k] = (v as! [O]).map { Remind.Entry(id: $0["id"] as! String, title: $0["title"] as! String, body: $0["body"] as! String) } }
        if (d["seq"] as! [Int]) != Remind.seq || (d["final"] as! Int) != Remind.final || (d["types"] as! [String]) != Remind.types { bad.append("constants differ") }
        for p in d["plan"] as! [O] {
            let name = p["name"] as! String, want = p["out"] as! [O], pin = p["in"] as! O, got = Remind.plan(input(pin, now: num(pin["now"]) ?? now), tpl: tpl)
            if got.count != want.count { bad.append("\(name): \(got.count) items ≠ \(want.count)"); continue }
            for (i, (g, w)) in zip(got, want).enumerated() {
                let v = w["vars"] as! O
                let ok = g.at == num(w["at"]) && g.day == w["day"] as? String && g.d == w["d"] as? Int && g.type == w["type"] as? String && g.tpl == w["tpl"] as? String
                    && g.url == w["url"] as? String && g.title == w["title"] as? String && g.body == w["body"] as? String
                    && g.vars.n == v["n"] as? Int && g.vars.s == v["s"] as? Int && g.vars.d == v["d"] as? Int && g.vars.g == v["g"] as? Int && g.vars.r == v["r"] as? Int
                    && g.vars.m == v["m"] as? Int && g.vars.w == v["w"] as? String && g.vars.c == v["c"] as? String && g.vars.u == v["u"] as? String
                if !ok { bad.append("\(name)[\(i)]: got \(g) want \(w)") }
            }
        }
        for q in d["quiet"] as! [O] {
            let s = settings(q["s"] as? O), n = q["n"] as! Int
            if Remind.inQuiet(n, s) != (q["in"] as! Bool) || Remind.clampQuiet(n, s) != (q["clamp"] as! Int) { bad.append("quiet n=\(n) \(q["s"]!)") }
        }
        for p in d["pick"] as! [O] {
            let st = p["stats"] as! O, s = settings(p["s"] as? O)
            let got = Remind.pickTime(hours: (st["hours"] as? [Any])?.compactMap { num($0) } ?? [], days: (st["days"] as? O ?? [:]).compactMapValues { num($0) }, s, recent: nil)
            if got != (p["min"] as! Int) { bad.append("pickTime got \(got) want \(p["min"]!)") }
        }
        for h in d["habit"] as! [O] {
            let got = Remind.habitMin((h["recent"] as! [O]).map { ("", num($0["m"])!) })
            if got != (h["min"] as! Int) { bad.append("habitMin got \(got) want \(h["min"]!)") }
        }
        for p in d["perm"] as! [O] {
            let got = Remind.permStep(prev: p["prev"] as! String, st: p["st"] as! String), w = p["out"] as? O
            if (got == nil) != (w == nil) || (got != nil && (got!.st != w!["st"] as? String || got!.ev != w!["ev"] as? String)) { bad.append("permStep \(p)") }
        }
        for a in d["ask"] as! [O] {
            var r: (n: Int, at: Double, no: Bool)? = nil
            if let o = a["r"] as? O { r = (o["n"] as? Int ?? 0, num(o["at"]) ?? 0, bool(o["no"]) ?? false) }
            let got = Remind.askDue(r, days: (a["days"] as! O).compactMapValues { num($0) }, now: num(a["now"])!)
            if got != (a["out"] as! Bool) { bad.append("askDue \(a)") }
        }
        for i in d["ignored"] as! [O] {
            let got = Remind.ignoredOf(hist: (i["hist"] as! [O]).map { $0["day"] as! String }, days: (i["days"] as! O).compactMapValues { num($0) }, today: i["today"] as! String), w = i["out"] as! O
            if got.n != w["n"] as? Int || got.last != w["last"] as? String { bad.append("ignoredOf \(i)") }
        }
        return bad
    }
}
