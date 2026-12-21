package com.lexkite.app

import com.lexkite.app.core.exam.MockHub
import kotlinx.serialization.json.Json
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

/** P10 #/mock hub: history rows + change since the first test (web mock.js home). */
class MockHubTest {
    private fun j(s: String) = Json.parseToJsonElement(s)

    @Test fun emptyHistory() { val s = MockHub.state(emptyList()); assertEquals(0, s.rows.size); assertNull(s.delta) }

    @Test fun oneTestHasNoDelta() {
        val s = MockHub.state(listOf(j("""{"at":1772625600000,"overall":6,"bands":{"listening":6.5,"reading":6,"writing":5.5,"speaking":6}}""")))
        assertEquals(1, s.rows.size); assertNull(s.delta)
        assertEquals(1772625600000L, s.rows[0].at); assertEquals(listOf(6.5, 6.0, 5.5, 6.0), s.rows[0].bands); assertEquals(6.0, s.rows[0].overall!!, 0.0)
    }

    @Test fun deltaIsNewestMinusFirstAndPartialTestsCountAsZero() {
        val a = j("""{"at":3,"overall":6.5,"bands":{"listening":7}}"""); val b = j("""{"at":2,"overall":null,"bands":{"reading":5}}"""); val c = j("""{"at":1,"overall":5.5,"bands":{}}""")
        assertEquals(1.0, MockHub.state(listOf(a, b, c)).delta!!, 0.0)
        val s = MockHub.state(listOf(a, b))
        assertEquals(6.5, s.delta!!, 0.0); assertNull(s.rows[1].overall); assertEquals(listOf(null, 5.0, null, null), s.rows[1].bands)
    }

    @Test fun showsNewestEightOnly() {
        val all = (1..10).map { j("""{"at":$it,"overall":5,"bands":{}}""") }
        assertEquals(8, MockHub.state(all).rows.size)
    }

    @Test fun bandText() { assertEquals("6", MockHub.band(6.0)); assertEquals("5.5", MockHub.band(5.5)) }
}
