package com.lexkite.app.core.ads

import java.time.Instant
import java.time.ZoneId
import java.time.ZoneOffset
import java.time.format.DateTimeFormatter
import java.util.Locale
import kotlin.math.ceil
import kotlin.math.floor
import kotlin.math.max
import kotlin.math.min

/**
 * C13 – ad placement rules (frequency caps, no-ad zones, rewarded gating). Kotlin port of web/js/ads/policy.js (pure: no network, no SDK, no ad-unit IDs); same as iOS LKCore/AdsPolicy.swift.
 * Conformance: vectors/ads.json (AdsVectorsTest), generated from the real web code by scripts/native/gen-ads.mjs. AdMob/UMP wiring is a later slice.
 */
object AdsPolicy {
    const val CALM_MIN = 30.0
    const val FAIL_PCT = 50.0
    const val REW_GAP_MIN = 3.0
    private const val HOLDOUT = 0.1
    val BREAK = listOf("home", "vocab", "skills", "tests", "me")
    val WEB_REW = listOf("streak", "retry", "xp2")
    val NATIVE = listOf("android", "ios")
    val REWARDS = setOf("streak", "ai", "chat", "retry", "xp2", "cosmetic")
    val PER_DAY = mapOf("streak" to 1.0, "ai" to 3.0, "chat" to 3.0, "retry" to 3.0, "xp2" to 2.0, "cosmetic" to 1.0)
    private val SLOTS = setOf("home", "blog", "blog_mid", "dict", "done")
    private val BOUNDS = mapOf("everySessions" to (3.0 to 20.0), "gapMin" to (10.0 to 240.0), "firstDayH" to (24.0 to 336.0), "newbie" to (5.0 to 50.0), "dayMax" to (1.0 to 4.0))

    data class Caps(val everySessions: Double, val gapMin: Double, val firstDayH: Double, val newbie: Double, val dayMax: Double)
    val DEFAULT_CAPS = Caps(3.0, 10.0, 24.0, 5.0, 4.0)
    data class Flags(val web: Boolean = false, val android: Boolean = false, val ios: Boolean = false, val inter: Boolean = false, val rew: Boolean = false, val guardRatio: Double = 1.0, val caps: Caps = DEFAULT_CAPS)
    data class Ctx(
        val plat: String = "", val route: String = "", val path: String = "", val proto: String = "", val vid: String = "",
        val edu: Boolean = false, val u13: Boolean = false, val sandbox: Boolean = false, val bot: Boolean = false, val pro: Boolean = false, val mic: Boolean = false, val call: Boolean = false,
        val answering: Boolean = false, val onboard: Boolean = false, val pay: Boolean = false, val brk: Boolean = false, val done: Boolean = false, val modal: Boolean = false, val rwUnit: Boolean = false,
        val ageH: Double? = null, val pct: Double? = null,
    )
    data class State(
        val firstAt: Double? = null, val lastAt: Double? = null, val rewAt: Double? = null, val lastPct: Double? = null, val sessions: Double? = null, val total: Double? = null,
        val pending: Boolean = false, val idDay: String? = null, val idN: Double? = null,
    )
    data class Zone(val k: String, val hard: Boolean)

    private val ZONES: List<Triple<String, Boolean, Regex>> = listOf(
        Triple("exam", true, Regex("""^(mock|placement|toeic-test|toeic-r|toeic-sw|toefl|toefl-p|listen-test|cbt|ielts-test|exam-.+|test-.+)$""")),
        Triple("onboarding", true, Regex("""^(welcome|onb|onboard|setup|start|signup)$""")),
        Triple("pay", true, Regex("""^(pay|checkout|billing|upgrade|pro|plans?|subscribe|donate)$""")),
        Triple("admin", true, Regex("""^admin""")),
        Triple("classroom", true, Regex("""^(class|classes|teacher|school|schools|ta)(-.*)?$""")),
        Triple("call", false, Regex("""^(call|calls|roleplay|handsfree)$""")),
        Triple("speak", false, Regex("""^(speak|speaking|say|pron|confidence|reflex|dictation|shadow)$""")),
        Triple("lesson", false, Regex("""^(lesson|learn|practice|review|study|quiz|path|day|quick|train|listen|listening|read|reading|write|task1|letters|grammar|verb|phrases|paraphrase|cards|deck|course|topic|rtype|fix|model|models|ideas|dict)$""")),
    )
    private val BLOG_PATH = Regex("""^/(?:[a-z]{2}/)?blog/[^/]+/$""")
    private val DICT_PATH = Regex("""^/[a-z]{2}/(?:tu-dien|dictionary|diccionario|dicionario|dictionnaire|woerterbuch|kamus|sozluk|slovar|jisho|sajeon|cidian|photchananukrom|shabdkosh|qamus)/[a-z0-9]+(?:-[a-z0-9]+)*/$""")
    private val EXT_PROTO = Regex("""^chrome-extension:|^moz-extension:""")
    private val ADMIN_PATH = Regex("""^/admin""")
    private val APP_PATH = Regex("""^/app/""")
    private val CLASS_ROUTE = Regex("""^class""")

