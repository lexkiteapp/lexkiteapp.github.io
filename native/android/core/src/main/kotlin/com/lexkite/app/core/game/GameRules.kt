package com.lexkite.app.core.game

import com.lexkite.app.core.RewardRules
import com.lexkite.app.core.sync.Js
import com.lexkite.app.core.sync.SyncMerge
import com.lexkite.app.core.today.TodayModel
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import java.util.Calendar
import java.util.TimeZone

/** [title] = index into the level titles (web LEVEL_TITLES, vectors/game.json `levelTitles`); the screen maps it to a generated string. */
data class GameLevel(val level: Int, val into: Long, val need: Int, val title: Int)
data class Quest(val id: String, val metric: String, val goal: Int, val xp: Int)
/** What the app knows outside the `game` document (web `ctx`). */
data class GameCtx(val cards: Int, val mastered: Int, val streak: Int)
data class WeekDots(val on: List<Boolean>, val days: List<String>, val today: Int, val n: Int)

sealed interface GameEvent {
    data class QuestDone(val id: String, val xp: Int) : GameEvent
    data class Badge(val id: String) : GameEvent
    data class LevelUp(val level: Int, val title: Int) : GameEvent
}

/** [xp] = the step's own XP after the same-source repeat cut (web rewrites `delta.xp`), null when the step carried none; [ledger] = new device-only "xprep" value. */
data class TrackResult(val state: JsonObject, val gained: Double, val xp: Double?, val events: List<GameEvent>, val ledger: String?)

/**
 * Progress & rewards – Kotlin port of web/js/game.js (levelOf, questsFor, BADGES[].test, weekDots, runOf, totalOf, Game._track).
 * Conformance: vectors/game.json (GameVectorsTest). The `game` document stays JSON so it syncs verbatim with the web; display text is NOT here
 * (ids only – titles, quest text and badge names come from generated strings).
 */
object GameRules {
    /** Number of level titles; the last one repeats for every higher level. */
    const val TITLES = 13
    private val TOTAL_KEYS = listOf("reviews", "newWords", "quizzes", "perfect", "matches", "spoken", "readings", "listens", "lookups")

    fun levelOf(xp: Long): GameLevel {
        var lvl = 1; var need = 100; var rest = xp
        while (rest >= need) { rest -= need; lvl++; need += 50 }
        return GameLevel(lvl, rest, need, minOf(lvl - 1, TITLES - 1))
    }

    val QUEST_POOL = listOf(
        Quest("review20", "reviews", 20, 30), Quest("review40", "reviews", 40, 50), Quest("new5", "newWords", 5, 25), Quest("new10", "newWords", 10, 40),
        Quest("quiz", "quizzes", 1, 20), Quest("perfect", "perfect", 1, 40), Quest("match", "matches", 2, 25), Quest("speak", "spoken", 10, 30),
        Quest("read", "readings", 1, 30), Quest("lookup", "lookups", 5, 15), Quest("xp100", "xp", 100, 30),
    )

    private const val U32 = 0xFFFFFFFFL
    /**
     * The day's 3 quests. JS arithmetic exactly: `h * 1103515245 + 12345` is a DOUBLE product (above 2^53 it rounds) and only then `>>> 0`,
     * so integer wrap-around multiplication would pick other quests.
     */
    fun questsFor(day: String): List<Quest> {
        var h = 0L
        for (c in day) h = (h * 31 + c.code) and U32
        val pick = arrayListOf(QUEST_POOL[(h % 2).toInt()])
        val rest = QUEST_POOL.subList(2, QUEST_POOL.size)
        while (pick.size < 3) {
            h = (h.toDouble() * 1103515245.0 + 12345.0).toLong() and U32
            val q = rest[(h % rest.size).toInt()]
            if (q !in pick) pick.add(q)
        }
        return pick
    }

    /** Badge ids in display order (web BADGES). */
    val BADGES = listOf("first", "words50", "words200", "words500", "master10", "master100", "streak3", "streak7", "streak30", "rev500", "perfect5", "speaker", "reader",
        "speed", "night", "early", "hunter", "level5", "level10")

