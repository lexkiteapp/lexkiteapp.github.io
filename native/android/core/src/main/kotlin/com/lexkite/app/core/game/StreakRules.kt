package com.lexkite.app.core.game

import com.lexkite.app.core.sync.Js
import com.lexkite.app.core.today.TodayModel
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonPrimitive
import java.util.Calendar
import java.util.TimeZone

/** Calendar cell state, web names (frozen wins over done, then today / future / miss). */
enum class DayState(val id: String) { FROZEN("frozen"), DONE("done"), TODAY("today"), FUTURE("future"), MISS("miss") }
data class WeekCell(val k: String, val dow: Int, val st: DayState)
data class MonthCell(val k: String, val day: Int, val st: DayState, val today: Boolean)
/** [m] is 0-based like JS; [cells] = Monday-first grid, null = padding. */
data class MonthGrid(val y: Int, val m: Int, val cells: List<MonthCell?>, val learned: Int)
data class WeekRun(val cur: Int, val ok: Boolean, val run: Int)
data class FreezeInfo(val left: Int, val max: Int, val used: List<String>, val lastSave: String, val savedN: Int)
data class SeasonEvent(val id: String, val from: String, val to: String, val need: Int, val frame: String)

/**
 * Day streak, streak freeze, week/month calendar, weekly 5-of-7 streak, milestones, season events and chests –
 * Kotlin port of web/js/core.js (`Core.Streak`, `Core.Stats.freezeInfo`) and web/js/retention.js (`Ret.core`).
 * Conformance: vectors/streak.json (StreakVectorsTest). Every day key is the LOCAL calendar day of the device.
 */
object StreakRules {
    const val FREEZE_MAX = 2
    val MILESTONES = listOf(3, 7, 14, 30, 50, 100, 180, 365)
    val EVENTS = listOf(
        SeasonEvent("autumn26", "2026-10-27", "2026-11-30", 5, "leaf"),
        SeasonEvent("winter26", "2026-12-15", "2027-01-15", 5, "snow"),
        SeasonEvent("spring27", "2027-03-15", "2027-04-15", 5, "bloom"),
    )
    /** Cosmetics in chest order (f: = avatar frame, s: = sticker): a chest always gives the first one not owned. */
    val POOL = listOf("f:ice", "s:star", "f:fire", "s:kite", "s:book", "f:gold", "s:rocket", "f:night", "s:goal", "s:sun", "f:rainbow", "s:gem", "s:crown")

    private fun cal(ms: Long, tz: TimeZone) = Calendar.getInstance(tz).apply { timeInMillis = ms }
    private fun key(c: Calendar) = "%04d-%02d-%02d".format(c.get(Calendar.YEAR), c.get(Calendar.MONTH) + 1, c.get(Calendar.DAY_OF_MONTH))
    /** JS `+x || 0` */
    private fun n0(e: JsonElement?): Double = Js.num(e).let { if (it.isNaN()) 0.0 else it }
    /** Monday = 0 … Sunday = 6 */
    private fun dow(c: Calendar) = (c.get(Calendar.DAY_OF_WEEK) + 5) % 7

    /** The ONE "studied day" rule (web Core.Streak.active = Ret.core.activeDays): stats.days > 0 ∪ game.days[].xp > 0 ∪ game.frozen. */
    fun active(stats: JsonElement?, game: JsonElement?): Set<String> {
        val s = HashSet<String>()
        for ((k, v) in Js.entries(Js.prop(stats, "days"))) if (Js.num(v) > 0) s.add(k)
        for ((k, v) in Js.entries(Js.prop(game, "days"))) if (Js.num(Js.prop(v, "xp")) > 0) s.add(k)
        for (e in Js.entries(Js.prop(game, "frozen"))) s.add(e.key)
        return s
    }

    /** Consecutive days ending today, or ending yesterday while today is not studied yet. */
    fun count(days: Set<String>, now: Long, tz: TimeZone = TimeZone.getDefault()): Int = TodayModel.streak(days, now, tz)

    /** Days since the last studied day (yesterday = 1); null when today is studied or nothing in the last 800 days. */
    fun gap(days: Set<String>, now: Long, tz: TimeZone = TimeZone.getDefault()): Int? {
        val d = cal(now, tz); if (key(d) in days) return null
        for (i in 1..800) { d.add(Calendar.DAY_OF_MONTH, -1); if (key(d) in days) return i }
        return null
    }

    /** The earliest studied day is within the last 7 days. */
    fun firstWeek(days: Set<String>, now: Long, tz: TimeZone = TimeZone.getDefault()): Boolean {
        val lim = key(cal(now, tz).apply { add(Calendar.DAY_OF_MONTH, -7) }); val min = days.minOrNull() ?: return false
        return min.isNotEmpty() && min >= lim
    }

    /** Days to auto-freeze (oldest first): 1–2 missed days right before today, a studied day before them, and enough freezes for ALL of them; else empty. */
    fun freezeDays(game: JsonElement?, days: Set<String>, now: Long, tz: TimeZone = TimeZone.getDefault()): List<String> {
        val left = n0(Js.prop(game, "freezes")); if (left == 0.0) return emptyList()
        val d = cal(now, tz); val miss = ArrayList<String>()
        for (i in 0 until 3) { d.add(Calendar.DAY_OF_MONTH, -1); val k = key(d); if (k in days) return if (miss.isNotEmpty() && miss.size <= left) miss.reversed() else emptyList(); miss.add(k) }
        return emptyList()
    }