    private fun jsRound(x: Double) = floor(x + 0.5)

    /** FNV-1a over UTF-16 units → [0,1). */
    fun hash(s: String): Double {
        var h = 2166136261L
        for (ch in s) { h = h xor ch.code.toLong(); h = (h * 16777619L) and 0xFFFFFFFFL }
        return h.toDouble() / 4294967296.0
    }
    /** "h" = holdout (10 % of devices never see ads, for retention measurement), else "a". */
    fun cohort(vid: String): String = if (vid.isNotEmpty() && hash("ads|$vid") < HOLDOUT) "h" else "a"

    private fun clamp(v: String?, k: String, d: Double): Double {
        if (v == null || v.isEmpty()) return d
        val n = v.toDoubleOrNull() ?: return d
        if (!n.isFinite()) return d
        val (lo, hi) = BOUNDS.getValue(k)
        return min(hi, max(lo, jsRound(n)))
    }
    /** Effective flags: remote config strings AND the in-code switch (`enabled`). Everything defaults OFF; caps never go denser than the defaults. */
    fun flags(remote: Map<String, String>, enabled: Boolean): Flags {
        fun on(k: String) = remote[k] == "1"
        val kill = on("ads_kill") || !enabled
        val g = remote["ads_guard"]
        val guard = if (g != null && g.isNotEmpty()) { val n = g.toDoubleOrNull() ?: 0.0; max(0.0, min(1.0, if (n.isNaN()) 0.0 else n)) } else 1.0
        val caps = Caps(
            clamp(remote["ads_cap_sessions"], "everySessions", DEFAULT_CAPS.everySessions), clamp(remote["ads_cap_gap"], "gapMin", DEFAULT_CAPS.gapMin), clamp(remote["ads_cap_firstday"], "firstDayH", DEFAULT_CAPS.firstDayH),
            clamp(remote["ads_cap_newbie"], "newbie", DEFAULT_CAPS.newbie), clamp(remote["ads_cap_daymax"], "dayMax", DEFAULT_CAPS.dayMax),
        )
        return Flags(!kill && on("ads_web"), !kill && on("ads_android"), !kill && on("ads_ios"), !kill && (remote["ads_inter"] ?: "1") != "0", !kill && (remote["ads_rew"] ?: "1") != "0", guard, caps)
    }
    private fun platOn(f: Flags, plat: String) = when (plat) { "web", "pwa" -> f.web; "android" -> f.android; "ios" -> f.ios; else -> false }

