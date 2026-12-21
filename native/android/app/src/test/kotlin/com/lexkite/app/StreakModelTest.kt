package com.lexkite.app

import com.lexkite.app.core.game.DayState
import com.lexkite.app.core.game.StreakModel
import com.lexkite.app.core.game.StreakSay
import com.lexkite.app.core.sync.SyncDoc
import kotlinx.serialization.json.Json
import org.junit.Assert.assertEquals
import org.junit.Test
import java.util.TimeZone

/** P11 #/streak state from the web rules (retention.js v2Data). Fixed clock: Wed 2026-03-04 12:00 UTC. */
class StreakModelTest {
    private val tz = TimeZone.getTimeZone("UTC")
    private val now = 1772625600000L
    private fun j(s: String) = Json.parseToJsonElement(s)

    @Test fun emptyDocStartsFresh() {
        val s = StreakModel.compute(SyncDoc(), now, 0, tz)
        assertEquals(0, s.n); assertEquals(StreakSay.START, s.say); assertEquals(3, s.next); assertEquals(0, s.pct); assertEquals(0, s.chests); assertEquals(0, s.got)
        assertEquals(7, s.week.size); assertEquals(2026, s.month.y); assertEquals(2, s.month.m)
    }

    @Test fun runningStreakNotYetStudiedToday() {
        val d = SyncDoc(stats = j("""{"days":{"2026-03-02":5,"2026-03-03":3}}"""), game = j("""{"frozen":{"2026-03-01":1},"freezes":1,"ret":{"ms":{"3":1},"opened":0}}"""))
        val s = StreakModel.compute(d, now, 0, tz)
        assertEquals(3, s.n); assertEquals(StreakSay.RHYTHM, s.say)
        assertEquals(7, s.next); assertEquals(43, s.pct)
        assertEquals(1, s.chests); assertEquals(3, s.lastMs); assertEquals(1, s.freeze.left)
        assertEquals(2, s.got); assertEquals(DayState.DONE, s.week[0].st); assertEquals(DayState.DONE, s.week[1].st)
    }

    @Test fun studiedTodayIsKept() {
        val d = SyncDoc(stats = j("""{"days":{"2026-03-02":5,"2026-03-03":3,"2026-03-04":1}}"""))
        val s = StreakModel.compute(d, now, 0, tz)
        assertEquals(3, s.n); assertEquals(StreakSay.KEPT, s.say); assertEquals(3, s.got)
    }

    @Test fun freezeKeptYesterday() {
        val d = SyncDoc(stats = j("""{"days":{"2026-03-02":5}}"""), game = j("""{"frozen":{"2026-03-03":1}}"""))
        val s = StreakModel.compute(d, now, 0, tz)
        assertEquals(2, s.n); assertEquals(StreakSay.FROZEN, s.say); assertEquals(DayState.FROZEN, s.week[1].st)
    }

    @Test fun monthOffsetIsClamped() {
        assertEquals(1, StreakModel.compute(SyncDoc(), now, -1, tz).month.m)
        assertEquals(2, StreakModel.compute(SyncDoc(), now, 5, tz).month.m)
    }
}
