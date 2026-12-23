package com.lexkite.app

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.ui.Modifier
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onRoot
import com.github.takahirom.roborazzi.captureRoboImage
import com.lexkite.app.core.game.StreakModel
import com.lexkite.app.core.sync.SyncDoc
import com.lexkite.app.design.LKTheme
import com.lexkite.app.design.LocalLKColors
import com.lexkite.app.feature.me.StreakScreen
import kotlinx.serialization.json.Json
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import java.util.TimeZone

/** P11 snapshot gate at 390 dp: #/streak, light/dark × en/vi/ar(RTL)/de(+40 %) = 8 images (src/test/snapshots/streak-*). Fixed clock Wed 2026-03-04 12:00 UTC. */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [35], qualifiers = "w390dp-h844dp-xxhdpi")
class StreakSnapshotTest {
    @get:Rule val rule = createComposeRule()

    private val doc = SyncDoc(
        stats = Json.parseToJsonElement("""{"days":{"2026-02-24":4,"2026-02-25":9,"2026-02-26":2,"2026-02-27":6,"2026-03-01":3,"2026-03-02":5,"2026-03-03":3}}"""),
        game = Json.parseToJsonElement("""{"frozen":{"2026-02-28":1},"freezes":1,"ret":{"ms":{"3":1,"7":1},"opened":1}}"""),
    )

    private fun shot(lang: String, dark: Boolean) {
        val t = Fixtures.t(lang)
        val s = StreakModel.compute(doc, 1772625600000L, 0, TimeZone.getTimeZone("UTC"))
        rule.setContent { LKTheme(t, dark) { Box(Modifier.background(LocalLKColors.current.background)) { StreakScreen(s, {}, {}) } } }
        rule.onRoot().captureRoboImage("src/test/snapshots/streak-$lang-${if (dark) "dark" else "light"}.png")
    }
    @Test fun enLight() = shot("en", false)
    @Test fun enDark() = shot("en", true)
    @Test fun viLight() = shot("vi", false)
    @Test fun viDark() = shot("vi", true)
    @Test fun arLight() = shot("ar", false)
    @Test fun arDark() = shot("ar", true)
    @Test fun deLight() = shot("de", false)
    @Test fun deDark() = shot("de", true)
}
