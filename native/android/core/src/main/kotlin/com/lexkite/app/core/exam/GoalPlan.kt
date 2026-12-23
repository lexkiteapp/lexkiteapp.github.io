package com.lexkite.app.core.exam

import com.lexkite.app.core.sync.Js
import com.lexkite.app.core.today.TodayModel
import com.lexkite.app.core.write.Essay
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import java.util.Calendar
import java.util.TimeZone

/** `settings.goal`: exam id, target score (CEFR goals store 1…6 = A1…C2) and the exam day `YYYY-MM-DD`. */
class Goal(val exam: String, val target: Double, val date: String)

/**
 * Goal & exam readiness (#/goal) – port of the pure half of web/js/goal.js (current, weeklyTargets, thisWeek, readiness and its tables) with
 * Core.daysTo and App.goalLabel. Must give exactly vectors/goal.json (GoalVectorsTest), so the estimated score, weekly targets, readiness and weakest
 * skill agree with the web after sync. Only REAL scores count (mock test / placement); without one the screen shows the empty state.
 * Texts are web Vietnamese source keys + vars ([Essay.Line]); the UI renders them through `Tx`.
 */
object GoalPlan {
    /** [step, min, max, default target, most study hours a week] */
    class Scale(val step: Double, val min: Double, val max: Double, val default: Double, val maxHours: Double)
    val SCALE: Map<String, Scale> = mapOf(
        "ielts" to Scale(0.5, 4.0, 9.0, 6.5, 25.0), "ieltsgt" to Scale(0.5, 4.0, 9.0, 6.5, 25.0), "toeic" to Scale(5.0, 300.0, 990.0, 750.0, 15.0),
        "toefl" to Scale(0.5, 2.0, 6.0, 4.5, 20.0), "general" to Scale(1.0, 1.0, 6.0, 4.0, 15.0),
    )
    /** Minutes of one unit of each activity. */
    val UNIT: Map<String, Int> = linkedMapOf("words" to 1, "listens" to 10, "readings" to 20, "writes" to 50, "spoken" to 2, "grammar" to 15)
    private fun split(words: Double, listens: Double, readings: Double, writes: Double, spoken: Double, grammar: Double): Map<String, Double> =
        linkedMapOf("words" to words, "listens" to listens, "readings" to readings, "writes" to writes, "spoken" to spoken, "grammar" to grammar)
    /** Share of the weekly minutes per activity. */
    val SPLIT: Map<String, Map<String, Double>> = mapOf(
        "ielts" to split(.22, .2, .2, .16, .1, .12), "ieltsgt" to split(.22, .2, .2, .16, .1, .12), "toeic" to split(.3, .3, .28, 0.0, 0.0, .12),
        "toefl" to split(.2, .22, .22, .14, .1, .12), "general" to split(.28, .2, .2, .07, .1, .15),
    )
    val NAME: Map<String, String> = mapOf("ielts" to "IELTS", "ieltsgt" to "IELTS GT", "toeic" to "TOEIC", "toefl" to "TOEFL", "general" to "CEFR")
    val CEFR: List<String> = listOf("A1", "A2", "B1", "B2", "C1", "C2")
    val SKILLS: List<String> = listOf("listening", "reading", "writing", "speaking")
    private const val DAY = 86_400_000L

    /** Guided study hours for a score gap (common recommendations: ~150 h per IELTS band, ~200 h per CEFR level). */
    fun hours(exam: String, gap: Double): Double = when (exam) { "toeic" -> gap / 100 * 60; "toefl" -> gap * 120; "general" -> gap * 200; else -> gap * 150 }
    fun pathFor(exam: String): String = when (exam) { "toeic" -> "#/toeic"; "toefl" -> "#/toefl"; else -> "#/path" }
    fun mockHref(exam: String): String = when (exam) { "toeic" -> "#/toeic"; "toefl" -> "#/toefl"; "general" -> "#/placement"; else -> "#/mock" }

    private fun round(x: Double): Double = Math.floor(x + 0.5)
    /** JS String(number) for the scores used here. */
    private fun str(x: Double): String = Js.stringify(Js.number(x))
    fun cefrN(e: JsonElement?): Int = CEFR.indexOf((if (Js.truthy(e)) (e as? JsonPrimitive)?.content ?: "" else "").uppercase().take(2)) + 1
    /** App.goalLabel: the CEFR name for a general goal, else the number. */
    fun label(exam: String, target: Double): String = if (exam == "general") (if (target == Math.floor(target)) CEFR.getOrNull(target.toInt() - 1) else null) ?: "" else str(target)

