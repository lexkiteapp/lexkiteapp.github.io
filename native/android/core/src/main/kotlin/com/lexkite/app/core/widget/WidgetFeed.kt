package com.lexkite.app.core.widget

import com.lexkite.app.core.sync.Js
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.booleanOrNull
import java.util.Calendar
import java.util.TimeZone
import kotlin.math.floor

/** Normalised `settings.wordWidget`. */
data class WidgetConf(val intervalMin: Int, val startHour: Int, val endHour: Int, val showMean: Boolean)
/** One widget entry; [mean] is in the interface language, [id] = lowercased word. */
data class WidgetItem(val w: String, val ipa: String, val mean: String, val ex: String, val id: String)
data class WidgetPayload(val items: List<WidgetItem>, val conf: WidgetConf)

/**
 * "Word of the hour" source – Kotlin port of web/js/widget-feed.js (conf, cefrIndex, pickWords, toItem, payload). Pure data: no Glance, no network.
 * Conformance: vectors/widget.json (WidgetFeedVectorsTest). Cards and pool words stay JSON (the same objects the web reads).
 */
object WidgetFeed {
    const val N = 48
    val INTERVALS = listOf(30, 60, 120, 180)
    val DEFAULT = WidgetConf(60, 7, 22, true)
    private val CEFR = listOf("A1", "A2", "B1", "B2", "C1", "C2")
    private const val DAY = 86_400_000L
    /** JS `\s` (the Java class is ASCII only). */
    private const val WS = "[\\s\\u00A0\\u1680\\u2000-\\u200A\\u2028\\u2029\\u202F\\u205F\\u3000\\uFEFF]"
    private val TAG = Regex("<[^>]+>"); private val SPACES = Regex("$WS+"); private val TWO_SPACES = Regex("$WS{2,}")
    private val FLOAT = Regex("^$WS*([+-]?(?:\\d+\\.?\\d*|\\.\\d+)(?:[eE][+-]?\\d+)?)")

    /** JS `String(x)` for the primitives that occur here; undefined/null/objects → "". */
    private fun str(e: JsonElement?): String = (e as? JsonPrimitive)?.takeIf { Js.truthy(it) }?.content ?: ""
    private fun jsRound(x: Double) = floor(x + 0.5)
    private fun level(x: JsonElement?) = CEFR.indexOf(str(x).uppercase().take(2))
    private fun parseFloat(e: JsonElement?): Double = FLOAT.find(str(e))?.groupValues?.get(1)?.toDoubleOrNull() ?: Double.NaN

    fun conf(settings: JsonElement?): WidgetConf {
        val ww = Js.prop(settings, "wordWidget").takeIf { Js.truthy(it) } as? JsonObject
        fun has(k: String) = ww != null && ww.containsKey(k)
        val iv = if (has("intervalMin")) Js.num(ww!!["intervalMin"]) else DEFAULT.intervalMin.toDouble()
        // Math.min/max propagate NaN, then the default applies
        val sh = if (has("startHour")) jsRound(Js.num(ww!!["startHour"])).let { if (it.isNaN()) it else minOf(23.0, maxOf(0.0, it)) } else DEFAULT.startHour.toDouble()
        val eh = if (has("endHour")) jsRound(Js.num(ww!!["endHour"])).let { if (it.isNaN()) it else minOf(24.0, maxOf(1.0, it)) } else DEFAULT.endHour.toDouble()
        val sm = if (has("showMean")) (ww!!["showMean"] as? JsonPrimitive)?.let { it.isString || it.booleanOrNull != false } ?: true else true
        return WidgetConf(INTERVALS.firstOrNull { it.toDouble() == iv } ?: DEFAULT.intervalMin, if (sh.isFinite()) sh.toInt() else DEFAULT.startHour, if (eh.isFinite()) eh.toInt() else DEFAULT.endHour, sm)
    }

    /** Target CEFR index 0…5: "general" goal → placement test → IELTS target band → B1. */
    fun cefrIndex(settings: JsonElement?): Int {
        val goal = Js.prop(settings, "goal"); val exam = Js.prop(goal, "exam"); val target = Js.prop(goal, "target")
        val isStr = { e: JsonElement?, s: String -> Js.isString(e) && (e as JsonPrimitive).content == s }
        if (isStr(exam, "general") && Js.num(target) >= 1) return minOf(5.0, Js.num(target) - 1).toInt()
        val pl = level(Js.prop(Js.prop(settings, "placement"), "vCefr")); if (pl >= 0) return pl
        val band = parseFloat(Js.or(target, Js.prop(settings, "examTarget")))
        if ((!Js.truthy(exam) || isStr(exam, "ielts")) && band >= 3 && band <= 9) return if (band < 5.5) 2 else if (band < 7) 3 else 4
        return 2
    }

    /** Fisher–Yates from the end with xorshift32 (13, 17, 5): a new order every day, the same one within a day. */
    private fun <T> shuffle(list: List<T>, seed: Long): List<T> {
        val a = ArrayList(list); var x = seed.toInt(); if (x == 0) x = 1
        for (i in a.size - 1 downTo 1) {
            x = x xor (x shl 13); x = x xor (x ushr 17); x = x xor (x shl 5)
            val j = ((x.toLong() and 0xFFFFFFFFL) % (i + 1)).toInt(); val t = a[i]; a[i] = a[j]; a[j] = t
        }
        return a
    }