    /** First finished lesson (a reward with quizzes) gives one freeze, once per life (flag game.freezeWelcome). */
    fun welcomeDue(game: JsonElement?, delta: Map<String, Double>?): Boolean = !Js.truthy(Js.prop(game, "freezeWelcome")) && (delta?.get("quizzes") ?: 0.0) > 0

    /** Streak reached a multiple of 7 → +1 freeze (max 2), once per day (game.freezeOn). */
    fun grantDue(game: JsonElement?, streak: Int, now: Long, tz: TimeZone = TimeZone.getDefault()): Boolean {
        val f = Js.prop(game, "freezes"); val on = Js.prop(game, "freezeOn")
        val have = if (Js.truthy(f)) Js.num(f) else 0.0
        return streak != 0 && streak % 7 == 0 && have < FREEZE_MAX && !(Js.isString(on) && (on as JsonPrimitive).content == key(cal(now, tz)))
    }

    fun freezeInfo(game: JsonElement?): FreezeInfo = FreezeInfo(
        n0(Js.prop(game, "freezes")).toInt(), FREEZE_MAX, Js.entries(Js.prop(game, "frozen")).map { it.key }.sorted().takeLast(7),
        Js.prop(game, "freezeSaved").let { if (Js.truthy(it)) (it as JsonPrimitive).content else "" },
        n0(Js.prop(game, "freezeSavedN")).toInt().let { if (it == 0) 1 else it },
    )

    private fun state(k: String, today: String, days: Set<String>, frozen: JsonElement?) =
        if (Js.truthy(Js.prop(frozen, k))) DayState.FROZEN else if (k in days) DayState.DONE else if (k == today) DayState.TODAY else if (k > today) DayState.FUTURE else DayState.MISS

    /** This week Monday → Sunday. */
    fun week(days: Set<String>, frozen: JsonElement?, now: Long, tz: TimeZone = TimeZone.getDefault()): List<WeekCell> {
        val d = cal(now, tz); val today = key(d); d.add(Calendar.DAY_OF_MONTH, -dow(d))
        return List(7) { i -> val k = key(d); d.add(Calendar.DAY_OF_MONTH, 1); WeekCell(k, i, state(k, today, days, frozen)) }
    }

    /** Month grid of the month [off] months from the month of [now]. */
    fun month(days: Set<String>, frozen: JsonElement?, now: Long, off: Int, tz: TimeZone = TimeZone.getDefault()): MonthGrid {
        val base = cal(now, tz); val today = key(base)
        val m = cal(now, tz).apply { set(Calendar.DAY_OF_MONTH, 1); add(Calendar.MONTH, off) }
        val y = m.get(Calendar.YEAR); val mo = m.get(Calendar.MONTH); val len = m.getActualMaximum(Calendar.DAY_OF_MONTH)
        val cells = ArrayList<MonthCell?>(); repeat(dow(m)) { cells.add(null) }
        for (i in 1..len) { val k = "%04d-%02d-%02d".format(y, mo + 1, i); cells.add(MonthCell(k, i, state(k, today, days, frozen), k == today)) }
        while (cells.size % 7 != 0) cells.add(null)
        return MonthGrid(y, mo, cells, cells.count { it != null && (it.st == DayState.DONE || it.st == DayState.FROZEN) })
    }

    /** Weekly streak: a Monday → Sunday week with ≥ [need] (default 5) studied days counts; this week counts only once it is reached and never breaks the run. */
    fun weeks(days: Set<String>, now: Long, need: Int? = null, tz: TimeZone = TimeZone.getDefault()): WeekRun {
        val nd = if (need == null || need == 0) 5 else need
        val d = cal(now, tz); d.add(Calendar.DAY_OF_MONTH, -dow(d))
        fun cnt(): Int { val e = d.clone() as Calendar; var c = 0; for (i in 0 until 7) { if (key(e) in days) c++; e.add(Calendar.DAY_OF_MONTH, 1) }; return c }
        val cur = cnt(); val ok = cur >= nd; var run = if (ok) 1 else 0
        for (i in 0 until 104) { d.add(Calendar.DAY_OF_MONTH, -7); if (cnt() < nd) break; run++ }
        return WeekRun(cur, ok, run)
    }

    /** Welcome-back tier: 0 (none) · 3 · 7 · 14 days away. */
    fun backTier(gap: Int?): Int = if (gap == null || gap < 3) 0 else if (gap < 7) 3 else if (gap < 14) 7 else 14

    /** Next milestone; after the last one, the next multiple of 100. */
    fun next(streak: Int): Int = MILESTONES.firstOrNull { it > streak } ?: (((streak + 1) + 99) / 100 * 100)

    /** Highest milestone ≤ streak not yet celebrated ([ret].ms), else 0 – one celebration, never a queue. */
    fun pending(ret: JsonElement?, streak: Int): Int { val ms = Js.prop(ret, "ms"); return MILESTONES.lastOrNull { it <= streak && !Js.truthy(Js.prop(ms, it.toString())) } ?: 0 }

    fun event(today: String): SeasonEvent? = EVENTS.firstOrNull { today >= it.from && today <= it.to }

    /** Chests waiting: milestones + events earned − opened. */
    fun chests(ret: JsonElement?): Int = maxOf(0, Js.entries(Js.prop(ret, "ms")).size + Js.entries(Js.prop(ret, "evDone")).size - n0(Js.prop(ret, "opened")).toInt())

    /** First cosmetic not owned, "" when all are owned. */
    fun nextPrize(ret: JsonElement?): String { val own = Js.prop(ret, "own"); return POOL.firstOrNull { !Js.truthy(Js.prop(own, it)) } ?: "" }
}
