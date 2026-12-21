package com.lexkite.app.feature.me

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.lexkite.app.core.game.DayState
import com.lexkite.app.core.game.StreakSay
import com.lexkite.app.core.game.StreakState
import com.lexkite.app.design.LKCard
import com.lexkite.app.design.LKPrimaryButton
import com.lexkite.app.design.LKProgress
import com.lexkite.app.design.LocalL10n
import com.lexkite.app.design.LocalLKColors
import com.lexkite.app.design.generated.LKSpacing
import com.lexkite.app.design.generated.LKType
import com.lexkite.app.design.toCompose
import com.lexkite.app.i18n.L10n
import com.lexkite.app.i18n.generated.L10nKey
import com.lexkite.app.ui.LKScreen
import com.lexkite.app.ui.TopBarVariant
import java.text.SimpleDateFormat
import java.util.GregorianCalendar
import java.util.Locale

/** P11 `#/streak` (web retention.js v2Data): streak count + encouragement, this week, month calendar, freezes, next milestone, chests, the four rules. Chest opening, collection and month paging follow in later slices. */
@Composable
fun StreakScreen(s: StreakState, onStudy: () -> Unit, onExit: () -> Unit) {
    val t = LocalL10n.current; val c = LocalLKColors.current
    val say = t(when (s.say) { StreakSay.START -> L10nKey.streakSayStart; StreakSay.KEPT -> L10nKey.streakSayKept; StreakSay.FROZEN -> L10nKey.streakSayFrozen; StreakSay.RHYTHM -> L10nKey.streakSayRhythm })
    val dows = listOf(L10nKey.streakD1, L10nKey.streakD2, L10nKey.streakD3, L10nKey.streakD4, L10nKey.streakD5, L10nKey.streakD6, L10nKey.streakD7).map { t(it) }
    val monthTitle = SimpleDateFormat("LLLL yyyy", Locale.forLanguageTag(t.lang)).format(GregorianCalendar(s.month.y, s.month.m, 1).time).replaceFirstChar { it.titlecase(Locale.forLanguageTag(t.lang)) }
    LKScreen(TopBarVariant.Inner, t(L10nKey.streakTitle), t, onExit) {
        Column(Modifier.fillMaxWidth().verticalScroll(rememberScrollState()).padding(vertical = LKSpacing.spaceMd), verticalArrangement = Arrangement.spacedBy(LKSpacing.spaceMd)) {
            LKCard {
                Row(verticalAlignment = Alignment.Bottom, horizontalArrangement = Arrangement.spacedBy(LKSpacing.spaceXs), modifier = Modifier.semantics(mergeDescendants = true) { heading() }) {
                    Text(t.num(s.n), style = LKType.headlineSm.toCompose(), color = c.tertiary, modifier = Modifier.testTag("streak-n"))
                    Text(t(L10nKey.streakDayStreak), style = LKType.titlePill.toCompose(), color = c.onSurface)
                }
                Text(say, style = LKType.bodyMd.toCompose(), color = c.onSurfaceVariant, modifier = Modifier.testTag("streak-say"))
            }
            LKCard {
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                    Text(t(L10nKey.streakThisWeek), style = LKType.titlePill.toCompose(), color = c.onSurface, modifier = Modifier.semantics { heading() })
                    Text(t(L10nKey.streakWeekDone, mapOf("a" to s.got)), style = LKType.bodySm.toCompose(), color = c.onSurfaceVariant, modifier = Modifier.testTag("streak-week"))
                }
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    for (d in s.week) Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(LKSpacing.spaceXs), modifier = Modifier.clearAndSetSemantics { contentDescription = dows[d.dow] + stateLabel(t, d.st) }) {
                        Text(dows[d.dow], style = LKType.bodySm.toCompose(), color = c.onSurfaceVariant)
                        Dot(d.st, null)
                    }
                }
            }
            LKCard {
                Text(monthTitle, style = LKType.titlePill.toCompose(), color = c.onSurface, modifier = Modifier.semantics { heading(); contentDescription = t(L10nKey.streakMonthCal, mapOf("m" to monthTitle, "n" to s.month.learned)) }.testTag("streak-month"))
                Row(Modifier.fillMaxWidth()) { for (d in dows) Text(d, style = LKType.bodySm.toCompose(), color = c.onSurfaceVariant, textAlign = TextAlign.Center, modifier = Modifier.weight(1f).clearAndSetSemantics { }) }
                for (row in s.month.cells.chunked(7)) Row(Modifier.fillMaxWidth()) {
                    for (cell in row) Box(Modifier.weight(1f).padding(vertical = 2.dp), contentAlignment = Alignment.Center) {
                        if (cell != null) Box(Modifier.clearAndSetSemantics { contentDescription = t.num(cell.day) + stateLabel(t, cell.st) }) { Dot(cell.st, t.num(cell.day)) }
                    }
                }
            }
            LKCard {
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                    Text(t(L10nKey.streakFreeze), style = LKType.titlePill.toCompose(), color = c.onSurface, modifier = Modifier.semantics { heading() })
                    Row(horizontalArrangement = Arrangement.spacedBy(LKSpacing.spaceXs), modifier = Modifier.clearAndSetSemantics { contentDescription = t(L10nKey.streakFreezeA11y, mapOf("n" to s.freeze.left)) }) {
                        for (i in 0 until s.freeze.max) Box(Modifier.size(20.dp).background(if (i < s.freeze.left) c.secondary else c.outlineVariant, CircleShape))
                    }
                }
                Text(t(L10nKey.streakFreezeReady, mapOf("a" to s.freeze.left, "b" to s.freeze.max)), style = LKType.bodyMd.toCompose(), color = c.onSurface, modifier = Modifier.testTag("streak-freeze"))
                Text(t(L10nKey.streakFreezeEarn, mapOf("max" to s.freeze.max)), style = LKType.bodySm.toCompose(), color = c.onSurfaceVariant)
                Text(t(L10nKey.streakFreezeCounts), style = LKType.bodySm.toCompose(), color = c.onSurfaceVariant)
            }
            LKCard {
                Text(t(L10nKey.streakNext, mapOf("n" to s.next)), style = LKType.titlePill.toCompose(), color = c.onSurface, modifier = Modifier.semantics { heading() }.testTag("streak-next"))
                LKProgress(s.pct / 100f, Modifier.fillMaxWidth().height(10.dp), c.tertiary)
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text(t(L10nKey.streakFreezeKept, mapOf("n" to s.n)), style = LKType.bodySm.toCompose(), color = c.onSurfaceVariant)
                    Text(t(L10nKey.streakDaysLeft, mapOf("n" to s.next - s.n)), style = LKType.bodySm.toCompose(), color = c.onSurfaceVariant)
                }
            }
            if (s.chests > 0) LKCard {
                Text(if (s.chests == 1) t(L10nKey.streakChest1) else t(L10nKey.streakChestsN, mapOf("n" to s.chests)), style = LKType.titlePill.toCompose(), color = c.onSurface, modifier = Modifier.semantics { heading() }.testTag("streak-chests"))
                if (s.lastMs > 0) Text(t(L10nKey.streakUnlockAt, mapOf("n" to s.lastMs)), style = LKType.bodySm.toCompose(), color = c.onSurfaceVariant)
            }
            LKCard {
                for (k in listOf(L10nKey.streakRule1, L10nKey.streakRule2, L10nKey.streakRule3, L10nKey.streakRule4)) Text(t(k), style = LKType.bodySm.toCompose(), color = c.onSurfaceVariant)
            }
            LKPrimaryButton(t(L10nKey.streakStudy), onStudy, Modifier.testTag("streak-study"))
        }
    }
}

