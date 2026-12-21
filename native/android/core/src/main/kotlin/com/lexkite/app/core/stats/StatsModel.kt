package com.lexkite.app.core.stats

import com.lexkite.app.core.sync.Js
import com.lexkite.app.core.sync.SyncDoc
import com.lexkite.app.core.today.TodayModel
import com.lexkite.app.core.vocab.CardMath
import java.util.Calendar
import java.util.TimeZone

/** P11 `#/stats` (web stats-page.js + Game.levelOf): everything the Progress screen draws, from the local document only. */
data class LevelInfo(val level: Int, val into: Int, val need: Int)
/** [lv] 0..4 = web heat classes ''/l1/l2/l3/l4; [frozen] = streak-freeze day. */
data class HeatCell(val key: String, val lv: Int, val frozen: Boolean, val reviews: Int, val xp: Int)
data class DayCount(val key: String, val n: Int)

data class StatsState(
    val level: LevelInfo, val xp: Long, val streak: Int, val reviews: Long, val quizzes: Long, val spoken: Long,
    val heat: List<HeatCell>, val past: List<DayCount>, val forecast: List<DayCount>,
    val mastery: List<Int>,   // web SRS.mastery 0 new · 1 learning · 2 familiar · 3 mastered
    val levels: List<Int>,    // web SRS.level5 buckets 0..5 (0 = not learned yet)
    val cards: Int,
)

object StatsModel {
    private const val DAY = 86_400_000L

    /** web Game.levelOf. */
    fun levelOf(xp: Long): LevelInfo { var lvl = 1; var need = 100; var rest = xp; while (rest >= need) { rest -= need; lvl++; need += 50 }; return LevelInfo(lvl, rest.toInt(), need) }

    /** web heat class: v = reviews + round(xp/10). */
    fun heatLevel(v: Int) = if (v >= 60) 4 else if (v >= 30) 3 else if (v >= 10) 2 else if (v > 0) 1 else 0

    private fun midnight(ms: Long, tz: TimeZone) = Calendar.getInstance(tz).apply { timeInMillis = ms; set(Calendar.HOUR_OF_DAY, 0); set(Calendar.MINUTE, 0); set(Calendar.SECOND, 0); set(Calendar.MILLISECOND, 0) }

    private fun n(e: kotlinx.serialization.json.JsonElement?): Double = Js.num(e).let { if (it.isNaN()) 0.0 else it }

    fun compute(d: SyncDoc, now: Long, tz: TimeZone = TimeZone.getDefault()): StatsState {
        val sDays = Js.prop(d.stats, "days"); val gDays = Js.prop(d.game, "days")
        fun reviewsOn(k: String) = n(Js.prop(sDays, k)).toInt()
        fun xpOn(k: String) = n(Js.prop(Js.prop(gDays, k), "xp")).toInt()
        val frozen = Js.entries(Js.prop(d.game, "frozen")).map { it.key }.toSet()

        // 26 weeks, Monday-first columns, ending today
        val end = midnight(now, tz)
        val start = (end.clone() as Calendar).apply { add(Calendar.DAY_OF_MONTH, -(7 * 26 - 1)); add(Calendar.DAY_OF_MONTH, -((get(Calendar.DAY_OF_WEEK) + 5) % 7)) }
        val heat = ArrayList<HeatCell>()
        val c = start.clone() as Calendar
        while (!c.after(end)) {
            val k = TodayModel.dayKey(c.timeInMillis, tz); val r = reviewsOn(k); val x = xpOn(k)
            heat.add(HeatCell(k, if (k in frozen) 0 else heatLevel(r + Math.floor(x / 10.0 + 0.5).toInt()), k in frozen, r, x))
            c.add(Calendar.DAY_OF_MONTH, 1)
        }

        val past = List(14) { i -> val k = TodayModel.dayKey(now - (13 - i) * DAY, tz); DayCount(k, reviewsOn(k)) }
        val cards = d.cards.values
        val forecast = List(14) { i ->
            val s = midnight(now, tz).apply { add(Calendar.DAY_OF_MONTH, i) }.timeInMillis; val e = s + DAY
            val cnt = cards.count { c0 ->
                val srs = CardMath.srsOf(c0)
                val seen = n(Js.prop(srs, "reps")) > 0 || Js.truthy(Js.prop(srs, "last"))
                val due = n(Js.prop(srs, "due"))
                seen && (if (i == 0) due < e else due >= s && due < e)
            }
            DayCount(TodayModel.dayKey(s, tz), cnt)
        }
        val mastery = IntArray(4); val levels = IntArray(6)
        for (c0 in cards) { val srs = CardMath.srsOf(c0); mastery[CardMath.mastery(srs)]++; levels[CardMath.level5(srs)]++ }

        val xp = n(Js.prop(d.game, "xp")).toLong()
        val tot = Js.prop(d.game, "total")
        return StatsState(
            levelOf(xp), xp, TodayModel.streak(TodayModel.activeDays(d), now, tz),
            n(Js.prop(tot, "reviews")).toLong(), n(Js.prop(tot, "quizzes")).toLong(), n(Js.prop(tot, "spoken")).toLong(),
            heat, past, forecast, mastery.toList(), levels.toList(), cards.size,
        )
    }
}
