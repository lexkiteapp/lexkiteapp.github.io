package com.lexkite.app.core.game

import com.lexkite.app.core.sync.Js
import com.lexkite.app.core.sync.SyncDoc
import java.util.Calendar
import java.util.TimeZone

/** Which encouragement line the streak page shows (web retention.js v2Data `say`): never a threat about losing the streak. */
enum class StreakSay { START, KEPT, FROZEN, RHYTHM }

/** Everything the `#/streak` screen draws, from the local document only (web retention.js v2Data). */
data class StreakState(
    val n: Int, val say: StreakSay,
    val week: List<WeekCell>, val got: Int,
    val month: MonthGrid,
    val freeze: FreezeInfo,
    val next: Int, val pct: Int,
    val chests: Int, val lastMs: Int,
)

object StreakModel {
    private fun key(now: Long, tz: TimeZone, back: Int): String {
        val c = Calendar.getInstance(tz).apply { timeInMillis = now; add(Calendar.DAY_OF_MONTH, -back) }
        return "%04d-%02d-%02d".format(c.get(Calendar.YEAR), c.get(Calendar.MONTH) + 1, c.get(Calendar.DAY_OF_MONTH))
    }

    /** [off] = month shown on the calendar: 0 this month, negative = earlier (web keeps −11…0). */
    fun compute(d: SyncDoc, now: Long, off: Int = 0, tz: TimeZone = TimeZone.getDefault()): StreakState {
        val act = StreakRules.active(d.stats, d.game)
        val frozen = Js.prop(d.game, "frozen"); val ret = Js.prop(d.game, "ret")
        val today = key(now, tz, 0)
        val n = StreakRules.count(act, now, tz)
        val week = StreakRules.week(act, frozen, now, tz)
        val doneToday = today in act && !Js.truthy(Js.prop(frozen, today))
        val iced = Js.truthy(Js.prop(frozen, today)) || Js.truthy(Js.prop(frozen, key(now, tz, 1)))
        val say = if (n == 0) StreakSay.START else if (doneToday) StreakSay.KEPT else if (iced) StreakSay.FROZEN else StreakSay.RHYTHM
        val nx = StreakRules.next(n)
        val lastMs = Js.entries(Js.prop(ret, "ms")).mapNotNull { it.key.toIntOrNull() }.maxOrNull() ?: 0
        return StreakState(
            n = n, say = say,
            week = week, got = week.count { it.st == DayState.DONE || it.st == DayState.FROZEN },
            month = StreakRules.month(act, frozen, now, off.coerceIn(-11, 0), tz),
            freeze = StreakRules.freezeInfo(d.game),
            next = nx, pct = minOf(100, Math.floor(n * 100.0 / nx + 0.5).toInt()),
            chests = StreakRules.chests(ret), lastMs = lastMs,
        )
    }
}
