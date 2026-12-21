package com.lexkite.app.feature.me

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import com.lexkite.app.core.stats.DayCount
import com.lexkite.app.core.stats.StatsState
import com.lexkite.app.design.LKCard
import com.lexkite.app.design.LocalL10n
import com.lexkite.app.design.LocalLKColors
import com.lexkite.app.design.generated.LKSpacing
import com.lexkite.app.design.generated.LKType
import com.lexkite.app.design.toCompose
import com.lexkite.app.i18n.generated.L10nKey
import com.lexkite.app.ui.LKScreen
import com.lexkite.app.ui.TopBarVariant

/** P11 `#/stats`: level + XP, totals, 6-month heat map, 14-day reviews, 14-day forecast, memory levels (web stats-page.js). Badges/quests/golden hour follow in the next slice. */
@Composable
fun StatsScreen(s: StatsState, onExit: () -> Unit) {
    val t = LocalL10n.current; val c = LocalLKColors.current
    val streakLine = t.num(s.streak) + " " + t(L10nKey.statsStreakDays)
    val unlearned = t.num(s.levels[0]) + " " + t(L10nKey.statsWords) + " · " + t(L10nKey.statsM0)
    LKScreen(TopBarVariant.Inner, t(L10nKey.statsTitle), t, onExit) {
        Column(Modifier.fillMaxWidth().verticalScroll(rememberScrollState()).padding(horizontal = LKSpacing.gutter, vertical = LKSpacing.spaceMd), verticalArrangement = Arrangement.spacedBy(LKSpacing.spaceMd)) {
            LKCard {
                Text(t(L10nKey.statsLevel), style = LKType.bodySm.toCompose(), color = c.onSurfaceVariant)
                Text(t(L10nKey.statsLevelN, mapOf("n" to s.level.level)), style = LKType.headlineSm.toCompose(), color = c.onSurface, modifier = Modifier.semantics { heading() }.testTag("stats-level"))
                Bar(s.level.into.toFloat() / s.level.need, c.secondary, c.outlineVariant, Modifier.fillMaxWidth().height(10.dp))
                Text(t(L10nKey.statsXpTo, mapOf("a" to s.level.into, "b" to s.level.need, "n" to s.level.level + 1)) + " · " + t(L10nKey.statsTotalXp, mapOf("xp" to s.xp)), style = LKType.bodySm.toCompose(), color = c.onSurfaceVariant)
                Text(streakLine, style = LKType.titlePill.toCompose(), color = c.tertiary, modifier = Modifier.testTag("stats-streak"))
            }
            Row(horizontalArrangement = Arrangement.spacedBy(LKSpacing.spaceSm)) {
                Tile(t(L10nKey.statsReviews), t.num(s.reviews), Modifier.weight(1f)); Tile(t(L10nKey.statsQuizzes), t.num(s.quizzes), Modifier.weight(1f)); Tile(t(L10nKey.statsSpoken), t.num(s.spoken), Modifier.weight(1f))
            }
            LKCard {
                Text(t(L10nKey.statsHeat), style = LKType.titlePill.toCompose(), color = c.onSurface, modifier = Modifier.semantics { heading() })
                Heat(s)
            }
            LKCard { Text(t(L10nKey.statsPast14), style = LKType.titlePill.toCompose(), color = c.onSurface, modifier = Modifier.semantics { heading() }); Bars(s.past, c.secondary, "stats-past") }
            LKCard { Text(t(L10nKey.statsForecast), style = LKType.titlePill.toCompose(), color = c.onSurface, modifier = Modifier.semantics { heading() }); Bars(s.forecast, c.tertiary, "stats-forecast") }
            LKCard {
                Text(t(L10nKey.statsMemLevel), style = LKType.titlePill.toCompose(), color = c.onSurface, modifier = Modifier.semantics { heading() })
                val lab = listOf(L10nKey.statsL1, L10nKey.statsL2, L10nKey.statsL3, L10nKey.statsL4, L10nKey.statsL5)
                val max = maxOf(1, s.levels.drop(1).max())
                for (i in 1..5) Row(Modifier.fillMaxWidth().padding(vertical = 3.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(LKSpacing.spaceXs)) {
                    Text(t(lab[i - 1]), style = LKType.bodySm.toCompose(), color = c.onSurfaceVariant, modifier = Modifier.width(88.dp))
                    Bar(s.levels[i].toFloat() / max, level5Color(i, c.success, c.error, c.tertiary, c.secondary), c.outlineVariant, Modifier.weight(1f).height(10.dp))
                    Text(t.num(s.levels[i]), style = LKType.bodySm.toCompose(), color = c.onSurface, modifier = Modifier.width(44.dp).testTag("stats-l$i"))
                }
                Text(unlearned, style = LKType.bodySm.toCompose(), color = c.onSurfaceVariant)
            }
            LKCard {
                Text(t(L10nKey.statsMastery), style = LKType.titlePill.toCompose(), color = c.onSurface, modifier = Modifier.semantics { heading() })
                val lab = listOf(L10nKey.statsM0, L10nKey.statsM1, L10nKey.statsM2, L10nKey.statsM3)
                for (i in 0..3) Row(Modifier.fillMaxWidth().padding(vertical = 2.dp)) {
                    Text(t(lab[i]), style = LKType.bodyMd.toCompose(), color = c.onSurface, modifier = Modifier.weight(1f)); Text(t.num(s.mastery[i]), style = LKType.bodyMd.toCompose(), color = c.onSurface, modifier = Modifier.testTag("stats-m$i"))
                }
            }
        }
    }
}

private fun level5Color(i: Int, good: Color, bad: Color, mid: Color, top: Color) = when (i) { 1 -> bad; 2 -> mid; 3 -> mid; 4 -> good; else -> top }

@Composable private fun Tile(label: String, value: String, m: Modifier) {
    val c = LocalLKColors.current
    LKCard(m) { Text(value, style = LKType.headlineSm.toCompose(), color = c.onSurface); Text(label, style = LKType.bodySm.toCompose(), color = c.onSurfaceVariant) }
}

@Composable private fun Bar(frac: Float, fill: Color, track: Color, m: Modifier) {
    Canvas(m) {
        val r = CornerRadius(size.height / 2, size.height / 2)
        drawRoundRect(track, Offset.Zero, size, r)
        if (frac > 0f) drawRoundRect(fill, Offset.Zero, Size(size.width * frac.coerceIn(0.04f, 1f), size.height), r)
    }
}

@Composable private fun Heat(s: StatsState) {
    val c = LocalLKColors.current
    val shades = listOf(c.outlineVariant.copy(alpha = 0.5f), c.secondary.copy(alpha = 0.3f), c.secondary.copy(alpha = 0.55f), c.secondary.copy(alpha = 0.8f), c.secondary)
    val cols = (s.heat.size + 6) / 7
    Canvas(Modifier.fillMaxWidth().height(110.dp).testTag("stats-heat").semantics { contentDescription = s.heat.count { it.lv > 0 }.toString() }) {
        val gap = 2.dp.toPx(); val cell = minOf((size.width - gap * (cols - 1)) / cols, (size.height - gap * 6) / 7)
        s.heat.forEachIndexed { i, h ->
            val x = (i / 7) * (cell + gap); val y = (i % 7) * (cell + gap)
            drawRoundRect(if (h.frozen) c.tertiary.copy(alpha = 0.6f) else shades[h.lv], Offset(x, y), Size(cell, cell), CornerRadius(cell / 4))
        }
    }
}

@Composable private fun Bars(days: List<DayCount>, color: Color, tag: String) {
    val c = LocalLKColors.current
    val max = maxOf(1, days.maxOf { it.n })
    Canvas(Modifier.fillMaxWidth().height(90.dp).testTag(tag)) {
        val gap = 4.dp.toPx(); val w = (size.width - gap * (days.size - 1)) / days.size
        days.forEachIndexed { i, d ->
            val h = if (d.n == 0) 3.dp.toPx() else maxOf(6.dp.toPx(), size.height * d.n / max)
            drawRoundRect(if (d.n == 0) c.outlineVariant else color, Offset(i * (w + gap), size.height - h), Size(w, h), CornerRadius(w / 3))
        }
    }
}
