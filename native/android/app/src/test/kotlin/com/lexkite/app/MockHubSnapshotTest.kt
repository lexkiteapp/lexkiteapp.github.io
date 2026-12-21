package com.lexkite.app

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.ui.Modifier
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onRoot
import com.github.takahirom.roborazzi.captureRoboImage
import com.lexkite.app.core.exam.MockHub
import com.lexkite.app.design.LKTheme
import com.lexkite.app.design.LocalLKColors
import com.lexkite.app.feature.skills.MockHubScreen
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonElement
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import java.util.TimeZone

/** P10 snapshot gate at 390 dp: #/mock hub with history and empty, light/dark × en/vi/ar(RTL)/de(+40 %) = 16 images (src/test/snapshots/mock-*). */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [35], qualifiers = "w390dp-h844dp-xxhdpi")
class MockHubSnapshotTest {
    @get:Rule val rule = createComposeRule()
    private val hist: List<JsonElement> = listOf(
        """{"at":1772625600000,"overall":6,"bands":{"listening":6.5,"reading":6,"writing":5.5,"speaking":6}}""",
        """{"at":1771416000000,"overall":null,"bands":{"listening":6,"reading":5.5}}""",
        """{"at":1770206400000,"overall":5.5,"bands":{"listening":5.5,"reading":5.5,"writing":5,"speaking":5.5}}""",
    ).map { Json.parseToJsonElement(it) }

    private fun shot(name: String, lang: String, dark: Boolean, ms: List<JsonElement>) {
        val t = Fixtures.t(lang)
        val s = MockHub.state(ms)
        rule.setContent { LKTheme(t, dark) { Box(Modifier.background(LocalLKColors.current.background)) { MockHubScreen(s, {}, {}, TimeZone.getTimeZone("UTC")) } } }
        rule.onRoot().captureRoboImage("src/test/snapshots/mock-$name-$lang-${if (dark) "dark" else "light"}.png")
    }
    @Test fun histEnLight() = shot("hist", "en", false, hist)
    @Test fun histEnDark() = shot("hist", "en", true, hist)
    @Test fun histViLight() = shot("hist", "vi", false, hist)
    @Test fun histViDark() = shot("hist", "vi", true, hist)
    @Test fun histArLight() = shot("hist", "ar", false, hist)
    @Test fun histArDark() = shot("hist", "ar", true, hist)
    @Test fun histDeLight() = shot("hist", "de", false, hist)
    @Test fun histDeDark() = shot("hist", "de", true, hist)
    @Test fun emptyEnLight() = shot("empty", "en", false, emptyList())
    @Test fun emptyEnDark() = shot("empty", "en", true, emptyList())
    @Test fun emptyViLight() = shot("empty", "vi", false, emptyList())
    @Test fun emptyViDark() = shot("empty", "vi", true, emptyList())
    @Test fun emptyArLight() = shot("empty", "ar", false, emptyList())
    @Test fun emptyArDark() = shot("empty", "ar", true, emptyList())
    @Test fun emptyDeLight() = shot("empty", "de", false, emptyList())
    @Test fun emptyDeDark() = shot("empty", "de", true, emptyList())
}
