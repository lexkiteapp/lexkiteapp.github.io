package com.lexkite.app.core.remind

import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId
import java.time.ZoneOffset
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.atan2
import kotlin.math.cos
import kotlin.math.floor
import kotlin.math.pow
import kotlin.math.sin

/**
 * C06 – reminder planner. Kotlin port of `Remind.plan` / `pickTime` / `habitMin` / `clampQuiet` / `permStep` / `askDue` / `ignoredOf` (web/js/remind.js);
 * same as iOS LKCore/Remind.swift. Conformance: vectors/remind.json (RemindVectorsTest), generated from the real web code. Every shown string is a template KEY
 * (Vietnamese i18n key) + vars; the key table (`tplText` in remind.json) is data, never typed here. Time arithmetic uses the given ZoneId like JS local time.
 */
object Remind {
    val SEQ = listOf(0, 1, 2, 3, 5, 7)
    const val FINAL = 7
    const val NO_REPEAT_DAYS = 7
    const val BACKOFF = 3
    val TYPES = listOf("due", "word", "streak", "conf", "week", "goal", "path", "diary")
    private const val DAY = 86_400_000.0
    private const val EVE = 17 * 60
    private const val SAVE_GAP = 150
    private const val SAVE_MIN = 60
    private const val SAVE_PRE = 60
    private val ROUTE = mapOf(
        "gstart" to "#/home", "path" to "#/home", "due" to "#/review", "streak" to "#/review", "conf" to "#/confidence", "week" to "#/stats", "goal" to "#/review",
        "miss" to "#/home", "gen" to "#/review", "diary" to "#/diary", "bk3" to "#/review", "bk7" to "#/review",
    )

    data class Entry(val id: String, val title: String, val body: String)
    data class Card(val word: String, val ctx: String, val due: Double, val reps: Double, val last: Double)
    data class Settings(
        val reminderOn: Boolean? = null, val reminderAuto: Boolean? = null, val reminderTime: String? = null, val quietStart: String? = null, val quietEnd: String? = null,
        val dailyGoal: Double = 0.0, val remTypes: Map<String, Boolean> = emptyMap(),
    )
    data class Session(val day: String, val m: Double)
    data class Hist(val day: String, val tpl: String)
    data class Next(val u: String, val url: String)
    data class Diary(val at: Double, val m: Double)
    data class Input(
        val now: Double, val settings: Settings = Settings(), val hours: List<Double> = emptyList(), val days: Map<String, Double> = emptyMap(), val streak: Double = 0.0,
        val cards: List<Card> = emptyList(), val hist: List<Hist> = emptyList(), val recent: List<Session> = emptyList(), val next: Next? = null, val diary: Diary? = null,
        val remote: Boolean = false, val past: Boolean = false, val s2: Boolean? = null, val opens: Double = 0.0,
    )
    data class Vars(val n: Int = 0, val s: Int = 0, val d: Int = 0, val g: Int = 0, val r: Int = 0, val m: Int = 0, val w: String = "", val c: String = "", val u: String = "")
    data class Item(val at: Double, val day: String, val d: Int, val type: String, val tpl: String, val url: String, val title: String, val body: String, val vars: Vars)
    data class Perm(val st: String, val ev: String)
    data class Ask(val n: Int, val at: Double, val no: Boolean)

    // ---- time-of-day helpers (minutes)
    private val HM = Regex("^(\\d{1,2}):(\\d{2})$")
    fun toMin(s: String?): Int { val m = if (s == null) null else HM.find(s); return if (m == null) -1 else minOf(23, m.groupValues[1].toInt()) * 60 + minOf(59, m.groupValues[2].toInt()) }
    private fun quietOf(s: Settings): Pair<Int, Int> { val a = toMin(s.quietStart); val b = toMin(s.quietEnd); return Pair(if (a >= 0) a else 1320, if (b >= 0) b else 480) }
    fun inQuiet(n: Int, s: Settings): Boolean { val (a, b) = quietOf(s); return if (a == b) false else if (a < b) n >= a && n < b else n >= a || n < b }
    fun clampQuiet(n: Int, s: Settings): Int {
        if (!inQuiet(n, s)) return n
        val (a, b) = quietOf(s); val toEnd = (b - n + 1440) % 1440; val fromStart = (n - a + 1440) % 1440
        return if (fromStart <= toEnd) (a - 30 + 1440) % 1440 else b
    }
    private fun jsRound(x: Double): Int = floor(x + 0.5).toInt()

