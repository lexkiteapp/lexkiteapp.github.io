package com.lexkite.app.core.widget

import com.lexkite.app.core.sync.StarterDeck
import com.lexkite.app.core.today.TodaySummary
import com.lexkite.app.core.today.str

/** C07 – what the home-screen widget shows: word of the day + streak/goal. Pure (no Android), so it is unit-tested without a device. */
data class WidgetWord(val word: String, val ipa: String, val def: String)

data class WidgetState(val streak: Int, val goalPct: Int, val reviewed: Int, val dailyGoal: Int, val due: Int, val word: WidgetWord?)

object WidgetModel {
    /** Same word for the whole local day on every device (djb2 of the day key), so widget, notification and Today never disagree. */
    fun pickIndex(dayKey: String, size: Int): Int {
        if (size <= 0) return -1
        var h = 5381L
        for (ch in dayKey) h = (h * 33 + ch.code) and 0xFFFFFFFFL
        return (h % size).toInt()
    }

    fun words(pack: StarterDeck.Pack?): List<WidgetWord> {
        pack ?: return emptyList()
        val seen = HashSet<String>(); val out = ArrayList<WidgetWord>()
        for (topic in pack.topics.keys.sorted()) for (o in pack.topics.getValue(topic)) {
            val w = o.str("word")?.trim().orEmpty()
            if (w.isEmpty() || !seen.add(w.lowercase())) continue
            out.add(WidgetWord(w, o.str("ipa").orEmpty(), o.str("def").orEmpty()))
        }
        return out
    }

    fun state(t: TodaySummary, words: List<WidgetWord>, dayKey: String): WidgetState =
        WidgetState(t.streak, t.goalPct, t.reviewedToday, t.dailyGoal, t.due, words.getOrNull(pickIndex(dayKey, words.size)))
}
