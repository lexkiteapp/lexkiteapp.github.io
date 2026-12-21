package com.lexkite.app.feature.skills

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
import com.lexkite.app.core.exam.MockHub
import com.lexkite.app.core.exam.MockHubState
import com.lexkite.app.design.LKCard
import com.lexkite.app.design.LKPrimaryButton
import com.lexkite.app.design.LocalL10n
import com.lexkite.app.design.LocalLKColors
import com.lexkite.app.design.generated.LKSpacing
import com.lexkite.app.design.generated.LKType
import com.lexkite.app.design.toCompose
import com.lexkite.app.i18n.generated.L10nKey
import com.lexkite.app.ui.LKScreen
import com.lexkite.app.ui.TopBarVariant
import java.text.DateFormat
import java.util.Date
import java.util.TimeZone

/** P10 `#/mock` hub (web mock.js home): the four papers with their length, Start, the mock-test history and the change since the first test. The test runner and the result screen follow in later slices. [tz] only formats the history dates. */
@Composable
fun MockHubScreen(s: MockHubState, onStart: () -> Unit, onExit: () -> Unit, tz: TimeZone = TimeZone.getDefault()) {
    val t = LocalL10n.current; val c = LocalLKColors.current
    val papers = listOf(L10nKey.goalListening to L10nKey.mockLMeta, L10nKey.goalReading to L10nKey.mockRMeta, L10nKey.goalWriting to L10nKey.mockWMeta, L10nKey.goalSpeaking to L10nKey.mockSMeta)
    val date = DateFormat.getDateInstance(DateFormat.MEDIUM, t.locale).apply { timeZone = tz }
    LKScreen(TopBarVariant.Inner, t(L10nKey.mockTitle), t, onExit) {
        Column(Modifier.fillMaxWidth().verticalScroll(rememberScrollState()).padding(vertical = LKSpacing.spaceMd), verticalArrangement = Arrangement.spacedBy(LKSpacing.spaceMd)) {
            LKCard {
                Text(t(L10nKey.mockFormat), style = LKType.titlePill.toCompose(), color = c.onSurface, modifier = Modifier.semantics { heading() })
                for ((name, meta) in papers) Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(LKSpacing.spaceSm), verticalAlignment = Alignment.CenterVertically) {
                    Text(t(name), style = LKType.bodyMd.toCompose(), color = c.onSurface, modifier = Modifier.weight(1f))
                    Text(t(meta), style = LKType.bodySm.toCompose(), color = c.onSurfaceVariant)
                }
                LKPrimaryButton(t(L10nKey.mockStart), onStart, Modifier.testTag("mock-start"))
                Text(t(L10nKey.mockDisclaimer), style = LKType.bodySm.toCompose(), color = c.onSurfaceVariant)
            }
            LKCard {
                Text(t(L10nKey.mockHistory), style = LKType.titlePill.toCompose(), color = c.onSurface, modifier = Modifier.semantics { heading() })
                if (s.rows.isEmpty()) Text(t(L10nKey.mockNone), style = LKType.bodySm.toCompose(), color = c.onSurfaceVariant, modifier = Modifier.testTag("mock-none"))
                s.rows.forEachIndexed { i, r ->
                    Column(Modifier.fillMaxWidth().semantics(mergeDescendants = true) { }.testTag("mock-row-$i"), verticalArrangement = Arrangement.spacedBy(LKSpacing.spaceXs)) {
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                            Text(date.format(Date(r.at)), style = LKType.bodyMd.toCompose(), color = c.onSurface, modifier = Modifier.weight(1f))
                            Text(r.overall?.let { MockHub.band(it) } ?: t(L10nKey.mockNotScored), style = LKType.titlePill.toCompose(), color = if (r.overall != null) c.secondary else c.onSurfaceVariant)
                        }
                        val parts = papers.mapIndexedNotNull { k, p -> r.bands[k]?.let { t(p.first) + " " + MockHub.band(it) } }
                        if (parts.isNotEmpty()) Text(parts.joinToString(" · "), style = LKType.bodySm.toCompose(), color = c.onSurfaceVariant)
                    }
                }
                s.delta?.let { d ->
                    val txt = if (d > 0) ltr("+" + MockHub.band(d)) else if (d < 0) ltr(MockHub.band(d)) else t(L10nKey.mockNoChange)
                    Text(t(L10nKey.mockSinceFirst) + " " + txt, style = LKType.bodySm.toCompose(), color = if (d > 0) c.success else if (d < 0) c.error else c.onSurfaceVariant, modifier = Modifier.testTag("mock-delta"))
                }
            }
        }
    }
}

/** A signed number keeps its sign in front in right-to-left text (LRI … PDI). */
private fun ltr(s: String): String = "\u2066" + s + "\u2069"
