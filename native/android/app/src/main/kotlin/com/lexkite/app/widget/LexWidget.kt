package com.lexkite.app.widget

import android.content.Context
import android.content.Intent
import android.net.Uri
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.glance.GlanceId
import androidx.glance.GlanceModifier
import androidx.glance.action.clickable
import androidx.glance.appwidget.GlanceAppWidget
import androidx.glance.appwidget.GlanceAppWidgetReceiver
import androidx.glance.appwidget.action.actionStartActivity
import androidx.glance.appwidget.provideContent
import androidx.glance.background
import androidx.glance.color.ColorProvider
import androidx.glance.layout.Column
import androidx.glance.layout.Row
import androidx.glance.layout.Spacer
import androidx.glance.layout.fillMaxSize
import androidx.glance.layout.padding
import androidx.glance.layout.width
import androidx.glance.text.FontWeight
import androidx.glance.text.Text
import androidx.glance.text.TextStyle
import com.lexkite.app.LexkiteApp
import com.lexkite.app.core.today.TodayModel
import com.lexkite.app.core.widget.WidgetModel
import com.lexkite.app.core.widget.WidgetState
import com.lexkite.app.design.LKColors
import com.lexkite.app.i18n.L10n
import com.lexkite.app.i18n.generated.L10nKey
import kotlinx.coroutines.flow.first

/** C07 Android widget (Glance): word of the day + streak + daily-goal progress, light/dark, 15 languages from the generated tables. Tap → app (word card deep link, C08). */
class LexWidget : GlanceAppWidget() {
    override suspend fun provideGlance(context: Context, id: GlanceId) {
        val app = context.applicationContext as LexkiteApp
        val now = System.currentTimeMillis()
        val lang = runCatching { app.prefs.device.first().lang }.getOrNull() ?: L10n.preferred(context.resources.configuration.locales.get(0).language)
        val t = L10n.load(context, lang).western()
        val summary = runCatching { TodayModel.compute(app.store.doc(), app.store.get("mistakes"), now) }.getOrNull()
        val st = summary?.let { WidgetModel.state(it, WidgetModel.words(app.starter), TodayModel.dayKey(now, java.util.TimeZone.getDefault())) }
        provideContent { Body(t, st) }
    }
}

class LexWidgetReceiver : GlanceAppWidgetReceiver() { override val glanceAppWidget: GlanceAppWidget = LexWidget() }

// Generated Kit tokens (light / dark), never hand-written colours.
private val BG = ColorProvider(LKColors.light.background, LKColors.dark.background)
private val INK = ColorProvider(LKColors.light.onSurface, LKColors.dark.onSurface)
private val MUTED = ColorProvider(LKColors.light.onSurfaceVariant, LKColors.dark.onSurfaceVariant)

@androidx.compose.runtime.Composable
private fun Body(t: L10n, s: WidgetState?) {
    val w = s?.word   // local copy: no smart cast across modules
    val open = actionStartActivity(Intent(Intent.ACTION_VIEW, Uri.parse(if (w != null) "lexkite://word/${Uri.encode(w.word)}" else "lexkite://review")))
    Column(GlanceModifier.fillMaxSize().background(BG).padding(14.dp).clickable(open)) {
        if (w != null) {
            Text(w.word, style = TextStyle(color = INK, fontSize = 22.sp, fontWeight = FontWeight.Bold), maxLines = 1)
            if (w.ipa.isNotBlank()) Text(w.ipa, style = TextStyle(color = MUTED, fontSize = 13.sp), maxLines = 1)
            Text(w.def, style = TextStyle(color = INK, fontSize = 13.sp), maxLines = 2)
            Spacer(GlanceModifier.padding(top = 6.dp))
        }
        if (s != null) Row {
            val streakLine = t(L10nKey.todayStreakDays) + ": " + t.num(s.streak)
            val goalLine = t(L10nKey.todayGoalShort) + ": " + s.goalPct + "%"
            Text(streakLine, style = TextStyle(color = MUTED, fontSize = 12.sp), maxLines = 1)
            Spacer(GlanceModifier.width(12.dp))
            Text(goalLine, style = TextStyle(color = MUTED, fontSize = 12.sp), maxLines = 1)
        }
    }
}