    private fun cal(ms: Long, tz: TimeZone) = Calendar.getInstance(tz).apply { timeInMillis = ms }
    /** Core.daysTo: whole local days from today to `YYYY-MM-DD` (NaN when the text is not a date). */
    fun daysTo(date: String, now: Long, tz: TimeZone): Double {
        val m = Regex("^(\\d+)-(\\d+)-(\\d+)").find(date) ?: return Double.NaN
        val (y, mo, d) = m.destructured
        val then = Calendar.getInstance(tz).apply { clear(); set(y.toInt(), mo.toInt() - 1, d.toInt()) }.timeInMillis
        val today = cal(now, tz).apply { set(Calendar.HOUR_OF_DAY, 0); set(Calendar.MINUTE, 0); set(Calendar.SECOND, 0); set(Calendar.MILLISECOND, 0) }.timeInMillis
        return round((then - today).toDouble() / DAY)
    }
    fun weeksLeft(g: Goal, now: Long, tz: TimeZone): Double = Math.max(1.0, Math.ceil(daysTo(g.date, now, tz) / 7))

    private fun list(e: JsonElement?): List<JsonElement> = (e as? JsonArray) ?: emptyList()
    private fun parseFloat(e: JsonElement?): Double = Regex("^\\s*[+-]?(\\d+\\.?\\d*|\\.\\d+)([eE][+-]?\\d+)?").find((e as? JsonPrimitive)?.content ?: "")?.value?.trim()?.toDoubleOrNull() ?: Double.NaN

    /** Current score: the latest mock test → the placement test → the default. [mocks] = the `mocks` store, newest first. */
    fun current(exam: String, settings: JsonElement?, game: JsonElement?, mocks: List<JsonElement>): Double {
        when (exam) {
            "toeic" -> return list(Js.prop(game, "toeicTests")).lastOrNull()?.let { Js.num(Js.prop(it, "total")) } ?: 450.0
            "toefl" -> return 3.5
            "general" -> { val pl = Js.prop(settings, "placement"); val a = cefrN(Js.prop(pl, "vCefr")); val b = cefrN(Js.prop(pl, "gCefr")); return if (a != 0 && b != 0) round((a + b) / 2.0) else if (a != 0) a.toDouble() else if (b != 0) b.toDouble() else 2.0 }
        }
        val overall = Js.prop(mocks.firstOrNull(), "overall")
        if (Js.truthy(overall)) return Js.num(overall)
        val band = Js.prop(Js.prop(settings, "placement"), "band")
        return if (Js.truthy(band)) parseFloat(band).takeUnless { it.isNaN() || it == 0.0 } ?: 5.0 else 5.0
    }

    /** [hrs] study hours a week (one decimal), [t] units per activity a week. */
    class Weekly(val hrs: Double, val gap: Double, val t: Map<String, Int>)

    /** Hours needed = hours(gap) / weeks left, clamped to 3…the exam's weekly cap; split by [SPLIT] and converted to units by [UNIT]. */
    fun weeklyTargets(g: Goal, cur: Double, weeksLeft: Double): Weekly {
        val gap = Math.max(if (g.exam == "toeic") 50.0 else 0.5, g.target - cur)
        val hrs = Math.min(SCALE.getValue(g.exam).maxHours, Math.max(3.0, hours(g.exam, gap) / weeksLeft))
        val out = LinkedHashMap<String, Int>()
        for ((k, share) in SPLIT.getValue(g.exam)) if (share != 0.0) out[k] = Math.max(1.0, round(hrs * 60 * share / UNIT.getValue(k))).toInt()
        return Weekly(round(hrs * 10) / 10, gap, out)
    }

    /** [out]: activity → units done Monday…today; [dow]: 0 = Monday. */
    class Week(val out: Map<String, Double>, val dow: Int)

    fun thisWeek(days: JsonElement?, now: Long, tz: TimeZone): Week {
        val d = cal(now, tz); val dow = (d.get(Calendar.DAY_OF_WEEK) - Calendar.SUNDAY + 6) % 7
        val out = linkedMapOf("words" to 0.0, "listens" to 0.0, "readings" to 0.0, "writes" to 0.0, "spoken" to 0.0, "grammar" to 0.0)
        fun n(x: JsonElement?, k: String): Double = Js.prop(x, k).let { if (Js.truthy(it)) Js.num(it) else 0.0 }
        for (i in 0..dow) {
            val x = Js.prop(days, TodayModel.dayKey(d.timeInMillis, tz))
            out["words"] = out.getValue("words") + n(x, "newWords")
            for (k in listOf("listens", "readings", "writes", "spoken", "grammar")) out[k] = out.getValue(k) + n(x, k)
            d.add(Calendar.DAY_OF_MONTH, -1)
        }
        return Week(out, dow)
    }

    object K {
        const val TARGET = "Mục tiêu"
        const val PCT = "{p}% sẵn sàng"
        const val DAYS = "Còn {n} ngày đến kỳ thi"
        const val HOURS = "~{h} giờ luyện còn lại"
        const val CTA_PLACEMENT = "Làm bài kiểm tra trình độ"
        const val CTA_MOCK = "Thi thử ngay"
        const val BAND = "Band {b}"
        const val WEAK = "Cần luyện thêm"
        const val ON_TRACK = "Đạt nhịp mục tiêu"
        const val DRILL = "Luyện {s} có trọng tâm"
        const val MOCK_NOW = "Thi thử ngay tuần này để đo điểm"
        val SKILL: Map<String, String> = mapOf("listening" to "Nghe hiểu", "reading" to "Đọc hiểu", "writing" to "Viết", "speaking" to "Nói")
    }