    /** Habitual study minute from the last ≤21 session starts (−1 when < 5 sessions). */
    fun habitMin(recent: List<Session>): Int {
        val r = recent.filter { it.m >= 0 && it.m < 1440 }.takeLast(21); if (r.size < 5) return -1
        fun wt(i: Int) = 0.9.pow((r.size - 1 - i).toDouble())
        val w = DoubleArray(48); r.forEachIndexed { i, x -> w[(x.m / 30).toInt()] += wt(i) }
        var best = 0; var bv = -1.0
        for (b in 0 until 48) { val v = 2 * w[b] + w[(b + 47) % 48] + w[(b + 1) % 48]; if (v > bv) { bv = v; best = b } }
        val c = (best * 30 + 15).toDouble(); var sx = 0.0; var sy = 0.0
        r.forEachIndexed { i, x ->
            if (abs((x.m - c + 2160) % 1440 - 720) <= 60) { val a = x.m / 1440 * 2 * PI; sx += wt(i) * cos(a); sy += wt(i) * sin(a) }
        }
        val v = (atan2(sy, sx) / (2 * PI) * 1440 + 1440) % 1440
        return jsRound(v) % 1440
    }

    /** Reminder minute of day: 30 min before the habitual hour (recent sessions, then 24-h histogram), else the chosen time / 20:00; never inside quiet hours. */
    fun pickTime(hours: List<Double>, days: Map<String, Double>, s: Settings, recent: List<Session>?): Int {
        val manual = toMin(s.reminderTime); val auto = s.reminderAuto != false; val hb = if (auto) habitMin(recent ?: emptyList()) else -1
        if (hb >= 0) return clampQuiet((jsRound((hb - 30) / 5.0) * 5 + 1440) % 1440, s)
        if (auto && hours.size == 24 && hours.sum() >= 8 && days.size >= 3) {
            var best = 0; for (h in 1 until 24) if (hours[h] > hours[best]) best = h
            return clampQuiet((best * 60 - 30 + 1440) % 1440, s)
        }
        return clampQuiet(if (manual >= 0) manual else 1200, s)
    }

    /** Notification permission change: null = nothing; ev "" (first observation), "optout", "optin". */
    fun permStep(prev: String, raw: String): Perm? {
        val st = if (raw == "granted" || raw == "denied") raw else "default"; if (prev == st) return null
        return Perm(st, if (prev.isEmpty()) "" else if (st == "denied") "optout" else if (st == "granted" && prev == "denied") "optin" else "")
    }

    /** Ask for notification permission again? r = null or (n asked, at ms, no = deferred). Never more than twice (no dark pattern). */
    fun askDue(r: Ask?, days: Map<String, Double>, now: Double, zone: ZoneId = ZoneOffset.UTC): Boolean {
        if (r == null || r.n <= 0) return true
        if (r.n >= 2 || !r.no) return false
        val since = keyOf(r.at, zone)
        return now - r.at >= 7 * DAY && days.count { it.value > 0 && it.key > since } >= 3
    }

    /** Consecutive recent reminder days that were ignored (no study) + the latest reminder day. */
    fun ignoredOf(hist: List<String>, days: Map<String, Double>, today: String): Pair<Int, String> {
        val ds = hist.filter { it.isNotEmpty() && it < today }.toSet().sortedDescending()
        var n = 0; for (d in ds) { if ((days[d] ?: 0.0) > 0) break; n++ }
        return Pair(n, ds.firstOrNull() ?: "")
    }

