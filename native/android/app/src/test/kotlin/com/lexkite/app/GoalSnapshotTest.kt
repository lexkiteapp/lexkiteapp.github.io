package com.lexkite.app

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.ui.Modifier
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onRoot
import com.github.takahirom.roborazzi.captureRoboImage
import com.lexkite.app.core.exam.Goal
import com.lexkite.app.core.exam.GoalPlan
import com.lexkite.app.design.LKTheme
import com.lexkite.app.design.LocalLKColors
import com.lexkite.app.feature.today.GoalScreen
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonElement
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import java.util.TimeZone

/** P10 snapshot gate at 390 dp: #/goal with a mock result and without any estimate, light/dark × en/vi/ar(RTL)/de(+40 %) = 16 images (src/test/snapshots/goal-*). Fixed clock Wed 2026-03-04 12:00 UTC. */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [35], qualifiers = "w390dp-h844dp-xxhdpi")
class GoalSnapshotTest {
    @get:Rule val rule = createComposeRule()
    private val tz = TimeZone.getTimeZone("UTC")
    private val now = 1772625600000L
    private val goal = Goal("ielts", 6.5, "2026-06-10")
    private val mocks: List<JsonElement> = listOf(
        Json.parseToJsonElement("""{"overall":5.5,"bands":{"listening":6,"reading":5.5,"writing":5,"speaking":5.5}}"""),
        Json.parseToJsonElement("""{"overall":5,"bands":{"listening":5.5,"reading":5,"writing":4.5,"speaking":5}}"""),
    )
    private val days = Json.parseToJsonElement("""{"2026-03-02":{"newWords":12,"listens":1,"spoken":6},"2026-03-03":{"newWords":9,"readings":1,"grammar":1}}""")

    private fun shot(name: String, lang: String, dark: Boolean, ms: List<JsonElement>) {
        val t = Fixtures.t(lang)
        val cur = GoalPlan.current(goal.exam, null, null, ms); val wl = GoalPlan.weeksLeft(goal, now, tz)
        val weekly = GoalPlan.weeklyTargets(goal, cur, wl)
        val r = GoalPlan.readiness(goal, cur, wl, weekly.hrs, null, null, ms, now, tz)
        val week = GoalPlan.thisWeek(days, now, tz)
        rule.setContent { LKTheme(t, dark) { Box(Modifier.background(LocalLKColors.current.background)) { GoalScreen(r, weekly, week, {}, {}) } } }
        rule.onRoot().captureRoboImage("src/test/snapshots/goal-$name-$lang-${if (dark) "dark" else "light"}.png")
    }
    @Test fun readyEnLight() = shot("ready", "en", false, mocks)
    @Test fun readyEnDark() = shot("ready", "en", true, mocks)
    @Test fun readyViLight() = shot("ready", "vi", false, mocks)
    @Test fun readyViDark() = shot("ready", "vi", true, mocks)
    @Test fun readyArLight() = shot("ready", "ar", false, mocks)
    @Test fun readyArDark() = shot("ready", "ar", true, mocks)
    @Test fun readyDeLight() = shot("ready", "de", false, mocks)
    @Test fun readyDeDark() = shot("ready", "de", true, mocks)
    @Test fun emptyEnLight() = shot("empty", "en", false, emptyList())
    @Test fun emptyEnDark() = shot("empty", "en", true, emptyList())
    @Test fun emptyViLight() = shot("empty", "vi", false, emptyList())
    @Test fun emptyViDark() = shot("empty", "vi", true, emptyList())
    @Test fun emptyArLight() = shot("empty", "ar", false, emptyList())
    @Test fun emptyArDark() = shot("empty", "ar", true, emptyList())
    @Test fun emptyDeLight() = shot("empty", "de", false, emptyList())
    @Test fun emptyDeDark() = shot("empty", "de", true, emptyList())
}