    private fun nz(e: JsonElement?): Double = if (Js.truthy(e)) Js.num(e).let { if (it.isNaN()) 0.0 else it } else 0.0
    /** JS `x >= n` on a possibly missing value (undefined → false). */
    private fun ge(e: JsonElement?, n: Double): Boolean = Js.num(e) >= n

    private fun test(id: String, s: JsonElement?, c: GameCtx): Boolean {
        val tot = Js.prop(s, "total")
        return when (id) {
            "first" -> ge(Js.prop(tot, "reviews"), 1.0)
            "words50" -> c.cards >= 50
            "words200" -> c.cards >= 200
            "words500" -> c.cards >= 500
            "master10" -> c.mastered >= 10
            "master100" -> c.mastered >= 100
            "streak3" -> c.streak >= 3
            "streak7" -> c.streak >= 7
            "streak30" -> c.streak >= 30
            "rev500" -> ge(Js.prop(tot, "reviews"), 500.0)
            "perfect5" -> ge(Js.prop(tot, "perfect"), 5.0)
            "speaker" -> ge(Js.prop(tot, "spoken"), 50.0)
            "reader" -> ge(Js.prop(tot, "readings"), 5.0)
            "speed" -> Js.prop(Js.prop(s, "best"), "match").let { Js.truthy(it) && Js.num(it) < 25 }
            "night" -> nz(Js.prop(tot, "night")) >= 5
            "early" -> nz(Js.prop(tot, "early")) >= 5
            "hunter" -> Js.entries(Js.prop(s, "days")).any { nz(Js.prop(it.value, "newWords")) >= 50 }
            "level5" -> levelOf(nz(Js.prop(s, "xp")).toLong()).level >= 5
            "level10" -> levelOf(nz(Js.prop(s, "xp")).toLong()).level >= 10
            else -> false
        }
    }

    /** Ids of every badge whose rule passes for this document + context. */
    fun badges(s: JsonElement?, c: GameCtx): List<String> = BADGES.filter { test(it, s, c) }

    private fun cal(ms: Long, tz: TimeZone) = Calendar.getInstance(tz).apply { timeInMillis = ms }
    private fun key(c: Calendar, tz: TimeZone) = TodayModel.dayKey(c.timeInMillis, tz)

    /** This week Monday → Sunday: `on[i]` = studied (today always on), `today` = today's index, `n` = days on. */
    fun weekDots(act: Set<String>, now: Long, tz: TimeZone = TimeZone.getDefault()): WeekDots {
        val d0 = cal(now, tz); val idx = (d0.get(Calendar.DAY_OF_WEEK) + 5) % 7; val today = key(d0, tz)
        val days = ArrayList<String>(); val on = ArrayList<Boolean>()
        for (i in 0 until 7) { val k = key(cal(now, tz).apply { add(Calendar.DAY_OF_MONTH, i - idx) }, tz); days.add(k); on.add(k == today || k in act) }
        return WeekDots(on, days, idx, on.count { it })
    }

    /** Consecutive days ending today; today counts even when it is not in [act] yet. */
    fun runOf(act: Set<String>, now: Long, tz: TimeZone = TimeZone.getDefault()): Int {
        var n = 0; val d = cal(now, tz)
        while (n < 4000 && (n == 0 || key(d, tz) in act)) { n++; d.add(Calendar.DAY_OF_MONTH, -1); if (key(d, tz) !in act) break }
        return n
    }

    /** Totals over the empty totals; a document written before `total.listens` existed gets it summed from its days. */
    fun totalOf(s: JsonElement?): JsonObject {
        val t = LinkedHashMap<String, JsonElement>(); for (k in TOTAL_KEYS) t[k] = Js.ZERO
        val tot = Js.prop(s, "total"); t.putAll(Js.spread(tot))
        val l = Js.prop(tot, "listens")
        if (!Js.truthy(tot) || l == null || l is JsonNull) t["listens"] = Js.number(Js.entries(Js.prop(s, "days")).sumOf { nz(Js.prop(it.value, "listens")) })
        return JsonObject(t)
    }

