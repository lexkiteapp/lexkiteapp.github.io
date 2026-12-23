import Foundation
@testable import LKCore

/// Checks AdsPolicy (LKCore/AdsPolicy.swift) against vectors/ads.json (generated from web/js/ads/policy.js by scripts/native/gen-ads.mjs, TZ=UTC).
/// Returns the mismatches (empty = conformant). Plain Foundation JSON so it also runs outside XCTest.
enum AdsVectorCheck {
    typealias O = [String: Any]
    static func num(_ v: Any?) -> Double? { (v as? NSNumber).flatMap { $0 === kCFBooleanTrue || $0 === kCFBooleanFalse ? nil : $0.doubleValue } }
    static func bool(_ v: Any?) -> Bool? { (v as? NSNumber).map { $0.boolValue } }
    static func ctx(_ o: O?) -> AdsPolicy.Ctx {
        var c = AdsPolicy.Ctx(); guard let o else { return c }
        c.plat = o["plat"] as? String ?? ""; c.route = o["route"] as? String ?? ""; c.path = o["path"] as? String ?? ""; c.proto = o["proto"] as? String ?? ""; c.vid = o["vid"] as? String ?? ""
        c.edu = bool(o["edu"]) ?? false; c.u13 = bool(o["u13"]) ?? false; c.sandbox = bool(o["sandbox"]) ?? false; c.bot = bool(o["bot"]) ?? false; c.pro = bool(o["pro"]) ?? false
        c.mic = bool(o["mic"]) ?? false; c.call = bool(o["call"]) ?? false; c.answering = bool(o["answering"]) ?? false; c.onboard = bool(o["onboard"]) ?? false; c.pay = bool(o["pay"]) ?? false
        c.brk = bool(o["brk"]) ?? false; c.done = bool(o["done"]) ?? false; c.modal = bool(o["modal"]) ?? false; c.rwUnit = bool(o["rwUnit"]) ?? false; c.ageH = num(o["ageH"]); c.pct = num(o["pct"])
        return c
    }
    static func flags(_ o: O) -> AdsPolicy.Flags {
        var f = AdsPolicy.Flags(); f.web = bool(o["web"]) ?? false; f.android = bool(o["android"]) ?? false; f.ios = bool(o["ios"]) ?? false; f.inter = bool(o["inter"]) ?? false; f.rew = bool(o["rew"]) ?? false; f.guardRatio = num(o["guard"]) ?? 1
        let c = o["caps"] as? O ?? [:]; f.caps = AdsPolicy.Caps(everySessions: num(c["everySessions"]) ?? 0, gapMin: num(c["gapMin"]) ?? 0, firstDayH: num(c["firstDayH"]) ?? 0, newbie: num(c["newbie"]) ?? 0, dayMax: num(c["dayMax"]) ?? 0); return f
    }
    static func state(_ o: O?) -> AdsPolicy.State {
        var s = AdsPolicy.State(); guard let o else { return s }
        s.firstAt = num(o["firstAt"]); s.lastAt = num(o["lastAt"]); s.rewAt = num(o["rewAt"]); s.lastPct = num(o["lastPct"]); s.sessions = num(o["sessions"]); s.total = num(o["total"]); s.pending = bool(o["pending"]) ?? false
        if let id = o["id"] as? O { s.idDay = id["d"] as? String; s.idN = num(id["n"]) }; return s
    }
    static func run(path: String) throws -> [String] {
        let root = try JSONSerialization.jsonObject(with: Data(contentsOf: URL(fileURLWithPath: path))) as! O
        let cases = root["cases"] as! [O], fsets = (root["fsets"] as! O).mapValues { flags($0 as! O) }, utc = TimeZone(identifier: "UTC")!
        var bad: [String] = [], counts: [String: Int] = [:]
        func chk(_ i: Int, _ fn: String, _ got: Any, _ want: Any?) {
            counts[fn, default: 0] += 1
            let ok: Bool
            switch (got, want) { case let (g as Bool, w as NSNumber): ok = g == w.boolValue; case let (g as String, w as String): ok = g == w; case let (g as Double, w as NSNumber): ok = abs(g - w.doubleValue) < 1e-12; default: ok = false }
            if !ok { bad.append("#\(i) \(fn): got \(got) want \(String(describing: want))") }
        }
        for (i, c) in cases.enumerated() {
            let fn = c["fn"] as! String, inp = c["in"] as! O, out = c["out"]
            switch fn {
            case "flags":
                let r = (inp["remote"] as? [String: Any] ?? [:]).compactMapValues { $0 as? String }, f = AdsPolicy.flags(remote: r, enabled: bool((inp["local"] as? O)?["enabled"]) ?? false), w = flags(out as! O)
                if f != w { bad.append("#\(i) flags: got \(f) want \(w)") }; counts[fn, default: 0] += 1
            case "cohort": chk(i, fn, AdsPolicy.cohort(inp["vid"] as? String ?? ""), out)
            case "zone":
                let z = AdsPolicy.zone(ctx(inp["ctx"] as? O)); counts[fn, default: 0] += 1
                if let o = out as? O { if z?.k != o["k"] as? String || z?.hard != (num(o["hard"]) == 1) { bad.append("#\(i) zone: got \(String(describing: z)) want \(o)") } } else if z != nil { bad.append("#\(i) zone: got \(String(describing: z)) want null") }
            case "blocked": chk(i, fn, AdsPolicy.blocked(ctx(inp["ctx"] as? O), inp["fmt"] as? String), out)
            case "slot": chk(i, fn, AdsPolicy.slot(ctx(inp["ctx"] as? O), fsets[inp["f"] as! String]!, inp["place"] as! String), out)
            case "interstitial": chk(i, fn, AdsPolicy.interstitial(ctx(inp["ctx"] as? O), fsets[inp["f"] as! String]!, state(inp["st"] as? O), now: num(inp["now"])!, tz: utc), out)
            case "rewarded": chk(i, fn, AdsPolicy.rewarded(ctx(inp["ctx"] as? O), fsets[inp["f"] as! String]!, inp["reason"] as! String), out)
            case "rewReady": chk(i, fn, AdsPolicy.rewReady(rewAt: num((inp["st"] as? O)?["rewAt"]), now: num(inp["now"])!), out)
            case "rewLeft":
                let rw = (inp["st"] as? O)?["rw"] as? O, n = ((rw?["n"] as? O) ?? [:]).compactMapValues { num($0) }
                chk(i, fn, AdsPolicy.rewLeft(rwDay: rw?["d"] as? String, rwN: n, reason: inp["reason"] as! String, day: inp["day"] as! String), out)
            case "npa": let s = inp["sig"] as? O; chk(i, fn, AdsPolicy.npa(dnt: s?["dnt"] as? String, gpc: bool(s?["gpc"]), consent: bool(s?["consent"])), out)
            default: bad.append("#\(i) unknown fn \(fn)")
            }
        }
        // constants the port mirrors
        let k = root["consts"] as! O, cap = k["CAP"] as! O, dc = AdsPolicy.defaultCaps
        if num(cap["everySessions"]) != dc.everySessions || num(cap["gapMin"]) != dc.gapMin || num(cap["firstDayH"]) != dc.firstDayH || num(cap["newbie"]) != dc.newbie || num(cap["dayMax"]) != dc.dayMax { bad.append("CAP differs") }
        if num(k["CALM_MIN"]) != AdsPolicy.calmMin || num(k["FAIL_PCT"]) != AdsPolicy.failPct || num(k["REW_GAP_MIN"]) != AdsPolicy.rewGapMin { bad.append("calm/fail/gap differ") }
        if (k["PER_DAY"] as! O).mapValues({ num($0)! }) != AdsPolicy.perDay || Set((k["REWARDS"] as! O).keys) != AdsPolicy.rewards || (k["WEB_REW"] as! [String]) != AdsPolicy.webRew || (k["BREAK"] as! [String]) != AdsPolicy.breakRoutes { bad.append("rewards/perDay/webRew/break differ") }
        for fn in ["flags", "cohort", "zone", "blocked", "slot", "interstitial", "rewarded", "rewReady", "rewLeft", "npa"] where (counts[fn] ?? 0) == 0 { bad.append("no \(fn) cases ran") }
        return bad
    }
}
