package com.lexkite.app.core.exam

import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.doubleOrNull
import kotlinx.serialization.json.put

/** Where the end stamps live (web: localStorage). Values are the same JSON text as the web, so a stamp is portable. */
interface ClockStore {
    fun get(key: String): String?
    fun set(key: String, value: String)
    fun remove(key: String)
}

/** In-memory store – the web's fallback when storage is unavailable; also what tests use. */
class MemoryClockStore(val map: MutableMap<String, String> = LinkedHashMap()) : ClockStore {
    override fun get(key: String): String? = map[key]
    override fun set(key: String, value: String) { map[key] = value }
    override fun remove(key: String) { map.remove(key) }
}

/** Which reminder a repaint just raised (the screen maps it to its localized text). */
enum class ClockMark(val bit: Int) { FIVE(1), ONE(2) }

/**
 * Exam-room clock – port of web/js/exam-clock.js (STD, fmt, core, saved, mount without the DOM). Must give exactly vectors/exam-clock.json (ExamClockVectorsTest).
 * The clock stores the END stamp, so it never drifts while the app is in the background; the 5′/1′ reminders fire once per attempt;
 * time that ran out is submitted on return, unless the stamp ended more than [STALE_MS] ago (then a new attempt starts).
 */
object ExamClock {
    const val PREFIX = "lk.xclk."
    const val STALE_MS = 12 * 3_600_000L
    const val WARN5 = 300
    const val WARN1 = 60
    const val MIN_SECS5 = 600
    const val MIN_SECS1 = 180

    /** Standard durations in minutes per exam and section (`items` = question count; same table as the web). */
    val STD: Map<String, Map<String, Int>> = mapOf(
        "ielts" to mapOf("listening" to 30, "reading" to 60, "writing" to 60, "review" to 2, "prep" to 30),
        "toeic" to mapOf("listening" to 45, "reading" to 75, "items" to 100, "prep" to 5),
        "toefl" to mapOf("reading" to 30, "listening" to 29, "writing" to 23, "speaking" to 8, "prep" to 5),
    )

    /** `mm:ss`, or `h:mm:ss` from one hour; seconds are rounded up, never negative. */
    fun fmt(sec: Double): String {
        val t = Math.max(0.0, Math.ceil(sec)).toLong()
        val h = t / 3600; val m = t % 3600 / 60; val s = t % 60
        fun p(n: Long) = n.toString().padStart(2, '0')
        return if (h > 0) "$h:${p(m)}:${p(s)}" else "${p(m)}:${p(s)}"
    }
    fun fmt(sec: Int): String = fmt(sec.toDouble())

    /** Seconds left of a stored stamp (for a "Continue (12:30 left)" button); null when nothing is stored. */
    fun saved(key: String, store: ClockStore, now: () -> Long = System::currentTimeMillis): Int? {
        val c = ExamClockCore(key, store, now)
        return if (c.started) c.left() else null
    }

    fun clear(key: String, store: ClockStore) = ExamClockCore(key, store).clear()
}

/** State of one clock: `{ v: 1, secs, end (epoch ms), paused (ms left or null), warned (bit 1 = 5′ told, bit 2 = 1′ told) }` under [ExamClock.PREFIX] + key. */
class ExamClockCore(key: String, private val store: ClockStore, private val now: () -> Long = System::currentTimeMillis) {
    private class S(val secs: Int, var end: Long, var paused: Long?, var warned: Int)
    private val k = ExamClock.PREFIX + key
    private var s: S? = read()

    private fun read(): S? = try {
        val x = store.get(k)?.let { Json.parseToJsonElement(it) } as? JsonObject
        fun n(f: String): Double? = (x?.get(f) as? JsonPrimitive)?.takeUnless { it is JsonNull || it.isString }?.doubleOrNull
        val secs = n("secs")
        if (x != null && n("v") == 1.0 && secs != null && secs > 0) S(secs.toInt(), (n("end") ?: 0.0).toLong(), n("paused")?.toLong(), (n("warned") ?: 0.0).toInt()) else null
    } catch (e: Exception) { null }

    private fun write() {
        val x = s ?: return
        try { store.set(k, buildJsonObject { put("v", 1); put("secs", x.secs); put("end", x.end); put("paused", x.paused); put("warned", x.warned) }.toString()) } catch (e: Exception) { /* storage full: keep running in memory */ }
    }

