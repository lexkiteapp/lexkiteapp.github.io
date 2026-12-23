package com.lexkite.app.core.exam

import com.lexkite.app.core.sync.Js
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import java.time.Instant
import java.time.ZoneOffset

/** One TOEIC practice test scored: section scores, total, and the `game` document with the result recorded. */
data class ToeicResult(val ls: Int, val rs: Int, val total: Int, val celebrate: Boolean, val game: JsonObject)

/** One TOEFL mock scored. [rec] is the entry appended to `game.toeflMock`; [weak] is the lowest section. */
data class ToeflResult(
    val pcts: Map<String, Double>, val bands: Map<String, Double>, val total: Double, val scale: Int,
    val weak: String, val rec: JsonObject, val game: JsonObject,
)

/**
 * TOEIC / TOEFL score estimates – port of `scaled` + finish() in web/js/toeic.js and BAND/bandEst/B120/halfUp + resultView() in web/js/toefl.js.
 * Must give exactly vectors/exam-scale.json (ExamScaleVectorsTest), so a practice score is the same on web and app and syncs through the `game` document.
 * Estimates only – not ETS conversion tables.
 */
object ExamScale {
    const val TOEIC_MIN = 5
    const val TOEIC_MAX = 495
    const val TOEIC_STEP = 5
    const val TOEIC_CELEBRATE = 700
    const val TOEIC_KEEP = 20
    const val TOEFL_KEEP = 30

    /** JS Math.round (half towards +∞). */
    private fun round(x: Double): Double = Math.floor(x + 0.5)

    /** Share correct → 5…495 for one TOEIC section (multiples of 5). */
    fun toeicScaled(pct: Double): Int =
        Math.max(TOEIC_MIN.toDouble(), Math.min(TOEIC_MAX.toDouble(), round((5 + 490 * Math.pow(pct, 1.08)) / TOEIC_STEP) * TOEIC_STEP)).toInt()

    fun toeicScaled(right: Int, total: Int): Int = toeicScaled(right.toDouble() / Math.max(1, total))

    /** finish(): best total kept (its `at` refreshed every time), the last [TOEIC_KEEP] tests kept. */
    fun toeicFinish(game: JsonObject?, n: Int, lr: Int, lt: Int, rr: Int, rt: Int, at: Long): ToeicResult {
        val ls = toeicScaled(lr, lt); val rs = toeicScaled(rr, rt); val total = ls + rs
        val gs = Js.spread(game)
        val old = Js.or(Js.prop(gs["toeicBest"], "total"), Js.ZERO)
        gs["toeicBest"] = JsonObject(linkedMapOf("total" to Js.max(JsonPrimitive(total), old), "at" to JsonPrimitive(at)))
        val test = JsonObject(linkedMapOf<String, JsonElement>("n" to JsonPrimitive(n), "ls" to JsonPrimitive(ls), "rs" to JsonPrimitive(rs), "total" to JsonPrimitive(total), "at" to JsonPrimitive(at)))
        gs["toeicTests"] = JsonArray((list(gs["toeicTests"]) + test).takeLast(TOEIC_KEEP))
        return ToeicResult(ls, rs, total, total >= TOEIC_CELEBRATE, JsonObject(gs))
    }

    /** [minimum share, band] – first match from the top. */
    val BAND: List<Pair<Double, Double>> = listOf(0.95 to 6.0, 0.87 to 5.5, 0.78 to 5.0, 0.68 to 4.5, 0.58 to 4.0, 0.48 to 3.5, 0.38 to 3.0, 0.28 to 2.5, 0.18 to 2.0, 0.08 to 1.5, 0.0 to 1.0)

    /** TOEFL band → 0…120 scale. */
    val B120: Map<Double, Int> = mapOf(1.0 to 0, 1.5 to 20, 2.0 to 30, 2.5 to 40, 3.0 to 50, 3.5 to 65, 4.0 to 80, 4.5 to 95, 5.0 to 105, 5.5 to 114, 6.0 to 120)

    val SECTIONS: List<String> = listOf("reading", "listening", "writing", "speaking")

    /** Share correct → TOEFL band 1…6 in half steps. */
    fun bandEst(pct: Double): Double = (BAND.firstOrNull { pct >= it.first } ?: BAND.last()).second

    /** Round to the nearest half band, halves up. */
    fun halfUp(x: Double): Double = round(x * 2) / 2

    /** `game.toeflBest[task]`: best percentage so far. */
    fun toeflBest(prev: Double?, pct: Double): Int = Math.max(prev?.takeUnless { it.isNaN() } ?: 0.0, round(pct * 100)).toInt()

    /**
     * resultView(): section share = mean of its task shares; total = [halfUp] of the mean of the four section bands;
     * the record (UTC date, like the web) is appended to `game.toeflMock`, last [TOEFL_KEEP] kept.
     */
    fun toeflMock(game: JsonObject?, set: Int, tasks: Map<String, List<Double>>, at: Long): ToeflResult {
        val pcts = LinkedHashMap<String, Double>(); val bands = LinkedHashMap<String, Double>()
        for (k in SECTIONS) {
            val ps = tasks[k].orEmpty()
            pcts[k] = ps.fold(0.0) { a, b -> a + b } / ps.size; bands[k] = bandEst(pcts.getValue(k))
        }
        val total = halfUp(SECTIONS.fold(0.0) { a, k -> a + bands.getValue(k) } / SECTIONS.size)
        val scale = B120.getValue(total)
        val rec = JsonObject(linkedMapOf(
            "set" to JsonPrimitive(set), "at" to JsonPrimitive(at),
            "date" to JsonPrimitive(Instant.ofEpochMilli(at).atOffset(ZoneOffset.UTC).toLocalDate().toString()),
            "bands" to JsonObject(bands.mapValues { Js.number(it.value) }), "total" to Js.number(total), "scale" to JsonPrimitive(scale),
        ))
        val gs = Js.spread(game)
        gs["toeflMock"] = JsonArray((list(gs["toeflMock"]) + rec).takeLast(TOEFL_KEEP))
        return ToeflResult(pcts, bands, total, scale, SECTIONS.minByOrNull { pcts.getValue(it) }!!, rec, JsonObject(gs))
    }

    private fun list(e: JsonElement?): List<JsonElement> = (e as? JsonArray) ?: emptyList()
}
