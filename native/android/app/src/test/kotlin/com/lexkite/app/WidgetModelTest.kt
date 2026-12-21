package com.lexkite.app

import com.lexkite.app.core.sync.StarterDeck
import com.lexkite.app.core.widget.WidgetModel
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import java.io.File

/** C07 widget logic (pure): stable per-day word, no empty pick, bundled starter pack yields words. */
class WidgetModelTest {
    @Test fun sameDaySameWord_andInRange() {
        for (n in listOf(1, 7, 300)) for (d in listOf("2026-12-21", "2026-12-22", "2027-01-01")) {
            val i = WidgetModel.pickIndex(d, n)
            assertEquals(i, WidgetModel.pickIndex(d, n)); assertTrue(i in 0 until n)
        }
        assertEquals(-1, WidgetModel.pickIndex("2026-12-21", 0))
    }

    @Test fun differentDaysSpread() {
        val picks = (1..28).map { WidgetModel.pickIndex("2026-12-%02d".format(it), 50) }.toSet()
        assertTrue("28 days should hit many words, got ${picks.size}", picks.size >= 15)
    }

    @Test fun stateFromSummary() {
        val words = WidgetModel.words(StarterDeck.parse(File(Fixtures.gen, "content-pack/starter.json").readText()))
        assertTrue(words.size >= 3); assertEquals(words.size, words.map { it.word.lowercase() }.toSet().size)
        val s = WidgetModel.state(Fixtures.today, words, "2026-12-21")
        assertEquals(3, s.streak); assertEquals(60, s.goalPct); assertEquals(8, s.due); assertNotNull(s.word)
        assertNull(WidgetModel.state(Fixtures.today, emptyList(), "2026-12-21").word)
    }
}
