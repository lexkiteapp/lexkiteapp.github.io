package com.lexkite.app.core.share

/**
 * C15 – share-card kind + measurable invite link. Kotlin port of `ShareCard.kindOf` / `ShareCard.link` (web/js/share-card.js); same as iOS LKCore/ShareLink.swift.
 * Same UTM/referral rules as web, so the funnel (docs/specs/funnel.md) is identical across web, iOS and Android. Conformance: vectors/share.json (ShareVectorsTest).
 */
object ShareLink {
    const val ORIGIN = "https://lexkite.com"
    const val QR_MAX_BYTES = 62
    private val CODE = Regex("^[A-Za-z0-9_.~-]{1,40}$")

    /** Which card to show: streak ≥ 3 → streak · accuracy ≥ 80 recorded → result · daily goal reached → goal · else day. */
    fun kind(streak: Int, acc: Double?, today: Int, goal: Int): String =
        if (streak >= 3) "streak" else if ((acc ?: 0.0) != 0.0) "result" else if (today >= goal) "goal" else "day"

    /** Landing page /go/<lang>/ + UTM. medium "qr" → source qr (short, no code); otherwise source share + medium + optional valid referral code. */
    fun link(lang: String, kind: String, medium: String, code: String?): String {
        val base = "$ORIGIN/go/$lang/?utm_source="
        if (medium == "qr") return base + "qr&utm_campaign=$kind"
        val ok = code != null && CODE.matches(code)
        return base + "share&utm_medium=$medium&utm_campaign=$kind" + (if (ok) "&c=$code" else "")
    }
}
