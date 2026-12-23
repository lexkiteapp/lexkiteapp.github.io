package com.lexkite.app.core.exam

import com.lexkite.app.core.sync.Js
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonNull

/** One past mock test on the `#/mock` hub: [bands] in [MockHub.SKILLS] order (null = that skill was not taken), [overall] null = not all four skills. */
class MockRow(val at: Long, val bands: List<Double?>, val overall: Double?)

/** [rows]: the newest ≤ 8 tests; [delta]: newest overall − first overall (null with fewer than two tests). */
class MockHubState(val rows: List<MockRow>, val delta: Double?)

/** `#/mock` hub (web mock.js home): the history list and the change since the first test. [mocks] = the `mocks` store, newest first. */
object MockHub {
    val SKILLS = listOf("listening", "reading", "writing", "speaking")
    const val SHOWN = 8

    private fun numOrNull(e: JsonElement?): Double? = if (e == null || e is JsonNull) null else Js.num(e).takeUnless { it.isNaN() }
    /** JS `x || 0` */
    private fun or0(e: JsonElement?): Double = if (Js.truthy(e)) Js.num(e) else 0.0

    fun state(mocks: List<JsonElement>): MockHubState {
        val rows = mocks.take(SHOWN).map { h ->
            val b = Js.prop(h, "bands")
            MockRow(numOrNull(Js.prop(h, "at"))?.toLong() ?: 0L, SKILLS.map { numOrNull(Js.prop(b, it)) }, numOrNull(Js.prop(h, "overall")))
        }
        val delta = if (mocks.size >= 2) or0(Js.prop(mocks.first(), "overall")) - or0(Js.prop(mocks.last(), "overall")) else null
        return MockHubState(rows, delta)
    }

    /** JS String(number) for a band: 6 → "6", 5.5 → "5.5". */
    fun band(v: Double): String = if (v == Math.floor(v)) v.toLong().toString() else v.toString()
}