    /** One skill of the diagnosis. [score]: the score as text; [band]: [K.BAND] with it (null for TOEIC, which shows the plain score); [bars]: the last ≤ 5 results, oldest first, in percent of [top]. */
    class Skill(val k: String, val v: Double, val top: Int, val score: String, val band: Essay.Line?, val weak: Boolean, val status: Essay.Line, val href: String, val bars: List<Int>) { val name: String get() = K.SKILL.getValue(k) }

    class Readiness(
        val real: Boolean, val pct: Int, val cur: Double, val min: Double, val max: Double, val target: Double, val toeic: Boolean,
        /** the lowest skill, "" when there is none */
        val weakK: String,
        /** exam name + [K.TARGET] + target label, joined with " · " and a space by the UI */
        val examName: String, val curLabel: String, val targetLabel: String, val ofLabel: String,
        val pctLine: Essay.Line, val days: Essay.Line?, val hours: Essay.Line, val emptyHref: String, val emptyCta: Essay.Line,
        val skills: List<Skill>, val drillSkill: Skill?, val mockTitle: Essay.Line, val mockHref: String,
    )

    /** [hrs] = [Weekly.hrs]; [mocks] = the `mocks` store, newest first. */
    fun readiness(g: Goal, cur: Double, weeksLeft: Double, hrs: Double, settings: JsonElement?, game: JsonElement?, mocks: List<JsonElement>, now: Long, tz: TimeZone): Readiness {
        val ex = g.exam; val sc = SCALE.getValue(ex); val toeic = ex == "toeic"
        var real = false; var bands: JsonElement? = null; var hist: List<JsonElement?> = emptyList()
        val placement = Js.prop(settings, "placement")
        if (ex == "ielts" || ex == "ieltsgt") {
            hist = mocks; val m = mocks.firstOrNull()
            if (Js.truthy(Js.prop(m, "overall"))) { real = true; bands = Js.or(Js.prop(m, "bands"), null) } else real = Js.truthy(Js.prop(placement, "band"))
        } else if (toeic) {
            val tests = list(Js.prop(game, "toeicTests"))
            fun lr(x: JsonElement): JsonObject = JsonObject(listOfNotNull(Js.prop(x, "ls")?.let { "listening" to it }, Js.prop(x, "rs")?.let { "reading" to it }).toMap())
            tests.lastOrNull()?.let { x -> real = true; bands = lr(x); hist = tests.reversed().map { y -> JsonObject(mapOf("bands" to lr(y))) } }
        } else if (ex == "general") real = Js.truthy(placement)
        val pct = if (real) Math.max(4.0, Math.min(100.0, round((cur - sc.min) / Math.max(.1, g.target - sc.min) * 100))).toInt() else 0
        val days = Math.max(0.0, daysTo(g.date, now, tz))
        fun has(k: String) = Js.prop(bands, k).let { it != null && it !is JsonNull }
        val sk = if (bands != null) SKILLS.filter { has(it) } else emptyList()
        val skills = sk.map { k ->
            val v = Js.num(Js.prop(bands, k)); val weak = if (toeic) v < g.target / 2 - 25 else v < g.target - .25; val top = if (toeic) 495 else 9
            val bars = hist.take(5).map { m -> Js.prop(Js.prop(m, "bands"), k).let { if (Js.truthy(it)) Js.num(it) else 0.0 } }.reversed().map { b -> Math.max(12.0, round(b / top * 100)).toInt() }
            Skill(k, v, top, str(v), if (toeic) null else Essay.Line(K.BAND, mapOf("b" to str(v))), weak, Essay.Line(if (weak) K.WEAK else K.ON_TRACK), "#/skill/$k", bars)
        }
        val weakest = skills.minByOrNull { it.v }
        val daysLine = if (days != 0.0 && !days.isNaN()) Essay.Line(K.DAYS, mapOf("n" to str(days))) else null
        return Readiness(
            real, pct, cur, sc.min, sc.max, g.target, toeic, weakest?.k ?: "", NAME[ex] ?: "", if (real) label(ex, cur) else "", label(ex, g.target), if (ex == "general") "" else label(ex, sc.max),
            Essay.Line(K.PCT, mapOf("p" to "$pct")), daysLine, Essay.Line(K.HOURS, mapOf("h" to str(round(hrs * weeksLeft)))), mockHref(ex), Essay.Line(if (ex == "general") K.CTA_PLACEMENT else K.CTA_MOCK),
            skills, weakest, Essay.Line(K.MOCK_NOW), mockHref(ex),
        )
    }
}