    // ---- calendar helpers (device zone)
    private fun zdt(ms: Double, z: ZoneId) = Instant.ofEpochMilli(ms.toLong()).atZone(z)
    fun keyOf(ms: Double, z: ZoneId): String = zdt(ms, z).toLocalDate().toString() // ISO yyyy-MM-dd
    private fun midnight(ms: Double, z: ZoneId): Double = zdt(ms, z).toLocalDate().atStartOfDay(z).toInstant().toEpochMilli().toDouble()
    private fun addDays(ms: Double, n: Int, z: ZoneId): Double = zdt(ms, z).plusDays(n.toLong()).toInstant().toEpochMilli().toDouble()
    private fun weekday0(ms: Double, z: ZoneId): Int = zdt(ms, z).dayOfWeek.value % 7 // 0 = Sunday like JS getDay()
    private fun dayN(key: String, z: ZoneId): Double = jsRound(LocalDate.parse(key).atStartOfDay(z).toInstant().toEpochMilli() / DAY).toDouble()
    private fun okUrl(u: String): Boolean = u.startsWith("#/") && u.drop(2).all { it.code < 128 && (it.isLetterOrDigit() || it in "_/?=&%~.-") }
    private fun encodeUriComponent(s: String): String {
        val keep = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_.!~*'()"; val o = StringBuilder()
        for (b in s.toByteArray(Charsets.UTF_8)) { val c = (b.toInt() and 0xff).toChar(); if (c in keep) o.append(c) else o.append('%').append("%02X".format(b.toInt() and 0xff)) }
        return o.toString()
    }
    private fun slice(s: String, n: Int) = if (s.length <= n) s else s.substring(0, n)
    private fun collapse(s: String) = s.trim().split(Regex("\\s+")).filter { it.isNotEmpty() }.joinToString(" ")