    private fun num0(e: JsonElement?) = if (Js.truthy(e)) Js.num(e).let { if (it.isNaN()) 0.0 else it } else 0.0

    /**
     * Words for the widget, in priority order: reviewed cards due by the end of the local day → still learning → the learner's new cards → new
     * words at the right level from [pool] (not owned). Duplicates (lowercased, trimmed word) are dropped.
     */
    fun pickWords(cards: List<JsonElement?>?, pool: List<JsonElement?>?, level: Int?, now: Long, n: Int? = null, tz: TimeZone = TimeZone.getDefault()): List<JsonObject> {
        val max = if (n == null || n == 0) N else n; val lv = level ?: 2
        val endCal = Calendar.getInstance(tz).apply { timeInMillis = now; set(Calendar.HOUR_OF_DAY, 23); set(Calendar.MINUTE, 59); set(Calendar.SECOND, 59); set(Calendar.MILLISECOND, 999) }
        val end = endCal.timeInMillis.toDouble()
        val own = (cards ?: emptyList()).mapNotNull { it as? JsonObject }.filter { Js.truthy(it["word"]) && Js.truthy(it["srs"]) }
        val seen = HashSet<String>(); val out = ArrayList<JsonObject>()
        fun add(list: List<JsonObject>): Boolean {
            for (c in list) { val k = str(c["word"]).lowercase().trim(); if (k.isEmpty() || !seen.add(k)) continue; out.add(c); if (out.size >= max) return true }
            return false
        }
        fun srs(c: JsonObject, k: String) = Js.prop(c["srs"], k)
        fun reviewed(c: JsonObject) = Js.num(srs(c, "reps")) > 0 || Js.truthy(srs(c, "last"))
        fun due(c: JsonObject) = Js.num(srs(c, "due"))
        val dueNow = own.filter { reviewed(it) && due(it) <= end }.sortedBy { due(it) }
        val learning = own.filter { reviewed(it) && due(it) > end && (num0(srs(it, "interval")) < 21 || Js.num(srs(it, "lapses")) > 0) }.sortedBy { due(it) }
        val fresh = own.filter { !reviewed(it) }.sortedBy { num0(it["added"]) }
        if (add(dueNow) || add(learning) || add(fresh)) return out
        val owned = own.map { str(it["word"]).lowercase() }.toSet()
        val words = (pool ?: emptyList()).mapNotNull { it as? JsonObject }.filter { Js.truthy(it["word"]) && str(it["word"]).lowercase() !in owned && !TWO_SPACES.containsMatchIn(str(it["word"])) }
        // the LOCAL calendar date as a day number: new words change at the learner's midnight
        val seed = Math.floorDiv(Calendar.getInstance(TimeZone.getTimeZone("UTC")).apply {
            clear(); set(endCal.get(Calendar.YEAR), endCal.get(Calendar.MONTH), endCal.get(Calendar.DAY_OF_MONTH))
        }.timeInMillis, DAY)
        fun at(w: JsonObject) = level(w["level"])
        val tiers = listOf<(JsonObject) -> Boolean>({ at(it) == lv || at(it) == lv + 1 }, { at(it) == lv - 1 || at(it) == lv + 2 }, { true })
        for (f in tiers) if (add(shuffle(words.filter(f), seed))) break
        return out
    }

    /** Strip HTML tags, collapse whitespace, cut to [n] UTF-16 units with an ellipsis. */
    fun clip(s: String?, n: Int): String {
        val t = SPACES.replace(TAG.replace(s ?: "", ""), " ").trim()
        return if (t.length > n) t.substring(0, n - 1).trim() + "…" else t
    }

    /** [meanOf] = meaning in the interface language (web App.meanOf). IPA: US first when accent is en-US, each falling back to the other. */
    fun toItem(c: JsonObject, settings: JsonElement?, meanOf: (JsonObject) -> String?): WidgetItem {
        val us = (Js.prop(settings, "accent") as? JsonPrimitive)?.let { it.isString && it.content == "en-US" } ?: false
        val uk = str(c["ipa"]); val am = str(c["ipaUS"]); val w = str(c["word"])
        return WidgetItem(w, if (us) am.ifEmpty { uk } else uk.ifEmpty { am }, clip(meanOf(c), 80), clip(str(c["ex"]), 120), w.lowercase())
    }

    /** What the widget stores: the day's words + the normalised settings. [cards] = the learner's cards in document order. */
    fun payload(settings: JsonElement?, cards: List<JsonElement?>?, pool: List<JsonElement?>?, meanOf: (JsonObject) -> String?, now: Long, tz: TimeZone = TimeZone.getDefault()): WidgetPayload =
        WidgetPayload(pickWords(cards, pool, cefrIndex(settings), now, null, tz).map { toItem(it, settings, meanOf) }, conf(settings))
}