    /** [fresh] restarts; otherwise a stored stamp of the same duration is continued unless it ended more than 12 h ago. [leftSecs]: time left from a pre-ExamClock save. */
    fun start(secs: Int, fresh: Boolean = false, leftSecs: Int? = null): ExamClockCore {
        val x = s
        if (fresh || x == null || x.secs != secs || (x.paused == null && now() - x.end > ExamClock.STALE_MS)) {
            s = S(secs, now() + Math.min(secs, if (leftSecs != null && leftSecs > 0) leftSecs else secs) * 1000L, null, 0); write()
        }
        return this
    }

    fun leftMs(): Long { val x = s ?: return 0; return Math.max(0L, x.paused ?: (x.end - now())) }
    fun left(): Int = Math.ceil(leftMs() / 1000.0).toInt()
    val started: Boolean get() = s != null
    val paused: Boolean get() = s?.paused != null
    val secs: Int get() = s?.secs ?: 0

    fun pause() { val x = s ?: return; if (x.paused == null) { x.paused = leftMs(); write() } }
    fun resume() { val x = s ?: return; val p = x.paused ?: return; x.end = now() + p; x.paused = null; write() }
    fun warned(bits: Int): Boolean = ((s?.warned ?: 0) and bits) != 0
    fun warn(bits: Int) { val x = s ?: return; x.warned = x.warned or bits; write() }
    fun clear() { s = null; try { store.remove(k) } catch (e: Exception) { /* ignore */ } }
}

/**
 * One mounted clock (web: ExamClock.mount) without any UI: the screen calls [tick] when the delay it returned has passed (and whenever the app returns to
 * the foreground), then shows [text] / [warn]. The outcome only depends on the wall clock, never on how often [tick] ran.
 */
class ExamClockRun(
    key: String, private val secs: Int, fresh: Boolean = false, left: Int? = null,
    store: ClockStore, now: () -> Long = System::currentTimeMillis,
    private val onEnd: () -> Unit = {}, private val onPause: (Boolean) -> Unit = {}, private val onMark: (ClockMark) -> Unit = {},
) {
    private val c = ExamClockCore(key, store, now).start(secs, fresh, left)
    private var alive = true
    var ended = false; private set
    /** Label of the last repaint. */
    var text = ""; private set
    /** 5 = amber (60 < left ≤ 300), 1 = red (left ≤ 60), 0 otherwise. */
    var warn = 0; private set
    /** Delay in ms until the next repaint is due; null when none is scheduled (paused, ended, stopped). */
    var next: Long? = null; private set
    val paused: Boolean get() = c.paused
    fun left(): Int = c.left()

    init { tick() }

    private fun paint() {
        if (!alive) return
        val l = c.left()
        text = ExamClock.fmt(l); warn = if (l <= ExamClock.WARN1) 1 else if (l <= ExamClock.WARN5) 5 else 0
        if (!c.paused && l > 0) {
            if (l <= ExamClock.WARN5 && l > ExamClock.WARN1 && secs > ExamClock.MIN_SECS5 && !c.warned(ClockMark.FIVE.bit)) { c.warn(ClockMark.FIVE.bit); onMark(ClockMark.FIVE) }
            else if (l <= ExamClock.WARN1 && secs > ExamClock.MIN_SECS1 && !c.warned(ClockMark.ONE.bit)) { c.warn(ClockMark.ONE.bit or ClockMark.FIVE.bit); onMark(ClockMark.ONE) }
        }
        if (l <= 0 && !c.paused && !ended) { ended = true; next = null; c.clear(); onEnd() }
    }

    /** Repaint now and schedule the next repaint exactly on the next second change. */
    fun tick(): Long? {
        next = null
        if (!alive || ended) return null
        paint()
        if (!alive || ended || c.paused) return null
        next = (c.leftMs() % 1000).let { if (it == 0L) 1000L else it } + 15
        return next
    }

    fun pause() { c.pause(); next = null; paint(); onPause(true) }
    fun resume() { c.resume(); tick(); onPause(false) }
    /** Stop repainting; the stamp stays so a restart continues. */
    fun stop() { alive = false; next = null }
    /** Submitted: remove the stamp. */
    fun done() { stop(); c.clear() }
    /** Shorten to [capSecs] at once (e.g. the listening audio ended → review time); no reminders afterwards. */
    fun cap(capSecs: Int) { if (c.left() > capSecs) { c.start(capSecs, true); c.warn(ClockMark.FIVE.bit or ClockMark.ONE.bit); tick() } }
}