    /**
     * The reminder plan: ≤ 1 normal reminder a day (+ one "save the streak" second), quiet hours, back-off after 3 ignored, last "Kit misses you" on day 7.
     * [tpl] = template table keyed by type (from remind.json `tplText`).
     */
    fun plan(x: Input, tpl: Map<String, List<Entry>>, zone: ZoneId = ZoneOffset.UTC): List<Item> {
        val now = x.now; val s = x.settings
        if (s.reminderOn == false) return emptyList()
        val tp = TYPES.filter { s.remTypes[it] != false }
        val min = pickTime(x.hours, x.days, s, x.recent); val t0 = midnight(now, zone); val cards = x.cards; val today = keyOf(now, zone)
        val rev = cards.filter { it.reps > 0 || it.last != 0.0 }
        fun dueBy(end: Double) = rev.count { it.due <= end }
        val ctxCards = cards.filter { it.word.isNotEmpty() && it.ctx.isNotEmpty() }.sortedBy { it.due } // stable like JS sort
        val used = HashMap<String, String>(); for (h in x.hist) if (h.tpl.isNotEmpty() && h.day.isNotEmpty() && h.day > (used[h.tpl] ?: "")) used[h.tpl] = h.day
        val done = x.days[today] ?: 0.0; val studied = done > 0; val goal = maxOf(0.0, s.dailyGoal); val partial = studied && goal > 0 && done < goal && "goal" in tp
        val st = maxOf(0, x.streak.toInt())
        val ig = ignoredOf(x.hist.map { it.day }, x.days, today)
        var lastKept: Double? = if (ig.first >= BACKOFF && ig.second.isNotEmpty()) dayN(ig.second, zone) else null
        var vd: Diary? = if ("diary" in tp) x.diary?.takeIf { it.at > 0 && it.m > 0 } else null
        val out = ArrayList<Item>()
        for (d in SEQ) {
            if (x.remote && d >= 3) break
            val base = addDays(t0, d, zone); val at = base + min * 60_000.0; val day = keyOf(at, zone)
            if (at <= now + 60_000 && !(x.past && d == 0)) continue
            if (d == 0 && studied && !partial) continue
            val lk0 = lastKept; if (lk0 != null && dayN(day, zone) - lk0 < 2) continue
            val type: String
            val v0 = vd
            if (d == FINAL) type = "miss"
            else if (v0 != null && day >= keyOf(v0.at, zone)) type = "diary"
            else if ((d == 3 || d == 5) && tp.isNotEmpty()) type = if (d == 3) "bk3" else "bk7"
            else if (d == 0 && partial) type = "goal"
            else {
                val cand = ArrayList<String>()
                if ("streak" in tp && st > 0 && min >= EVE && ((d == 0 && !studied) || (d == 1 && studied))) cand.add("streak")
                if ("week" in tp && weekday0(at, zone) == 0 && d <= 7) cand.add("week")
                val nx = x.next?.takeIf { it.u.isNotEmpty() && okUrl(it.url) }
                val fresh = dueBy(base + DAY - 1) == 0 && ctxCards.isEmpty()
                val rot = listOf("due", "word", "path", "gstart", "conf").filter { k ->
                    (if (k == "gstart") "goal" in tp && fresh && goal > 0 else k in tp) && (k != "due" || dueBy(base + DAY - 1) > 0) && (k != "word" || ctxCards.isNotEmpty()) && (k != "path" || nx != null)
                }
                for (i in rot.indices) cand.add(rot[(d + i) % rot.size])
                type = cand.firstOrNull() ?: continue
            }
            val lim = keyOf(addDays(at, -NO_REPEAT_DAYS, zone), zone)
            val list = if (type == "bk3" && dueBy(base + DAY - 1) == 0) (tpl["bk3"] ?: emptyList()).drop(1) else (tpl[type] ?: emptyList())
            if (list.isEmpty()) continue
            val pick = list.firstOrNull { used[it.id] == null || used[it.id]!! <= lim } ?: list.sortedBy { used[it.id] ?: "" }.first()
            used[pick.id] = day
            var vars = Vars(s = st, g = goal.toInt(), r = maxOf(0, (goal - done).toInt()))
            if (type == "diary" && v0 != null) { vars = vars.copy(m = v0.m.toInt()); vd = null }
            var url = ROUTE[type] ?: "#/review"
            val nxt = x.next
            if (type == "path" && nxt != null) { vars = vars.copy(u = slice(nxt.u, 40)); url = nxt.url }
            if (type == "gstart" && nxt != null && okUrl(nxt.url)) url = nxt.url
            if (type == "due" || type == "bk3") vars = vars.copy(n = dueBy(base + DAY - 1))
            if (type == "goal") vars = vars.copy(n = done.toInt())
            if (type == "word") {
                val c = ctxCards[(d + out.size) % ctxCards.size]; val cx = collapse(c.ctx)
                vars = vars.copy(w = slice(c.word, 40), c = if (cx.length > 110) slice(cx, 108).trim() + "…" else cx); url = "#/review?w=" + encodeUriComponent(c.word)
            }
            if (type == "week") { var n = 0; var dd = 0; for (i in 0 until 7) { val k = (x.days[keyOf(addDays(t0, d - i, zone), zone)] ?: 0.0).toInt(); n += k; if (k > 0) dd++ }; vars = vars.copy(n = n, d = dd) }
            if (lastKept != null) lastKept = dayN(day, zone)
            out.add(Item(at, day, d, type, pick.id, url, pick.title, pick.body, vars))
            if (d == 0 && x.s2 != false && !studied && lastKept == null && (st >= 2 || x.opens >= 1)) {
                val qa = quietOf(s).first; val m2 = minOf(min + SAVE_GAP, if (qa > min) qa - SAVE_PRE else 1439); val at2 = base + m2 * 60_000.0
                if (m2 - min >= SAVE_MIN && !inQuiet(m2, s) && at2 > now + 60_000) {
                    val sl = (tpl["save"] ?: emptyList()).filter { it.id != "sv2" || st >= 2 }
                    val pk = sl.firstOrNull { used[it.id] == null || used[it.id]!! <= lim } ?: sl.sortedBy { used[it.id] ?: "" }.firstOrNull()
                    if (pk != null) { used[pk.id] = day; out.add(Item(at2, day, 0, "save", pk.id, "#/review", pk.title, pk.body, vars)) }
                }
            }
        }
        return out.take(2 + SEQ.size)
    }
}