    /** No-ad zone of a context (null = allowed). `hard` = never any ad, not even a chosen rewarded video. */
    fun zone(c: Ctx): Zone? {
        if (c.pro) return Zone("pro", true)
        if (c.mic) return Zone("mic", true)
        if (c.call) return Zone("call", true)
        if (c.answering) return Zone("answering", true)
        if (c.onboard) return Zone("onboarding", true)
        if (c.pay) return Zone("pay", true)
        for ((k, hard, re) in ZONES) if (re.containsMatchIn(c.route)) return Zone(k, hard)
        return null
    }
    /** Reason an ad is blocked ("" = allowed). fmt: "rew" (rewarded video) | slot name | null. */
    fun blocked(c: Ctx, fmt: String?): String {
        if (c.plat == "ext" || EXT_PROTO.containsMatchIn(c.proto)) return "ext"
        if (ADMIN_PATH.containsMatchIn(c.path) || c.route == "admin") return "admin"
        if (c.edu || CLASS_ROUTE.containsMatchIn(c.route)) return "classroom"
        if (c.u13) return "u13"
        if (c.sandbox) return "sandbox"
        if (c.bot) return "bot"
        if (cohort(c.vid) == "h") return "holdout"
        val z = zone(c)
        if (z != null && (z.hard || !((fmt == "rew" || fmt == "done") && (c.brk || (fmt == "done" && c.done))))) return z.k
        return ""
    }
    /** Banner/native slot at `place` (home, blog, blog_mid, dict, done). */
    fun slot(c: Ctx, f: Flags, place: String): Boolean {
        if (place !in SLOTS || blocked(c, place).isNotEmpty() || !platOn(f, c.plat)) return false
        val isNative = c.plat in NATIVE
        if (place == "done") return !isNative && c.done && (c.ageH ?: 0.0) >= 24 && (c.pct ?: 100.0) >= FAIL_PCT
        if (place == "blog_mid" || place == "dict") return !isNative && !APP_PATH.containsMatchIn(c.path) && (if (place == "dict") DICT_PATH else BLOG_PATH).containsMatchIn(c.path)
        return if (place == "blog") c.route == "blog" else c.route == "home"
    }
    private val DATE_FMT: DateTimeFormatter = DateTimeFormatter.ofPattern("EEE MMM dd yyyy", Locale.ENGLISH)
    /** "EEE MMM dd yyyy" – the key the web stores in `id.d` (JS `toDateString()`). */
    fun dateString(ms: Double, zone: ZoneId = ZoneOffset.UTC): String = DATE_FMT.format(Instant.ofEpochMilli(ms.toLong()).atZone(zone))

    /** Full-screen ad after a finished session (native only): ≤ dayMax/day, none in the first N sessions or the first day, spaced by sessions and minutes, calm 30 min after a rewarded video, none after a poor session. */
    fun interstitial(c: Ctx, f: Flags, st: State, now: Double, zone: ZoneId = ZoneOffset.UTC): Boolean {
        if (c.plat !in NATIVE || blocked(c, null).isNotEmpty() || !platOn(f, c.plat) || !f.inter) return false
        if (!(f.guardRatio > 0.25)) return false
        if (!st.pending || c.route !in BREAK || c.modal) return false
        val k = f.caps
        st.total?.let { if (it < k.newbie) return false }
        if (st.idDay != null && st.idDay == dateString(now, zone) && (st.idN ?: 0.0) >= k.dayMax) return false
        val first = st.firstAt
        if (first == null || first == 0.0 || now - first < k.firstDayH * 3600e3) return false
        if (dateString(now, zone) == dateString(first, zone)) return false
        if ((st.sessions ?: 0.0) < ceil(k.everySessions / f.guardRatio)) return false
        st.lastAt?.let { if (it != 0.0 && now - it < (k.gapMin / f.guardRatio) * 60e3) return false }
        st.rewAt?.let { if (it != 0.0 && now - it < CALM_MIN * 60e3) return false }
        st.lastPct?.let { if (it < FAIL_PCT) return false }
        return true
    }
    /** Rewarded video – only when the user chose it (`reason` in REWARDS); web only for reasons that need no server-side verification, and only with a GPT slot. */
    fun rewarded(c: Ctx, f: Flags, reason: String): Boolean {
        val web = (c.plat == "web" || c.plat == "pwa") && c.rwUnit && reason in WEB_REW
        return reason in REWARDS && (c.plat in NATIVE || web) && blocked(c, "rew").isEmpty() && platOn(f, c.plat) && f.rew
    }
    /** ≥ 3 min since the last rewarded video (any reason). */
    fun rewReady(rewAt: Double?, now: Double): Boolean = !(rewAt != null && rewAt != 0.0 && now - rewAt < REW_GAP_MIN * 60e3)
    /** Rewarded views left today for `reason`; `rwDay`/`rwN` = the stored day and per-reason counts. */
    fun rewLeft(rwDay: String?, rwN: Map<String, Double>, reason: String, day: String): Double = (PER_DAY[reason] ?: 0.0) - (if (rwDay == day) rwN[reason] ?: 0.0 else 0.0)
    /** Non-personalised ads: Do Not Track / Global Privacy Control / no consent. */
    fun npa(dnt: String?, gpc: Boolean?, consent: Boolean?): Boolean = dnt == "1" || dnt == "yes" || gpc == true || consent == false
}
