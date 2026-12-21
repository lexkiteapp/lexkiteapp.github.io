package com.lexkite.app.feature.today

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import com.lexkite.app.core.exam.GoalPlan
import com.lexkite.app.core.write.Essay
import com.lexkite.app.design.LKCard
import com.lexkite.app.design.LKPillButton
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

/** A [GoalPlan] line (Vietnamese source key + variables) in the UI language. */
private fun L10n.line(l: Essay.Line): String = l.vars.entries.fold(src(l.key)) { s, e -> s.replace("{${e.key}}", e.value) }

/** P10 `#/goal` (web goal.js; scores are decimals in plain Latin digits, so every number on this screen is – one screen never mixes two digit styles): exam readiness, per-skill diagnosis, the focused drill, this week's targets and the next mock test. Editing the goal (exam, target, date) follows in a later slice. [onOpen] receives the web route of the tapped item. */
@Composable
fun GoalScreen(r: GoalPlan.Readiness, weekly: GoalPlan.Weekly, week: GoalPlan.Week, onOpen: (String) -> Unit, onExit: () -> Unit) {
    val t = LocalL10n.current; val c = LocalLKColors.current
    val skillName = mapOf("listening" to L10nKey.goalListening, "reading" to L10nKey.goalReading, "writing" to L10nKey.goalWriting, "speaking" to L10nKey.goalSpeaking)
    val unitName = listOf("words" to L10nKey.goalWNew, "listens" to L10nKey.goalWListen, "readings" to L10nKey.goalWRead, "writes" to L10nKey.goalWWrite, "spoken" to L10nKey.goalWSpeak, "grammar" to L10nKey.goalWGrammar)
    LKScreen(TopBarVariant.Inner, t(L10nKey.goalTitle), t, onExit) {
        Column(Modifier.fillMaxWidth().verticalScroll(rememberScrollState()).padding(vertical = LKSpacing.spaceMd), verticalArrangement = Arrangement.spacedBy(LKSpacing.spaceMd)) {
            LKCard {
                Text(t(L10nKey.goalReadiness), style = LKType.titlePill.toCompose(), color = c.onSurface, modifier = Modifier.semantics { heading() })
                Text(r.examName + " · " + t(L10nKey.goalTarget) + " " + r.targetLabel, style = LKType.bodySm.toCompose(), color = c.onSurfaceVariant, modifier = Modifier.testTag("goal-exam"))
                if (r.real) {
                    Text(t.line(r.pctLine), style = LKType.headlineSm.toCompose(), color = c.secondary, modifier = Modifier.testTag("goal-pct"))
                    LKProgress(r.pct / 100f, Modifier.fillMaxWidth(), c.secondary)
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Text(t(L10nKey.goalEstimate), style = LKType.bodyMd.toCompose(), color = c.onSurfaceVariant)
                        Text(if (r.ofLabel.isEmpty()) r.curLabel else ltr(r.curLabel + " / " + r.ofLabel), style = LKType.bodyMd.toCompose(), color = c.onSurface, modifier = Modifier.testTag("goal-cur"))
                    }
                    r.days?.let { Text(t.line(it), style = LKType.bodySm.toCompose(), color = c.onSurfaceVariant) }
                    Text(t.line(r.hours), style = LKType.bodySm.toCompose(), color = c.onSurfaceVariant)
                } else {
                    Text(t(L10nKey.goalNoEstimate), style = LKType.headlineSm.toCompose(), color = c.onSurface, modifier = Modifier.testTag("goal-empty"))
                    Text(t(L10nKey.goalNoEstimateBody), style = LKType.bodySm.toCompose(), color = c.onSurfaceVariant)
                    LKPrimaryButton(t.line(r.emptyCta), { onOpen(r.emptyHref) }, Modifier.testTag("goal-empty-cta"))
                }
            }
            if (r.skills.isNotEmpty()) LKCard {
                Text(t(L10nKey.goalSkills), style = LKType.titlePill.toCompose(), color = c.onSurface, modifier = Modifier.semantics { heading() })
                for (s in r.skills) Column(Modifier.fillMaxWidth().testTag("goal-skill-${s.k}"), verticalArrangement = Arrangement.spacedBy(LKSpacing.spaceXs)) {
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Text(t(skillName.getValue(s.k)), style = LKType.bodyMd.toCompose(), color = c.onSurface, modifier = Modifier.weight(1f))
                        Text(s.band?.let { t.line(it) } ?: s.score, style = LKType.bodyMd.toCompose(), color = c.onSurface)
                    }
                    LKProgress((s.v / s.top).toFloat(), Modifier.fillMaxWidth(), if (s.weak) c.tertiary else c.success)
                    Text(t.line(s.status), style = LKType.bodySm.toCompose(), color = if (s.weak) c.tertiary else c.onSurfaceVariant)
                }
            }
            r.drillSkill?.let { s ->
                LKCard {
                    Text(t(L10nKey.goalDrill, mapOf("s" to t(skillName.getValue(s.k)))), style = LKType.titlePill.toCompose(), color = c.onSurface, modifier = Modifier.semantics { heading() }.testTag("goal-drill"))
                    Text(t(L10nKey.goalDrillBody), style = LKType.bodySm.toCompose(), color = c.onSurfaceVariant)
                    LKPillButton(t(L10nKey.goalStart), { onOpen(s.href) })
                }
            }
            LKCard {
                Text(t(L10nKey.goalWeekTargets), style = LKType.titlePill.toCompose(), color = c.onSurface, modifier = Modifier.semantics { heading() })
                Text(t(L10nKey.goalDayOfWeek, mapOf("d" to (week.dow + 1).toString())) + " · " + t(L10nKey.goalHrsWeek, mapOf("hrs" to hrsText(weekly.hrs))), style = LKType.bodySm.toCompose(), color = c.onSurfaceVariant, modifier = Modifier.testTag("goal-week"))
                for ((k, name) in unitName) {
                    val need = weekly.t[k] ?: 0; val done = (week.out[k] ?: 0.0).toInt(); val frac = ltr(done.toString() + " / " + need)
                    if (need > 0) Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(LKSpacing.spaceXs)) {
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                            Text(t(name), style = LKType.bodyMd.toCompose(), color = c.onSurface, modifier = Modifier.weight(1f))
                            Text(frac, style = LKType.bodyMd.toCompose(), color = c.onSurfaceVariant, modifier = Modifier.testTag("goal-w-$k"))
                        }
                        LKProgress(done.toFloat() / need, Modifier.fillMaxWidth(), c.primary)
                    }
                }
            }
            LKCard {
                Text(t.line(r.mockTitle), style = LKType.bodyMd.toCompose(), color = c.onSurface)
                LKPrimaryButton(t(L10nKey.goalCtaMock), { onOpen(r.mockHref) }, Modifier.testTag("goal-mock"))
            }
        }
    }
}

/** "a / b" keeps its order in right-to-left text (LRI … PDI). */
private fun ltr(s: String): String = "\u2066" + s + "\u2069"

/** One decimal at most, no trailing ".0" (web String(number)). */
private fun hrsText(h: Double): String = if (h == Math.floor(h)) h.toLong().toString() else h.toString()