    /**
     * One activity step (web Game._track). [delta] = metric → amount; "xp" is the XP earned, [src] the lesson/source id for the same-day repeat cut
     * ([ledger] = stored device-only "xprep"). [ctx] null = badges are not checked. Returns the new `game` document; the caller stores it and the ledger.
     */
    fun track(game: JsonElement?, delta: Map<String, Double>, src: String?, ctx: GameCtx?, now: Long, tz: TimeZone = TimeZone.getDefault(), ledger: String? = null): TrackResult {
        val s = LinkedHashMap<String, JsonElement>(SyncMerge.gameGet(game))
        val k = TodayModel.dayKey(now, tz)
        val days = Js.spread(s["days"]); val d = Js.spread(days[k]); val total = Js.spread(s["total"])
        for ((m, v) in delta) {
            if (m == "xp") continue
            d[m] = Js.number(nz(d[m]) + v)
            if (m in total) total[m] = Js.number(Js.num(total[m]) + v)
        }
        var gained = delta["xp"] ?: 0.0; var stepXp = delta["xp"]; var newLedger = ledger
        if (!src.isNullOrEmpty() && gained != 0.0) {
            val (cut, l) = RewardRules.cutRepeat(ledger, gained.toInt(), src, k)
            gained = cut.toDouble(); stepXp = gained; newLedger = l
        }
        val events = ArrayList<GameEvent>()
        val doneAll = Js.spread(s["questsDone"]); val done = ArrayList<String>((doneAll[k] as? JsonArray)?.map { (it as JsonPrimitive).content } ?: emptyList())
        d["xp"] = Js.number(nz(d["xp"]) + gained)
        for (q in questsFor(k)) if (q.id !in done && nz(d[q.metric]) >= q.goal) {
            done.add(q.id); gained += q.xp; d["xp"] = Js.number(Js.num(d["xp"]) + q.xp); events.add(GameEvent.QuestDone(q.id, q.xp))
        }
        val before = levelOf(nz(s["xp"]).toLong()).level
        val xp = nz(s["xp"]) + gained; s["xp"] = Js.number(xp)
        val after = levelOf(xp.toLong())
        if (after.level > before) events.add(GameEvent.LevelUp(after.level, after.title))
        val best = Js.spread(s["best"])
        delta["matchTime"]?.let { mt -> if (mt != 0.0 && (!Js.truthy(best["match"]) || mt < Js.num(best["match"]))) best["match"] = Js.number(mt) }
        delta["blitzScore"]?.let { b -> if (b != 0.0 && b > nz(best["blitz"])) best["blitz"] = Js.number(b) }
        if (gained > 0) {
            val h = cal(now, tz).get(Calendar.HOUR_OF_DAY)
            if ((h >= 22 || h < 4) && !Js.truthy(d["night"])) { d["night"] = JsonPrimitive(1); total["night"] = Js.number(nz(total["night"]) + 1) }
            if (h in 4..6 && !Js.truthy(d["early"])) { d["early"] = JsonPrimitive(1); total["early"] = Js.number(nz(total["early"]) + 1) }
        }
        days[k] = JsonObject(d); s["days"] = JsonObject(days); s["total"] = JsonObject(total); s["best"] = JsonObject(best)
        if (ctx != null) {
            val got = Js.spread(s["badges"])
            for (b in BADGES) if (!Js.truthy(got[b]) && test(b, JsonObject(s), ctx)) { got[b] = JsonPrimitive(now); s["badges"] = JsonObject(got); events.add(GameEvent.Badge(b)) }
        }
        val keys = days.keys.sorted(); for (old in keys.take(maxOf(0, keys.size - 400))) days.remove(old)
        s["days"] = JsonObject(days)
        s["questsDone"] = JsonObject(mapOf(k to JsonArray(done.map { JsonPrimitive(it) })))
        return TrackResult(JsonObject(s), gained, stepXp, events, newLedger)
    }
}
