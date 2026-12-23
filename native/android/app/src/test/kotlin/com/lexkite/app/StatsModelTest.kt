package com.lexkite.app

import com.lexkite.app.core.stats.StatsModel
import com.lexkite.app.core.sync.SyncDoc
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonObject
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import java.util.TimeZone

/** P11 #/stats numbers, derived from the web formulas (stats-page.js, Game.levelOf, SRS.level5/mastery). Fixed clock: Wed 2026-03-04 12:00 UTC. */
class StatsModelTest {
    private val tz = TimeZone.getTimeZone("UTC")
    private val now = 1772625600000L
    private fun j(s: String) = Json.parseToJsonElement(s)
    private fun card(srs: String) = j("""{"word":"w","srs":$srs}""") as JsonObject

    @Test fun levelOf() {
        assertEquals(Triple(1, 0, 100), StatsModel.levelOf(0).let { Triple(it.level, it.into, it.need) })
        assertEquals(Triple(1, 99, 100), StatsModel.levelOf(99).let { Triple(it.level, it.into, it.need) })
        assertEquals(Triple(2, 0, 150), StatsModel.levelOf(100).let { Triple(it.level, it.into, it.need) })
        assertEquals(Triple(3, 5, 200), StatsModel.levelOf(255).let { Triple(it.level, it.into, it.need) })
    }

    @Test fun heatClasses() { assertEquals(listOf(0, 1, 1, 2, 2, 3, 3, 4), listOf(0, 1, 9, 10, 29, 30, 59, 60).map(StatsModel::heatLevel)) }

    @Test fun emptyDocIsAllZero() {
        val s = StatsModel.compute(SyncDoc(), now, tz)
        assertEquals(1, s.level.level); assertEquals(0, s.streak); assertEquals(0, s.cards)
        // 26 weeks back from Wed 2026-03-04 is Thu 2025-09-04, aligned to Monday 2025-09-01 → 185 cells (30+31+30+31+31+28+4)
        assertEquals(185, s.heat.size); assertEquals("2025-09-01", s.heat.first().key); assertEquals("2026-03-04", s.heat.last().key)
        assertEquals(14, s.past.size); assertEquals("2026-03-04", s.past.last().key); assertEquals("2026-02-19", s.past.first().key)
        assertTrue(s.forecast.all { it.n == 0 }); assertEquals(List(6) { 0 }, s.levels); assertEquals(List(4) { 0 }, s.mastery)
    }

    @Test fun activityCardsAndFreeze() {
        val doc = SyncDoc(
            cards = mapOf(
                "a" to card("""{"reps":0,"last":0,"interval":0,"due":0}"""),                                // new
                "b" to card("""{"reps":1,"last":1,"interval":2,"due":${now + 3_600_000}}"""),               // learning, level 2, due later today
                "c" to card("""{"reps":5,"last":1,"interval":25,"due":${now + 3 * 86_400_000L}}"""),      // mastered (>=21 d), level 4, due in 3 days
                "d" to card("""{"reps":3,"last":1,"interval":5,"due":${now - 86_400_000L}}"""),            // overdue: counts today, familiar, level 3
            ),
            stats = j("""{"days":{"2026-03-04":12,"2026-03-03":70,"2026-03-02":1}}"""),
            game = j("""{"xp":255,"days":{"2026-03-04":{"xp":100}},"frozen":{"2026-03-01":1},"total":{"reviews":400,"quizzes":7,"spoken":3}}"""),
        )
        val s = StatsModel.compute(doc, now, tz)
        val h = s.heat.associateBy { it.key }
        assertEquals(2, h.getValue("2026-03-04").lv) // 12 reviews + round(100/10) = 22
        assertEquals(4, h.getValue("2026-03-03").lv); assertEquals(1, h.getValue("2026-03-02").lv)
        assertTrue(h.getValue("2026-03-01").frozen); assertEquals(0, h.getValue("2026-02-28").lv)
        assertEquals(4, s.streak) // Mar 4 · 3 · 2 · 1 (frozen); Feb 28 is empty
        assertEquals(3, s.level.level); assertEquals(5, s.level.into); assertEquals(200, s.level.need)
        assertEquals(Triple(400L, 7L, 3L), Triple(s.reviews, s.quizzes, s.spoken))
        assertEquals(listOf(1, 1, 1, 1), s.mastery); assertEquals(listOf(1, 0, 1, 1, 1, 0), s.levels); assertEquals(4, s.cards)
        assertEquals(2, s.forecast[0].n); assertEquals(1, s.forecast[3].n); assertEquals(3, s.forecast.sumOf { it.n })
        assertEquals(12, s.past.last().n); assertEquals(70, s.past[12].n)
    }
}