private fun stateLabel(t: L10n, st: DayState): String = when (st) {
    DayState.DONE -> ": " + t(L10nKey.streakStDone); DayState.FROZEN -> ": " + t(L10nKey.streakStFrozen)
    DayState.TODAY -> ": " + t(L10nKey.streakStToday); DayState.MISS -> ": " + t(L10nKey.streakStMiss); DayState.FUTURE -> ""
}

/** One calendar day: filled = studied, cool fill = kept by a freeze, ring = today, empty = missed / not yet (the label says which). */
@Composable private fun Dot(st: DayState, text: String?) {
    val c = LocalLKColors.current
    val m = when (st) {
        DayState.DONE -> Modifier.background(c.tertiary, CircleShape)
        DayState.FROZEN -> Modifier.background(c.secondary, CircleShape)
        DayState.TODAY -> Modifier.border(2.dp, c.tertiary, CircleShape)
        else -> Modifier.background(c.outlineVariant.copy(alpha = 0.4f), CircleShape)
    }
    Box(Modifier.size(32.dp).then(m), contentAlignment = Alignment.Center) {
        if (text != null) Text(text, style = LKType.bodySm.toCompose(), color = when (st) { DayState.DONE -> c.onTertiary; DayState.FROZEN -> c.onSecondary; else -> c.onSurface })
    }
}
